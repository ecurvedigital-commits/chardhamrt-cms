import { useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Save } from 'lucide-react';
import { apiRequest } from '../api/client.js';
import { useToast } from '../context/ToastContext.jsx';
import { useUnsavedWarning } from '../hooks/useUnsavedWarning.js';
import ImageUploader from '../components/ui/ImageUploader.jsx';

export default function SiteSettingsPage() {
  const toast = useToast();
  const qc = useQueryClient();

  const { data, isLoading, error } = useQuery({
    queryKey: ['site-settings'],
    queryFn: () => apiRequest('/api/admin/site-settings'),
  });

  const {
    register,
    control,
    handleSubmit,
    reset,
    formState: { isDirty },
  } = useForm({
    defaultValues: {},
  });

  useUnsavedWarning(isDirty);

  useEffect(() => {
    if (data) reset(data);
  }, [data, reset]);

  const mutation = useMutation({
    mutationFn: (values) =>
      apiRequest('/api/admin/site-settings', { method: 'PUT', body: values }),
    onSuccess: (updated) => {
      qc.setQueryData(['site-settings'], updated);
      reset(updated);
      toast.success('Site settings saved');
    },
    onError: (err) => toast.error(err.message),
  });

  if (isLoading) return <div className="py-12 text-center text-sm text-slate-500">Loading settings...</div>;
  if (error) return <div className="card text-red-600">{error.message}</div>;

  return (
    <form onSubmit={handleSubmit((v) => mutation.mutate(v))} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Site Settings</h1>
          <p className="text-sm text-slate-500">Brand identity, contact details, social links & SEO metadata</p>
        </div>
        <button type="submit" disabled={mutation.isPending} className="btn-primary">
          <Save className="h-4 w-4" />
          {mutation.isPending ? 'Saving...' : 'Save Settings'}
        </button>
      </div>

      <div className="card space-y-4">
        <h2 className="text-base font-semibold text-slate-900">Brand & Media</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="label">Brand Name</label>
            <input className="input-field" {...register('brandName')} />
          </div>
          <div>
            <label className="label">Copyright Text</label>
            <input className="input-field" {...register('copyright')} />
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <Controller
            name="logo"
            control={control}
            render={({ field }) => (
              <ImageUploader label="Site Logo" value={field.value} onChange={field.onChange} />
            )}
          />
          <Controller
            name="favicon"
            control={control}
            render={({ field }) => (
              <ImageUploader label="Favicon" value={field.value} onChange={field.onChange} />
            )}
          />
        </div>
      </div>

      <div className="card space-y-4">
        <h2 className="text-base font-semibold text-slate-900">Contact & WhatsApp</h2>
        <div className="grid gap-4 md:grid-cols-3">
          <div>
            <label className="label">Phone Number</label>
            <input className="input-field" {...register('phone')} />
          </div>
          <div>
            <label className="label">WhatsApp Number (with country code)</label>
            <input className="input-field" {...register('whatsappNumber')} />
          </div>
          <div>
            <label className="label">Email</label>
            <input type="email" className="input-field" {...register('email')} />
          </div>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="label">Office Address</label>
            <input className="input-field" {...register('officeAddress')} />
          </div>
          <div>
            <label className="label">WhatsApp Default Message</label>
            <input className="input-field" {...register('whatsappDefaultMessage')} />
          </div>
        </div>
        <div>
          <label className="label">Footer About Text</label>
          <textarea rows={2} className="input-field" {...register('footerText')} />
        </div>
      </div>

      <div className="card space-y-4">
        <h2 className="text-base font-semibold text-slate-900">Social Links</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <div>
            <label className="label">Facebook URL</label>
            <input className="input-field" {...register('socialLinks.facebook')} />
          </div>
          <div>
            <label className="label">Instagram URL</label>
            <input className="input-field" {...register('socialLinks.instagram')} />
          </div>
          <div>
            <label className="label">YouTube URL</label>
            <input className="input-field" {...register('socialLinks.youtube')} />
          </div>
          <div>
            <label className="label">Twitter / X URL</label>
            <input className="input-field" {...register('socialLinks.twitter')} />
          </div>
        </div>
      </div>

      <div className="card space-y-4">
        <h2 className="text-base font-semibold text-slate-900">SEO Metadata</h2>
        <div>
          <label className="label">SEO Title</label>
          <input className="input-field" {...register('seo.title')} />
        </div>
        <div>
          <label className="label">SEO Description</label>
          <textarea rows={2} className="input-field" {...register('seo.description')} />
        </div>
        <Controller
          name="seo.ogImage"
          control={control}
          render={({ field }) => (
            <ImageUploader label="OpenGraph Share Image" value={field.value} onChange={field.onChange} />
          )}
        />
      </div>
    </form>
  );
}
