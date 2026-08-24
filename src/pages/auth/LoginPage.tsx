import React, { useState, useEffect } from 'react';
import {
  Package,
  Truck,
  Building2,
  Mail,
  Lock,
  ArrowRight,
  Eye,
  EyeOff,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { UserRole, User } from '../../types';
import { authService } from '../../services/authService';

interface LoginPageProps {
  onNavigate: (route: string) => void;
  defaultRole?: UserRole;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onNavigate, defaultRole = 'CUSTOMER' }) => {
  const { login, isLoading } = useAuth();
  const { success, error } = useToast();

  const [activeRole, setActiveRole] = useState<UserRole>(defaultRole);
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [dbUsers, setDbUsers] = useState<User[]>([]);
  const [loadingUsers, setLoadingUsers] = useState<boolean>(true);

  useEffect(() => {
    async function loadUsers() {
      try {
        setLoadingUsers(true);
        const users = await authService.getDatabaseUsers('ALL');
        setDbUsers(users);
        const firstOfRole = users.find((u) => u.role === activeRole);
        if (firstOfRole) {
          setEmail(firstOfRole.email);
          setPassword('securePassword123');
        }
      } catch {
        // Continue
      } finally {
        setLoadingUsers(false);
      }
    }
    loadUsers();
  }, []);

  const handleRoleSelect = (role: UserRole) => {
    setActiveRole(role);
    const firstOfRole = dbUsers.find((u) => u.role === role);
    if (firstOfRole) {
      setEmail(firstOfRole.email);
      setPassword('securePassword123');
    } else {
      if (role === 'ADMIN') setEmail('admin@lastmile.com');
      else if (role === 'AGENT') setEmail('karthik.raja@lastmile.io');
      else setEmail('aarav.mehta@gmail.com');
      setPassword('securePassword123');
    }
  };

  const handleSelectDbUser = (user: User) => {
    setActiveRole(user.role);
    setEmail(user.email);
    setPassword('securePassword123');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      error('Email Required', 'Please enter your email address or mobile number.');
      return;
    }
    try {
      const user = await login(email.trim(), password);
      success(`Welcome back, ${user.name}`);
      if (user.role === 'ADMIN') onNavigate('/admin/dashboard');
      else if (user.role === 'AGENT') onNavigate('/agent/dashboard');
      else onNavigate('/customer/dashboard');
    } catch (err: any) {
      error('Sign In Failed', err.message || 'Invalid credentials.');
    }
  };

  const currentRoleUsers = dbUsers.filter((u) => u.role === activeRole);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between p-4 sm:p-6 lg:p-8 selection:bg-indigo-600 selection:text-white">
      {/* Subtle background glow */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-80 bg-indigo-600/10 rounded-full blur-3xl" />
      </div>

      {/* Top Header */}
      <div className="relative z-10 w-full max-w-md mx-auto text-center pt-4 sm:pt-8">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-xs text-slate-300 font-medium mb-3">
          <Package className="w-3.5 h-3.5 text-indigo-400" />
          <span>Real Database Sign In</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
          Welcome to Last-Mile
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Authenticate using your registered database credentials or quick select an account below.
        </p>
      </div>

      {/* Main Login Card */}
      <div className="relative z-10 w-full max-w-md mx-auto my-4">
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 sm:p-7 shadow-xl backdrop-blur-sm">
          
          {/* Role Switcher Tabs */}
          <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-950 rounded-xl border border-slate-800/80 mb-5">
            {(['CUSTOMER', 'AGENT', 'ADMIN'] as UserRole[]).map((role) => {
              const isSelected = activeRole === role;
              const Icon = role === 'ADMIN' ? Building2 : role === 'AGENT' ? Truck : Package;
              const label = role === 'ADMIN' ? 'Admin Hub' : role === 'AGENT' ? 'Driver / Agent' : 'Customer';
              return (
                <button
                  key={role}
                  type="button"
                  onClick={() => handleRoleSelect(role)}
                  className={`py-2 px-2 rounded-lg text-xs font-semibold flex flex-col sm:flex-row items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-slate-800 text-white shadow-sm border border-slate-700'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${isSelected ? 'text-indigo-400' : 'text-slate-400'}`} />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>

          {/* Database Account Fast Select */}
          {currentRoleUsers.length > 0 && (
            <div className="mb-4">
              <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
                Available {activeRole} Accounts (Live DB)
              </label>
              <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                {currentRoleUsers.map((u) => {
                  const isSelected = email.toLowerCase() === u.email.toLowerCase();
                  return (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => handleSelectDbUser(u)}
                      className={`w-full p-2 rounded-xl border text-left flex items-center justify-between gap-2.5 transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-indigo-950/60 border-indigo-500/70 text-white'
                          : 'bg-slate-950/60 border-slate-800/80 text-slate-300 hover:bg-slate-800/60'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <img
                          src={u.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=80'}
                          alt={u.name}
                          className="w-7 h-7 rounded-full object-cover border border-slate-700 shrink-0"
                        />
                        <div className="min-w-0">
                          <div className="text-xs font-semibold text-white truncate flex items-center gap-1">
                            <span>{u.name}</span>
                            {isSelected && <UserCheck className="w-3 h-3 text-indigo-400 shrink-0" />}
                          </div>
                          <div className="text-[10px] text-slate-400 truncate">{u.email}</div>
                        </div>
                      </div>
                      <span className="text-[10px] px-2 py-0.5 rounded-md bg-slate-800 text-indigo-300 font-mono shrink-0">
                        {u.assignedZone?.split(' ')[0] || u.phone}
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
              <label className="block text-xs font-medium text-slate-300 mb-1">
                Email Address or Phone
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com or +91..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-indigo-500 transition-colors"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-medium text-slate-300">
                  Password
                </label>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter account password"
                  className="w-full pl-9 pr-9 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder:text-slate-600 focus:outline-none focus:border-indigo-500 transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-lg shadow-indigo-600/30 mt-2"
            >
              <span>{isLoading ? 'Authenticating with DB...' : `Sign In as ${activeRole}`}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </form>

          {/* Footer Note */}
          <div className="mt-4 pt-3 border-t border-slate-800/80 text-center text-xs text-slate-400">
            <span>
              Don't have an account?{' '}
              <button
                type="button"
                onClick={() => onNavigate('/register')}
                className="text-indigo-400 hover:text-indigo-300 font-semibold cursor-pointer underline underline-offset-2"
              >
                Register here in DB
              </button>
            </span>
          </div>
        </div>
      </div>

      {/* Simple Footer */}
      <footer className="relative z-10 text-center text-xs text-slate-600 py-2">
        Last-Mile Logistics System • MongoDB Database Connected
      </footer>
    </div>
  );
};
