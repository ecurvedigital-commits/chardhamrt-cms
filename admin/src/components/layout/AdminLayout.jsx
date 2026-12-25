import { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Settings,
  Menu as MenuIcon,
  Film,
  Images,
  Package,
  ShieldCheck,
  Camera,
  ImagePlus,
  Handshake,
  Award,
  HelpCircle,
  MessageSquareQuote,
  FileText,
  FileDown,
  KeyRound,
  Lock,
  LogOut,
  Wand2,
  Code2,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import PreviewJsonModal from '../ui/PreviewJsonModal.jsx';

const NAV_ITEMS = [
  { to: '/visual-editor', label: 'Visual Site Editor', icon: Wand2 },
  { to: '/site-settings', label: 'Site Settings', icon: Settings },
  { to: '/navigation', label: 'Navigation', icon: MenuIcon },
  { to: '/hero', label: 'Hero & Videos', icon: Film },
  { to: '/hero-slider', label: 'Hero Slider', icon: Images },
  { to: '/packages', label: 'Packages', icon: Package },
  { to: '/brochures', label: 'Itinerary Brochures', icon: FileDown },
  { to: '/trust', label: 'Trust & Stats', icon: ShieldCheck },
  { to: '/story', label: 'Our Story', icon: Camera },
  { to: '/gallery', label: 'Gallery', icon: ImagePlus },
  { to: '/partners', label: 'Associated With', icon: Handshake },
  { to: '/certifications', label: 'Certifications', icon: Award },
  { to: '/faqs', label: 'FAQs', icon: HelpCircle },
  { to: '/testimonials', label: 'Testimonials', icon: MessageSquareQuote },
  { to: '/footer', label: 'Footer & Enquiry', icon: FileText },
  { to: '/api-keys', label: 'API Keys', icon: KeyRound },
  { to: '/change-password', label: 'Change Password', icon: Lock },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  // the visual editor needs the whole width: the sidebar becomes a slide-in menu there
  const wide = useLocation().pathname === '/visual-editor';
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);

  // The API rejects every /api/admin/* call until the default password is changed.
  const locked = Boolean(user?.mustChangePassword);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div
          className={`fixed inset-0 z-30 bg-slate-900/40 ${wide ? '' : 'lg:hidden'}`}
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform ${wide ? '' : 'lg:sticky lg:top-0 lg:h-screen lg:shrink-0 lg:translate-x-0'} ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-200 px-4">
          <div>
            <p className="text-sm font-bold text-slate-900">Raghuvanshi Travels</p>
            <p className="text-[11px] font-medium text-saffron-600">chardhamrt.com CMS</p>
          </div>
          <button
            type="button"
            className={`rounded-lg p-1 text-slate-400 hover:bg-slate-100 ${wide ? '' : 'lg:hidden'}`}
            onClick={() => setSidebarOpen(false)}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-3">
          {locked && (
            <p className="mb-2 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
              Change your password to unlock all tabs.
            </p>
          )}
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) =>
            locked && to !== '/change-password' ? (
              <div
                key={to}
                aria-disabled="true"
                title="Change your password to unlock this tab"
                className="flex cursor-not-allowed items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-slate-400"
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span className="flex-1">{label}</span>
                <Lock className="h-3.5 w-3.5 shrink-0" />
              </div>
            ) : (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
                  isActive
                    ? 'bg-saffron-50 text-saffron-700'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`
              }
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{label}</span>
            </NavLink>
            )
          )}
        </nav>

        <div className="border-t border-slate-200 p-3">
          <div className="mb-2 truncate px-2 text-xs text-slate-500">{user?.email}</div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-red-600 hover:bg-red-50"
          >
            <LogOut className="h-4 w-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6">
          <button
            type="button"
            aria-label="Open menu"
            className={`rounded-lg p-2 text-slate-600 hover:bg-slate-100 ${wide ? '' : 'lg:hidden'}`}
            onClick={() => setSidebarOpen(true)}
          >
            <MenuIcon className="h-5 w-5" />
          </button>
          <div className="hidden text-xs font-medium text-slate-500 lg:block">
            Home Page Content Management System
          </div>
          <div className="flex items-center gap-2">
            {!locked && (
              <button
                type="button"
                onClick={() => setPreviewOpen(true)}
                className="btn-secondary py-1.5 text-xs"
              >
                <Code2 className="h-4 w-4 text-saffron-600" />
                Preview JSON
              </button>
            )}
          </div>
        </header>

        <main className={wide ? 'min-w-0 flex-1' : 'flex-1 p-4 sm:p-6'}>
          <div className={wide ? '' : 'mx-auto max-w-6xl'}>
            <Outlet />
          </div>
        </main>
      </div>

      {!locked && <PreviewJsonModal open={previewOpen} onClose={() => setPreviewOpen(false)} />}
    </div>
  );
}
