import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Pencil, Trash2, X } from 'lucide-react';
import { apiRequest } from '../api/client.js';
import { useToast } from '../context/ToastContext.jsx';
import SortableList from '../components/ui/SortableList.jsx';
import Switch from '../components/ui/Switch.jsx';
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx';

const emptyItem = { label: '', url: '', show: true, children: [] };

export default function NavigationPage() {
  const toast = useToast();
  const qc = useQueryClient();

  const [editing, setEditing] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const { data: items = [], isLoading } = useQuery({
    queryKey: ['navigation'],
    queryFn: () => apiRequest('/api/admin/navigation'),
  });

  const saveMutation = useMutation({
    mutationFn: (item) =>
      item._id
        ? apiRequest(`/api/admin/navigation/${item._id}`, { method: 'PUT', body: item })
        : apiRequest('/api/admin/navigation', { method: 'POST', body: item }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['navigation'] });
      setEditing(null);
      toast.success('Navigation saved');
    },
    onError: (err) => toast.error(err.message),
  });

  const reorderMutation = useMutation({
    mutationFn: (orderedIds) =>
      apiRequest('/api/admin/navigation/reorder', { method: 'PATCH', body: { orderedIds } }),
    onSuccess: (updated) => {
      qc.setQueryData(['navigation'], updated);
      toast.success('Menu order updated');
    },
    onError: (err) => toast.error(err.message),
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => apiRequest(`/api/admin/navigation/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['navigation'] });
      setDeleteTarget(null);
      toast.success('Menu item deleted');
    },
    onError: (err) => toast.error(err.message),
  });

  const addChild = () => {
    setEditing((prev) => ({
      ...prev,
      children: [...(prev.children || []), { label: '', url: '', description: '' }],
    }));
  };

  const updateChild = (idx, key, value) => {
    setEditing((prev) => {
      const next = [...(prev.children || [])];
      next[idx] = { ...next[idx], [key]: value };
      return { ...prev, children: next };
    });
  };

  const removeChild = (idx) => {
    setEditing((prev) => ({
      ...prev,
      children: prev.children.filter((_, i) => i !== idx),
    }));
  };

  if (isLoading) return <div className="py-12 text-center text-sm text-slate-500">Loading navigation...</div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Navigation & Mega-Menus</h1>
          <p className="text-sm text-slate-500">Drag to reorder top-level links and edit dropdown sub-items</p>
        </div>
        <button type="button" className="btn-primary" onClick={() => setEditing({ ...emptyItem })}>
          <Plus className="h-4 w-4" /> Add Menu Item
        </button>
      </div>

      <SortableList
        items={items}
        onReorder={(next) => reorderMutation.mutate(next.map((i) => i._id))}
        renderItem={(item) => (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-slate-900">{item.label}</span>
                {!item.show && (
                  <span className="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-500">Hidden</span>
                )}
              </div>
              <p className="text-xs text-slate-500">
                {item.url} {item.children?.length > 0 ? `• ${item.children.length} dropdown links` : ''}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                className="btn-secondary py-1.5 text-xs"
                onClick={() => setEditing(structuredClone(item))}
              >
                <Pencil className="h-3.5 w-3.5" /> Edit
              </button>
              <button
                type="button"
                className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                onClick={() => setDeleteTarget(item)}
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      />

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div className="flex max-h-[90vh] w-full max-w-2xl flex-col rounded-xl bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
              <h2 className="text-base font-semibold text-slate-900">
                {editing._id ? 'Edit Menu Item' : 'New Menu Item'}
              </h2>
              <button type="button" onClick={() => setEditing(null)} className="text-slate-400 hover:text-slate-700">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="label">Label</label>
                  <input
                    className="input-field"
                    value={editing.label}
                    onChange={(e) => setEditing({ ...editing, label: e.target.value })}
                  />
                </div>
                <div>
                  <label className="label">URL</label>
                  <input
                    className="input-field"
                    value={editing.url}
                    onChange={(e) => setEditing({ ...editing, url: e.target.value })}
                  />
                </div>
              </div>

              <Switch
                label="Show in navigation bar"
                checked={editing.show}
                onChange={(val) => setEditing({ ...editing, show: val })}
              />

              <div className="space-y-3 border-t border-slate-200 pt-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-800">Mega-Menu Sub-Links</span>
                  <button type="button" className="btn-secondary py-1 text-xs" onClick={addChild}>
                    <Plus className="h-3.5 w-3.5" /> Add Sub-Link
                  </button>
                </div>

                {(editing.children || []).map((child, idx) => (
                  <div key={idx} className="grid gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3 sm:grid-cols-12">
                    <input
                      className="input-field sm:col-span-4"
                      placeholder="Label"
                      value={child.label}
                      onChange={(e) => updateChild(idx, 'label', e.target.value)}
                    />
                    <input
                      className="input-field sm:col-span-4"
                      placeholder="URL"
                      value={child.url}
                      onChange={(e) => updateChild(idx, 'url', e.target.value)}
                    />
                    <input
                      className="input-field sm:col-span-3"
                      placeholder="Subtitle"
                      value={child.description || ''}
                      onChange={(e) => updateChild(idx, 'description', e.target.value)}
                    />
                    <button
                      type="button"
                      onClick={() => removeChild(idx)}
                      className="flex items-center justify-center rounded-lg text-red-600 hover:bg-red-100 sm:col-span-1"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-slate-200 px-5 py-3">
              <button type="button" className="btn-secondary" onClick={() => setEditing(null)}>
                Cancel
              </button>
              <button
                type="button"
                disabled={saveMutation.isPending}
                className="btn-primary"
                onClick={() => saveMutation.mutate(editing)}
              >
                {saveMutation.isPending ? 'Saving...' : 'Save Menu Item'}
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Menu Item"
        message={`Remove "${deleteTarget?.label}" from navigation?`}
        loading={deleteMutation.isPending}
        onConfirm={() => deleteMutation.mutate(deleteTarget._id)}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
