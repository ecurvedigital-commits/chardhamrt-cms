import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Save, Trash2 } from 'lucide-react';
import { apiRequest } from '../api/client.js';
import { useToast } from '../context/ToastContext.jsx';
import { useUnsavedWarning } from '../hooks/useUnsavedWarning.js';
import ImageUploader from '../components/ui/ImageUploader.jsx';
import Switch from '../components/ui/Switch.jsx';
import SortableList from '../components/ui/SortableList.jsx';

export default function HeroSliderPage() {
  const toast = useToast();
  const qc = useQueryClient();
  const [slider, setSlider] = useState(null);
  const [dirty, setDirty] = useState(false);

  useUnsavedWarning(dirty);

  const { data, isLoading } = useQuery({
    queryKey: ['home-config'],
    queryFn: () => apiRequest('/api/admin/home-config'),
  });

  useEffect(() => {
    if (data?.heroSlider) {
      const slides = (data.heroSlider.slides || []).map((s, i) => ({
        ...s,
        _localId: s._id || `slide-${i}-${Date.now()}`,
      }));
      setSlider({ ...data.heroSlider, slides });
      setDirty(false);
    }
  }, [data]);

  const mutation = useMutation({
    mutationFn: (payload) =>
      apiRequest('/api/admin/home-config/hero-slider', {
        method: 'PUT',
        body: {
          ...payload,
          slides: payload.slides.map(({ _localId, ...rest }) => rest),
        },
      }),
    onSuccess: (updated) => {
      qc.setQueryData(['home-config'], (old) => ({ ...old, heroSlider: updated }));
      setDirty(false);
      toast.success('Hero slider saved');
    },
    onError: (err) => toast.error(err.message),
  });

  if (isLoading || !slider) return <div className="py-12 text-center text-sm text-slate-500">Loading slider...</div>;

  const updateField = (key, val) => {
    setSlider((prev) => ({ ...prev, [key]: val }));
    setDirty(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Hero Slider ("Your Perfect Char Dham Yatra")</h1>
          <p className="text-sm text-slate-500">Manage slider section headings and drag slides to reorder</p>
        </div>
        <button
          type="button"
          disabled={mutation.isPending}
          className="btn-primary"
          onClick={() => mutation.mutate(slider)}
        >
          <Save className="h-4 w-4" />
          {mutation.isPending ? 'Saving...' : 'Save Slider'}
        </button>
      </div>

      <div className="card space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label">Eyebrow</label>
            <input className="input-field" value={slider.eyebrow || ''} onChange={(e) => updateField('eyebrow', e.target.value)} />
          </div>
          <div>
            <label className="label">Heading</label>
            <input className="input-field" value={slider.heading || ''} onChange={(e) => updateField('heading', e.target.value)} />
          </div>
        </div>
        <div>
          <label className="label">Subheading</label>
          <textarea rows={2} className="input-field" value={slider.subheading || ''} onChange={(e) => updateField('subheading', e.target.value)} />
        </div>
      </div>

      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold text-slate-900">Slides</h2>
        <button
          type="button"
          className="btn-secondary py-1.5 text-xs"
          onClick={() =>
            updateField('slides', [
              ...slider.slides,
              {
                _localId: `slide-${Date.now()}`,
                image: '',
                title: '',
                number: String(slider.slides.length + 1).padStart(2, '0'),
                isActive: true,
              },
            ])
          }
        >
          <Plus className="h-3.5 w-3.5" /> Add Slide
        </button>
      </div>

      <SortableList
        items={slider.slides}
        getId={(s) => s._localId}
        onReorder={(next) => updateField('slides', next)}
        renderItem={(slide, idx) => (
          <div className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-12 sm:items-center">
              <input
                className="input-field sm:col-span-2"
                placeholder="01"
                value={slide.number}
                onChange={(e) => {
                  const next = [...slider.slides];
                  next[idx] = { ...next[idx], number: e.target.value };
                  updateField('slides', next);
                }}
              />
              <input
                className="input-field sm:col-span-6"
                placeholder="Slide Title"
                value={slide.title}
                onChange={(e) => {
                  const next = [...slider.slides];
                  next[idx] = { ...next[idx], title: e.target.value };
                  updateField('slides', next);
                }}
              />
              <div className="flex items-center justify-end gap-3 sm:col-span-4">
                <Switch
                  label="Active"
                  checked={slide.isActive !== false}
                  onChange={(val) => {
                    const next = [...slider.slides];
                    next[idx] = { ...next[idx], isActive: val };
                    updateField('slides', next);
                  }}
                />
                <button
                  type="button"
                  onClick={() => updateField('slides', slider.slides.filter((_, i) => i !== idx))}
                  className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
            <ImageUploader
              label="Slide Image"
              value={slide.image}
              onChange={(url) => {
                const next = [...slider.slides];
                next[idx] = { ...next[idx], image: url };
                updateField('slides', next);
              }}
            />
          </div>
        )}
      />
    </div>
  );
}
