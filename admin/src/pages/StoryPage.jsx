import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Pencil, Trash2, X, Save } from 'lucide-react';
import { apiRequest, resolveMediaUrl } from '../api/client.js';
import { useToast } from '../context/ToastContext.jsx';
import SortableList from '../components/ui/SortableList.jsx';
import ImageUploader from '../components/ui/ImageUploader.jsx';
import VideoUploader from '../components/ui/VideoUploader.jsx';
import Switch from '../components/ui/Switch.jsx';
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx';

const emptyStory = {
  mediaType: 'image',
  mediaUrl: '',
  posterUrl: '',
  caption: '',
  category: 'Char Dham',
  isActive: true,
};

export default function StoryPage() {
  const toast = useToast();
  const qc = useQueryClient();
  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [sectionMeta, setSectionMeta] = useState(null);

  const { data: items = [], isLoading } = useQuery({
    queryKey: ['stories'],
    queryFn: () => apiRequest('/api/admin/stories'),
  });

  const { data: homeConfig } = useQuery({
    queryKey: ['home-config'],
    queryFn: () => apiRequest('/api/admin/home-config'),
  });

  useEffect(() => {
    if (homeConfig?.storySection) {
      setSectionMeta(structuredClone(homeConfig.storySection));
    }
  }, [homeConfig]);

  const saveMetaMutation = useMutation({
    mutationFn: (payload) =>
      apiRequest('/api/admin/home-config/story-section', { method: 'PUT', body: payload }),
    onSuccess: (updated) => {
      qc.setQueryData(['home-config'], (old) => ({ ...old, storySection: updated }));
      toast.success('Story section settings saved');
    },
    onError: (err) => toast.error(err.message),
  });

  const saveMutation = useMutation({
    mutationFn: (item) =>
      item._id
        ? apiRequest(`/api/admin/stories/${item._id}`, { method: 'PUT', body: item })
        : apiRequest('/api/admin/stories', { method: 'POST', body: item }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['stories'] });
      setEditing(null);
      toast.success('Story item saved');
    },
    onError: (err) => toast.error(err.message),
  });

  const reorderMutation = useMutation({
    mutationFn: (orderedIds) =>
      apiRequest('/api/admin/stories/reorder', { method: 'PATCH', body: { orderedIds } }),
    onSuccess: (updated) => {
      qc.setQueryData(['stories'], updated);
      toast.success('Gallery order updated');
    },
    onError: (err) => toast.error(err.message),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => apiRequest(`/api/admin/stories/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['stories'] });
      setDeleteTarget(null);
      toast.success('Story item deleted');
    },
    onError: (err) => toast.error(err.message),
  });

  if (isLoading) return <div className="py-12 text-center text-sm text-slate-500">Loading story items...</div>;

  const tabs = sectionMeta?.filterTabs || ['All', 'Char Dham', 'Do Dham', 'Kedarnath', 'Badrinath', 'Gangotri', 'Yamunotri'];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Our Story For Chardham</h1>
          <p className="text-sm text-slate-500">Manage gallery photos & videos with category filter tabs</p>
        </div>
        <button type="button" className="btn-primary" onClick={() => setEditing({ ...emptyStory })}>
          <Plus className="h-4 w-4" /> Add Story Item
        </button>
      </div>

      {sectionMeta && (
        <div className="card space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">Section Header & Filter Tabs</h2>
            <button
              type="button"
              disabled={saveMetaMutation.isPending}
              className="btn-secondary py-1.5 text-xs"
              onClick={() => saveMetaMutation.mutate(sectionMeta)}
            >
              <Save className="h-3.5 w-3.5" /> Save Header
            </button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="label">Heading</label>
              <input
                className="input-field"
                value={sectionMeta.heading || ''}
                onChange={(e) => setSectionMeta({ ...sectionMeta, heading: e.target.value })}
              />
            </div>
            <div>
              <label className="label">Filter Tabs (comma-separated)</label>
              <input
                className="input-field"
                value={(sectionMeta.filterTabs || []).join(', ')}
                onChange={(e) =>
                  setSectionMeta({
                    ...sectionMeta,
                    filterTabs: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                  })
                }
              />
            </div>
          </div>
          <div>
            <label className="label">Subheading</label>
            <input
              className="input-field"
              value={sectionMeta.subheading || ''}
              onChange={(e) => setSectionMeta({ ...sectionMeta, subheading: e.target.value })}
            />
          </div>
        </div>
      )}

      <SortableList
        items={items}
        onReorder={(next) => reorderMutation.mutate(next.map((i) => i._id))}
        renderItem={(item) => (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="h-12 w-16 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
                {item.mediaType === 'image' && item.mediaUrl && (
                  <img
                    src={resolveMediaUrl(item.mediaUrl)}
                    alt={item.caption}
                    className="h-full w-full object-cover"
                    onError={(e) => (e.currentTarget.style.display = 'none')}
                  />
                )}
                {item.mediaType === 'video' && (
                  <div className="flex h-full w-full items-center justify-center bg-slate-900 text-[10px] font-semibold text-white">
                    VIDEO
                  </div>
                )}
              </div>
              <div>
                <p className="font-semibold text-slate-900">{item.caption || '(No caption)'}</p>
                <p className="text-xs text-slate-500">
                  {item.category} • {item.mediaType.toUpperCase()} {!item.isActive && '• Hidden'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                className="btn-secondary py-1.5 text-xs"
                onClick={() => setEditing(structuredClone(item))}
              >
                <Pencil className="h-3.5 w-3.5" /> Edit
              </button>
              <button
                type="button"
                className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                onClick={() => setDeleteTarget(item)}
              >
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
              <h2 className="text-base font-semibold text-slate-900">
                {editing._id ? 'Edit Story Item' : 'New Story Item'}
              </h2>
              <button type="button" onClick={() => setEditing(null)} className="text-slate-400 hover:text-slate-700">
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-4 p-5">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="label">Media Type</label>
                  <select
                    className="input-field"
                    value={editing.mediaType}
                    onChange={(e) => setEditing({ ...editing, mediaType: e.target.value })}
                  >
                    <option value="image">Image</option>
                    <option value="video">Video</option>
                  </select>
                </div>
                <div>
                  <label className="label">Category</label>
                  <select
                    className="input-field"
                    value={editing.category}
                    onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                  >
                    {tabs.filter((t) => t !== 'All').map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
              </div>

              {editing.mediaType === 'video' ? (
                <>
                  <VideoUploader
                    label="Story Video"
                    value={editing.mediaUrl}
                    onChange={(url) => setEditing({ ...editing, mediaUrl: url })}
                  />
                  <ImageUploader
                    label="Video Poster"
                    value={editing.posterUrl}
                    onChange={(url) => setEditing({ ...editing, posterUrl: url })}
                  />
                </>
              ) : (
                <ImageUploader
                  label="Story Photo"
                  value={editing.mediaUrl}
                  onChange={(url) => setEditing({ ...editing, mediaUrl: url })}
                />
              )}

              <div>
                <label className="label">Caption</label>
                <input
                  className="input-field"
                  value={editing.caption || ''}
                  onChange={(e) => setEditing({ ...editing, caption: e.target.value })}
                />
              </div>

              <Switch
                label="Active on Home Page"
                checked={editing.isActive}
                onChange={(val) => setEditing({ ...editing, isActive: val })}
              />
            </div>
            <div className="flex justify-end gap-2 border-t border-slate-200 px-5 py-3">
              <button type="button" className="btn-secondary" onClick={() => setEditing(null)}>
                Cancel
              </button>
              <button
                type="button"
                disabled={saveMutation.isPending}
                className="btn-primary"
                onClick={() => saveMutation.mutate(editing)}
              >
                {saveMutation.isPending ? 'Saving...' : 'Save Item'}
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Story Item"
        message="Remove this item from Our Story gallery?"
        loading={deleteMutation.isPending}
        onConfirm={() => deleteMutation.mutate(deleteTarget._id)}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
