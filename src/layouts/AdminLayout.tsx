import React, { useState } from 'react';
import {
  LayoutDashboard,
  Package,
  UserCheck,
  Truck,
  Users,
  Map,
  MapPin,
  Receipt,
  Radio,
  Bell,
  Settings,
  Menu,
  X,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Shield,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface AdminLayoutProps {
  children: React.ReactNode;
  activeTab?: string;
  currentRoute?: string;
  onNavigate: (route: string) => void;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({
  children,
  activeTab,
  currentRoute,
  onNavigate,
}) => {
  const { user, logout } = useAuth();
  const [isCollapsed, setIsCollapsed] = useState<boolean>(false);
  const [isMobileOpen, setIsMobileOpen] = useState<boolean>(false);

  const active = activeTab || (() => {
    if (currentRoute?.startsWith('/admin/orders')) return 'orders';
    if (currentRoute?.startsWith('/admin/assignment')) return 'assignment';
    if (currentRoute?.startsWith('/admin/tracking')) return 'tracking';
    if (currentRoute?.startsWith('/admin/agents')) return 'agents';
    if (currentRoute?.startsWith('/admin/customers')) return 'customers';
    if (currentRoute?.startsWith('/admin/zones')) return 'zones';
    if (currentRoute?.startsWith('/admin/areas')) return 'areas';
    if (currentRoute?.startsWith('/admin/rate-cards')) return 'rate-cards';
    if (currentRoute?.startsWith('/admin/notifications')) return 'notifications';
    if (currentRoute?.startsWith('/admin/settings')) return 'settings';
    return 'dashboard';
  })();

  const navSections = [
    {
      title: 'OPERATIONS',
      items: [
        { id: 'dashboard', label: 'Operations Hub', icon: LayoutDashboard, route: '/admin/dashboard' },
        { id: 'orders', label: 'Shipments', icon: Package, route: '/admin/orders' },
        { id: 'assignment', label: 'Assignment Center', icon: UserCheck, route: '/admin/assignment' },
        { id: 'tracking', label: 'Live Tracking Radar', icon: Radio, route: '/admin/tracking' },
      ],
    },
    {
      title: 'NETWORK & FLEET',
      items: [
        { id: 'agents', label: 'Fleet Management', icon: Truck, route: '/admin/agents' },
        { id: 'customers', label: 'Customers', icon: Users, route: '/admin/customers' },
        { id: 'zones', label: 'Zone Management', icon: Map, route: '/admin/zones' },
        { id: 'areas', label: 'Service Areas', icon: MapPin, route: '/admin/areas' },
      ],
    },
    {
      title: 'COMMERCIAL & SYSTEM',
      items: [
        { id: 'rate-cards', label: 'Rate Matrix', icon: Receipt, route: '/admin/rate-cards' },
        { id: 'notifications', label: 'Audit Logs', icon: Bell, route: '/admin/notifications' },
        { id: 'settings', label: 'System Settings', icon: Settings, route: '/admin/settings' },
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-[#F1F5F9] text-slate-800 flex flex-col md:flex-row">
      {/* Mobile Top Header */}
      <div className="md:hidden sticky top-9 z-30 bg-[#0F172A] border-b border-slate-800 px-4 h-14 flex items-center justify-between text-white">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-indigo-500 flex items-center justify-center text-white font-bold shadow-sm">
            <div className="w-3.5 h-3.5 border-2 border-white rounded-full border-t-transparent animate-spin" />
          </div>
          <span className="font-bold text-base text-white tracking-tight">Last-Mile</span>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 uppercase">
            Admin
          </span>
        </div>
        <button
          onClick={() => setIsMobileOpen(!isMobileOpen)}
          className="p-1.5 text-slate-300 hover:text-white rounded-lg bg-slate-800"
        >
          {isMobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Sidebar (Desktop + Mobile Drawer) */}
      <aside
        className={`${
          isMobileOpen ? 'fixed inset-0 z-40 flex' : 'hidden'
        } md:sticky md:top-9 md:flex md:h-[calc(100vh-36px)] flex-col bg-[#0F172A] text-white shrink-0 border-r border-slate-800 transition-all duration-200 ${
          isCollapsed ? 'w-20' : 'w-64'
        }`}
      >
        {/* Mobile Backdrop */}
        {isMobileOpen && (
          <div
            className="fixed inset-0 bg-slate-950/70 md:hidden"
            onClick={() => setIsMobileOpen(false)}
          />
        )}

        <div className="relative z-10 flex flex-col h-full w-full bg-[#0F172A]">
          {/* Logo Header */}
          <div className="p-5 flex items-center justify-between border-b border-slate-800/80">
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center shadow-md shrink-0">
                <div className="w-4 h-4 border-2 border-white rounded-full border-t-transparent animate-spin" />
              </div>
              {!isCollapsed && (
                <div className="min-w-0">
                  <div className="text-base font-bold text-white tracking-tight flex items-center gap-1.5">
                    Last-Mile
                  </div>
                  <div className="text-[10px] text-slate-400 uppercase tracking-widest font-semibold">
                    Operations HQ
                  </div>
                </div>
              )}
            </div>

            <button
              onClick={() => setIsCollapsed(!isCollapsed)}
              className="hidden md:flex p-1 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
            >
              {isCollapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>
          </div>

          {/* Navigation Items */}
          <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
            {navSections.map((section, sIdx) => (
              <div key={sIdx}>
                {!isCollapsed && (
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 px-3 mb-1.5 font-mono">
                    {section.title}
                  </div>
                )}
                <div className="space-y-1">
                  {section.items.map((item) => {
                    const Icon = item.icon;
                    const isActive = active === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => {
                          onNavigate(item.route);
                          setIsMobileOpen(false);
                        }}
                        title={isCollapsed ? item.label : undefined}
                        className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs transition-all ${
                          isActive
                            ? 'bg-indigo-600 text-white font-bold shadow-md shadow-indigo-600/30'
                            : 'text-slate-400 hover:text-white hover:bg-slate-800 font-medium'
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        {!isCollapsed && <span className="truncate">{item.label}</span>}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          {/* Admin User Footer Card */}
          <div className="p-3 border-t border-slate-800">
            <div className="flex items-center gap-3 p-2.5 bg-slate-800/60 rounded-2xl border border-slate-700/50">
              <div className="w-9 h-9 rounded-full bg-indigo-400/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 font-bold text-xs shrink-0">
                AD
              </div>
              {!isCollapsed && (
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-white truncate">{user?.name || 'Admin Portal'}</p>
                  <p className="text-[10px] text-slate-400 uppercase tracking-wider">HQ Control</p>
                </div>
              )}
              <button
                onClick={() => logout()}
                title="Sign Out"
                className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-lg transition-colors shrink-0"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Command Center Body */}
      <main className="flex-1 overflow-y-auto min-w-0 bg-[#F1F5F9]">
        <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">
          {children}
        </div>
      </main>
    </div>
  );
};
