import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Save, Trash2 } from 'lucide-react';
import { apiRequest } from '../api/client.js';
import { useToast } from '../context/ToastContext.jsx';
import { useUnsavedWarning } from '../hooks/useUnsavedWarning.js';

export default function TrustPage() {
  const toast = useToast();
  const qc = useQueryClient();
  const [trust, setTrust] = useState(null);
  const [dirty, setDirty] = useState(false);

  useUnsavedWarning(dirty);

  const { data, isLoading } = useQuery({
    queryKey: ['home-config'],
    queryFn: () => apiRequest('/api/admin/home-config'),
  });

  useEffect(() => {
    if (data?.trustSection) {
      setTrust(structuredClone(data.trustSection));
      setDirty(false);
    }
  }, [data]);

  const mutation = useMutation({
    mutationFn: (payload) =>
      apiRequest('/api/admin/home-config/trust-section', { method: 'PUT', body: payload }),
    onSuccess: (updated) => {
      qc.setQueryData(['home-config'], (old) => ({ ...old, trustSection: updated }));
      setDirty(false);
      toast.success('Trust section saved');
    },
    onError: (err) => toast.error(err.message),
  });

  if (isLoading || !trust) return <div className="py-12 text-center text-sm text-slate-500">Loading trust section...</div>;

  const update = (key, val) => {
    setTrust((prev) => ({ ...prev, [key]: val }));
    setDirty(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Trust Section ("Travel With Confidence")</h1>
          <p className="text-sm text-slate-500">Edit trust copy, checklist points, CTA, and stats counters</p>
        </div>
        <button
          type="button"
          disabled={mutation.isPending}
          className="btn-primary"
          onClick={() => mutation.mutate(trust)}
        >
          <Save className="h-4 w-4" />
          {mutation.isPending ? 'Saving...' : 'Save Trust Section'}
        </button>
      </div>

      <div className="card space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label">Eyebrow</label>
            <input className="input-field" value={trust.eyebrow || ''} onChange={(e) => update('eyebrow', e.target.value)} />
          </div>
          <div>
            <label className="label">Heading</label>
            <input className="input-field" value={trust.heading || ''} onChange={(e) => update('heading', e.target.value)} />
          </div>
        </div>
        <div>
          <label className="label">Paragraph</label>
          <textarea rows={3} className="input-field" value={trust.paragraph || ''} onChange={(e) => update('paragraph', e.target.value)} />
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="label">CTA Label</label>
            <input className="input-field" value={trust.ctaLabel || ''} onChange={(e) => update('ctaLabel', e.target.value)} />
          </div>
          <div>
            <label className="label">CTA Link</label>
            <input className="input-field" value={trust.ctaLink || ''} onChange={(e) => update('ctaLink', e.target.value)} />
          </div>
          <div>
            <label className="label">Responsibility Tagline</label>
            <input className="input-field" value={trust.responsibilityText || ''} onChange={(e) => update('responsibilityText', e.target.value)} />
          </div>
        </div>
      </div>

      <div className="card space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">Checklist Points</h2>
          <button
            type="button"
            className="btn-secondary py-1 text-xs"
            onClick={() => update('checklistPoints', [...(trust.checklistPoints || []), ''])}
          >
            <Plus className="h-3.5 w-3.5" /> Add Point
          </button>
        </div>
        {(trust.checklistPoints || []).map((pt, idx) => (
          <div key={idx} className="flex gap-2">
            <input
              className="input-field"
              value={pt}
              onChange={(e) => {
                const next = [...trust.checklistPoints];
                next[idx] = e.target.value;
                update('checklistPoints', next);
              }}
            />
            <button
              type="button"
              onClick={() => update('checklistPoints', trust.checklistPoints.filter((_, i) => i !== idx))}
              className="rounded-lg p-2 text-red-600 hover:bg-red-50"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>

      <div className="card space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">Stats Counters</h2>
          <button
            type="button"
            className="btn-secondary py-1 text-xs"
            onClick={() => update('stats', [...(trust.stats || []), { value: '', label: '', icon: 'star' }])}
          >
            <Plus className="h-3.5 w-3.5" /> Add Stat
          </button>
        </div>
        {(trust.stats || []).map((st, idx) => (
          <div key={idx} className="grid gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3 sm:grid-cols-12">
            <input
              className="input-field sm:col-span-3"
              placeholder="Value (15,000+)"
              value={st.value}
              onChange={(e) => {
                const next = [...trust.stats];
                next[idx] = { ...next[idx], value: e.target.value };
                update('stats', next);
              }}
            />
            <input
              className="input-field sm:col-span-5"
              placeholder="Label"
              value={st.label}
              onChange={(e) => {
                const next = [...trust.stats];
                next[idx] = { ...next[idx], label: e.target.value };
                update('stats', next);
              }}
            />
            <input
              className="input-field sm:col-span-3"
              placeholder="Icon (users/star)"
              value={st.icon || ''}
              onChange={(e) => {
                const next = [...trust.stats];
                next[idx] = { ...next[idx], icon: e.target.value };
                update('stats', next);
              }}
            />
            <button
              type="button"
              onClick={() => update('stats', trust.stats.filter((_, i) => i !== idx))}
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
