import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ExternalLink,
  Info,
  Monitor,
  MousePointerClick,
  Navigation,
  RotateCcw,
  Smartphone,
  Tablet,
  Undo2,
  Wand2,
} from 'lucide-react';
import { apiRequest, uploadMediaFile } from '../api/client.js';
import { useToast } from '../context/ToastContext.jsx';
import { useUnsavedWarning } from '../hooks/useUnsavedWarning.js';
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx';
import ElementPanel, { KIND_LABELS } from '../components/editor/ElementPanel.jsx';

const SITE_URL = (import.meta.env.VITE_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');
const SITE_ORIGIN = new URL(SITE_URL).origin;
const FRAME_NAME = 'cdrt-cms-editor'; // the website turns editing on for this frame name
const DRAFT_KEY = 'cdrt-visual-editor-draft';
const DESKTOP_WIDTH = 1280;

const DEVICES = [
  { id: 'desktop', label: 'Desktop', icon: Monitor },
  { id: 'tablet', label: 'Tablet', icon: Tablet, width: 820 },
  { id: 'mobile', label: 'Mobile', icon: Smartphone, width: 390 },
];

const MODES = [
  { on: true, label: 'Edit', icon: MousePointerClick, title: 'Click anything to edit it' },
  { on: false, label: 'Browse', icon: Navigation, title: 'Use links, menus and sliders normally' },
];

const idOf = (page, key) => `${page}\n${key}`;

function loadDraft() {
  try {
    return JSON.parse(sessionStorage.getItem(DRAFT_KEY)) || {};
  } catch {
    return {};
  }
}

/* The edit that currently applies to an element, most specific first (as on the website). */
function findActive(edits, page, target) {
  for (const p of [page, '*']) {
    for (const suffix of [target.n, '*']) {
      const edit = edits[idOf(p, `${target.base}#${suffix}`)];
      if (edit) return edit;
    }
  }
  return null;
}

export default function VisualEditorPage() {
  const toast = useToast();
  const queryClient = useQueryClient();
  const frameRef = useRef(null);
  const canvasRef = useRef(null);
  const lastStep = useRef({ field: '', time: 0 });

  const { data: savedList, error: loadError } = useQuery({
    queryKey: ['page-edits'],
    queryFn: () => apiRequest('/api/admin/page-edits'),
  });

  const [draft, setDraft] = useState(loadDraft); // id -> edit; value null = remove a published edit
  const [history, setHistory] = useState([]);
  const [frame, setFrame] = useState({ path: '/index.html', nonce: 0 });
  const [page, setPage] = useState('/index.html');
  const [pages, setPages] = useState([]);
  const [connected, setConnected] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  const [selected, setSelected] = useState(null);
  const [scope, setScope] = useState({ allPages: false, allCopies: false });
  const [editing, setEditing] = useState(true);
  const [hasPopup, setHasPopup] = useState(false);
  const [showPopup, setShowPopup] = useState(false);
  const [device, setDevice] = useState('desktop');
  const [canvas, setCanvas] = useState({ width: 0, height: 0 });
  const [publishing, setPublishing] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);

  const saved = useMemo(
    () => Object.fromEntries((savedList || []).map((edit) => [idOf(edit.page, edit.key), edit])),
    [savedList]
  );
  const edits = useMemo(
    () => Object.fromEntries(Object.entries({ ...saved, ...draft }).filter(([, edit]) => edit.value)),
    [saved, draft]
  );
  const changeCount = Object.keys(draft).length;
  useUnsavedWarning(changeCount > 0);

  const send = useCallback((message) => {
    frameRef.current?.contentWindow?.postMessage({ source: 'cdrt-cms', ...message }, SITE_ORIGIN);
  }, []);

  // Drafts survive switching to another CMS tab
  useEffect(() => {
    sessionStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
  }, [draft]);

  // Keep the preview in step with the drafts and the toolbar
  useEffect(() => {
    if (connected) send({ type: 'edits', edits: Object.values(edits) });
  }, [connected, edits, page, send]);
  useEffect(() => {
    if (connected) send({ type: 'mode', editing });
  }, [connected, editing, page, send]);
  useEffect(() => {
    if (connected) send({ type: 'popup', show: showPopup });
  }, [connected, showPopup, page, send]);

  const latest = useRef({});
  latest.current = { edits, page };

  useEffect(() => {
    const onMessage = (event) => {
      if (event.origin !== SITE_ORIGIN || event.source !== frameRef.current?.contentWindow) return;
      const message = event.data;
      if (message?.source !== 'cdrt-site') return;
      if (message.type === 'ready') {
        setPage(message.page);
        setPages(message.pages);
        setHasPopup(message.hasPopup);
        setSelected(null);
        setConnected(true);
      }
      if (message.type === 'select') {
        const { item } = message;
        setSelected(item);
        if (!item) return;
        const active = findActive(latest.current.edits, latest.current.page, item);
        setScope(
          active
            ? { allPages: active.page === '*', allCopies: active.key.endsWith('#*') }
            : // header/footer changes usually belong on every page; repeated images are slider copies
              { allPages: item.shared, allCopies: item.kind === 'image' && item.count > 1 }
        );
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, []);

  useEffect(() => {
    if (connected) return undefined;
    const timer = setTimeout(() => setTimedOut(true), 12000);
    return () => clearTimeout(timer);
  }, [connected, frame]);

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setCanvas({ width, height });
    });
    observer.observe(canvasRef.current);
    return () => observer.disconnect();
  }, []);

  const openPage = (path) => {
    setConnected(false);
    setTimedOut(false);
    setSelected(null);
    setShowPopup(false);
    setPage(path);
    setFrame((f) => ({ path, nonce: f.nonce + 1 }));
  };

  /* Changes the draft; quick successive changes of one field count as one undo step. */
  const changeDraft = (field, change) => {
    const now = Date.now();
    const sameStep = lastStep.current.field === field && now - lastStep.current.time < 1500;
    lastStep.current = { field, time: now };
    if (!sameStep) setHistory((h) => [...h.slice(-49), draft]);
    const next = { ...draft };
    change(next);
    setDraft(next);
  };

  const undo = () => {
    lastStep.current = { field: '', time: 0 };
    setDraft(history[history.length - 1]);
    setHistory((h) => h.slice(0, -1));
  };

  const removeFrom = (next, id) => {
    if (saved[id]) next[id] = { ...saved[id], value: null };
    else delete next[id];
  };

  const locationOf = (target, { allPages, allCopies }) => ({
    page: allPages ? '*' : page,
    key: `${target.base}#${allCopies ? '*' : target.n}`,
  });

  const patchValue = (target, kind, patch) => {
    const active = findActive(edits, page, target);
    const value = { ...active?.value, ...patch };
    Object.keys(value).forEach((name) => value[name] === undefined && delete value[name]);
    const place = locationOf(target, scope);
    const id = idOf(place.page, place.key);

    changeDraft(`${id}:${Object.keys(patch).join()}`, (next) => {
      if (active && idOf(active.page, active.key) !== id) removeFrom(next, idOf(active.page, active.key));
      if (Object.keys(value).length) next[id] = { ...place, kind, original: target.original, value };
      else removeFrom(next, id);
    });
  };

  const changeScope = (patch) => {
    const nextScope = { ...scope, ...patch };
    setScope(nextScope);
    const moves = [selected, selected.link]
      .filter(Boolean)
      .map((target) => ({ target, active: findActive(edits, page, target) }))
      .filter(({ active }) => active);
    if (!moves.length) return;
    changeDraft('scope', (next) => {
      moves.forEach(({ target, active }) => {
        removeFrom(next, idOf(active.page, active.key));
        const place = locationOf(target, nextScope);
        next[idOf(place.page, place.key)] = { ...active, ...place };
      });
    });
  };

  const restore = (list) =>
    changeDraft(`restore:${Date.now()}`, (next) => {
      list.forEach((edit) => removeFrom(next, idOf(edit.page, edit.key)));
    });

  const upload = async (file, kind) => {
    if (!file) return;
    const target = selected;
    setUploading(true);
    try {
      const { url } = await uploadMediaFile(file);
      patchValue(target, kind, { src: url });
      toast.success('Uploaded. Click Publish to put it on the website.');
    } catch (err) {
      toast.error(err.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const publish = async () => {
    setPublishing(true);
    try {
      const all = Object.values(draft);
      const list = await apiRequest('/api/admin/page-edits', {
        method: 'PUT',
        body: {
          save: all
            .filter((edit) => edit.value)
            .map(({ page: p, key, kind, original, value }) => ({ page: p, key, kind, original, value })),
          remove: all.filter((edit) => !edit.value).map(({ page: p, key }) => ({ page: p, key })),
        },
      });
      queryClient.setQueryData(['page-edits'], list);
      setDraft({});
      setHistory([]);
      toast.success('Published! Your changes are on the website.');
    } catch (err) {
      toast.error(err.errors?.[0]?.message || err.message || 'Could not publish');
    } finally {
      setPublishing(false);
    }
  };

  const closePanel = () => {
    setSelected(null);
    send({ type: 'deselect' });
  };

  const deviceWidth = DEVICES.find((d) => d.id === device).width || Math.max(canvas.width, DESKTOP_WIDTH);
  const scale = canvas.width ? Math.min(1, canvas.width / deviceWidth) : 1;
  const pageEdits = Object.values(edits).filter((edit) => edit.page === page || edit.page === '*');
  const busy = publishing || uploading;
  const segment = (on) => (on ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500');

  return (
    <div className="flex h-[calc(100vh-4rem)] flex-col">
      {/* TOOLBAR */}
      <div className="flex flex-wrap items-center gap-3 border-b border-slate-200 bg-white px-4 py-3">
        <h1 className="flex items-center gap-2 text-lg font-bold text-slate-900">
          <Wand2 className="h-5 w-5 text-saffron-600" />
          Visual Site Editor
        </h1>
        <select
          aria-label="Page to edit"
          className="input-field !w-60 font-semibold"
          value={page}
          onChange={(e) => openPage(e.target.value)}
        >
          {!pages.some((p) => p.path === page) && (
            <option value={page}>
              {page === '/index.html'
                ? 'Home Page'
                : page
                    .replace(/^\//, '')
                    .replace(/\.html$/i, '')
                    .replace(/[_-]+/g, ' ')
                    .replace(/\b\w/g, (c) => c.toUpperCase())}
            </option>
          )}
          {pages.map((p) => (
            <option key={p.path} value={p.path}>
              {p.path === '/index.html' ? 'Home Page' : p.title || p.path.replace(/^\//, '').replace(/\.html$/i, '')}
            </option>
          ))}
        </select>

        <div className="flex rounded-lg border border-slate-200 bg-slate-100 p-1">
          {DEVICES.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              title={label}
              aria-label={label}
              aria-pressed={device === id}
              onClick={() => setDevice(id)}
              className={`rounded-md px-2.5 py-1.5 ${segment(device === id)}`}
            >
              <Icon className="h-4 w-4" />
            </button>
          ))}
        </div>

        <div className="flex rounded-lg border border-slate-200 bg-slate-100 p-1 text-xs font-medium">
          {MODES.map(({ on, label, icon: Icon, title }) => (
            <button
              key={label}
              type="button"
              title={title}
              aria-pressed={editing === on}
              onClick={() => {
                setEditing(on);
                if (!on) closePanel();
              }}
              className={`flex items-center gap-1.5 rounded-md px-2.5 py-1.5 ${segment(editing === on)}`}
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </button>
          ))}
        </div>

        {hasPopup && (
          <label className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
            <input type="checkbox" checked={showPopup} onChange={(e) => setShowPopup(e.target.checked)} />
            Show enquiry popup
          </label>
        )}

        <div className="ml-auto flex items-center gap-2">
          <a
            href={`${SITE_URL}${page}`}
            target="_blank"
            rel="noreferrer"
            className="btn-secondary px-3"
            title="Open this page on the website"
            aria-label="Open this page on the website"
          >
            <ExternalLink className="h-4 w-4" />
          </a>
          <button
            type="button"
            className="btn-secondary px-3"
            title="Undo"
            aria-label="Undo"
            disabled={!history.length || busy}
            onClick={undo}
          >
            <Undo2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            className="btn-secondary"
            disabled={!changeCount || busy}
            onClick={() => setConfirmDiscard(true)}
          >
            Discard
          </button>
          <button type="button" className="btn-primary" disabled={!changeCount || busy} onClick={publish}>
            {publishing ? 'Publishing...' : changeCount ? `Publish (${changeCount})` : 'Publish'}
          </button>
        </div>
      </div>

      {loadError && (
        <p className="bg-red-50 px-4 py-2 text-sm text-red-700">
          Could not load published changes: {loadError.message}
        </p>
      )}

      <div className="flex min-h-0 flex-1 flex-col md:flex-row">
        {/* PREVIEW */}
        <div className="min-h-0 min-w-0 flex-1 bg-slate-300 p-3">
          <div ref={canvasRef} className="relative h-full w-full overflow-hidden">
            <iframe
              key={frame.nonce}
              ref={frameRef}
              name={FRAME_NAME}
              title="Website preview"
              src={`${SITE_URL}${frame.path}`}
              className="absolute left-1/2 top-0 max-w-none rounded-lg border-0 bg-white shadow-xl"
              style={{
                width: deviceWidth,
                height: canvas.height / scale,
                transform: `translateX(-50%) scale(${scale})`,
                transformOrigin: 'top center',
              }}
            />
            {!connected && (
              <div className="absolute inset-0 flex items-center justify-center rounded-lg bg-white/90 p-6 text-center text-sm text-slate-600">
                {timedOut ? (
                  <div className="max-w-md space-y-2">
                    <p className="font-semibold text-slate-900">The website did not answer at {SITE_URL}</p>
                    <p>
                      Start it with <code>npm run dev</code> in the website folder, and check that its{' '}
                      <code>VITE_CMS_ADMIN_ORIGIN</code> is {window.location.origin}.
                    </p>
                    <button type="button" className="btn-primary" onClick={() => openPage(page)}>
                      Try again
                    </button>
                  </div>
                ) : (
                  'Loading page...'
                )}
              </div>
            )}
          </div>
        </div>

        {/* SETTINGS PANEL */}
        <aside className="max-h-[45vh] w-full shrink-0 overflow-y-auto border-t border-slate-200 bg-white md:max-h-none md:w-80 md:border-l md:border-t-0">
          {selected ? (
            <ElementPanel
              item={selected}
              siteUrl={SITE_URL}
              value={findActive(edits, page, selected)?.value || {}}
              linkValue={(selected.link && findActive(edits, page, selected.link)?.value) || {}}
              scope={scope}
              busy={busy}
              uploading={uploading}
              onChange={(patch) => patchValue(selected, selected.kind, patch)}
              onLinkChange={(patch) => patchValue(selected.link, 'link', patch)}
              onScope={changeScope}
              onUpload={upload}
              onRestore={() =>
                restore(
                  [selected, selected.link]
                    .filter(Boolean)
                    .map((target) => findActive(edits, page, target))
                    .filter(Boolean)
                )
              }
              onClose={closePanel}
            />
          ) : (
            <div className="space-y-5 p-4">
              <div className="flex gap-2 rounded-lg border border-blue-200 bg-blue-50 p-3 text-sm text-blue-800">
                <Info className="mt-0.5 h-4 w-4 shrink-0" />
                <p>Point and click any text, heading, image or video on the page to edit it, then click Publish.</p>
              </div>
              <div>
                <h2 className="label">Changes on this page</h2>
                {!pageEdits.length && <p className="text-sm text-slate-500">Nothing changed yet.</p>}
                <ul className="divide-y divide-slate-100">
                  {pageEdits.map((edit) => {
                    const id = idOf(edit.page, edit.key);
                    return (
                      <li key={id} className="flex items-start gap-2 py-2 text-sm">
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-medium text-slate-500">
                            {KIND_LABELS[edit.kind]}
                            {edit.page === '*' && ' · all pages'}
                            {draft[id] && <span className="text-saffron-600"> · not published</span>}
                          </p>
                          <p className="truncate text-slate-800">
                            {(edit.value.text ?? edit.value.src ?? edit.value.href ?? edit.original) || '(hidden)'}
                          </p>
                          <p className="truncate text-xs text-slate-400">Was: {edit.original}</p>
                        </div>
                        <button
                          type="button"
                          title="Restore original"
                          aria-label="Restore original"
                          disabled={busy}
                          onClick={() => restore([edit])}
                          className="rounded p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                        >
                          <RotateCcw className="h-4 w-4" />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          )}
        </aside>
      </div>

      <ConfirmDialog
        open={confirmDiscard}
        title="Discard changes?"
        message={`This removes ${changeCount} unpublished change(s). The website stays as it is.`}
        confirmLabel="Discard"
        onCancel={() => setConfirmDiscard(false)}
        onConfirm={() => {
          setDraft({});
          setHistory([]);
          setConfirmDiscard(false);
          closePanel();
        }}
      />
    </div>
  );
}
