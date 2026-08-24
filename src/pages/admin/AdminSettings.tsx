import React, { useState } from 'react';
import {
  Save,
  RotateCcw,
  Zap,
  Globe,
} from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { mockStorage } from '../../services/mockStorage';
import { useToast } from '../../context/ToastContext';

interface AdminSettingsProps {
  onNavigate: (route: string) => void;
}

export const AdminSettings: React.FC<AdminSettingsProps> = ({ onNavigate }) => {
  const { success } = useToast();
  const [platformName, setPlatformName] = useState<string>('Last-Mile Delivery Tracker');
  const [supportPhone, setSupportPhone] = useState<string>('+91 44 4890 0000');
  const [supportEmail, setSupportEmail] = useState<string>('ops@lastmiledelivery.io');
  const [currencySymbol, setCurrencySymbol] = useState<string>('₹');

  // Algorithm Settings
  const [maxOrdersPerAgent, setMaxOrdersPerAgent] = useState<number>(8);
  const [intraZoneSlaHours, setIntraZoneSlaHours] = useState<number>(3);
  const [interZoneSlaHours, setInterZoneSlaHours] = useState<number>(6);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    success('Settings Saved', 'Platform parameters updated successfully.');
  };

  const handleResetData = () => {
    if (window.confirm('Reset all mock orders, agents, and data back to initial seeds?')) {
      mockStorage.resetAll();
      success('Database Reset', 'All records reset to initial seeds.');
      setTimeout(() => {
        window.location.reload();
      }, 500);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <PageHeader
        title="Platform & Dispatch Settings"
        subtitle="Global logistics thresholds, automated dispatch logic, and operational variables"
        breadcrumbs={[
          { label: 'Operations Hub', onClick: () => onNavigate('/admin/dashboard') },
          { label: 'Settings', active: true },
        ]}
      />

      <form onSubmit={handleSave} className="space-y-6">
        {/* General Brand & Support */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100 text-indigo-600">
            <Globe className="w-5 h-5" />
            <h3 className="text-base font-bold text-slate-900">General Platform Identity</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Brand Name</label>
              <input
                type="text"
                value={platformName}
                onChange={(e) => setPlatformName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-indigo-500 focus:bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Currency Symbol</label>
              <input
                type="text"
                value={currencySymbol}
                onChange={(e) => setCurrencySymbol(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 font-mono focus:outline-none focus:border-indigo-500 focus:bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Operations Helpline</label>
              <input
                type="tel"
                value={supportPhone}
                onChange={(e) => setSupportPhone(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 font-mono focus:outline-none focus:border-indigo-500 focus:bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Support Email</label>
              <input
                type="email"
                value={supportEmail}
                onChange={(e) => setSupportEmail(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-indigo-500 focus:bg-white"
              />
            </div>
          </div>
        </div>

        {/* Dispatch & SLA Optimization */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-100 text-emerald-700">
            <Zap className="w-5 h-5" />
            <h3 className="text-base font-bold text-slate-900">Automated Dispatch Optimization Engine</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Max Orders Per Courier
              </label>
              <input
                type="number"
                value={maxOrdersPerAgent}
                onChange={(e) => setMaxOrdersPerAgent(parseInt(e.target.value) || 8)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 font-mono focus:outline-none focus:border-indigo-500 focus:bg-white"
              />
              <span className="text-[10px] text-slate-400">Active run capacity limit</span>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Intra-Zone Delivery SLA (Hours)
              </label>
              <input
                type="number"
                value={intraZoneSlaHours}
                onChange={(e) => setIntraZoneSlaHours(parseInt(e.target.value) || 3)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 font-mono focus:outline-none focus:border-indigo-500 focus:bg-white"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Inter-Zone Delivery SLA (Hours)
              </label>
              <input
                type="number"
                value={interZoneSlaHours}
                onChange={(e) => setInterZoneSlaHours(parseInt(e.target.value) || 6)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 font-mono focus:outline-none focus:border-indigo-500 focus:bg-white"
              />
            </div>
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
          <button
            type="button"
            onClick={handleResetData}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 hover:bg-rose-100 text-xs font-bold transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Reset Demo Database to Initial Seeds</span>
          </button>

          <button
            type="submit"
            className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs transition-all cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Save Configuration</span>
          </button>
        </div>
      </form>
    </div>
  );
};
