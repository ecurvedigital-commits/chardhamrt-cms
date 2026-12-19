import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Save, Trash2 } from 'lucide-react';
import { apiRequest } from '../api/client.js';
import { useToast } from '../context/ToastContext.jsx';
import { useUnsavedWarning } from '../hooks/useUnsavedWarning.js';
import VideoUploader from '../components/ui/VideoUploader.jsx';
import ImageUploader from '../components/ui/ImageUploader.jsx';
import Switch from '../components/ui/Switch.jsx';

export default function HeroPage() {
  const toast = useToast();
  const qc = useQueryClient();
  const [hero, setHero] = useState(null);
  const [dirty, setDirty] = useState(false);

  useUnsavedWarning(dirty);

  const { data, isLoading } = useQuery({
    queryKey: ['home-config'],
    queryFn: () => apiRequest('/api/admin/home-config'),
  });

  useEffect(() => {
    if (data?.hero) {
      setHero(structuredClone(data.hero));
      setDirty(false);
    }
  }, [data]);

  const mutation = useMutation({
    mutationFn: (payload) =>
      apiRequest('/api/admin/home-config/hero', { method: 'PUT', body: payload }),
    onSuccess: (updated) => {
      qc.setQueryData(['home-config'], (old) => ({ ...old, hero: updated }));
      setDirty(false);
      toast.success('Hero section saved');
    },
    onError: (err) => toast.error(err.message),
  });

  if (isLoading || !hero) return <div className="py-12 text-center text-sm text-slate-500">Loading hero...</div>;

  const updateField = (key, val) => {
    setHero((prev) => ({ ...prev, [key]: val }));
    setDirty(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Hero & Background Videos</h1>
          <p className="text-sm text-slate-500">Edit hero copy, CTA buttons, videos, and destination quick-links</p>
        </div>
        <button
          type="button"
          disabled={mutation.isPending}
          className="btn-primary"
          onClick={() => mutation.mutate(hero)}
        >
          <Save className="h-4 w-4" />
          {mutation.isPending ? 'Saving...' : 'Save Hero'}
        </button>
      </div>

      <div className="card space-y-4">
        <h2 className="text-base font-semibold text-slate-900">Hero Text</h2>
        <div>
          <label className="label">Eyebrow Text</label>
          <input className="input-field" value={hero.eyebrow || ''} onChange={(e) => updateField('eyebrow', e.target.value)} />
        </div>
        <div>
          <label className="label">Main Heading</label>
          <input className="input-field" value={hero.heading || ''} onChange={(e) => updateField('heading', e.target.value)} />
        </div>
        <div>
          <label className="label">Subheading</label>
          <textarea rows={2} className="input-field" value={hero.subheading || ''} onChange={(e) => updateField('subheading', e.target.value)} />
        </div>
      </div>

      <div className="card space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">CTA Buttons</h2>
          <button
            type="button"
            className="btn-secondary py-1 text-xs"
            onClick={() => updateField('ctas', [...(hero.ctas || []), { label: '', link: '', variant: 'primary' }])}
          >
            <Plus className="h-3.5 w-3.5" /> Add CTA
          </button>
        </div>
        {(hero.ctas || []).map((cta, idx) => (
          <div key={idx} className="grid gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3 sm:grid-cols-12">
            <input
              className="input-field sm:col-span-4"
              placeholder="Button Label"
              value={cta.label}
              onChange={(e) => {
                const next = [...hero.ctas];
                next[idx] = { ...next[idx], label: e.target.value };
                updateField('ctas', next);
              }}
            />
            <input
              className="input-field sm:col-span-5"
              placeholder="Link (#packages)"
              value={cta.link}
              onChange={(e) => {
                const next = [...hero.ctas];
                next[idx] = { ...next[idx], link: e.target.value };
                updateField('ctas', next);
              }}
            />
            <select
              className="input-field sm:col-span-2"
              value={cta.variant || 'primary'}
              onChange={(e) => {
                const next = [...hero.ctas];
                next[idx] = { ...next[idx], variant: e.target.value };
                updateField('ctas', next);
              }}
            >
              <option value="primary">Primary</option>
              <option value="secondary">Secondary</option>
            </select>
            <button
              type="button"
              onClick={() => updateField('ctas', hero.ctas.filter((_, i) => i !== idx))}
              className="flex items-center justify-center rounded-lg text-red-600 hover:bg-red-100 sm:col-span-1"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>

      <div className="card space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">Hero Videos</h2>
          <button
            type="button"
            className="btn-secondary py-1 text-xs"
            onClick={() =>
              updateField('videos', [
                ...(hero.videos || []),
                { title: '', videoUrl: '', posterUrl: '', order: (hero.videos || []).length, isActive: true },
              ])
            }
          >
            <Plus className="h-3.5 w-3.5" /> Add Video
          </button>
        </div>
        {(hero.videos || []).map((vid, idx) => (
          <div key={idx} className="space-y-3 rounded-xl border border-slate-200 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <input
                className="input-field max-w-xs"
                placeholder="Video Title"
                value={vid.title || ''}
                onChange={(e) => {
                  const next = [...hero.videos];
                  next[idx] = { ...next[idx], title: e.target.value };
                  updateField('videos', next);
                }}
              />
              <div className="flex items-center gap-3">
                <Switch
                  label="Active"
                  checked={vid.isActive !== false}
                  onChange={(val) => {
                    const next = [...hero.videos];
                    next[idx] = { ...next[idx], isActive: val };
                    updateField('videos', next);
                  }}
                />
                <button
                  type="button"
                  onClick={() => updateField('videos', hero.videos.filter((_, i) => i !== idx))}
                  className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
            <VideoUploader
              label="Video File (MP4 / WebM)"
              value={vid.videoUrl}
              onChange={(url) => {
                const next = [...hero.videos];
                next[idx] = { ...next[idx], videoUrl: url };
                updateField('videos', next);
              }}
            />
            <ImageUploader
              label="Poster Image"
              value={vid.posterUrl}
              onChange={(url) => {
                const next = [...hero.videos];
                next[idx] = { ...next[idx], posterUrl: url };
                updateField('videos', next);
              }}
            />
          </div>
        ))}
      </div>

      <div className="card space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">Destination Quick-Links</h2>
          <button
            type="button"
            className="btn-secondary py-1 text-xs"
            onClick={() => updateField('quickLinks', [...(hero.quickLinks || []), { label: '', link: '', icon: '' }])}
          >
            <Plus className="h-3.5 w-3.5" /> Add Quick Link
          </button>
        </div>
        {(hero.quickLinks || []).map((ql, idx) => (
          <div key={idx} className="grid gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3 sm:grid-cols-12">
            <input
              className="input-field sm:col-span-4"
              placeholder="Label (e.g. Kedarnath)"
              value={ql.label}
              onChange={(e) => {
                const next = [...hero.quickLinks];
                next[idx] = { ...next[idx], label: e.target.value };
                updateField('quickLinks', next);
              }}
            />
            <input
              className="input-field sm:col-span-5"
              placeholder="Link (e.g. kedernath.html)"
              value={ql.link}
              onChange={(e) => {
                const next = [...hero.quickLinks];
                next[idx] = { ...next[idx], link: e.target.value };
                updateField('quickLinks', next);
              }}
            />
            <input
              className="input-field sm:col-span-2"
              placeholder="Icon"
              value={ql.icon || ''}
              onChange={(e) => {
                const next = [...hero.quickLinks];
                next[idx] = { ...next[idx], icon: e.target.value };
                updateField('quickLinks', next);
              }}
            />
            <button
              type="button"
              onClick={() => updateField('quickLinks', hero.quickLinks.filter((_, i) => i !== idx))}
              className="flex items-center justify-center rounded-lg text-red-600 hover:bg-red-100 sm:col-span-1"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
