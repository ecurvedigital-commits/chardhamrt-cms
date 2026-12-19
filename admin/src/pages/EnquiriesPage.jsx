import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Download, Search, Trash2 } from 'lucide-react';
import { apiRequest } from '../api/client.js';
import { useToast } from '../context/ToastContext.jsx';
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx';

const STATUS_OPTIONS = ['All', 'New', 'Contacted', 'Closed'];

export default function EnquiriesPage() {
  const toast = useToast();
  const qc = useQueryClient();

  const [statusFilter, setStatusFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  const { data: enquiries = [], isLoading } = useQuery({
    queryKey: ['enquiries', statusFilter, search],
    queryFn: () => {
      const params = new URLSearchParams();
      if (statusFilter !== 'All') params.set('status', statusFilter);
      if (search.trim()) params.set('search', search.trim());
      return apiRequest(`/api/admin/enquiries?${params.toString()}`);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, status, notes }) =>
      apiRequest(`/api/admin/enquiries/${id}`, { method: 'PUT', body: { status, notes } }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['enquiries'] });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
      toast.success('Enquiry updated');
    },
    onError: (err) => toast.error(err.message),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => apiRequest(`/api/admin/enquiries/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['enquiries'] });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
      setDeleteTarget(null);
      toast.success('Enquiry deleted');
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Enquiries</h1>
          <p className="text-sm text-slate-500">View leads submitted from the website enquiry form</p>
        </div>
        <a href="/api/admin/enquiries/export" className="btn-secondary">
          <Download className="h-4 w-4" /> Export CSV
        </a>
      </div>

      <div className="card flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            className="input-field pl-9"
            placeholder="Search by name, mobile, package, or pickup..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-1.5">
          {STATUS_OPTIONS.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                statusFilter === st
                  ? 'bg-saffron-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      <div className="card overflow-x-auto p-0">
        {isLoading ? (
          <div className="py-12 text-center text-sm text-slate-500">Loading enquiries...</div>
        ) : enquiries.length === 0 ? (
          <div className="py-12 text-center text-sm text-slate-500">No enquiries match your filter.</div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                <th className="px-4 py-3">Pilgrim</th>
                <th className="px-4 py-3">Package & Details</th>
                <th className="px-4 py-3">Requirements</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {enquiries.map((e) => (
                <tr key={e._id} className="align-top">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-900">{e.name}</p>
                    <p className="text-xs font-medium text-saffron-700">{e.mobile}</p>
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      {new Date(e.createdAt).toLocaleString()}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-600">
                    <p className="font-medium text-slate-800">{e.package || 'General Enquiry'}</p>
                    <p>Date: {e.travelDate || '—'} • Travellers: {e.travellers || '—'}</p>
                    <p>Pickup: {e.pickup || '—'}</p>
                  </td>
                  <td className="max-w-xs px-4 py-3 text-xs text-slate-600">
                    {e.requirements || '—'}
                  </td>
                  <td className="px-4 py-3">
                    <select
                      className="input-field py-1 text-xs"
                      value={e.status}
                      onChange={(ev) =>
                        updateMutation.mutate({ id: e._id, status: ev.target.value, notes: e.notes })
                      }
                    >
                      <option value="New">New</option>
                      <option value="Contacted">Contacted</option>
                      <option value="Closed">Closed</option>
                    </select>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(e)}
                      className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Enquiry"
        message={`Delete enquiry from "${deleteTarget?.name}"?`}
        onConfirm={() => deleteMutation.mutate(deleteTarget._id)}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
