import { useRef, useState } from 'react';
import { Video, Upload, Trash2, Loader2 } from 'lucide-react';
import { resolveMediaUrl, uploadMediaFile } from '../../api/client.js';
import { useToast } from '../../context/ToastContext.jsx';

export default function VideoUploader({ label, value, onChange }) {
  const inputRef = useRef(null);
  const toast = useToast();
  const [uploading, setUploading] = useState(false);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await uploadMediaFile(file, value);
      onChange(res.url);
      toast.success('Video uploaded');
    } catch (err) {
      toast.error(err.message || 'Video upload failed');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const previewUrl = resolveMediaUrl(value);

  return (
    <div className="space-y-2">
      {label && <label className="label">{label}</label>}
      <div className="flex flex-col gap-3 rounded-lg border border-dashed border-slate-300 bg-slate-50/70 p-3 sm:flex-row sm:items-center">
        <div className="flex h-20 w-32 shrink-0 items-center justify-center overflow-hidden rounded-md border border-slate-200 bg-slate-900">
          {previewUrl ? (
            <video src={previewUrl} className="h-full w-full object-cover" muted controls />
          ) : (
            <Video className="h-6 w-6 text-slate-400" />
          )}
        </div>

        <div className="flex-1 space-y-2">
          <input
            type="text"
            className="input-field text-xs"
            placeholder="Video URL (mp4/webm) or upload..."
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
          />
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={inputRef}
              type="file"
              accept="video/mp4,video/webm"
              className="hidden"
              onChange={handleFileChange}
            />
            <button
              type="button"
              className="btn-secondary py-1.5 text-xs"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
            >
              {uploading ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" /> Uploading...
                </>
              ) : (
                <>
                  <Upload className="h-3.5 w-3.5" /> {value ? 'Replace Video' : 'Upload Video'}
                </>
              )}
            </button>
            {value && (
              <button
                type="button"
                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50"
                onClick={() => onChange('')}
              >
                <Trash2 className="h-3.5 w-3.5" /> Remove
              </button>
            )}
          </div>
          <p className="text-xs text-slate-500">MP4 or WebM, max 50 MB.</p>
        </div>
      </div>
    </div>
  );
}
