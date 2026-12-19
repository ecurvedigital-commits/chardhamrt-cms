import { useQuery } from '@tanstack/react-query';
import { X, Copy, Check } from 'lucide-react';
import { useState } from 'react';
import { apiRequest } from '../../api/client.js';

export default function PreviewJsonModal({ open, onClose }) {
  const [copied, setCopied] = useState(false);

  const { data, isLoading, error } = useQuery({
    queryKey: ['preview-home-json'],
    queryFn: () => apiRequest('/api/admin/preview/home'),
    enabled: open,
  });

  if (!open) return null;

  const formatted = data ? JSON.stringify(data, null, 2) : '';

  const copyJson = async () => {
    await navigator.clipboard.writeText(formatted);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
      <div className="flex max-h-[85vh] w-full max-w-4xl flex-col rounded-xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              Public API Preview (GET /api/public/home)
            </h3>
            <p className="text-xs text-slate-500">
              Live aggregated JSON returned to chardhamrt.com
            </p>
          </div>
          <div className="flex items-center gap-2">
            {data && (
              <button type="button" className="btn-secondary py-1.5 text-xs" onClick={copyJson}>
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied' : 'Copy JSON'}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>
        <div className="flex-1 overflow-auto bg-slate-950 p-4 font-mono text-xs text-emerald-300">
          {isLoading && <p className="text-slate-400">Loading preview...</p>}
          {error && <p className="text-red-400">{error.message}</p>}
          {data && <pre className="whitespace-pre-wrap break-words">{formatted}</pre>}
        </div>
      </div>
    </div>
  );
}
