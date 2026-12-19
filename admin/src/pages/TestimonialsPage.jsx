import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Pencil, Trash2, X, Save, Star } from 'lucide-react';
import { apiRequest, resolveMediaUrl } from '../api/client.js';
import { useToast } from '../context/ToastContext.jsx';
import SortableList from '../components/ui/SortableList.jsx';
import ImageUploader from '../components/ui/ImageUploader.jsx';
import Switch from '../components/ui/Switch.jsx';
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx';

const emptyReview = {
  name: '',
  city: '',
  avatar: '',
  rating: 5,
  source: 'Google Reviews',
  timeAgo: '1 month ago',
  packageTaken: '',
  reviewTitle: '',
  reviewBody: '',
  verified: true,
  destinationTag: 'Char Dham',
  isActive: true,
};

export default function TestimonialsPage() {
  const toast = useToast();
  const qc = useQueryClient();
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [meta, setMeta] = useState(null);

  const { data: items = [], isLoading } = useQuery({
    queryKey: ['testimonials'],
    queryFn: () => apiRequest('/api/admin/testimonials'),
  });

  const { data: homeConfig } = useQuery({
    queryKey: ['home-config'],
    queryFn: () => apiRequest('/api/admin/home-config'),
  });

  useEffect(() => {
    if (homeConfig?.testimonialsSection) {
      setMeta(structuredClone(homeConfig.testimonialsSection));
    }
  }, [homeConfig]);

  const saveMeta = useMutation({
    mutationFn: (payload) =>
      apiRequest('/api/admin/home-config/testimonials-section', { method: 'PUT', body: payload }),
    onSuccess: (updated) => {
      qc.setQueryData(['home-config'], (old) => ({ ...old, testimonialsSection: updated }));
      toast.success('Testimonials section settings saved');
    },
  });

  const saveMutation = useMutation({
    mutationFn: (item) =>
      item._id
        ? apiRequest(`/api/admin/testimonials/${item._id}`, { method: 'PUT', body: item })
        : apiRequest('/api/admin/testimonials', { method: 'POST', body: item }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['testimonials'] });
      setEditing(null);
      toast.success('Testimonial saved');
    },
    onError: (err) => toast.error(err.message),
  });

  const reorderMutation = useMutation({
    mutationFn: (orderedIds) =>
      apiRequest('/api/admin/testimonials/reorder', { method: 'PATCH', body: { orderedIds } }),
    onSuccess: (updated) => {
      qc.setQueryData(['testimonials'], updated);
      toast.success('Order updated');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => apiRequest(`/api/admin/testimonials/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['testimonials'] });
      setDeleteTarget(null);
      toast.success('Testimonial deleted');
    },
  });

  if (isLoading) return <div className="py-12 text-center text-sm text-slate-500">Loading testimonials...</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Testimonials ("Experiences That Speak For Us")</h1>
          <p className="text-sm text-slate-500">Manage rating summary, star breakdown, and pilgrim reviews</p>
        </div>
        <button type="button" className="btn-primary" onClick={() => setEditing({ ...emptyReview })}>
          <Plus className="h-4 w-4" /> Add Review
        </button>
      </div>

      {meta && (
        <div className="card space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">Section & Rating Summary</h2>
            <button type="button" className="btn-secondary py-1.5 text-xs" onClick={() => saveMeta.mutate(meta)}>
              <Save className="h-3.5 w-3.5" /> Save Summary
            </button>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="label">Eyebrow</label>
              <input className="input-field" value={meta.eyebrow || ''} onChange={(e) => setMeta({ ...meta, eyebrow: e.target.value })} />
            </div>
            <div>
              <label className="label">Heading</label>
              <input className="input-field" value={meta.heading || ''} onChange={(e) => setMeta({ ...meta, heading: e.target.value })} />
            </div>
            <div>
              <label className="label">Overall Rating</label>
              <input
                type="number"
                step="0.1"
                min="1"
                max="5"
                className="input-field"
                value={meta.ratingSummary?.overall ?? 4.9}
                onChange={(e) =>
                  setMeta({
                    ...meta,
                    ratingSummary: { ...meta.ratingSummary, overall: Number(e.target.value) },
                  })
                }
              />
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-5">
            {['five', 'four', 'three', 'two', 'one'].map((starKey, idx) => (
              <div key={starKey}>
                <label className="label">{5 - idx} Star %</label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  className="input-field"
                  value={meta.ratingSummary?.stars?.[starKey] ?? 0}
                  onChange={(e) =>
                    setMeta({
                      ...meta,
                      ratingSummary: {
                        ...meta.ratingSummary,
                        stars: { ...meta.ratingSummary?.stars, [starKey]: Number(e.target.value) },
                      },
                    })
                  }
                />
              </div>
            ))}
          </div>
          <div>
            <label className="label">Badge Points (comma-separated)</label>
            <input
              className="input-field"
              value={(meta.badgePoints || []).join(', ')}
              onChange={(e) =>
                setMeta({
                  ...meta,
                  badgePoints: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                })
              }
            />
          </div>
        </div>
      )}

      <SortableList
        items={items}
        onReorder={(next) => reorderMutation.mutate(next.map((i) => i._id))}
        renderItem={(rev) => (
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full border border-slate-200 bg-saffron-100">
                {rev.avatar && (
                  <img
                    src={resolveMediaUrl(rev.avatar)}
                    alt={rev.name}
                    className="h-full w-full object-cover"
                    onError={(e) => (e.currentTarget.style.display = 'none')}
                  />
                )}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-slate-900">{rev.name}</span>
                  <span className="inline-flex items-center gap-0.5 text-xs text-amber-500">
                    <Star className="h-3.5 w-3.5 fill-current" /> {rev.rating}
                  </span>
                  {!rev.isActive && <span className="text-xs text-red-500">Hidden</span>}
                </div>
                <p className="text-xs text-slate-500">
                  {rev.city} • {rev.packageTaken} • {rev.destinationTag}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button type="button" className="btn-secondary py-1.5 text-xs" onClick={() => setEditing(structuredClone(rev))}>
                <Pencil className="h-3.5 w-3.5" /> Edit
              </button>
              <button type="button" className="rounded-lg p-1.5 text-red-600 hover:bg-red-50" onClick={() => setDeleteTarget(rev)}>
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      />

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="flex max-h-[90vh] w-full max-w-xl flex-col rounded-xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
              <h2 className="text-base font-semibold">{editing._id ? 'Edit Review' : 'Add Review'}</h2>
              <button type="button" onClick={() => setEditing(null)}><X className="h-5 w-5 text-slate-400" /></button>
            </div>
            <div className="flex-1 space-y-4 overflow-y-auto p-5">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="label">Pilgrim Name</label>
                  <input className="input-field" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
                </div>
                <div>
                  <label className="label">City</label>
                  <input className="input-field" value={editing.city || ''} onChange={(e) => setEditing({ ...editing, city: e.target.value })} />
                </div>
              </div>
              <ImageUploader label="Avatar Photo" value={editing.avatar} onChange={(url) => setEditing({ ...editing, avatar: url })} />
              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="label">Rating (1-5)</label>
                  <input type="number" min={1} max={5} className="input-field" value={editing.rating} onChange={(e) => setEditing({ ...editing, rating: Number(e.target.value) })} />
                </div>
                <div>
                  <label className="label">Source</label>
                  <input className="input-field" value={editing.source || ''} onChange={(e) => setEditing({ ...editing, source: e.target.value })} />
                </div>
                <div>
                  <label className="label">Time Ago</label>
                  <input className="input-field" value={editing.timeAgo || ''} onChange={(e) => setEditing({ ...editing, timeAgo: e.target.value })} />
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="label">Package Taken</label>
                  <input className="input-field" value={editing.packageTaken || ''} onChange={(e) => setEditing({ ...editing, packageTaken: e.target.value })} />
                </div>
                <div>
                  <label className="label">Destination Tag</label>
                  <input className="input-field" value={editing.destinationTag || ''} onChange={(e) => setEditing({ ...editing, destinationTag: e.target.value })} />
                </div>
              </div>
              <div>
                <label className="label">Review Title</label>
                <input className="input-field" value={editing.reviewTitle || ''} onChange={(e) => setEditing({ ...editing, reviewTitle: e.target.value })} />
              </div>
              <div>
                <label className="label">Review Body</label>
                <textarea rows={3} className="input-field" value={editing.reviewBody} onChange={(e) => setEditing({ ...editing, reviewBody: e.target.value })} />
              </div>
              <div className="flex gap-6">
                <Switch label="Verified" checked={editing.verified} onChange={(val) => setEditing({ ...editing, verified: val })} />
                <Switch label="Active" checked={editing.isActive} onChange={(val) => setEditing({ ...editing, isActive: val })} />
              </div>
            </div>
            <div className="flex justify-end gap-2 border-t border-slate-200 px-5 py-3">
              <button type="button" className="btn-secondary" onClick={() => setEditing(null)}>Cancel</button>
              <button type="button" className="btn-primary" onClick={() => saveMutation.mutate(editing)}>Save Review</button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Review"
        message={`Delete review by "${deleteTarget?.name}"?`}
        onConfirm={() => deleteMutation.mutate(deleteTarget._id)}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
