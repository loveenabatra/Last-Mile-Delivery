import React from 'react';
import {
  Package,
  PlusCircle,
  LayoutDashboard,
  User,
  LogOut,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { UserAvatar } from '../components/common/UserAvatar';

interface CustomerLayoutProps {
  children: React.ReactNode;
  activeTab?: string;
  currentRoute?: string;
  onNavigate: (route: string) => void;
}

export const CustomerLayout: React.FC<CustomerLayoutProps> = ({
  children,
  activeTab,
  currentRoute,
  onNavigate,
}) => {
  const { user, logout } = useAuth();

  const active = activeTab || (() => {
    if (currentRoute?.startsWith('/customer/orders/new')) return 'new-order';
    if (currentRoute?.startsWith('/customer/orders')) return 'orders';
    if (currentRoute?.startsWith('/customer/profile')) return 'profile';
    return 'dashboard';
  })();

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, route: '/customer/dashboard' },
    { id: 'orders', label: 'My Orders', icon: Package, route: '/customer/orders' },
    { id: 'new-order', label: 'Book Delivery', icon: PlusCircle, route: '/customer/orders/new' },
    { id: 'profile', label: 'Profile', icon: User, route: '/customer/profile' },
  ];

  return (
    <div className="min-h-screen bg-[#F1F5F9] text-slate-800 flex flex-col pb-20 md:pb-0">
      {/* Top Navbar */}
      <header className="border-b border-slate-200 bg-white sticky top-9 z-30 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Logo & Tagline */}
          <div className="flex items-center gap-6">
            <button
              onClick={() => onNavigate('/customer/dashboard')}
              className="flex items-center gap-3 text-left group cursor-pointer"
            >
              <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition-transform font-bold text-sm">
                LM
              </div>
              <div>
                <div className="text-base font-bold tracking-tight text-slate-900 flex items-center gap-2">
                  Last-Mile
                  <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100">
                    Customer Portal
                  </span>
                </div>
                <div className="text-[10px] text-slate-500 font-medium hidden sm:block">
                  Live Dispatch & Doorstep Tracking
                </div>
              </div>
            </button>

            {/* Desktop Navigation Links */}
            <nav className="hidden md:flex items-center gap-1.5 ml-4">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = active === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => onNavigate(item.route)}
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                      isActive
                        ? 'bg-indigo-600 text-white shadow-sm font-bold'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Right Header Actions */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => onNavigate('/customer/orders/new')}
              className="hidden sm:flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm transition-all cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Book Delivery</span>
            </button>

            {/* User Profile Pill */}
            <div className="flex items-center gap-2 pl-3 border-l border-slate-200">
              <UserAvatar
                name={user?.name || 'Customer'}
                src={user?.avatar}
                role="CUSTOMER"
                size="sm"
                shape="circle"
                showStatusDot={true}
                status="ONLINE"
              />
              <div className="hidden lg:block text-left">
                <div className="text-xs font-bold text-slate-800">{user?.name}</div>
                <div className="text-[10px] text-slate-500 truncate max-w-[120px]">{user?.email}</div>
              </div>
              <button
                onClick={() => logout()}
                title="Sign Out"
                className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-slate-100 rounded-lg transition-colors ml-1 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {children}
      </main>

      {/* Mobile Bottom Dock Navigation */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 bg-white/95 border-t border-slate-200 backdrop-blur-lg z-40 px-2 py-2 flex items-center justify-around shadow-lg">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = active === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.route)}
              className={`flex flex-col items-center gap-1 p-2 rounded-xl text-[10px] font-medium transition-all ${
                isActive ? 'text-indigo-600 font-bold' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
