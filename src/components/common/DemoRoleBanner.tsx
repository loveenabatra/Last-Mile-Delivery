import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { UserRole } from '../../types';
import { Shield, User, Truck, RotateCcw, Sparkles } from 'lucide-react';
import { mockStorage } from '../../services/mockStorage';
import { useToast } from '../../context/ToastContext';

interface DemoRoleBannerProps {
  onNavigate?: (route: string) => void;
  onNavigateRole?: (role: UserRole) => void;
}

export const DemoRoleBanner: React.FC<DemoRoleBannerProps> = ({ onNavigate, onNavigateRole }) => {
  const { currentRole, switchRole, user } = useAuth();
  const { success } = useToast();

  const handleRoleChange = (role: UserRole) => {
    switchRole(role);
    success(`Switched to ${role}`, `Now experiencing the ${role.toLowerCase()} portal.`);
    if (onNavigate) {
      if (role === 'ADMIN') onNavigate('/admin/dashboard');
      else if (role === 'AGENT') onNavigate('/agent/dashboard');
      else onNavigate('/customer/dashboard');
    }
    if (onNavigateRole) {
      onNavigateRole(role);
    }
  };

  const handleResetData = () => {
    mockStorage.resetAll();
    success('Mock Data Reset', 'Initial logistics demo state restored.');
    window.location.reload();
  };

  return (
    <div className="sticky top-0 z-40 bg-[#0F172A] text-white border-b border-slate-800 px-4 sm:px-6 py-2 text-xs select-none">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
        {/* Left: Active Persona */}
        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-indigo-500/20 border border-indigo-500/30 text-indigo-300 font-semibold tracking-wide uppercase text-[10px]">
            <Sparkles className="w-3 h-3 text-indigo-400" />
            <span>Multi-Role Logistics Portal</span>
          </div>
          <span className="text-slate-600 hidden sm:inline">•</span>
          <div className="text-slate-300 font-medium hidden sm:flex items-center gap-1.5">
            <span className="text-slate-400">Logged in as:</span>
            <span className="font-semibold text-white">{user?.name}</span>
            <span className="px-2 py-0.5 rounded-md bg-slate-800 text-[10px] text-slate-300 font-mono border border-slate-700">
              {currentRole}
            </span>
          </div>
        </div>

        {/* Right: Instant Role Switcher Tabs */}
        <div className="flex items-center gap-2">
          <div className="flex bg-slate-800/90 p-0.5 rounded-xl border border-slate-700/60">
            <button
              onClick={() => handleRoleChange('CUSTOMER')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                currentRole === 'CUSTOMER'
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span>Customer</span>
            </button>

            <button
              onClick={() => handleRoleChange('AGENT')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                currentRole === 'AGENT'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Truck className="w-3.5 h-3.5" />
              <span>Agent</span>
            </button>

            <button
              onClick={() => handleRoleChange('ADMIN')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                currentRole === 'ADMIN'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Shield className="w-3.5 h-3.5" />
              <span>Admin HQ</span>
            </button>
          </div>

          <button
            onClick={handleResetData}
            title="Reset Mock Store to Default Seeds"
            className="p-1.5 text-slate-400 hover:text-slate-100 hover:bg-slate-800 rounded-lg transition-colors border border-transparent hover:border-slate-700 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
