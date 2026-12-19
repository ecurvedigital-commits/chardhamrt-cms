import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Pencil, Trash2, X, Save } from 'lucide-react';
import { apiRequest } from '../api/client.js';
import { useToast } from '../context/ToastContext.jsx';
import SortableList from '../components/ui/SortableList.jsx';
import Switch from '../components/ui/Switch.jsx';
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx';

const FAQ_CATEGORIES = ['General', 'Travel', 'Helicopter', 'Stay & Food', 'Registration'];
const emptyFaq = { question: '', answerParagraphs: ['', ''], category: 'General', isActive: true };

export default function FaqsPage() {
  const toast = useToast();
  const qc = useQueryClient();
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [meta, setMeta] = useState(null);

  const { data: items = [], isLoading } = useQuery({
    queryKey: ['faqs'],
    queryFn: () => apiRequest('/api/admin/faqs'),
  });

  const { data: homeConfig } = useQuery({
    queryKey: ['home-config'],
    queryFn: () => apiRequest('/api/admin/home-config'),
  });

  useEffect(() => {
    if (homeConfig?.faqSection) {
      setMeta(structuredClone(homeConfig.faqSection));
    }
  }, [homeConfig]);

  const saveMeta = useMutation({
    mutationFn: (payload) =>
      apiRequest('/api/admin/home-config/faq-section', { method: 'PUT', body: payload }),
    onSuccess: (updated) => {
      qc.setQueryData(['home-config'], (old) => ({ ...old, faqSection: updated }));
      toast.success('FAQ section settings saved');
    },
  });

  const saveMutation = useMutation({
    mutationFn: (item) => {
      const cleaned = {
        ...item,
        answerParagraphs: (item.answerParagraphs || []).filter((p) => p.trim().length > 0),
      };
      return cleaned._id
        ? apiRequest(`/api/admin/faqs/${cleaned._id}`, { method: 'PUT', body: cleaned })
        : apiRequest('/api/admin/faqs', { method: 'POST', body: cleaned });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['faqs'] });
      setEditing(null);
      toast.success('FAQ saved');
    },
    onError: (err) => toast.error(err.message),
  });

  const reorderMutation = useMutation({
    mutationFn: (orderedIds) =>
      apiRequest('/api/admin/faqs/reorder', { method: 'PATCH', body: { orderedIds } }),
    onSuccess: (updated) => {
      qc.setQueryData(['faqs'], updated);
      toast.success('FAQ order updated');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => apiRequest(`/api/admin/faqs/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['faqs'] });
      setDeleteTarget(null);
      toast.success('FAQ deleted');
    },
  });

  if (isLoading) return <div className="py-12 text-center text-sm text-slate-500">Loading FAQs...</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Frequently Asked Questions</h1>
          <p className="text-sm text-slate-500">Edit section copy, empty-state text, and drag FAQs to reorder</p>
        </div>
        <button type="button" className="btn-primary" onClick={() => setEditing({ ...emptyFaq })}>
          <Plus className="h-4 w-4" /> Add FAQ
        </button>
      </div>

      {meta && (
        <div className="card space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">FAQ Section Settings</h2>
            <button type="button" className="btn-secondary py-1.5 text-xs" onClick={() => saveMeta.mutate(meta)}>
              <Save className="h-3.5 w-3.5" /> Save Settings
            </button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="label">Eyebrow</label>
              <input className="input-field" value={meta.eyebrow || ''} onChange={(e) => setMeta({ ...meta, eyebrow: e.target.value })} />
            </div>
            <div>
              <label className="label">Heading</label>
              <input className="input-field" value={meta.heading || ''} onChange={(e) => setMeta({ ...meta, heading: e.target.value })} />
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="label">Intro Paragraph</label>
              <input className="input-field" value={meta.intro || ''} onChange={(e) => setMeta({ ...meta, intro: e.target.value })} />
            </div>
            <div>
              <label className="label">Empty State Message</label>
              <input className="input-field" value={meta.emptyStateMessage || ''} onChange={(e) => setMeta({ ...meta, emptyStateMessage: e.target.value })} />
            </div>
          </div>
        </div>
      )}

      <SortableList
        items={items}
        onReorder={(next) => reorderMutation.mutate(next.map((i) => i._id))}
        renderItem={(faq) => (
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="truncate font-semibold text-slate-900">{faq.question}</span>
                <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                  {faq.category}
                </span>
                {!faq.isActive && <span className="text-xs text-red-500">Hidden</span>}
              </div>
              <p className="truncate text-xs text-slate-500">{faq.answerParagraphs?.[0]}</p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                className="btn-secondary py-1.5 text-xs"
                onClick={() =>
                  setEditing({
                    ...structuredClone(faq),
                    answerParagraphs: [
                      faq.answerParagraphs?.[0] || '',
                      faq.answerParagraphs?.[1] || '',
                    ],
                  })
                }
              >
                <Pencil className="h-3.5 w-3.5" /> Edit
              </button>
              <button type="button" className="rounded-lg p-1.5 text-red-600 hover:bg-red-50" onClick={() => setDeleteTarget(faq)}>
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      />

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-xl rounded-xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
              <h2 className="text-base font-semibold">{editing._id ? 'Edit FAQ' : 'Add FAQ'}</h2>
              <button type="button" onClick={() => setEditing(null)}><X className="h-5 w-5 text-slate-400" /></button>
            </div>
            <div className="space-y-4 p-5">
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className="label">Question</label>
                  <input className="input-field" value={editing.question} onChange={(e) => setEditing({ ...editing, question: e.target.value })} />
                </div>
                <div>
                  <label className="label">Category</label>
                  <select className="input-field" value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value })}>
                    {FAQ_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
              </div>
              <div>
                <label className="label">Answer Paragraph 1</label>
                <textarea
                  rows={3}
                  className="input-field"
                  value={editing.answerParagraphs?.[0] || ''}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      answerParagraphs: [e.target.value, editing.answerParagraphs?.[1] || ''],
                    })
                  }
                />
              </div>
              <div>
                <label className="label">Answer Paragraph 2 (optional)</label>
                <textarea
                  rows={3}
                  className="input-field"
                  value={editing.answerParagraphs?.[1] || ''}
                  onChange={(e) =>
                    setEditing({
                      ...editing,
                      answerParagraphs: [editing.answerParagraphs?.[0] || '', e.target.value],
                    })
                  }
                />
              </div>
              <Switch label="Active" checked={editing.isActive} onChange={(val) => setEditing({ ...editing, isActive: val })} />
            </div>
            <div className="flex justify-end gap-2 border-t border-slate-200 px-5 py-3">
              <button type="button" className="btn-secondary" onClick={() => setEditing(null)}>Cancel</button>
              <button type="button" className="btn-primary" onClick={() => saveMutation.mutate(editing)}>Save FAQ</button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete FAQ"
        message={`Delete "${deleteTarget?.question}"?`}
        onConfirm={() => deleteMutation.mutate(deleteTarget._id)}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
