import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import EditContentPage from '@/components/admin/EditContentPage';
import GalleryManager from '@/components/admin/GalleryManager';
import ReservationManager from '@/components/admin/ReservationManager';
import FooterSettings from '@/components/admin/FooterSettings';
import {
  LayoutDashboard,
  FileEdit,
  Image,
  CalendarCheck,
  Settings,
  LogOut,
  Menu,
  X,
  ChevronRight,
  User,
} from 'lucide-react';

type SidebarItem = {
  id: string;
  label: string;
  icon: React.ReactNode;
};

const sidebarItems: SidebarItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
  { id: 'edit-content', label: 'Edit Content', icon: <FileEdit className="w-5 h-5" /> },
  { id: 'gallery', label: 'Gallery', icon: <Image className="w-5 h-5" /> },
  { id: 'reservation', label: 'Reservation', icon: <CalendarCheck className="w-5 h-5" /> },
  { id: 'settings', label: 'Settings', icon: <Settings className="w-5 h-5" /> },
];

// Dashboard Home Content
const DashboardHome = () => {
  const [counts, setCounts] = useState({
    gallery: 0,
    categories: 0,
    services: 0,
    about: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCounts = async () => {
      const [
        { count: galleryCount },
        { count: categoriesCount },
        { count: servicesCount },
        { count: aboutCount }
      ] = await Promise.all([
        supabase.from('gallery').select('*', { count: 'exact', head: true }),
        supabase.from('gallery_categories').select('*', { count: 'exact', head: true }),
        supabase.from('reservation_services').select('*', { count: 'exact', head: true }),
        supabase.from('about_us_content').select('*', { count: 'exact', head: true }),
      ]);

      setCounts({
        gallery: galleryCount || 0,
        categories: categoriesCount || 0,
        services: servicesCount || 0,
        about: aboutCount || 0,
      });
      setLoading(false);
    };

    fetchCounts();
  }, []);

  const cards = [
    { title: 'Gallery Items', value: loading ? '—' : counts.gallery, color: 'bg-blush/20 text-charcoal border-blush/30' },
    { title: 'Categories', value: loading ? '—' : counts.categories, color: 'bg-gold/20 text-charcoal border-gold/30' },
    { title: 'Services', value: loading ? '—' : counts.services, color: 'bg-charcoal/5 text-charcoal border-charcoal/10' },
    { title: 'Content Blocks', value: loading ? '—' : counts.about, color: 'bg-cream text-charcoal border-charcoal/10' },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="bg-white/60 backdrop-blur-md rounded-2xl border border-charcoal/10 p-8 shadow-sm">
        <h2 className="font-serif text-3xl md:text-4xl text-charcoal">Overview</h2>
        <p className="text-charcoal/60 mt-2 font-sans text-base max-w-2xl">
          Welcome to your administration dashboard. Here's a quick summary of your current content.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {cards.map((card) => (
          <div
            key={card.title}
            className={`${card.color} rounded-2xl p-6 border shadow-sm transition-all hover:shadow-md hover:-translate-y-1`}
          >
            <p className="text-charcoal/70 text-xs font-sans uppercase tracking-widest font-medium">{card.title}</p>
            <p className="text-charcoal text-4xl font-serif mt-3">{card.value}</p>
          </div>
        ))}
      </div>

      <div className="bg-white/60 backdrop-blur-md rounded-2xl border border-charcoal/10 p-8 shadow-sm">
        <h3 className="font-serif text-2xl text-charcoal mb-3">Quick Actions</h3>
        <p className="text-charcoal/60 text-base font-sans">
          Use the sidebar to navigate between sections. You can edit content, manage gallery images,
          handle reservations, and configure site settings.
        </p>
      </div>
    </div>
  );
};

// Placeholder content for other pages
const PlaceholderPage = ({ title }: { title: string }) => (
  <div className="space-y-4">
    <h2 className="font-serif text-2xl md:text-3xl text-charcoal">{title}</h2>
    <div className="bg-white/60 backdrop-blur-sm rounded-xl border border-charcoal/10 p-8 text-center">
      <p className="text-charcoal/50 font-sans">
        This section is coming soon. Content management will be available here.
      </p>
    </div>
  </div>
);

const AdminDashboard = () => {
  const [activeSection, setActiveSection] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [adminUser, setAdminUser] = useState<{ email?: string; role?: string } | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    // Check if user is authenticated
    const isAuth = localStorage.getItem('admin_authenticated');
    const userData = localStorage.getItem('admin_user');

    if (!isAuth || isAuth !== 'true') {
      navigate('/admin');
      return;
    }

    if (userData) {
      try {
        setAdminUser(JSON.parse(userData));
      } catch {
        navigate('/admin');
      }
    }
  }, [navigate]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    localStorage.removeItem('admin_authenticated');
    localStorage.removeItem('admin_user');
    navigate('/admin');
  };

  const renderContent = () => {
    switch (activeSection) {
      case 'dashboard':
        return <DashboardHome />;
      case 'edit-content':
        return <EditContentPage />;
      case 'gallery':
        return <GalleryManager />;
      case 'reservation':
        return <ReservationManager />;
      case 'settings':
        return <FooterSettings />;
      default:
        return <DashboardHome />;
    }
  };

  return (
    <div className="min-h-screen bg-offwhite flex">
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-charcoal/30 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-72 bg-cream border-r border-charcoal/10 flex flex-col transform transition-transform duration-300 ease-in-out ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Sidebar Header */}
        <div className="p-6 border-b border-charcoal/10">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="font-serif italic text-xl text-charcoal tracking-wide">
                Daylis Velazquez
              </h1>
              <p className="text-charcoal/40 text-xs font-sans tracking-widest uppercase mt-1">
                Admin Panel
              </p>
            </div>
            <button
              className="lg:hidden text-charcoal/60 hover:text-charcoal transition-colors"
              onClick={() => setSidebarOpen(false)}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto">
          {sidebarItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setActiveSection(item.id);
                setSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-sans transition-all duration-200 group ${
                activeSection === item.id
                  ? 'bg-charcoal text-cream shadow-md'
                  : 'text-charcoal/70 hover:bg-charcoal/5 hover:text-charcoal'
              }`}
            >
              <span className={`${activeSection === item.id ? 'text-cream' : 'text-charcoal/50 group-hover:text-charcoal'}`}>
                {item.icon}
              </span>
              <span className="flex-1 text-left">{item.label}</span>
              {activeSection === item.id && (
                <ChevronRight className="w-4 h-4 text-cream/60" />
              )}
            </button>
          ))}
        </nav>

        {/* User Info & Logout */}
        <div className="p-4 border-t border-charcoal/10 space-y-3">
          {/* User Info */}
          <div className="flex items-center gap-3 px-3 py-2">
            <div className="w-9 h-9 rounded-full bg-charcoal/10 flex items-center justify-center flex-shrink-0">
              <User className="w-4 h-4 text-charcoal/60" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-charcoal text-sm font-sans font-medium truncate">
                {adminUser?.email || 'Admin'}
              </p>
              <p className="text-charcoal/40 text-xs font-sans capitalize">
                {adminUser?.role?.replace('_', ' ') || 'Super Admin'}
              </p>
            </div>
          </div>

          {/* Logout Button */}
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-sans text-red-600 hover:bg-red-50 transition-all duration-200"
          >
            <LogOut className="w-5 h-5" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-h-screen">
        {/* Top Bar */}
        <header className="bg-cream/80 backdrop-blur-md border-b border-charcoal/10 px-4 md:px-6 py-4 sticky top-0 z-30">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                className="lg:hidden text-charcoal/60 hover:text-charcoal transition-colors p-1"
                onClick={() => setSidebarOpen(true)}
              >
                <Menu className="w-6 h-6" />
              </button>
              <div>
                <h2 className="font-serif text-lg text-charcoal capitalize">
                  {activeSection.replace('-', ' ')}
                </h2>
              </div>
            </div>
            <div className="text-charcoal/40 text-xs font-sans hidden sm:block">
              {new Date().toLocaleDateString('en-US', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 md:p-6 lg:p-8">
          <div className="animate-fade-in">
            {renderContent()}
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;
