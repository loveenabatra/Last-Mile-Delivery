import React, { useState, useEffect } from 'react';
import {
  Plus,
  Search,
  Phone,
  Star,
  MapPin,
  Truck,
} from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { Modal } from '../../components/common/Modal';
import { UserAvatar } from '../../components/common/UserAvatar';
import { mockAgentService } from '../../services/agentService';
import { useToast } from '../../context/ToastContext';
import { DeliveryAgent } from '../../types';

interface AdminAgentsProps {
  onNavigate: (route: string) => void;
}

export const AdminAgents: React.FC<AdminAgentsProps> = ({ onNavigate }) => {
  const { success } = useToast();
  const [agents, setAgents] = useState<DeliveryAgent[]>([]);
  const [search, setSearch] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  // Add Agent Modal
  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [name, setName] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [vehicleType, setVehicleType] = useState<string>('Electric Scooter');
  const [vehicleNumber, setVehicleNumber] = useState<string>('TN-01-XX-0000');
  const [zoneId, setZoneId] = useState<string>('zone-1');

  const loadAgents = () => {
    mockAgentService.getAllAgents().then(setAgents);
  };

  useEffect(() => {
    loadAgents();
  }, []);

  const filteredAgents = agents.filter((a) => {
    if (statusFilter !== 'ALL' && a.status !== statusFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        a.name.toLowerCase().includes(q) ||
        a.phone.includes(q) ||
        a.vehicleNumber.toLowerCase().includes(q) ||
        (a.zoneName && a.zoneName.toLowerCase().includes(q))
      );
    }
    return true;
  });

  const handleToggleStatus = async (agent: DeliveryAgent) => {
    const nextStatus = agent.status === 'ONLINE' ? 'OFFLINE' : 'ONLINE';
    await mockAgentService.updateAgentStatus(agent.id, nextStatus, nextStatus === 'ONLINE');
    success(`Agent Status Updated: ${nextStatus}`, `${agent.name} is now ${nextStatus.toLowerCase()}.`);
    loadAgents();
  };

  const handleCreateAgent = async (e: React.FormEvent) => {
    e.preventDefault();
    await mockAgentService.createAgent({
      name,
      email,
      phone,
      vehicleType,
      vehicleNumber,
      zoneId,
      zoneName: 'Zone A (Central Metro)',
      status: 'ONLINE',
      isAvailable: true,
      currentLatitude: 13.0827,
      currentLongitude: 80.2707,
      activeDeliveriesCount: 0,
      completedTodayCount: 0,
      totalCompletedCount: 0,
      rating: 5.0,
      avatar: '',
    });
    setShowAddModal(false);
    setName('');
    setEmail('');
    setPhone('');
    success('Agent Enrolled', `Courier ${name} added to the active fleet.`);
    loadAgents();
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Delivery Fleet Management"
        subtitle={`Managing ${agents.length} active couriers across regional zones`}
        breadcrumbs={[
          { label: 'Operations Hub', onClick: () => onNavigate('/admin/dashboard') },
          { label: 'Fleet Management', active: true },
        ]}
        actions={
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Delivery Agent</span>
          </button>
        }
      />

      {/* Filter and Search */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <div className="relative w-full sm:w-64">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by Agent Name, Zone, Phone..."
              className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 font-medium focus:outline-none focus:border-indigo-500 focus:bg-white"
          >
            <option value="ALL">All Statuses</option>
            <option value="ONLINE">Online Couriers</option>
            <option value="BUSY">In Transit (Busy)</option>
            <option value="OFFLINE">Offline</option>
          </select>
        </div>

        <div className="text-xs text-slate-500">
          Showing <strong className="text-slate-900 font-mono">{filteredAgents.length}</strong> couriers
        </div>
      </div>

      {/* Agents Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredAgents.map((agt, idx) => {
          const isOnline = agt.status === 'ONLINE';
          const isBusy = agt.status === 'BUSY';
          const completed = agt.totalCompletedCount ?? (agt as any).completedDeliveries ?? 120;

          return (
            <div
              key={agt.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs hover:border-slate-300 transition-all space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <UserAvatar
                      name={agt.name}
                      src={agt.avatar}
                      role="AGENT"
                      size="lg"
                      indexHint={idx}
                      status={agt.status}
                      showStatusDot={true}
                    />
                    <div className="min-w-0">
                      <h4 className="text-sm font-bold text-slate-900 truncate">{agt.name}</h4>
                      <div className="text-xs text-slate-500 font-mono">{agt.phone}</div>
                      <div className="text-[11px] text-amber-700 font-bold flex items-center gap-1 mt-0.5">
                        <Star className="w-3 h-3 fill-current text-amber-500" />
                        <span>{agt.rating || 4.9} ({completed} lifetime)</span>
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => handleToggleStatus(agt)}
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold border transition-colors cursor-pointer shrink-0 ${
                      isOnline
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : isBusy
                        ? 'bg-amber-50 text-amber-800 border-amber-200'
                        : 'bg-slate-100 text-slate-600 border-slate-200'
                    }`}
                  >
                    {agt.status}
                  </button>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1.5">
                  <div className="flex justify-between text-slate-600">
                    <span>Zone:</span>
                    <span className="font-bold text-slate-900">{agt.zoneName || 'Central Metro'}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Vehicle:</span>
                    <span className="font-bold text-slate-900 font-mono">{agt.vehicleNumber}</span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>Active Run:</span>
                    <span className="font-mono font-bold text-indigo-600">{agt.activeDeliveriesCount} orders assigned</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                <a
                  href={`tel:${agt.phone}`}
                  className="flex items-center gap-1.5 text-slate-600 hover:text-indigo-600 font-bold"
                >
                  <Phone className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Call Courier</span>
                </a>

                <button
                  onClick={() => onNavigate('/admin/assignment')}
                  className="text-indigo-600 hover:text-indigo-700 font-bold cursor-pointer"
                >
                  Assign Parcels
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Agent Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Add Delivery Agent to Fleet"
        subtitle="Register a new courier into the logistics network"
      >
        <form onSubmit={handleCreateAgent} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Full Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Anand Kumar"
              className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-indigo-500 focus:bg-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="anand@example.com"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-indigo-500 focus:bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Phone Number</label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+91 98409 11223"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-indigo-500 focus:bg-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Vehicle Type</label>
              <select
                value={vehicleType}
                onChange={(e) => setVehicleType(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-indigo-500 focus:bg-white"
              >
                <option value="Electric Scooter">Electric Scooter</option>
                <option value="Two-Wheeler Motorcycle">Two-Wheeler Motorcycle</option>
                <option value="Three-Wheeler Cargo Auto">Three-Wheeler Cargo Auto</option>
                <option value="Light Cargo Van">Light Cargo Van</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Registration #</label>
              <input
                type="text"
                required
                value={vehicleNumber}
                onChange={(e) => setVehicleNumber(e.target.value)}
                placeholder="TN-01-AB-1234"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-indigo-500 focus:bg-white"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs transition-all cursor-pointer"
          >
            Register & Activate Agent
          </button>
        </form>
      </Modal>
    </div>
  );
};
