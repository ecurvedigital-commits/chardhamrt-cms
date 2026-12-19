import { useState } from 'react';
import { GripVertical, ArrowUp, ArrowDown } from 'lucide-react';

export default function SortableList({ items, getId = (item) => item._id, onReorder, renderItem }) {
  const [dragIndex, setDragIndex] = useState(null);

  const move = (from, to) => {
    if (to < 0 || to >= items.length || from === to) return;
    const next = [...items];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    onReorder(next);
  };

  return (
    <div className="space-y-2">
      {items.map((item, idx) => (
        <div
          key={getId(item)}
          draggable
          onDragStart={() => setDragIndex(idx)}
          onDragOver={(e) => e.preventDefault()}
          onDrop={() => {
            if (dragIndex !== null && dragIndex !== idx) {
              move(dragIndex, idx);
            }
            setDragIndex(null);
          }}
          onDragEnd={() => setDragIndex(null)}
          className={`flex items-center gap-3 rounded-xl border bg-white p-3 shadow-sm transition ${
            dragIndex === idx ? 'border-saffron-500 opacity-60' : 'border-slate-200'
          }`}
        >
          <div className="cursor-grab text-slate-400 hover:text-slate-600" title="Drag to reorder">
            <GripVertical className="h-5 w-5" />
          </div>
          <div className="min-w-0 flex-1">{renderItem(item, idx)}</div>
          <div className="flex shrink-0 items-center gap-1">
            <button
              type="button"
              onClick={() => move(idx, idx - 1)}
              disabled={idx === 0}
              className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30"
              title="Move up"
            >
              <ArrowUp className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => move(idx, idx + 1)}
              disabled={idx === items.length - 1}
              className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30"
              title="Move down"
            >
              <ArrowDown className="h-4 w-4" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
