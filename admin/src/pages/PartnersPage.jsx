import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Pencil, Trash2, X, Save } from 'lucide-react';
import { apiRequest, resolveMediaUrl } from '../api/client.js';
import { useToast } from '../context/ToastContext.jsx';
import SortableList from '../components/ui/SortableList.jsx';
import ImageUploader from '../components/ui/ImageUploader.jsx';
import Switch from '../components/ui/Switch.jsx';
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx';

const emptyPartner = { name: '', subtitle: '', logo: '', link: '', isActive: true };

export default function PartnersPage() {
  const toast = useToast();
  const qc = useQueryClient();
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [meta, setMeta] = useState(null);

  const { data: items = [], isLoading } = useQuery({
    queryKey: ['partners'],
    queryFn: () => apiRequest('/api/admin/partners'),
  });

  const { data: homeConfig } = useQuery({
    queryKey: ['home-config'],
    queryFn: () => apiRequest('/api/admin/home-config'),
  });

  useEffect(() => {
    if (homeConfig?.associatedSection) {
      setMeta(structuredClone(homeConfig.associatedSection));
    }
  }, [homeConfig]);

  const saveMeta = useMutation({
    mutationFn: (payload) =>
      apiRequest('/api/admin/home-config/associated-section', { method: 'PUT', body: payload }),
    onSuccess: (updated) => {
      qc.setQueryData(['home-config'], (old) => ({ ...old, associatedSection: updated }));
      toast.success('Section header saved');
    },
    onError: (err) => toast.error(err.message),
  });

  const saveMutation = useMutation({
    mutationFn: (item) =>
      item._id
        ? apiRequest(`/api/admin/partners/${item._id}`, { method: 'PUT', body: item })
        : apiRequest('/api/admin/partners', { method: 'POST', body: item }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['partners'] });
      setEditing(null);
      toast.success('Partner saved');
    },
    onError: (err) => toast.error(err.message),
  });

  const reorderMutation = useMutation({
    mutationFn: (orderedIds) =>
      apiRequest('/api/admin/partners/reorder', { method: 'PATCH', body: { orderedIds } }),
    onSuccess: (updated) => {
      qc.setQueryData(['partners'], updated);
      toast.success('Order updated');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => apiRequest(`/api/admin/partners/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['partners'] });
      setDeleteTarget(null);
      toast.success('Partner deleted');
    },
  });

  if (isLoading) return <div className="py-12 text-center text-sm text-slate-500">Loading partners...</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Associated With</h1>
          <p className="text-sm text-slate-500">Manage partner logos, titles, and section tagline</p>
        </div>
        <button type="button" className="btn-primary" onClick={() => setEditing({ ...emptyPartner })}>
          <Plus className="h-4 w-4" /> Add Partner
        </button>
      </div>

      {meta && (
        <div className="card space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">Section Copy</h2>
            <button type="button" className="btn-secondary py-1.5 text-xs" onClick={() => saveMeta.mutate(meta)}>
              <Save className="h-3.5 w-3.5" /> Save Copy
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
            <div>
              <label className="label">Subheading</label>
              <input className="input-field" value={meta.subheading || ''} onChange={(e) => setMeta({ ...meta, subheading: e.target.value })} />
            </div>
            <div>
              <label className="label">Bottom Tagline</label>
              <input className="input-field" value={meta.bottomTagline || ''} onChange={(e) => setMeta({ ...meta, bottomTagline: e.target.value })} />
            </div>
          </div>
        </div>
      )}

      <SortableList
        items={items}
        onReorder={(next) => reorderMutation.mutate(next.map((i) => i._id))}
        renderItem={(item) => (
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="h-10 w-16 shrink-0 overflow-hidden rounded border border-slate-200 bg-white p-1">
                {item.logo && (
                  <img
                    src={resolveMediaUrl(item.logo)}
                    alt={item.name}
                    className="h-full w-full object-contain"
                    onError={(e) => (e.currentTarget.style.display = 'none')}
                  />
                )}
              </div>
              <div>
                <p className="font-semibold text-slate-900">{item.name}</p>
                <p className="text-xs text-slate-500">
                  {item.subtitle} {!item.isActive && '• Hidden'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button type="button" className="btn-secondary py-1.5 text-xs" onClick={() => setEditing(structuredClone(item))}>
                <Pencil className="h-3.5 w-3.5" /> Edit
              </button>
              <button type="button" className="rounded-lg p-1.5 text-red-600 hover:bg-red-50" onClick={() => setDeleteTarget(item)}>
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      />

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-lg rounded-xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
              <h2 className="text-base font-semibold">{editing._id ? 'Edit Partner' : 'Add Partner'}</h2>
              <button type="button" onClick={() => setEditing(null)}><X className="h-5 w-5 text-slate-400" /></button>
            </div>
            <div className="space-y-4 p-5">
              <div>
                <label className="label">Partner Name</label>
                <input className="input-field" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
              </div>
              <div>
                <label className="label">Subtitle</label>
                <input className="input-field" value={editing.subtitle || ''} onChange={(e) => setEditing({ ...editing, subtitle: e.target.value })} />
              </div>
              <div>
                <label className="label">Optional Link</label>
                <input className="input-field" value={editing.link || ''} onChange={(e) => setEditing({ ...editing, link: e.target.value })} />
              </div>
              <ImageUploader label="Partner Logo" value={editing.logo} onChange={(url) => setEditing({ ...editing, logo: url })} />
              <Switch label="Active" checked={editing.isActive} onChange={(val) => setEditing({ ...editing, isActive: val })} />
            </div>
            <div className="flex justify-end gap-2 border-t border-slate-200 px-5 py-3">
              <button type="button" className="btn-secondary" onClick={() => setEditing(null)}>Cancel</button>
              <button type="button" className="btn-primary" onClick={() => saveMutation.mutate(editing)}>Save Partner</button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Partner"
        message={`Remove "${deleteTarget?.name}"?`}
        onConfirm={() => deleteMutation.mutate(deleteTarget._id)}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
