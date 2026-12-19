import { useState } from 'react';
import { AlignCenter, AlignLeft, AlignRight, Bold, Italic, RotateCcw, Upload, X } from 'lucide-react';
import { resolveMediaUrl } from '../../api/client.js';

export const KIND_LABELS = { text: 'Text', image: 'Image', video: 'Video', link: 'Link' };

const ALIGNMENTS = [
  ['left', AlignLeft],
  ['center', AlignCenter],
  ['right', AlignRight],
];

const toggleClass = (on) =>
  `rounded-lg border px-2.5 py-2 ${
    on ? 'border-saffron-500 bg-saffron-50 text-saffron-700' : 'border-slate-300 text-slate-600 hover:bg-slate-50'
  }`;

/* Settings of the element selected in the Visual Site Editor. */
export default function ElementPanel({
  item,
  siteUrl,
  value,
  linkValue,
  scope,
  busy,
  uploading,
  onChange,
  onLinkChange,
  onScope,
  onUpload,
  onRestore,
  onClose,
}) {
  const { kind, original, style = {} } = item;
  const changed = Object.keys(value).length > 0 || Object.keys(linkValue).length > 0;
  const bold = value.bold ?? style.bold;
  const italic = value.italic ?? style.italic;
  const align = value.align ?? style.align;

  // uploads live on the CMS, built-in images on the website
  const src = value.src || original;
  const preview =
    /^(https?:|data:)/.test(src) || src.startsWith('/uploads/')
      ? resolveMediaUrl(src)
      : `${siteUrl}/${src.replace(/^\//, '')}`;

  return (
    <fieldset disabled={busy} className="min-w-0 space-y-4 p-4">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold text-slate-900">
          Edit {/^h[1-6]$/.test(item.tag) ? 'Heading' : KIND_LABELS[kind]}
        </h2>
        <button
          type="button"
          aria-label="Close"
          onClick={onClose}
          className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {kind === 'text' && (
        <>
          <label className="block">
            <span className="label">Text</span>
            <textarea
              key={`${item.base}#${item.n}`}
              autoFocus
              className="input-field"
              rows={Math.min(12, Math.max(3, Math.ceil(original.length / 32)))}
              maxLength={10000}
              value={value.text ?? original}
              onChange={(e) => onChange({ text: e.target.value === original ? undefined : e.target.value })}
            />
            <span className="mt-1 block text-xs text-slate-500">Leave empty to hide this text.</span>
          </label>

          <div>
            <span className="label">Style</span>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                aria-label="Bold"
                aria-pressed={bold}
                className={toggleClass(bold)}
                onClick={() => onChange({ bold: !bold })}
              >
                <Bold className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Italic"
                aria-pressed={italic}
                className={toggleClass(italic)}
                onClick={() => onChange({ italic: !italic })}
              >
                <Italic className="h-4 w-4" />
              </button>
              {ALIGNMENTS.map(([name, Icon]) => (
                <button
                  key={name}
                  type="button"
                  aria-label={`Align ${name}`}
                  aria-pressed={align === name}
                  className={toggleClass(align === name)}
                  onClick={() => onChange({ align: name })}
                >
                  <Icon className="h-4 w-4" />
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label>
              <span className="label">Colour</span>
              <input
                type="color"
                className="h-10 w-full cursor-pointer rounded-lg border border-slate-300 bg-white p-1"
                value={value.color ?? style.color}
                onChange={(e) => onChange({ color: e.target.value })}
              />
            </label>
            <FontSize
              key={`size:${item.base}#${item.n}`}
              value={value.fontSize ?? style.fontSize}
              onChange={(fontSize) => onChange({ fontSize })}
            />
          </div>
        </>
      )}

      {kind !== 'text' && (
        <>
          {kind === 'image' ? (
            <img
              src={preview}
              alt=""
              className="max-h-48 w-full rounded-lg border border-slate-200 bg-slate-100 object-contain"
            />
          ) : (
            <video src={preview} controls muted className="max-h-48 w-full rounded-lg bg-slate-900" />
          )}
          <label className="btn-primary w-full cursor-pointer">
            <Upload className="h-4 w-4" />
            {uploading ? 'Uploading...' : `Replace ${kind}`}
            <input
              type="file"
              className="sr-only"
              accept={kind === 'image' ? '.jpg,.jpeg,.png,.webp,.svg' : '.mp4,.webm'}
              onChange={(e) => {
                onUpload(e.target.files[0], kind);
                e.target.value = '';
              }}
            />
          </label>
          <p className="text-xs text-slate-500">
            {kind === 'image' ? 'JPG, PNG, WebP or SVG, up to 5 MB.' : 'MP4 or WebM, up to 50 MB.'}
          </p>
          {kind === 'image' && (
            <label className="block">
              <span className="label">Image description (alt text)</span>
              <input
                className="input-field"
                maxLength={500}
                value={value.alt ?? item.alt}
                onChange={(e) => onChange({ alt: e.target.value })}
              />
            </label>
          )}
        </>
      )}

      {item.link && (
        <label className="block">
          <span className="label">Link</span>
          <LinkInput
            key={`${item.link.base}#${item.link.n}`}
            value={linkValue.href ?? item.link.original}
            onChange={(href) =>
              onLinkChange({ href: !href.trim() || href === item.link.original ? undefined : href })
            }
          />
          <span className="mt-1 block text-xs text-slate-500">
            A page like /nepal.html, a web address, or tel:+91...
          </span>
        </label>
      )}

      <div className="space-y-2 border-t border-slate-200 pt-4 text-sm text-slate-700">
        <label className="flex items-start gap-2">
          <input
            type="checkbox"
            className="mt-1"
            checked={scope.allPages}
            onChange={(e) => onScope({ allPages: e.target.checked })}
          />
          Change it on every page that has it
        </label>
        {item.count > 1 && (
          <label className="flex items-start gap-2">
            <input
              type="checkbox"
              className="mt-1"
              checked={scope.allCopies}
              onChange={(e) => onScope({ allCopies: e.target.checked })}
            />
            Change all {item.count} copies in this section
          </label>
        )}
      </div>

      {changed && (
        <button type="button" className="btn-secondary w-full" onClick={onRestore}>
          <RotateCcw className="h-4 w-4" />
          Restore original
        </button>
      )}
    </fieldset>
  );
}

/* While typing, the field shows exactly what was typed (it may be cleared or half-finished). */
function LinkInput({ value, onChange }) {
  const [typed, setTyped] = useState(null);
  return (
    <input
      className="input-field"
      maxLength={2000}
      value={typed ?? value}
      onBlur={() => setTyped(null)}
      onChange={(e) => {
        setTyped(e.target.value);
        onChange(e.target.value);
      }}
    />
  );
}

/* Keeps half-typed numbers local and only applies valid sizes. */
function FontSize({ value, onChange }) {
  const [typed, setTyped] = useState(null);
  return (
    <label>
      <span className="label">Size (px)</span>
      <input
        type="number"
        min={8}
        max={200}
        className="input-field h-10"
        value={typed ?? value}
        onBlur={() => setTyped(null)}
        onChange={(e) => {
          setTyped(e.target.value);
          const size = Number(e.target.value);
          if (size >= 8 && size <= 200) onChange(size);
        }}
      />
    </label>
  );
}
