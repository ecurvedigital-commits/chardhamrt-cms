import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Image as ImageIcon, Pencil, Plus, Trash2, Video, X } from 'lucide-react';
import { apiRequest, resolveMediaUrl } from '../api/client.js';
import { useToast } from '../context/ToastContext.jsx';
import SortableList from '../components/ui/SortableList.jsx';
import ImageUploader from '../components/ui/ImageUploader.jsx';
import VideoUploader from '../components/ui/VideoUploader.jsx';
import Switch from '../components/ui/Switch.jsx';
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx';

const CATEGORY_PRESETS = [
  'Char Dham',
  'Kedarnath',
  'Badrinath',
  'Gangotri',
  'Yamunotri',
  'Do Dham',
  'Helicopter',
  'Uttarakhand',
  'Divine UP',
  'International',
];

const EMPTY_FORM = {
  mediaType: 'image',
  mediaUrl: '',
  posterUrl: '',
  caption: '',
  category: '',
  isActive: true,
};

export default function GalleryPage() {
  const toast = useToast();
  const qc = useQueryClient();

  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [customCategoryMode, setCustomCategoryMode] = useState(false);
  const [customCategory, setCustomCategory] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [typeFilter, setTypeFilter] = useState('all');

  const { data: items = [], isLoading } = useQuery({
    queryKey: ['gallery'],
    queryFn: () => apiRequest('/api/admin/gallery'),
  });

  const allCategories = useMemo(() => {
    const seen = new Set(CATEGORY_PRESETS);
    const merged = [...CATEGORY_PRESETS];
    for (const item of items) {
      if (item.category && !seen.has(item.category)) {
        seen.add(item.category);
        merged.push(item.category);
      }
    }
    return merged;
  }, [items]);

  const photoCount = useMemo(
    () => items.filter((item) => item.mediaType === 'image').length,
    [items]
  );
  const videoCount = useMemo(
    () => items.filter((item) => item.mediaType === 'video').length,
    [items]
  );

  const visibleItems = useMemo(() => {
    if (typeFilter === 'all') return items;
    return items.filter((item) => item.mediaType === typeFilter);
  }, [items, typeFilter]);

  const saveMutation = useMutation({
    mutationFn: ({ id, payload }) =>
      apiRequest(id ? `/api/admin/gallery/${id}` : '/api/admin/gallery', {
        method: id ? 'PUT' : 'POST',
        body: payload,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['gallery'] });
      toast.success(editing ? 'Gallery item updated!' : 'Added to gallery!');
      closeForm();
    },
    onError: (err) => {
      toast.error(err.errors?.[0]?.message || err.message || 'Could not save gallery item');
    },
  });

  const reorderMutation = useMutation({
    mutationFn: (orderedIds) =>
      apiRequest('/api/admin/gallery/reorder', { method: 'PATCH', body: { orderedIds } }),
    onSuccess: (updated) => {
      qc.setQueryData(['gallery'], updated);
      toast.success('Gallery order updated');
    },
    onError: (err) => toast.error(err.message || 'Could not reorder gallery'),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => apiRequest(`/api/admin/gallery/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['gallery'] });
      toast.success('Gallery item deleted');
      setDeleteTarget(null);
    },
    onError: (err) => toast.error(err.message || 'Delete failed'),
  });

  const openNew = () => {
    setEditing(null);
    setCustomCategoryMode(false);
    setCustomCategory('');
    setForm(EMPTY_FORM);
  };

  const openEdit = (item) => {
    setEditing(item);
    setCustomCategoryMode(false);
    setCustomCategory('');
    setForm({
      mediaType: item.mediaType || 'image',
      mediaUrl: item.mediaUrl || '',
      posterUrl: item.posterUrl || '',
      caption: item.caption || '',
      category: item.category || '',
      isActive: item.isActive ?? true,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const closeForm = () => {
    setEditing(null);
    setCustomCategoryMode(false);
    setCustomCategory('');
    setForm(EMPTY_FORM);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.mediaUrl.trim()) {
      toast.error(
        form.mediaType === 'video' ? 'Please upload a video first.' : 'Please upload a photo first.'
      );
      return;
    }

    const finalCategory = customCategoryMode ? customCategory.trim() : form.category.trim();

    saveMutation.mutate({
      id: editing?._id,
      payload: {
        mediaType: form.mediaType,
        mediaUrl: form.mediaUrl.trim(),
        posterUrl: form.mediaType === 'video' ? form.posterUrl.trim() : '',
        caption: form.caption.trim(),
        category: finalCategory,
        isActive: form.isActive,
      },
    });
  };

  const renderItemRow = (item) => (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <div className="relative h-14 w-20 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
          {item.mediaType === 'video' ? (
            item.posterUrl ? (
              <img
                src={resolveMediaUrl(item.posterUrl)}
                alt={item.caption || 'Gallery video'}
                className="h-full w-full object-cover"
              />
            ) : (
              <video
                src={resolveMediaUrl(item.mediaUrl)}
                className="h-full w-full object-cover"
                muted
                preload="metadata"
              />
            )
          ) : (
            <img
              src={resolveMediaUrl(item.mediaUrl)}
              alt={item.caption || 'Gallery photo'}
              className="h-full w-full object-cover"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
          )}
          {item.mediaType === 'video' && (
            <span className="absolute bottom-1 right-1 inline-flex items-center gap-0.5 rounded bg-slate-900/80 px-1.5 py-0.5 text-[10px] font-semibold text-white">
              <Video className="h-2.5 w-2.5" /> Video
            </span>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="truncate font-semibold text-slate-900">
              {item.caption || (item.mediaType === 'video' ? 'Gallery Video' : 'Gallery Photo')}
            </p>
            <span
              className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                item.mediaType === 'video'
                  ? 'bg-purple-50 text-purple-700'
                  : 'bg-sky-50 text-sky-700'
              }`}
            >
              {item.mediaType === 'video' ? 'Video' : 'Photo'}
            </span>
            {item.category && (
              <span className="rounded-full bg-saffron-50 px-2 py-0.5 text-[11px] font-medium text-saffron-700">
                {item.category}
              </span>
            )}
            {!item.isActive && (
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500">
                Hidden
              </span>
            )}
          </div>
          <p className="mt-0.5 truncate text-xs text-slate-500">
            {item.caption ? 'Caption added' : 'No caption (optional)'}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => openEdit(item)}
          className="btn-secondary py-1.5 text-xs"
        >
          <Pencil className="h-3.5 w-3.5" />
          Edit
        </button>
        <button
          type="button"
          onClick={() => setDeleteTarget(item)}
          className="rounded-lg p-2 text-red-500 hover:bg-red-50"
          aria-label="Delete gallery item"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Gallery</h1>
          <p className="mt-1 text-sm text-slate-500">
            Upload photos &amp; videos from your computer for the website&apos;s{' '}
            <strong>Gallery</strong> page. Descriptions and categories are optional.
          </p>
        </div>
        <button type="button" onClick={openNew} className="btn-primary">
          <Plus className="h-4 w-4" />
          Add Media
        </button>
      </div>

      {/* Add / Edit Form */}
      <form onSubmit={handleSubmit} className="card space-y-5">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h2 className="text-base font-semibold text-slate-900">
            {editing ? 'Edit Gallery Item' : 'Upload Photo or Video'}
          </h2>
          {editing && (
            <button
              type="button"
              onClick={closeForm}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="label">Media Type</label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() =>
                  setForm((prev) => ({
                    ...prev,
                    mediaType: 'image',
                    ...(prev.mediaType !== 'image' ? { mediaUrl: '', posterUrl: '' } : {}),
                  }))
                }
                className={`flex flex-1 items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition ${
                  form.mediaType === 'image'
                    ? 'border-saffron-500 bg-saffron-50 text-saffron-700'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                <ImageIcon className="h-4 w-4" /> Photo
              </button>
              <button
                type="button"
                onClick={() =>
                  setForm((prev) => ({
                    ...prev,
                    mediaType: 'video',
                    ...(prev.mediaType !== 'video' ? { mediaUrl: '', posterUrl: '' } : {}),
                  }))
                }
                className={`flex flex-1 items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition ${
                  form.mediaType === 'video'
                    ? 'border-saffron-500 bg-saffron-50 text-saffron-700'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Video className="h-4 w-4" /> Video
              </button>
            </div>
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between gap-2">
              <label className="label !mb-0">Category (optional)</label>
              <button
                type="button"
                onClick={() => {
                  setCustomCategoryMode((prev) => !prev);
                  setCustomCategory('');
                }}
                className="text-xs font-semibold text-saffron-600 hover:underline"
              >
                {customCategoryMode ? 'Use list' : '+ Custom category'}
              </button>
            </div>
            {customCategoryMode ? (
              <input
                type="text"
                className="input-field"
                placeholder="e.g. Senior Citizen Group"
                value={customCategory}
                onChange={(e) => setCustomCategory(e.target.value)}
              />
            ) : (
              <select
                className="input-field"
                value={form.category}
                onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value }))}
              >
                <option value="">-- No category (General) --</option>
                {allCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>

        {form.mediaType === 'video' ? (
          <div className="space-y-4">
            <VideoUploader
              label="Upload Video from Computer *"
              value={form.mediaUrl}
              onChange={(url) => setForm((prev) => ({ ...prev, mediaUrl: url }))}
            />
            <ImageUploader
              label="Video Thumbnail / Poster (optional)"
              value={form.posterUrl}
              onChange={(url) => setForm((prev) => ({ ...prev, posterUrl: url }))}
              helpText="Optional preview image shown before visitors play the video."
            />
          </div>
        ) : (
          <ImageUploader
            label="Upload Photo from Computer *"
            value={form.mediaUrl}
            onChange={(url) => setForm((prev) => ({ ...prev, mediaUrl: url }))}
            helpText="JPG, PNG, WebP or SVG — max 5 MB."
          />
        )}

        <div>
          <label className="label">Caption / Description (optional)</label>
          <textarea
            rows={2}
            maxLength={500}
            className="input-field"
            placeholder="Write something about this photo or video (leave blank if not needed)..."
            value={form.caption}
            onChange={(e) => setForm((prev) => ({ ...prev, caption: e.target.value }))}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <div className="flex items-center gap-2">
            <Switch
              checked={form.isActive}
              onChange={(val) => setForm((prev) => ({ ...prev, isActive: val }))}
            />
            <span className="text-sm text-slate-700">Visible on website</span>
          </div>

          <div className="flex items-center gap-2">
            {editing && (
              <button type="button" onClick={closeForm} className="btn-secondary">
                Cancel
              </button>
            )}
            <button
              type="submit"
              disabled={saveMutation.isPending}
              className="btn-primary"
            >
              {saveMutation.isPending
                ? 'Saving...'
                : editing
                ? 'Save Changes'
                : 'Add to Gallery'}
            </button>
          </div>
        </div>
      </form>

      {/* Gallery Items List */}
      <div className="card">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              All Gallery Media ({items.length})
            </h2>
            <p className="text-xs text-slate-500">
              {typeFilter === 'all'
                ? 'Drag the handle or use arrows to reorder items on the website.'
                : 'Switch to "All" filter to drag and reorder items.'}
            </p>
          </div>

          <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
            {[
              { id: 'all', label: `All (${items.length})` },
              { id: 'image', label: `Photos (${photoCount})` },
              { id: 'video', label: `Videos (${videoCount})` },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setTypeFilter(tab.id)}
                className={`rounded-md px-3 py-1 text-xs font-medium transition ${
                  typeFilter === tab.id
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <p className="py-8 text-center text-sm text-slate-500">Loading gallery...</p>
        ) : visibleItems.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">
            No {typeFilter === 'image' ? 'photos' : typeFilter === 'video' ? 'videos' : 'media'}{' '}
            yet. Use the form above to upload from your computer.
          </p>
        ) : typeFilter === 'all' ? (
          <SortableList
            items={items}
            onReorder={(next) => reorderMutation.mutate(next.map((i) => i._id))}
            renderItem={renderItemRow}
          />
        ) : (
          <div className="space-y-2">
            {visibleItems.map((item) => (
              <div
                key={item._id}
                className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm"
              >
                {renderItemRow(item)}
              </div>
            ))}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Gallery Item?"
        message="This will remove the photo or video from the website gallery and delete its uploaded file."
        confirmLabel="Delete"
        loading={deleteMutation.isPending}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => deleteMutation.mutate(deleteTarget._id)}
      />
    </div>
  );
}
