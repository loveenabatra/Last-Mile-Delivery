import React, { useState } from 'react';
import {
  User,
  Mail,
  Phone,
  LogOut,
  Save,
  MapPin,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { UserAvatar } from '../../components/common/UserAvatar';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

interface CustomerProfileProps {
  onNavigate: (route: string) => void;
}

export const CustomerProfile: React.FC<CustomerProfileProps> = ({ onNavigate }) => {
  const { user, updateUser, logout } = useAuth();
  const { success } = useToast();

  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [address, setAddress] = useState(user?.address || 'Flat 402, Lotus Towers, 14th Cross St, T. Nagar');

  const [whatsappAlerts, setWhatsappAlerts] = useState(true);
  const [smsAlerts, setSmsAlerts] = useState(true);
  const [emailReceipts, setEmailReceipts] = useState(true);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateUser({ name, email, phone, address });
    success('Profile Updated', 'Your profile details and address have been saved successfully.');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <PageHeader
        title="Customer Account & Preferences"
        subtitle="Manage your personal details, default addresses, and automated notification channels"
        breadcrumbs={[
          { label: 'Dashboard', onClick: () => onNavigate('/customer/dashboard') },
          { label: 'Profile', active: true },
        ]}
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left Column: Avatar & Summary */}
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs text-center space-y-4">
            <div className="flex justify-center">
              <UserAvatar
                name={user?.name || 'Customer'}
                src={user?.avatar}
                role="CUSTOMER"
                size="2xl"
                shape="circle"
                showStatusDot={true}
                status="ONLINE"
              />
            </div>

            <div>
              <h3 className="text-base font-bold text-slate-900">{user?.name}</h3>
              <p className="text-xs text-slate-500 font-mono">{user?.email}</p>
              <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs font-bold">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Verified Account</span>
              </div>
            </div>

            <button
              onClick={() => logout()}
              className="w-full py-2.5 rounded-xl bg-slate-50 hover:bg-rose-50 hover:text-rose-700 text-slate-700 border border-slate-200 text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>

          {/* Quick Stats */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3 text-xs">
            <div className="font-bold text-slate-900 uppercase tracking-wider text-[11px]">
              Lifetime Account Summary
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-100 text-slate-500">
              <span>Total Parcels Shipped:</span>
              <span className="font-bold text-slate-900 font-mono">18</span>
            </div>
            <div className="flex justify-between py-1.5 border-b border-slate-100 text-slate-500">
              <span>On-Time Delivery Success:</span>
              <span className="font-bold text-green-700 font-mono">98.4%</span>
            </div>
            <div className="flex justify-between py-1.5 text-slate-500">
              <span>Total Logistics Spend:</span>
              <span className="font-bold text-indigo-600 font-mono">₹4,280</span>
            </div>
          </div>
        </div>

        {/* Right Column: Editable Profile & Notification Settings */}
        <div className="md:col-span-2 space-y-6">
          <form
            onSubmit={handleSave}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5"
          >
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">Contact & Address Information</h3>
              <button
                type="submit"
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs transition-all cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Save Changes</span>
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-indigo-500 focus:bg-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Email Address</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                      <Mail className="w-4 h-4" />
                    </div>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-indigo-500 focus:bg-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                      <Phone className="w-4 h-4" />
                    </div>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-indigo-500 focus:bg-white"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Default Pickup / Billing Address</label>
                <div className="relative">
                  <div className="absolute top-2.5 left-0 pl-3 flex items-start pointer-events-none text-slate-400">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <textarea
                    rows={2}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-indigo-500 focus:bg-white resize-none"
                  />
                </div>
              </div>
            </div>

            {/* Notification Preferences */}
            <div className="pt-4 border-t border-slate-100 space-y-3">
              <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Live Alert Preferences
              </h4>

              <div className="space-y-2 text-xs">
                <label className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={whatsappAlerts}
                    onChange={(e) => setWhatsappAlerts(e.target.checked)}
                    className="rounded text-indigo-600 focus:ring-indigo-500 w-4 h-4"
                  />
                  <div className="flex-1">
                    <div className="font-bold text-slate-900">WhatsApp Instant Dispatch & OTP Alerts</div>
                    <div className="text-[11px] text-slate-500">Receive OTP and live GPS radar link directly on WhatsApp</div>
                  </div>
                </label>

                <label className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={smsAlerts}
                    onChange={(e) => setSmsAlerts(e.target.checked)}
                    className="rounded text-indigo-600 focus:ring-indigo-500 w-4 h-4"
                  />
                  <div className="flex-1">
                    <div className="font-bold text-slate-900">SMS Out-For-Delivery Alerts</div>
                    <div className="text-[11px] text-slate-500">Receive SMS notifications as soon as courier enters your street sector</div>
                  </div>
                </label>

                <label className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={emailReceipts}
                    onChange={(e) => setEmailReceipts(e.target.checked)}
                    className="rounded text-indigo-600 focus:ring-indigo-500 w-4 h-4"
                  />
                  <div className="flex-1">
                    <div className="font-bold text-slate-900">Automated Tax Invoices & Delivery Proof</div>
                    <div className="text-[11px] text-slate-500">Receive GST tax invoice and digital proof of delivery over email</div>
                  </div>
                </label>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
