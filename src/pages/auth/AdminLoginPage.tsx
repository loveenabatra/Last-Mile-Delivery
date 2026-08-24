import React, { useState, useEffect } from 'react';
import {
  Compass,
  Shield,
  Lock,
  Mail,
  ArrowRight,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { authService } from '../../services/authService';
import { User as UserType } from '../../types';

interface AdminLoginPageProps {
  onNavigate: (route: string) => void;
}

export const AdminLoginPage: React.FC<AdminLoginPageProps> = ({ onNavigate }) => {
  const { loginAdmin, isLoading } = useAuth();
  const { success, error } = useToast();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('securePassword123');
  const [dbAdmins, setDbAdmins] = useState<UserType[]>([]);

  useEffect(() => {
    async function loadAdmins() {
      try {
        const users = await authService.getDatabaseUsers('ADMIN');
        setDbAdmins(users);
        if (users.length > 0) {
          setIdentifier(users[0].email);
        }
      } catch {
        // Continue
      }
    }
    loadAdmins();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim()) {
      error('Admin Email required', 'Please provide administrator credentials.');
      return;
    }
    try {
      const loggedUser = await loginAdmin(identifier.trim(), password);
      success(`Authorized: ${loggedUser.name}`, 'Access granted to Operations Command.');
      onNavigate('/admin/dashboard');
    } catch (err: any) {
      error('Authentication failed', err.message || 'Invalid admin credentials or clearance.');
    }
  };

  const handleSelectAdmin = (admin: UserType) => {
    setIdentifier(admin.email);
    setPassword('securePassword123');
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-center py-10 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* High-tech ambient grid background */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/3 right-1/4 w-80 h-80 bg-indigo-600/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header Logo */}
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center px-4">
        <button
          onClick={() => onNavigate('/')}
          className="inline-flex items-center gap-2.5 group cursor-pointer"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 flex items-center justify-center text-white shadow-lg shadow-blue-600/30 group-hover:scale-105 transition-transform">
            <Shield className="w-6 h-6" />
          </div>
          <span className="text-2xl font-extrabold tracking-tight text-white">Last-Mile</span>
        </button>

        <div className="mt-3 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/15 border border-blue-500/30 text-blue-300 text-xs font-semibold">
          <Shield className="w-3.5 h-3.5 text-blue-400" />
          <span>Operations Command & Hub Admin</span>
        </div>

        <h2 className="mt-2 text-2xl font-bold tracking-tight text-white">Administrator Access</h2>
        <p className="mt-1 text-xs text-slate-400">
          Global dispatch monitor, automated allocation engine, and pricing matrix controls
        </p>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md px-4 sm:px-0">
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 sm:p-8 backdrop-blur-md shadow-2xl space-y-4">
          
          {/* Live DB Admins List */}
          {dbAdmins.length > 0 && (
            <div>
              <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Hub Administrators (Live DB)
              </div>
              <div className="space-y-1.5 max-h-32 overflow-y-auto pr-1">
                {dbAdmins.map((adm) => {
                  const isSelected = identifier.toLowerCase() === adm.email.toLowerCase();
                  return (
                    <button
                      key={adm.id}
                      type="button"
                      onClick={() => handleSelectAdmin(adm)}
                      className={`w-full p-2 rounded-xl border text-left flex items-center justify-between gap-2.5 transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-blue-950/70 border-blue-500 text-white'
                          : 'bg-slate-950/60 border-slate-800 text-slate-300 hover:bg-slate-800/60'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <img
                          src={adm.avatar || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=80'}
                          alt={adm.name}
                          className="w-7 h-7 rounded-full object-cover border border-slate-700 shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-white truncate flex items-center gap-1">
                            <span>{adm.name}</span>
                            {isSelected && <UserCheck className="w-3 h-3 text-blue-400 shrink-0" />}
                          </div>
                          <div className="text-[10px] text-slate-400 truncate">{adm.email}</div>
                        </div>
                      </div>
                      <span className="text-[10px] text-blue-400 font-mono shrink-0">
                        ADMIN
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Admin Email / Clear ID
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                  <Mail className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  required
                  placeholder="e.g. admin@lastmile.com"
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-blue-500 transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">Security Password</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="Enter admin password"
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-blue-500 transition-colors"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold shadow-lg shadow-blue-600/30 transition-all flex items-center justify-center gap-1.5 cursor-pointer mt-2"
            >
              <span>{isLoading ? 'Verifying Clearance...' : 'Authenticate Admin Session'}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </form>

          <div className="pt-3 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
            <button
              type="button"
              onClick={() => onNavigate('/register')}
              className="text-blue-400 hover:text-blue-300 font-semibold underline underline-offset-2"
            >
              Register Hub Staff
            </button>
            <button
              type="button"
              onClick={() => onNavigate('/login')}
              className="text-slate-400 hover:text-slate-200"
            >
              Main Login
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
