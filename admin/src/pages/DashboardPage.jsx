import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  Package,
  Inbox,
  HelpCircle,
  MessageSquareQuote,
  KeyRound,
  Camera,
  Handshake,
  Award,
  ArrowRight,
} from 'lucide-react';
import { apiRequest } from '../api/client.js';

export default function DashboardPage() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['dashboard'],
    queryFn: () => apiRequest('/api/admin/dashboard'),
  });

  if (isLoading) return <div className="py-12 text-center text-sm text-slate-500">Loading dashboard...</div>;
  if (error) return <div className="card text-red-600">{error.message}</div>;

  const { counts, recentEnquiries } = data;

  const stats = [
    { label: 'New Enquiries', value: counts.enquiriesNew, sub: `${counts.enquiriesTotal} total`, icon: Inbox, to: '/enquiries', highlight: true },
    { label: 'Yatra Packages', value: counts.packages, icon: Package, to: '/packages' },
    { label: 'FAQs', value: counts.faqs, icon: HelpCircle, to: '/faqs' },
    { label: 'Testimonials', value: counts.testimonials, icon: MessageSquareQuote, to: '/testimonials' },
    { label: 'Our Story Items', value: counts.stories, icon: Camera, to: '/story' },
    { label: 'Partners', value: counts.partners, icon: Handshake, to: '/partners' },
    { label: 'Certifications', value: counts.certifications, icon: Award, to: '/certifications' },
    { label: 'Active API Keys', value: counts.activeApiKeys, icon: KeyRound, to: '/api-keys' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-sm text-slate-500">Overview of chardhamrt.com home page content and enquiries</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <Link
              key={s.label}
              to={s.to}
              className={`card flex items-center justify-between transition hover:border-saffron-400 ${
                s.highlight && s.value > 0 ? 'border-saffron-300 bg-saffron-50/40' : ''
              }`}
            >
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{s.label}</p>
                <p className="mt-1 text-2xl font-bold text-slate-900">{s.value}</p>
                {s.sub && <p className="text-xs text-slate-500">{s.sub}</p>}
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-saffron-100 text-saffron-600">
                <Icon className="h-5 w-5" />
              </div>
            </Link>
          );
        })}
      </div>

      <div className="card">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">Recent Enquiries</h2>
          <Link to="/enquiries" className="inline-flex items-center gap-1 text-xs font-medium text-saffron-600 hover:underline">
            View all <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {recentEnquiries.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">No enquiries submitted yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                  <th className="pb-2">Name</th>
                  <th className="pb-2">Mobile</th>
                  <th className="pb-2">Package</th>
                  <th className="pb-2">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentEnquiries.map((e) => (
                  <tr key={e._id}>
                    <td className="py-2.5 font-medium text-slate-900">{e.name}</td>
                    <td className="py-2.5 text-slate-600">{e.mobile}</td>
                    <td className="py-2.5 text-slate-600">{e.package || '—'}</td>
                    <td className="py-2.5">
                      <span
                        className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
                          e.status === 'New'
                            ? 'bg-saffron-100 text-saffron-700'
                            : e.status === 'Contacted'
                            ? 'bg-blue-100 text-blue-700'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {e.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
