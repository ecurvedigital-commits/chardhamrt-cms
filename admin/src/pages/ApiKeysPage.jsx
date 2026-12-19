import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Copy, Check, RotateCw, Ban, ShieldAlert, X } from 'lucide-react';
import { apiRequest } from '../api/client.js';
import { useToast } from '../context/ToastContext.jsx';
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx';

export default function ApiKeysPage() {
  const toast = useToast();
  const qc = useQueryClient();

  const [createOpen, setCreateOpen] = useState(false);
  const [name, setName] = useState('');
  const [originsText, setOriginsText] = useState('https://chardhamrt.com, https://www.chardhamrt.com');
  const [revealedKey, setRevealedKey] = useState(null);
  const [copied, setCopied] = useState(false);
  const [revokeTarget, setRevokeTarget] = useState(null);

  const { data: keys = [], isLoading } = useQuery({
    queryKey: ['api-keys'],
    queryFn: () => apiRequest('/api/admin/api-keys'),
  });

  const createMutation = useMutation({
    mutationFn: (payload) => apiRequest('/api/admin/api-keys', { method: 'POST', body: payload }),
    onSuccess: (created) => {
      qc.invalidateQueries({ queryKey: ['api-keys'] });
      setCreateOpen(false);
      setName('');
      setRevealedKey(created);
      toast.success('API key created');
    },
    onError: (err) => toast.error(err.message),
  });

  const revokeMutation = useMutation({
    mutationFn: (id) => apiRequest(`/api/admin/api-keys/${id}/revoke`, { method: 'POST' }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['api-keys'] });
      setRevokeTarget(null);
      toast.success('API key revoked');
    },
  });

  const rotateMutation = useMutation({
    mutationFn: (id) => apiRequest(`/api/admin/api-keys/${id}/rotate`, { method: 'POST' }),
    onSuccess: (created) => {
      qc.invalidateQueries({ queryKey: ['api-keys'] });
      setRevealedKey(created);
      toast.success('API key rotated');
    },
  });

  const handleCopy = async () => {
    if (!revealedKey?.fullKey) return;
    await navigator.clipboard.writeText(revealedKey.fullKey);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">API Keys</h1>
          <p className="text-sm text-slate-500">
            Read-only public API keys for chardhamrt.com (`x-api-key` header)
          </p>
        </div>
        <button type="button" className="btn-primary" onClick={() => setCreateOpen(true)}>
          <Plus className="h-4 w-4" /> Generate API Key
        </button>
      </div>

      <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
        <p>
          Keys used in browser JavaScript are visible to visitors. These keys are{' '}
          <strong>read-only identifiers</strong> protected by <strong>Origin restrictions</strong> and rate limiting—they can never write or access admin endpoints.
        </p>
      </div>

      <div className="card overflow-x-auto p-0">
        {isLoading ? (
          <div className="py-12 text-center text-sm text-slate-500">Loading API keys...</div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Prefix</th>
                <th className="px-4 py-3">Allowed Origins</th>
                <th className="px-4 py-3">Last Used</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {keys.map((k) => (
                <tr key={k._id}>
                  <td className="px-4 py-3 font-medium text-slate-900">{k.name}</td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-600">{k.keyPrefix}••••••••</td>
                  <td className="px-4 py-3 text-xs text-slate-600">
                    {k.allowedOrigins?.length ? k.allowedOrigins.join(', ') : 'Any origin'}
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-500">
                    {k.lastUsedAt ? new Date(k.lastUsedAt).toLocaleString() : 'Never'}
                  </td>
                  <td className="px-4 py-3">
                    {k.isActive ? (
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-700">
                        Active
                      </span>
                    ) : (
                      <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700">
                        Revoked
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    {k.isActive && (
                      <div className="inline-flex gap-2">
                        <button
                          type="button"
                          onClick={() => rotateMutation.mutate(k._id)}
                          className="btn-secondary py-1 text-xs"
                          title="Revoke old key and issue a new one"
                        >
                          <RotateCw className="h-3.5 w-3.5" /> Rotate
                        </button>
                        <button
                          type="button"
                          onClick={() => setRevokeTarget(k)}
                          className="btn-danger py-1 text-xs"
                        >
                          <Ban className="h-3.5 w-3.5" /> Revoke
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Create Key Modal */}
      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="w-full max-w-md rounded-xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
              <h2 className="text-base font-semibold">Generate New API Key</h2>
              <button type="button" onClick={() => setCreateOpen(false)}><X className="h-5 w-5 text-slate-400" /></button>
            </div>
            <div className="space-y-4 p-5">
              <div>
                <label className="label">Key Name</label>
                <input
                  className="input-field"
                  placeholder="e.g. Production Website"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div>
                <label className="label">Allowed Origins (comma-separated, leave blank for any)</label>
                <input
                  className="input-field"
                  value={originsText}
                  onChange={(e) => setOriginsText(e.target.value)}
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 border-t border-slate-200 px-5 py-3">
              <button type="button" className="btn-secondary" onClick={() => setCreateOpen(false)}>Cancel</button>
              <button
                type="button"
                disabled={createMutation.isPending || !name.trim()}
                className="btn-primary"
                onClick={() =>
                  createMutation.mutate({
                    name: name.trim(),
                    allowedOrigins: originsText.split(',').map((s) => s.trim()).filter(Boolean),
                  })
                }
              >
                {createMutation.isPending ? 'Generating...' : 'Generate Key'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* One-Time Full Key Reveal Modal */}
      {revealedKey && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="w-full max-w-lg rounded-xl bg-white p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-slate-900">Copy Your New API Key</h3>
            <p className="mt-1 text-sm text-amber-700">
              This is the <strong>only time</strong> the full key will be shown. Store it safely now.
            </p>
            <div className="mt-4 flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-950 p-3 font-mono text-xs text-emerald-300">
              <span className="flex-1 break-all">{revealedKey.fullKey}</span>
              <button type="button" onClick={handleCopy} className="btn-secondary py-1 text-xs">
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
            <div className="mt-5 flex justify-end">
              <button type="button" className="btn-primary" onClick={() => setRevealedKey(null)}>
                I Have Saved It
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(revokeTarget)}
        title="Revoke API Key"
        message={`Revoke "${revokeTarget?.name}" (${revokeTarget?.keyPrefix}...)? Any site using this key will immediately receive 401 errors.`}
        confirmLabel="Revoke Key"
        onConfirm={() => revokeMutation.mutate(revokeTarget._id)}
        onCancel={() => setRevokeTarget(null)}
      />
    </div>
  );
}
