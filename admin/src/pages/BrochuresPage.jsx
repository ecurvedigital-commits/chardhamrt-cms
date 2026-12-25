import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { FileDown, FileText, Pencil, Plus, Trash2, Upload, X } from 'lucide-react';
import { apiRequest, resolveMediaUrl, uploadMediaFile } from '../api/client.js';
import { useToast } from '../context/ToastContext.jsx';
import Switch from '../components/ui/Switch.jsx';
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx';
import SortableList from '../components/ui/SortableList.jsx';

const CATEGORIES = [
  'Char Dham & Do Dham',
  'Helicopter Packages',
  'Uttarakhand Tours',
  'Divine UP Tours',
  'International & South India',
];

const TRIP_PRESETS = [
  { label: 'Char Dham Package (English)', routePath: '/chardham_english.html', category: 'Char Dham & Do Dham', duration: '9 Nights / 10 Days' },
  { label: 'Char Dham Package (Hindi)', routePath: '/chardham.html', category: 'Char Dham & Do Dham', duration: '9 Nights / 10 Days' },
  { label: 'Char Dham Package (Gujarati)', routePath: '/gujrati.html', category: 'Char Dham & Do Dham', duration: '9 Nights / 10 Days' },
  { label: 'Char Dham Package (10 Days)', routePath: '/chardham_10days.html', category: 'Char Dham & Do Dham', duration: '10 Days' },
  { label: 'Complete Char Dham Yatra', routePath: '/complete_chardham.html', category: 'Char Dham & Do Dham', duration: 'Full Circuit' },
  { label: 'Char Dham Family Yatra', routePath: '/family_yartra.html', category: 'Char Dham & Do Dham', duration: 'Family Package' },
  { label: 'Do Dham (Kedarnath & Badrinath)', routePath: '/keder_badri.html', category: 'Char Dham & Do Dham', duration: 'Do Dham' },
  { label: 'Do Dham (Gangotri & Yamunotri)', routePath: '/gangotri_yamnotri.html', category: 'Char Dham & Do Dham', duration: 'Do Dham' },
  { label: 'Do Dham (Kedarnath & Gangotri)', routePath: '/keder_gangotri.html', category: 'Char Dham & Do Dham', duration: 'Do Dham' },
  { label: 'Kedarnath Yatra Package', routePath: '/kedernath.html', category: 'Char Dham & Do Dham', duration: 'Ek Dham' },
  { label: 'Badrinath Yatra Package', routePath: '/badrinath.html', category: 'Char Dham & Do Dham', duration: 'Ek Dham' },
  { label: 'Gangotri Yatra Package', routePath: '/gangotri.html', category: 'Char Dham & Do Dham', duration: 'Ek Dham' },
  { label: 'Yamunotri Yatra Package', routePath: '/yamunotri.html', category: 'Char Dham & Do Dham', duration: 'Ek Dham' },
  { label: 'Char Dham By Helicopter', routePath: '/chardham_heli.html', category: 'Helicopter Packages', duration: 'Helicopter Tour' },
  { label: 'Do Dham By Helicopter', routePath: '/dodham_heli.html', category: 'Helicopter Packages', duration: 'Helicopter Tour' },
  { label: 'Nainital & Jim Corbett', routePath: '/nanital_corbet.html', category: 'Uttarakhand Tours', duration: 'Uttarakhand' },
  { label: 'Nainital 7 Days Package', routePath: '/nainital_7days.html', category: 'Uttarakhand Tours', duration: '7 Days' },
  { label: 'Aadi Kailash Yatra', routePath: '/aadi_kelash.html', category: 'Uttarakhand Tours', duration: 'Uttarakhand' },
  { label: 'Mussoorie Tour Package', routePath: '/mussorie.html', category: 'Uttarakhand Tours', duration: 'Uttarakhand' },
  { label: 'Tungnath & Kartik Swami', routePath: '/tungnath.html', category: 'Uttarakhand Tours', duration: 'Uttarakhand' },
  { label: 'Ayodhya Dham Yatra', routePath: '/ayodhya.html', category: 'Divine UP Tours', duration: 'Uttar Pradesh' },
  { label: 'Kashi (Varanasi) Yatra', routePath: '/varanshi.html', category: 'Divine UP Tours', duration: 'Uttar Pradesh' },
  { label: 'Dubai Tour Package', routePath: '/dubai.html', category: 'International & South India', duration: 'International' },
  { label: 'Nepal Tour Package', routePath: '/nepal.html', category: 'International & South India', duration: 'International' },
  { label: 'South India Tour Package', routePath: '/south.html', category: 'International & South India', duration: 'South India' },
];

const EMPTY_FORM = {
  title: '',
  category: CATEGORIES[0],
  duration: '',
  routePath: '',
  pdfUrl: '',
  originalName: '',
  fileSize: 0,
  sortOrder: 0,
  isActive: true,
};

function formatFileSize(bytes) {
  if (!bytes) return '';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function BrochuresPage() {
  const toast = useToast();
  const queryClient = useQueryClient();

  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [customCategoryMode, setCustomCategoryMode] = useState(false);
  const [customCategory, setCustomCategory] = useState('');
  const [uploading, setUploading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const { data: items = [], isLoading } = useQuery({
    queryKey: ['brochures'],
    queryFn: () => apiRequest('/api/admin/brochures'),
  });

  const allCategories = useMemo(() => {
    const seen = new Set(CATEGORIES);
    const merged = [...CATEGORIES];
    for (const item of items) {
      if (item.category && !seen.has(item.category)) {
        seen.add(item.category);
        merged.push(item.category);
      }
    }
    return merged;
  }, [items]);

  const saveMutation = useMutation({
    mutationFn: ({ id, payload }) =>
      apiRequest(id ? `/api/admin/brochures/${id}` : '/api/admin/brochures', {
        method: id ? 'PUT' : 'POST',
        body: payload,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['brochures'] });
      toast.success(editing ? 'Itinerary brochure updated!' : 'Itinerary brochure added!');
      closeForm();
    },
    onError: (err) => {
      toast.error(err.errors?.[0]?.message || err.message || 'Could not save brochure');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => apiRequest(`/api/admin/brochures/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['brochures'] });
      toast.success('Brochure deleted');
      setDeleteTarget(null);
    },
    onError: (err) => toast.error(err.message || 'Delete failed'),
  });

  const reorderMutation = useMutation({
    mutationFn: (orderedIds) =>
      apiRequest('/api/admin/brochures/reorder', { method: 'PATCH', body: { orderedIds } }),
    onSuccess: (updated) => {
      queryClient.setQueryData(['brochures'], updated);
      toast.success('Brochure order updated');
    },
    onError: (err) => toast.error(err.message || 'Could not reorder brochures'),
  });

  const groupedItems = useMemo(() => {
    const groups = new Map();
    for (const item of items) {
      const cat = item.category || CATEGORIES[0];
      if (!groups.has(cat)) groups.set(cat, []);
      groups.get(cat).push(item);
    }
    return Array.from(groups.entries()).map(([category, groupItems]) => ({
      category,
      items: groupItems,
    }));
  }, [items]);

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
      title: item.title || '',
      category: item.category || CATEGORIES[0],
      duration: item.duration || '',
      routePath: item.routePath || '',
      pdfUrl: item.pdfUrl || '',
      originalName: item.originalName || '',
      fileSize: item.fileSize || 0,
      sortOrder: item.sortOrder || 0,
      isActive: item.isActive ?? true,
    });
  };

  const closeForm = () => {
    setEditing(null);
    setCustomCategoryMode(false);
    setCustomCategory('');
    setForm(EMPTY_FORM);
  };

  const handlePreset = (routePath) => {
    const preset = TRIP_PRESETS.find((p) => p.routePath === routePath);
    if (!preset) {
      setForm((prev) => ({ ...prev, routePath }));
      return;
    }
    setForm((prev) => ({
      ...prev,
      routePath: preset.routePath,
      title: prev.title || preset.label,
      category: preset.category,
      duration: prev.duration || preset.duration,
    }));
  };

  const handlePdfUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      toast.error('Please select a PDF file (.pdf).');
      return;
    }
    setUploading(true);
    try {
      const uploaded = await uploadMediaFile(file);
      setForm((prev) => ({
        ...prev,
        pdfUrl: uploaded.url,
        originalName: uploaded.originalName || file.name,
        fileSize: uploaded.size || file.size,
      }));
      toast.success('PDF uploaded! Click Save to publish it on the website.');
    } catch (err) {
      toast.error(err.message || 'PDF upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmedTitle = form.title.trim();
    if (!trimmedTitle) {
      toast.error('Title is required');
      return;
    }

    const finalCategory = customCategoryMode ? customCategory.trim() : form.category.trim();
    if (!finalCategory) {
      toast.error('Please enter a category name');
      return;
    }

    const duplicate = items.find(
      (item) =>
        item._id !== editing?._id &&
        item.title.trim().toLowerCase() === trimmedTitle.toLowerCase()
    );
    if (duplicate) {
      toast.error(
        `An itinerary named "${duplicate.title}" already exists. Please edit it or use a different name.`
      );
      return;
    }

    saveMutation.mutate({
      id: editing?._id,
      payload: {
        ...form,
        title: trimmedTitle,
        category: finalCategory,
        sortOrder: Number(form.sortOrder) || 0,
        fileSize: Number(form.fileSize) || 0,
      },
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Itinerary Brochures</h1>
          <p className="mt-1 text-sm text-slate-500">
            Upload PDF itineraries for each trip. They appear in the website&apos;s{' '}
            <strong>Download Brochure</strong> menu.
          </p>
        </div>
        <button type="button" onClick={openNew} className="btn-primary">
          <Plus className="h-4 w-4" />
          Add Brochure
        </button>
      </div>

      {/* Add / Edit Form */}
      <form onSubmit={handleSubmit} className="card space-y-5">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h2 className="text-base font-semibold text-slate-900">
            {editing ? `Edit: ${editing.title}` : 'Upload New Trip Itinerary Brochure'}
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
            <label className="label">Link to Existing Trip Page (optional)</label>
            <select
              className="input-field"
              value={form.routePath}
              onChange={(e) => handlePreset(e.target.value)}
            >
              <option value="">-- Select a trip page (or add custom) --</option>
              {TRIP_PRESETS.map((p) => (
                <option key={p.routePath} value={p.routePath}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between gap-2">
              <label className="label !mb-0">Category *</label>
              <button
                type="button"
                onClick={() => {
                  setCustomCategoryMode((prev) => !prev);
                  setCustomCategory('');
                }}
                className="text-xs font-semibold text-saffron-600 hover:underline"
              >
                {customCategoryMode ? 'Use existing category' : '+ New custom category'}
              </button>
            </div>
            {customCategoryMode ? (
              <input
                type="text"
                required
                className="input-field"
                placeholder="e.g. Senior Citizen Special"
                value={customCategory}
                onChange={(e) => setCustomCategory(e.target.value)}
              />
            ) : (
              <select
                className="input-field"
                value={form.category}
                onChange={(e) => setForm((prev) => ({ ...prev, category: e.target.value }))}
              >
                {allCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div>
            <label className="label">Itinerary Title *</label>
            <input
              type="text"
              required
              className="input-field"
              placeholder="e.g. Char Dham Package (English)"
              value={form.title}
              onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
            />
          </div>

          <div>
            <label className="label">Duration / Tag</label>
            <input
              type="text"
              className="input-field"
              placeholder="e.g. 9 Nights / 10 Days"
              value={form.duration}
              onChange={(e) => setForm((prev) => ({ ...prev, duration: e.target.value }))}
            />
          </div>
        </div>

        {/* PDF Upload */}
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-red-100 text-red-600">
                <FileText className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-800 truncate">
                  {form.pdfUrl
                    ? form.originalName || 'Uploaded Itinerary PDF'
                    : 'No PDF uploaded yet'}
                </p>
                <p className="text-xs text-slate-500">
                  {form.pdfUrl
                    ? `PDF ready (${formatFileSize(form.fileSize) || 'saved'})`
                    : 'Upload a .pdf brochure file (max 25 MB)'}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {form.pdfUrl && (
                <>
                  <a
                    href={resolveMediaUrl(form.pdfUrl)}
                    target="_blank"
                    rel="noreferrer"
                    className="btn-secondary py-1.5 text-xs"
                  >
                    <FileDown className="h-3.5 w-3.5" />
                    Preview PDF
                  </a>
                  <button
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({ ...prev, pdfUrl: '', originalName: '', fileSize: 0 }))
                    }
                    className="btn-secondary py-1.5 text-xs text-red-600"
                  >
                    Remove
                  </button>
                </>
              )}
              <label className="btn-primary cursor-pointer py-1.5 text-xs">
                <Upload className="h-3.5 w-3.5" />
                {uploading ? 'Uploading...' : form.pdfUrl ? 'Replace PDF' : 'Upload PDF'}
                <input
                  type="file"
                  accept="application/pdf,.pdf"
                  className="hidden"
                  disabled={uploading}
                  onChange={handlePdfUpload}
                />
              </label>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <Switch
                checked={form.isActive}
                onChange={(val) => setForm((prev) => ({ ...prev, isActive: val }))}
              />
              <span className="text-sm text-slate-700">Visible on website</span>
            </div>
            <div className="flex items-center gap-2">
              <label className="text-xs font-medium text-slate-500">Order</label>
              <input
                type="number"
                className="input-field !w-20 py-1 text-xs"
                value={form.sortOrder}
                onChange={(e) => setForm((prev) => ({ ...prev, sortOrder: e.target.value }))}
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            {editing && (
              <button type="button" onClick={closeForm} className="btn-secondary">
                Cancel
              </button>
            )}
            <button
              type="submit"
              disabled={saveMutation.isPending || uploading}
              className="btn-primary"
            >
              {saveMutation.isPending
                ? 'Saving...'
                : editing
                ? 'Save Changes'
                : 'Save Brochure'}
            </button>
          </div>
        </div>
      </form>

      {/* Existing Brochures List */}
      <div className="card">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              All Trip Brochures ({items.length})
            </h2>
            <p className="text-xs text-slate-500">
              Drag the handle or use the arrows to reorder itineraries within each category.
            </p>
          </div>
          <p className="text-xs text-slate-500">
            {items.filter((i) => i.pdfUrl).length} PDF uploaded ·{' '}
            {items.filter((i) => !i.pdfUrl).length} waiting for PDF
          </p>
        </div>

        {isLoading ? (
          <p className="text-sm text-slate-500">Loading brochures...</p>
        ) : items.length === 0 ? (
          <p className="py-8 text-center text-sm text-slate-500">
            No brochures yet. Use the form above to add your first trip itinerary PDF.
          </p>
        ) : (
          <div className="space-y-6">
            {groupedItems.map((group) => (
              <div key={group.category} className="space-y-2">
                <div className="flex items-center justify-between border-b border-slate-100 pb-1.5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-saffron-700">
                    {group.category} ({group.items.length})
                  </h3>
                </div>
                <SortableList
                  items={group.items}
                  onReorder={(next) => reorderMutation.mutate(next.map((i) => i._id))}
                  renderItem={(item) => (
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-semibold text-slate-900">{item.title}</p>
                          {item.pdfUrl ? (
                            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                              PDF Ready
                            </span>
                          ) : (
                            <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-700">
                              No PDF yet
                            </span>
                          )}
                          {!item.isActive && (
                            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500">
                              Hidden
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-xs text-slate-500">
                          {item.duration || 'Itinerary'}
                          {item.pdfUrl
                            ? ` · PDF: ${item.originalName || 'uploaded.pdf'} ${
                                item.fileSize ? `(${formatFileSize(item.fileSize)})` : ''
                              }`
                            : ' · Click Upload PDF to attach brochure'}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        {item.pdfUrl && (
                          <a
                            href={resolveMediaUrl(item.pdfUrl)}
                            target="_blank"
                            rel="noreferrer"
                            className="btn-secondary py-1.5 text-xs"
                          >
                            <FileDown className="h-3.5 w-3.5" />
                            View PDF
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            openEdit(item);
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className={
                            item.pdfUrl ? 'btn-secondary py-1.5 text-xs' : 'btn-primary py-1.5 text-xs'
                          }
                        >
                          {item.pdfUrl ? (
                            <>
                              <Pencil className="h-3.5 w-3.5" />
                              Edit
                            </>
                          ) : (
                            <>
                              <Upload className="h-3.5 w-3.5" />
                              Upload PDF
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(item)}
                          className="rounded-lg p-2 text-red-500 hover:bg-red-50"
                          aria-label="Delete brochure"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  )}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Brochure?"
        message={`This will remove "${deleteTarget?.title || ''}" and its uploaded PDF file.`}
        confirmLabel="Delete"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => deleteMutation.mutate(deleteTarget._id)}
      />
    </div>
  );
}
