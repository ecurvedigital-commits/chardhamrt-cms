import { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Save, Trash2 } from 'lucide-react';
import { apiRequest } from '../api/client.js';
import { useToast } from '../context/ToastContext.jsx';
import { useUnsavedWarning } from '../hooks/useUnsavedWarning.js';

export default function FooterPage() {
  const toast = useToast();
  const qc = useQueryClient();
  const [sacredFooter, setSacredFooter] = useState(null);
  const [enquiryForm, setEnquiryForm] = useState(null);
  const [dirty, setDirty] = useState(false);

  useUnsavedWarning(dirty);

  const { data, isLoading } = useQuery({
    queryKey: ['home-config'],
    queryFn: () => apiRequest('/api/admin/home-config'),
  });

  useEffect(() => {
    if (data) {
      setSacredFooter(structuredClone(data.sacredFooter || {}));
      setEnquiryForm(structuredClone(data.enquiryForm || {}));
      setDirty(false);
    }
  }, [data]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      const [footerRes, formRes] = await Promise.all([
        apiRequest('/api/admin/home-config/sacred-footer', { method: 'PUT', body: sacredFooter }),
        apiRequest('/api/admin/home-config/enquiry-form', { method: 'PUT', body: enquiryForm }),
      ]);
      return { footerRes, formRes };
    },
    onSuccess: ({ footerRes, formRes }) => {
      qc.setQueryData(['home-config'], (old) => ({
        ...old,
        sacredFooter: footerRes,
        enquiryForm: formRes,
      }));
      setDirty(false);
      toast.success('Footer & enquiry form config saved');
    },
    onError: (err) => toast.error(err.message),
  });

  if (isLoading || !sacredFooter || !enquiryForm) {
    return <div className="py-12 text-center text-sm text-slate-500">Loading footer config...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Footer & Enquiry Form Config</h1>
          <p className="text-sm text-slate-500">
            Edit "The Sacred Journey" shloka block, four Dhams, and enquiry dropdown options
          </p>
        </div>
        <button
          type="button"
          disabled={saveMutation.isPending}
          className="btn-primary"
          onClick={() => saveMutation.mutate()}
        >
          <Save className="h-4 w-4" />
          {saveMutation.isPending ? 'Saving...' : 'Save All'}
        </button>
      </div>

      <div className="card space-y-4">
        <h2 className="text-base font-semibold text-slate-900">"The Sacred Journey" Block</h2>
        <div>
          <label className="label">Hindi / Sanskrit Shloka</label>
          <textarea
            rows={2}
            className="input-field"
            value={sacredFooter.shloka || ''}
            onChange={(e) => {
              setSacredFooter({ ...sacredFooter, shloka: e.target.value });
              setDirty(true);
            }}
          />
        </div>
        <div>
          <label className="label">Heading</label>
          <input
            className="input-field"
            value={sacredFooter.heading || ''}
            onChange={(e) => {
              setSacredFooter({ ...sacredFooter, heading: e.target.value });
              setDirty(true);
            }}
          />
        </div>
        <div>
          <label className="label">Description</label>
          <textarea
            rows={2}
            className="input-field"
            value={sacredFooter.description || ''}
            onChange={(e) => {
              setSacredFooter({ ...sacredFooter, description: e.target.value });
              setDirty(true);
            }}
          />
        </div>
      </div>

      <div className="card space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">Four Dhams List</h2>
          <button
            type="button"
            className="btn-secondary py-1 text-xs"
            onClick={() => {
              setSacredFooter({
                ...sacredFooter,
                dhams: [...(sacredFooter.dhams || []), { name: '', tagline: '', link: '' }],
              });
              setDirty(true);
            }}
          >
            <Plus className="h-3.5 w-3.5" /> Add Dham
          </button>
        </div>
        {(sacredFooter.dhams || []).map((d, idx) => (
          <div key={idx} className="grid gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3 sm:grid-cols-12">
            <input
              className="input-field sm:col-span-4"
              placeholder="Name"
              value={d.name}
              onChange={(e) => {
                const next = [...sacredFooter.dhams];
                next[idx] = { ...next[idx], name: e.target.value };
                setSacredFooter({ ...sacredFooter, dhams: next });
                setDirty(true);
              }}
            />
            <input
              className="input-field sm:col-span-4"
              placeholder="Tagline"
              value={d.tagline || ''}
              onChange={(e) => {
                const next = [...sacredFooter.dhams];
                next[idx] = { ...next[idx], tagline: e.target.value };
                setSacredFooter({ ...sacredFooter, dhams: next });
                setDirty(true);
              }}
            />
            <input
              className="input-field sm:col-span-3"
              placeholder="Link"
              value={d.link || ''}
              onChange={(e) => {
                const next = [...sacredFooter.dhams];
                next[idx] = { ...next[idx], link: e.target.value };
                setSacredFooter({ ...sacredFooter, dhams: next });
                setDirty(true);
              }}
            />
            <button
              type="button"
              onClick={() => {
                setSacredFooter({
                  ...sacredFooter,
                  dhams: sacredFooter.dhams.filter((_, i) => i !== idx),
                });
                setDirty(true);
              }}
              className="flex items-center justify-center rounded-lg text-red-600 hover:bg-red-100 sm:col-span-1"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {[
          { key: 'services', title: 'Services Links' },
          { key: 'usefulLinks', title: 'Useful Links' },
        ].map(({ key, title }) => (
          <div key={key} className="card space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900">{title}</h2>
              <button
                type="button"
                className="btn-secondary py-1 text-xs"
                onClick={() => {
                  setSacredFooter({
                    ...sacredFooter,
                    [key]: [...(sacredFooter[key] || []), { label: '', link: '' }],
                  });
                  setDirty(true);
                }}
              >
                <Plus className="h-3.5 w-3.5" /> Add
              </button>
            </div>
            {(sacredFooter[key] || []).map((item, idx) => (
              <div key={idx} className="flex gap-2">
                <input
                  className="input-field"
                  placeholder="Label"
                  value={item.label}
                  onChange={(e) => {
                    const next = [...sacredFooter[key]];
                    next[idx] = { ...next[idx], label: e.target.value };
                    setSacredFooter({ ...sacredFooter, [key]: next });
                    setDirty(true);
                  }}
                />
                <input
                  className="input-field"
                  placeholder="URL"
                  value={item.link}
                  onChange={(e) => {
                    const next = [...sacredFooter[key]];
                    next[idx] = { ...next[idx], link: e.target.value };
                    setSacredFooter({ ...sacredFooter, [key]: next });
                    setDirty(true);
                  }}
                />
                <button
                  type="button"
                  onClick={() => {
                    setSacredFooter({
                      ...sacredFooter,
                      [key]: sacredFooter[key].filter((_, i) => i !== idx),
                    });
                    setDirty(true);
                  }}
                  className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        ))}
      </div>

      <div className="card space-y-4">
        <h2 className="text-base font-semibold text-slate-900">Enquiry Form Dropdown Options</h2>
        <p className="text-xs text-slate-500">Enter one option per line</p>
        <div className="grid gap-4 md:grid-cols-3">
          {[
            { key: 'packageOptions', label: 'Package Options' },
            { key: 'travellerOptions', label: 'Traveller Options' },
            { key: 'pickupLocations', label: 'Pickup Locations' },
          ].map(({ key, label }) => (
            <div key={key}>
              <label className="label">{label}</label>
              <textarea
                rows={6}
                className="input-field text-xs"
                value={(enquiryForm[key] || []).join('\n')}
                onChange={(e) => {
                  setEnquiryForm({
                    ...enquiryForm,
                    [key]: e.target.value.split('\n').map((s) => s.trim()).filter(Boolean),
                  });
                  setDirty(true);
                }}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
