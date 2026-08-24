import React, { useState, useEffect } from 'react';
import {
  Truck,
  Package,
  History,
  User,
  MapPin,
  LogOut,
  Navigation,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { mockAgentService } from '../services/agentService';
import { useToast } from '../context/ToastContext';

interface AgentLayoutProps {
  children: React.ReactNode;
  activeTab?: string;
  currentRoute?: string;
  onNavigate: (route: string) => void;
}

export const AgentLayout: React.FC<AgentLayoutProps> = ({
  children,
  activeTab,
  currentRoute,
  onNavigate,
}) => {
  const { user, logout } = useAuth();
  const { success, warning } = useToast();
  const [isAvailable, setIsAvailable] = useState<boolean>(true);
  const [isToggling, setIsToggling] = useState<boolean>(false);

  const active = activeTab || (() => {
    if (currentRoute?.startsWith('/agent/deliveries')) return 'deliveries';
    if (currentRoute?.startsWith('/agent/history')) return 'history';
    if (currentRoute?.startsWith('/agent/profile')) return 'profile';
    return 'dashboard';
  })();

  useEffect(() => {
    if (user?.id) {
      mockAgentService.getAgentById(user.id).then((agt) => {
        if (agt) setIsAvailable(agt.isAvailable);
      });
    }
  }, [user]);

  const handleToggleAvailability = async () => {
    if (!user?.id) return;
    setIsToggling(true);
    try {
      const updated = await mockAgentService.toggleAvailability(user.id);
      setIsAvailable(updated.isAvailable);
      if (updated.isAvailable) {
        success('Status: ONLINE & AVAILABLE', 'You are now receiving active delivery dispatches.');
      } else {
        warning('Status: OFFLINE', 'You will not receive new assignments.');
      }
    } finally {
      setIsToggling(false);
    }
  };

  const navItems = [
    { id: 'dashboard', label: 'Run Dashboard', icon: Navigation, route: '/agent/dashboard' },
    { id: 'deliveries', label: 'Active Runs', icon: Package, route: '/agent/deliveries' },
    { id: 'history', label: 'History', icon: History, route: '/agent/history' },
    { id: 'profile', label: 'Agent Profile', icon: User, route: '/agent/profile' },
  ];

  return (
    <div className="min-h-screen bg-[#F1F5F9] text-slate-800 flex flex-col pb-20 md:pb-0">
      {/* Agent Top Header Bar */}
      <header className="border-b border-slate-200 bg-white sticky top-9 z-30 shadow-xs">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
          {/* Agent Brand / Identity */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center text-white font-bold shadow-sm">
              <Truck className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-slate-900">{user?.name}</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                  {user?.id ? user.id.toUpperCase() : 'AGENT #101'}
                </span>
              </div>
              <div className="text-[11px] text-slate-500 flex items-center gap-1">
                <MapPin className="w-3 h-3 text-emerald-600" />
                <span>{user?.assignedZone || 'Zone A (Metro Fleet)'}</span>
              </div>
            </div>
          </div>

          {/* Availability Toggle Button */}
          <div className="flex items-center gap-2">
            <button
              onClick={handleToggleAvailability}
              disabled={isToggling}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all shadow-xs cursor-pointer ${
                isAvailable
                  ? 'bg-emerald-50 border border-emerald-300 text-emerald-700'
                  : 'bg-slate-100 border border-slate-200 text-slate-500'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  isAvailable ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'
                }`}
              />
              <span>{isAvailable ? 'ONLINE' : 'OFFLINE'}</span>
            </button>

            <button
              onClick={() => logout()}
              title="Sign Out"
              className="p-2 text-slate-400 hover:text-rose-600 hover:bg-slate-100 rounded-xl transition-colors ml-1"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Desktop Nav for Agent */}
        <div className="hidden md:flex max-w-4xl mx-auto px-4 border-t border-slate-100 items-center gap-1 py-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = active === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.route)}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-emerald-600 text-white shadow-xs font-bold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Agent Area */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-5">{children}</main>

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
                isActive ? 'text-emerald-600 font-bold' : 'text-slate-500 hover:text-slate-800'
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
