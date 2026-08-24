import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  Compass,
  ArrowRight,
  Shield,
  Truck,
  User,
  Zap,
  MapPin,
  CheckCircle2,
  Package,
  Layers,
  Radio,
  Search,
  Sparkles,
} from 'lucide-react';
import { MapMock } from '../../components/common/MapMock';
import { useAuth } from '../../context/AuthContext';
import { INITIAL_ORDERS } from '../../mock/data';

interface LandingPageProps {
  onNavigate: (route: string) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onNavigate }) => {
  const { loginAsDemoRole } = useAuth();
  const [quickTrackQuery, setQuickTrackQuery] = useState('ORD-10245');

  const handleQuickTrack = (e: React.FormEvent) => {
    e.preventDefault();
    loginAsDemoRole('CUSTOMER').then(() => {
      onNavigate(`/customer/orders/${quickTrackQuery.trim()}/tracking`);
    });
  };

  const handleDemoSelect = (role: 'CUSTOMER' | 'AGENT' | 'ADMIN') => {
    loginAsDemoRole(role).then(() => {
      if (role === 'CUSTOMER') onNavigate('/customer/dashboard');
      else if (role === 'AGENT') onNavigate('/agent/dashboard');
      else onNavigate('/admin/dashboard');
    });
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      {/* Landing Navbar */}
      <header className="border-b border-slate-800/80 bg-slate-900/80 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-indigo-400 flex items-center justify-center text-white shadow-lg shadow-indigo-600/30">
              <Compass className="w-5 h-5" />
            </div>
            <div>
              <span className="text-lg font-extrabold tracking-tight text-white">Last-Mile</span>
              <span className="hidden sm:inline-block ml-2 text-xs text-slate-400 font-medium">
                Logistics Command
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={() => onNavigate('/login')}
              className="px-3 sm:px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
            >
              Sign In Portals
            </button>
            <button
              onClick={() => onNavigate('/register')}
              className="px-3 sm:px-4 py-2 text-xs font-semibold rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/25 transition-all cursor-pointer"
            >
              Get Started
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        {/* Glow ambient background */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-indigo-600/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-1/3 right-1/4 w-80 h-80 bg-emerald-600/10 rounded-full blur-3xl pointer-events-none" />

        <div className="text-center max-w-3xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-slate-300 text-xs font-medium mb-6 shadow-sm"
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            <span>Next-Gen Last-Mile Logistics Infrastructure</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-tight"
          >
            Every delivery. <br />
            <span className="bg-gradient-to-r from-indigo-400 via-sky-300 to-emerald-400 bg-clip-text text-transparent">
              One clear journey.
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mt-5 text-base sm:text-lg text-slate-400 leading-relaxed max-w-2xl mx-auto"
          >
            A high-velocity delivery tracker connecting customers with transparent real-time GPS
            timelines, empowering agents with rapid execution, and giving operations full network command.
          </motion.p>

          {/* Quick Tracking Input Form */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mt-8 max-w-lg mx-auto"
          >
            <form
              onSubmit={handleQuickTrack}
              className="flex items-center gap-2 p-1.5 rounded-2xl bg-slate-900/90 border border-slate-800 backdrop-blur-md shadow-2xl focus-within:border-indigo-500 transition-colors"
            >
              <div className="pl-3 text-slate-400">
                <Search className="w-4 h-4" />
              </div>
              <input
                type="text"
                value={quickTrackQuery}
                onChange={(e) => setQuickTrackQuery(e.target.value)}
                placeholder="Enter Tracking # (e.g. ORD-10245)"
                className="flex-1 bg-transparent px-2 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none font-mono"
              />
              <button
                type="submit"
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all shadow-md shadow-indigo-600/30 cursor-pointer"
              >
                <span>Track Now</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>
            <div className="mt-2 text-xs text-slate-500">
              Try demo order: <span className="font-mono text-indigo-400">ORD-10245</span> (Out for Delivery) or{' '}
              <span className="font-mono text-rose-400">ORD-10246</span> (Failed/Reschedule)
            </div>
          </motion.div>
        </div>

        {/* Live Radar Preview Section */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mt-14 max-w-5xl mx-auto rounded-3xl p-2 bg-gradient-to-b from-slate-800/80 via-slate-900/60 to-slate-950 border border-slate-800 shadow-2xl"
        >
          <div className="p-3 bg-slate-950 rounded-2xl overflow-hidden">
            <div className="flex items-center justify-between px-3 py-2 border-b border-slate-800/80 mb-3 text-xs text-slate-400">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="font-semibold text-white">Live Operations Simulation</span>
              </div>
              <span className="font-mono text-slate-400">Chennai Fleet Network • 8 Zones</span>
            </div>
            <MapMock
              order={INITIAL_ORDERS[0]}
              height="h-72 sm:h-96"
              showControls={true}
              showDetailsOverlay={true}
            />
          </div>
        </motion.div>

        {/* 3 Role Experiences Grid */}
        <div className="mt-20">
          <div className="text-center mb-10">
            <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              One Unified Engine. Three Tailored Experiences.
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-slate-400">
              Choose a role below to test the dedicated interactive dashboard with pre-seeded mock workflows.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Customer Role Card */}
            <div className="group relative rounded-2xl border border-slate-800 bg-slate-900/70 p-6 backdrop-blur-md hover:border-indigo-500/50 transition-all flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 mb-4 group-hover:scale-110 transition-transform">
                  <User className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-white">Customer Portal</h3>
                <p className="mt-1 text-xs text-slate-400 leading-relaxed">
                  "Where is my package?" — Clean tracking, 4-step volumetric booking wizard, live GPS maps, and instant rescheduling for missed deliveries.
                </p>
                <div className="mt-4 space-y-2 text-xs text-slate-300">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Live GPS vehicle ETA tracking</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>4-Step Volumetric & COD calculator</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>1-Click delivery rescheduling flow</span>
                  </div>
                </div>
              </div>

              <div className="mt-6 space-y-2">
                <button
                  onClick={() => handleDemoSelect('CUSTOMER')}
                  className="w-full py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all shadow-md shadow-indigo-600/20 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>Launch Customer Demo</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => onNavigate('/login/customer')}
                  className="w-full py-2 rounded-xl bg-slate-950/80 hover:bg-slate-950 border border-slate-800 text-slate-300 hover:text-white text-xs font-semibold flex items-center justify-center gap-1 transition-colors cursor-pointer"
                >
                  <span>Customer Login Page →</span>
                </button>
              </div>
            </div>

            {/* Agent Role Card */}
            <div className="group relative rounded-2xl border border-slate-800 bg-slate-900/70 p-6 backdrop-blur-md hover:border-emerald-500/50 transition-all flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-4 group-hover:scale-110 transition-transform">
                  <Truck className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-white">Delivery Agent</h3>
                <p className="mt-1 text-xs text-slate-400 leading-relaxed">
                  "What delivery do I complete next?" — Mobile-first speed console, large online/offline toggle, sequential status actions, and failure reporter.
                </p>
                <div className="mt-4 space-y-2 text-xs text-slate-300">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Fast single-tap status progression</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Next delivery priority focus view</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Failure reason logging & remarks</span>
                  </div>
                </div>
              </div>

              <div className="mt-6 space-y-2">
                <button
                  onClick={() => handleDemoSelect('AGENT')}
                  className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all shadow-md shadow-emerald-600/20 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>Launch Agent Demo</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => onNavigate('/login/agent')}
                  className="w-full py-2 rounded-xl bg-slate-950/80 hover:bg-slate-950 border border-slate-800 text-slate-300 hover:text-white text-xs font-semibold flex items-center justify-center gap-1 transition-colors cursor-pointer"
                >
                  <span>Agent Login Page →</span>
                </button>
              </div>
            </div>

            {/* Admin Role Card */}
            <div className="group relative rounded-2xl border border-slate-800 bg-slate-900/70 p-6 backdrop-blur-md hover:border-blue-500/50 transition-all flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 mb-4 group-hover:scale-110 transition-transform">
                  <Shield className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-white">Operations Command</h3>
                <p className="mt-1 text-xs text-slate-400 leading-relaxed">
                  "What is happening across the entire network?" — Multi-criteria operational tables, auto-assignment engine, zone config, rate card management.
                </p>
                <div className="mt-4 space-y-2 text-xs text-slate-300">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Proximity & workload assignment engine</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Zone & Service Area management</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>B2C & B2B Weight Slab Rate Cards</span>
                  </div>
                </div>
              </div>

              <div className="mt-6 space-y-2">
                <button
                  onClick={() => handleDemoSelect('ADMIN')}
                  className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-all shadow-md shadow-blue-600/20 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>Launch Admin Command</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => onNavigate('/login/admin')}
                  className="w-full py-2 rounded-xl bg-slate-950/80 hover:bg-slate-950 border border-slate-800 text-slate-300 hover:text-white text-xs font-semibold flex items-center justify-center gap-1 transition-colors cursor-pointer"
                >
                  <span>Admin HQ Login Page →</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-800/80 bg-slate-900/60 py-8 px-4 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Compass className="w-4 h-4 text-indigo-400" />
            <span className="font-bold text-slate-300">Last-Mile</span>
            <span>— Every delivery. One clear journey.</span>
          </div>
          <div>Next-generation logistics platform UI prototype.</div>
        </div>
      </footer>
    </div>
  );
};
