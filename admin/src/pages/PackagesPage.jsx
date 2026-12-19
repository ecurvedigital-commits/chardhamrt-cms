import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Pencil, Trash2, X, Save } from 'lucide-react';
import { apiRequest, resolveMediaUrl } from '../api/client.js';
import { useToast } from '../context/ToastContext.jsx';
import SortableList from '../components/ui/SortableList.jsx';
import ImageUploader from '../components/ui/ImageUploader.jsx';
import Switch from '../components/ui/Switch.jsx';
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx';

const CATEGORIES = [
  'Kedarnath & Badrinath',
  'Gangotri & Yamunotri',
  'Complete Char Dham',
  'Helicopter',
  'Uttarakhand',
  'UP',
  'International',
];

const BADGES = ['', 'Popular', 'Special', 'Premium', 'Complete Yatra'];

const emptyPackage = {
  title: '',
  slug: '',
  category: 'Complete Char Dham',
  shortDescription: '',
  image: '',
  badge: 'Popular',
  duration: { days: 5, nights: 4 },
  year: 2026,
  location: 'Haridwar',
  codeBadge: '',
  pageLink: '',
  featuredOnHome: true,
  showInGrid: true,
  isActive: true,
};

export default function PackagesPage() {
  const toast = useToast();
  const qc = useQueryClient();

  const [drawerPkg, setDrawerPkg] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [sectionMeta, setSectionMeta] = useState(null);

  const { data: packages = [], isLoading } = useQuery({
    queryKey: ['packages'],
    queryFn: () => apiRequest('/api/admin/packages'),
  });

  const { data: homeConfig } = useQuery({
    queryKey: ['home-config'],
    queryFn: () => apiRequest('/api/admin/home-config'),
  });

  useEffect(() => {
    if (homeConfig?.packagesSection) {
      setSectionMeta(structuredClone(homeConfig.packagesSection));
    }
  }, [homeConfig]);

  const saveSectionMutation = useMutation({
    mutationFn: (payload) =>
      apiRequest('/api/admin/home-config/packages-section', { method: 'PUT', body: payload }),
    onSuccess: (updated) => {
      qc.setQueryData(['home-config'], (old) => ({ ...old, packagesSection: updated }));
      toast.success('Packages section settings saved');
    },
    onError: (err) => toast.error(err.message),
  });

  const savePkgMutation = useMutation({
    mutationFn: (pkg) =>
      pkg._id
        ? apiRequest(`/api/admin/packages/${pkg._id}`, { method: 'PUT', body: pkg })
        : apiRequest('/api/admin/packages', { method: 'POST', body: pkg }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['packages'] });
      setDrawerPkg(null);
      toast.success('Package saved');
    },
    onError: (err) => toast.error(err.message),
  });

  const reorderMutation = useMutation({
    mutationFn: (orderedIds) =>
      apiRequest('/api/admin/packages/reorder', { method: 'PATCH', body: { orderedIds } }),
    onSuccess: (updated) => {
      qc.setQueryData(['packages'], updated);
      toast.success('Package order updated');
    },
    onError: (err) => toast.error(err.message),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => apiRequest(`/api/admin/packages/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['packages'] });
      setDeleteTarget(null);
      toast.success('Package deleted');
    },
    onError: (err) => toast.error(err.message),
  });

  const autoSlug = (title) =>
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

  if (isLoading) return <div className="py-12 text-center text-sm text-slate-500">Loading packages...</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Packages</h1>
          <p className="text-sm text-slate-500">
            Manage Yatra packages, drag to reorder, and configure section headings
          </p>
        </div>
        <button type="button" className="btn-primary" onClick={() => setDrawerPkg({ ...emptyPackage })}>
          <Plus className="h-4 w-4" /> Add Package
        </button>
      </div>

      {sectionMeta && (
        <div className="card space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">Packages Section & 2026 Grid Settings</h2>
            <button
              type="button"
              disabled={saveSectionMutation.isPending}
              className="btn-secondary py-1.5 text-xs"
              onClick={() => saveSectionMutation.mutate(sectionMeta)}
            >
              <Save className="h-3.5 w-3.5" />
              {saveSectionMutation.isPending ? 'Saving...' : 'Save Section Settings'}
            </button>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="label">Eyebrow</label>
              <input
                className="input-field"
                value={sectionMeta.eyebrow || ''}
                onChange={(e) => setSectionMeta({ ...sectionMeta, eyebrow: e.target.value })}
              />
            </div>
            <div>
              <label className="label">Heading</label>
              <input
                className="input-field"
                value={sectionMeta.heading || ''}
                onChange={(e) => setSectionMeta({ ...sectionMeta, heading: e.target.value })}
              />
            </div>
            <div>
              <label className="label">View All Link</label>
              <input
                className="input-field"
                value={sectionMeta.viewAllLink || ''}
                onChange={(e) => setSectionMeta({ ...sectionMeta, viewAllLink: e.target.value })}
              />
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="label">Subheading</label>
              <input
                className="input-field"
                value={sectionMeta.subheading || ''}
                onChange={(e) => setSectionMeta({ ...sectionMeta, subheading: e.target.value })}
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
          <div className="grid gap-3 border-t border-slate-100 pt-3 sm:grid-cols-3">
            <div>
              <label className="label">2026 Grid Eyebrow</label>
              <input
                className="input-field"
                value={sectionMeta.gridEyebrow || ''}
                onChange={(e) => setSectionMeta({ ...sectionMeta, gridEyebrow: e.target.value })}
              />
            </div>
            <div>
              <label className="label">2026 Grid Heading</label>
              <input
                className="input-field"
                value={sectionMeta.gridHeading || ''}
                onChange={(e) => setSectionMeta({ ...sectionMeta, gridHeading: e.target.value })}
              />
            </div>
            <div>
              <label className="label">2026 Grid Subheading</label>
              <input
                className="input-field"
                value={sectionMeta.gridSubheading || ''}
                onChange={(e) => setSectionMeta({ ...sectionMeta, gridSubheading: e.target.value })}
              />
            </div>
          </div>
        </div>
      )}

      <SortableList
        items={packages}
        onReorder={(next) => reorderMutation.mutate(next.map((p) => p._id))}
        renderItem={(pkg) => (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="h-12 w-16 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
                {pkg.image && (
                  <img
                    src={resolveMediaUrl(pkg.image)}
                    alt={pkg.title}
                    className="h-full w-full object-cover"
                    onError={(e) => (e.currentTarget.style.display = 'none')}
                  />
                )}
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-slate-900">{pkg.title}</span>
                  {pkg.badge && (
                    <span className="rounded-full bg-saffron-100 px-2 py-0.5 text-[11px] font-medium text-saffron-700">
                      {pkg.badge}
                    </span>
                  )}
                  {pkg.codeBadge && (
                    <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-mono text-slate-600">
                      {pkg.codeBadge}
                    </span>
                  )}
                  {!pkg.isActive && (
                    <span className="rounded bg-red-50 px-2 py-0.5 text-[11px] text-red-600">Inactive</span>
                  )}
                </div>
                <p className="text-xs text-slate-500">
                  {pkg.category} • {pkg.duration?.days}D / {pkg.duration?.nights}N •{' '}
                  {pkg.featuredOnHome ? 'Featured' : 'Not Featured'} •{' '}
                  {pkg.showInGrid ? '2026 Grid' : 'Hidden from Grid'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                className="btn-secondary py-1.5 text-xs"
                onClick={() => setDrawerPkg(structuredClone(pkg))}
              >
                <Pencil className="h-3.5 w-3.5" /> Edit
              </button>
              <button
                type="button"
                className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                onClick={() => setDeleteTarget(pkg)}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      />

      {/* Add/Edit Slide-Over Drawer */}
      {drawerPkg && (
        <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/50">
          <div className="flex h-full w-full max-w-xl flex-col bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <h2 className="text-base font-semibold text-slate-900">
                {drawerPkg._id ? 'Edit Package' : 'Create Package'}
              </h2>
              <button type="button" onClick={() => setDrawerPkg(null)} className="text-slate-400 hover:text-slate-700">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label">Title</label>
                  <input
                    className="input-field"
                    value={drawerPkg.title}
                    onChange={(e) => {
                      const title = e.target.value;
                      setDrawerPkg((prev) => ({
                        ...prev,
                        title,
                        slug: prev._id ? prev.slug : autoSlug(title),
                      }));
                    }}
                  />
                </div>
                <div>
                  <label className="label">Slug</label>
                  <input
                    className="input-field"
                    value={drawerPkg.slug}
                    onChange={(e) => setDrawerPkg({ ...drawerPkg, slug: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label">Category</label>
                  <select
                    className="input-field"
                    value={drawerPkg.category}
                    onChange={(e) => setDrawerPkg({ ...drawerPkg, category: e.target.value })}
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="label">Badge</label>
                  <select
                    className="input-field"
                    value={drawerPkg.badge || ''}
                    onChange={(e) => setDrawerPkg({ ...drawerPkg, badge: e.target.value })}
                  >
                    {BADGES.map((b) => (
                      <option key={b} value={b}>{b || 'None'}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="label">Short Description</label>
                <textarea
                  rows={3}
                  className="input-field"
                  value={drawerPkg.shortDescription || ''}
                  onChange={(e) => setDrawerPkg({ ...drawerPkg, shortDescription: e.target.value })}
                />
              </div>

              <ImageUploader
                label="Package Image"
                value={drawerPkg.image}
                onChange={(url) => setDrawerPkg({ ...drawerPkg, image: url })}
              />

              <div className="grid gap-4 sm:grid-cols-4">
                <div>
                  <label className="label">Days</label>
                  <input
                    type="number"
                    min={1}
                    className="input-field"
                    value={drawerPkg.duration?.days ?? 1}
                    onChange={(e) =>
                      setDrawerPkg({
                        ...drawerPkg,
                        duration: { ...drawerPkg.duration, days: Number(e.target.value) },
                      })
                    }
                  />
                </div>
                <div>
                  <label className="label">Nights</label>
                  <input
                    type="number"
                    min={0}
                    className="input-field"
                    value={drawerPkg.duration?.nights ?? 0}
                    onChange={(e) =>
                      setDrawerPkg({
                        ...drawerPkg,
                        duration: { ...drawerPkg.duration, nights: Number(e.target.value) },
                      })
                    }
                  />
                </div>
                <div>
                  <label className="label">Year</label>
                  <input
                    type="number"
                    className="input-field"
                    value={drawerPkg.year ?? 2026}
                    onChange={(e) => setDrawerPkg({ ...drawerPkg, year: Number(e.target.value) })}
                  />
                </div>
                <div>
                  <label className="label">Code Badge</label>
                  <input
                    className="input-field"
                    placeholder="KD 4N | 5D"
                    value={drawerPkg.codeBadge || ''}
                    onChange={(e) => setDrawerPkg({ ...drawerPkg, codeBadge: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label">Location</label>
                  <input
                    className="input-field"
                    value={drawerPkg.location || ''}
                    onChange={(e) => setDrawerPkg({ ...drawerPkg, location: e.target.value })}
                  />
                </div>
                <div>
                  <label className="label">Page Link</label>
                  <input
                    className="input-field"
                    placeholder="kedernath.html"
                    value={drawerPkg.pageLink || ''}
                    onChange={(e) => setDrawerPkg({ ...drawerPkg, pageLink: e.target.value })}
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-6 rounded-lg border border-slate-200 bg-slate-50 p-3">
                <Switch
                  label="Featured on Home"
                  checked={drawerPkg.featuredOnHome}
                  onChange={(val) => setDrawerPkg({ ...drawerPkg, featuredOnHome: val })}
                />
                <Switch
                  label="Show in 2026 Grid"
                  checked={drawerPkg.showInGrid}
                  onChange={(val) => setDrawerPkg({ ...drawerPkg, showInGrid: val })}
                />
                <Switch
                  label="Active"
                  checked={drawerPkg.isActive}
                  onChange={(val) => setDrawerPkg({ ...drawerPkg, isActive: val })}
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-slate-200 px-5 py-3">
              <button type="button" className="btn-secondary" onClick={() => setDrawerPkg(null)}>
                Cancel
              </button>
              <button
                type="button"
                disabled={savePkgMutation.isPending}
                className="btn-primary"
                onClick={() => savePkgMutation.mutate(drawerPkg)}
              >
                {savePkgMutation.isPending ? 'Saving...' : 'Save Package'}
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Package"
        message={`Delete "${deleteTarget?.title}" permanently?`}
        loading={deleteMutation.isPending}
        onConfirm={() => deleteMutation.mutate(deleteTarget._id)}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
