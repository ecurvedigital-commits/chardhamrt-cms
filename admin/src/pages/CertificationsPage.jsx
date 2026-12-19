import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Pencil, Trash2, X, Save } from 'lucide-react';
import { apiRequest, resolveMediaUrl } from '../api/client.js';
import { useToast } from '../context/ToastContext.jsx';
import SortableList from '../components/ui/SortableList.jsx';
import ImageUploader from '../components/ui/ImageUploader.jsx';
import Switch from '../components/ui/Switch.jsx';
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx';

const emptyCert = { title: '', subtitle: '', image: '', isActive: true };

export default function CertificationsPage() {
  const toast = useToast();
  const qc = useQueryClient();
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [meta, setMeta] = useState(null);

  const { data: items = [], isLoading } = useQuery({
    queryKey: ['certifications'],
    queryFn: () => apiRequest('/api/admin/certifications'),
  });

  const { data: homeConfig } = useQuery({
    queryKey: ['home-config'],
    queryFn: () => apiRequest('/api/admin/home-config'),
  });

  useEffect(() => {
    if (homeConfig?.certificationsSection) {
      setMeta(structuredClone(homeConfig.certificationsSection));
    }
  }, [homeConfig]);

  const saveMeta = useMutation({
    mutationFn: (payload) =>
      apiRequest('/api/admin/home-config/certifications-section', { method: 'PUT', body: payload }),
    onSuccess: (updated) => {
      qc.setQueryData(['home-config'], (old) => ({ ...old, certificationsSection: updated }));
      toast.success('Certifications section copy saved');
    },
  });

  const saveMutation = useMutation({
    mutationFn: (item) =>
      item._id
        ? apiRequest(`/api/admin/certifications/${item._id}`, { method: 'PUT', body: item })
        : apiRequest('/api/admin/certifications', { method: 'POST', body: item }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['certifications'] });
      setEditing(null);
      toast.success('Certification saved');
    },
    onError: (err) => toast.error(err.message),
  });

  const reorderMutation = useMutation({
    mutationFn: (orderedIds) =>
      apiRequest('/api/admin/certifications/reorder', { method: 'PATCH', body: { orderedIds } }),
    onSuccess: (updated) => {
      qc.setQueryData(['certifications'], updated);
      toast.success('Order updated');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => apiRequest(`/api/admin/certifications/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['certifications'] });
      setDeleteTarget(null);
      toast.success('Certification deleted');
    },
  });

  if (isLoading) return <div className="py-12 text-center text-sm text-slate-500">Loading certifications...</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Certifications & Registrations</h1>
          <p className="text-sm text-slate-500">Manage official certificates and registration badges</p>
        </div>
        <button type="button" className="btn-primary" onClick={() => setEditing({ ...emptyCert })}>
          <Plus className="h-4 w-4" /> Add Certification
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
              <div className="h-12 w-16 shrink-0 overflow-hidden rounded border border-slate-200 bg-slate-50">
                {item.image && (
                  <img
                    src={resolveMediaUrl(item.image)}
                    alt={item.title}
                    className="h-full w-full object-cover"
                    onError={(e) => (e.currentTarget.style.display = 'none')}
                  />
                )}
              </div>
              <div>
                <p className="font-semibold text-slate-900">{item.title}</p>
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
              <h2 className="text-base font-semibold">{editing._id ? 'Edit Certification' : 'Add Certification'}</h2>
              <button type="button" onClick={() => setEditing(null)}><X className="h-5 w-5 text-slate-400" /></button>
            </div>
            <div className="space-y-4 p-5">
              <div>
                <label className="label">Title</label>
                <input className="input-field" value={editing.title} onChange={(e) => setEditing({ ...editing, title: e.target.value })} />
              </div>
              <div>
                <label className="label">Subtitle</label>
                <input className="input-field" value={editing.subtitle || ''} onChange={(e) => setEditing({ ...editing, subtitle: e.target.value })} />
              </div>
              <ImageUploader label="Certificate Image" value={editing.image} onChange={(url) => setEditing({ ...editing, image: url })} />
              <Switch label="Active" checked={editing.isActive} onChange={(val) => setEditing({ ...editing, isActive: val })} />
            </div>
            <div className="flex justify-end gap-2 border-t border-slate-200 px-5 py-3">
              <button type="button" className="btn-secondary" onClick={() => setEditing(null)}>Cancel</button>
              <button type="button" className="btn-primary" onClick={() => saveMutation.mutate(editing)}>Save</button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Certification"
        message={`Remove "${deleteTarget?.title}"?`}
        onConfirm={() => deleteMutation.mutate(deleteTarget._id)}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
