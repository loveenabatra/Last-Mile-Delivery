import React, { useState, useEffect } from 'react';
import {
  Plus,
} from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { Modal } from '../../components/common/Modal';
import { mockZoneService } from '../../services/zoneService';
import { mockAgentService } from '../../services/agentService';
import { mockOrderService } from '../../services/orderService';
import { useToast } from '../../context/ToastContext';
import { Zone, Area, DeliveryAgent, Order } from '../../types';

interface AdminZonesProps {
  onNavigate: (route: string) => void;
}

export const AdminZones: React.FC<AdminZonesProps> = ({ onNavigate }) => {
  const { success } = useToast();
  const [zones, setZones] = useState<Zone[]>([]);
  const [areas, setAreas] = useState<Area[]>([]);
  const [agents, setAgents] = useState<DeliveryAgent[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);

  // Add Zone Modal
  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [zoneName, setZoneName] = useState<string>('');
  const [zoneCode, setZoneCode] = useState<string>('');
  const [zoneDesc, setZoneDesc] = useState<string>('');
  const [city, setCity] = useState<string>('Chennai');

  const loadData = () => {
    mockZoneService.getAllZones().then(setZones);
    mockZoneService.getAllAreas().then(setAreas);
    mockAgentService.getAllAgents().then(setAgents);
    mockOrderService.getAllOrders().then(setOrders);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCreateZone = async (e: React.FormEvent) => {
    e.preventDefault();
    await mockZoneService.createZone({
      name: zoneName,
      code: zoneCode.toUpperCase(),
      city,
      description: zoneDesc,
      isActive: true,
    });
    setShowAddModal(false);
    setZoneName('');
    setZoneCode('');
    setZoneDesc('');
    success('Zone Created', `Operational Zone ${zoneName} initialized.`);
    loadData();
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Delivery Zones Configuration"
        subtitle="Define regional delivery territories, intra-zone routing clusters, and hub boundaries"
        breadcrumbs={[
          { label: 'Operations Hub', onClick: () => onNavigate('/admin/dashboard') },
          { label: 'Zone Management', active: true },
        ]}
        actions={
          <div className="flex items-center gap-2">
            <button
              onClick={() => onNavigate('/admin/areas')}
              className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-colors cursor-pointer"
            >
              View Service Areas ({areas.length})
            </button>

            <button
              onClick={() => setShowAddModal(true)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Create New Zone</span>
            </button>
          </div>
        }
      />

      {/* Zones Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {zones.map((zone) => {
          const zoneAreas = areas.filter((a) => a.zoneId === zone.id);
          const zoneAgents = agents.filter((a) => a.zoneId === zone.id);

          return (
            <div
              key={zone.id}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5 hover:border-slate-300 transition-all"
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-xs px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-100">
                      {zone.code}
                    </span>
                    <span className="text-xs text-slate-500 font-semibold">{zone.city}</span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mt-1">{zone.name}</h3>
                  <p className="text-xs text-slate-500 mt-0.5">{zone.description}</p>
                </div>

                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-green-100 text-green-700 border border-green-200">
                  Active
                </span>
              </div>

              {/* Aggregated Stats */}
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                  <div className="text-[10px] uppercase font-bold text-slate-400">Bound Service Areas</div>
                  <div className="text-base font-black text-slate-900 font-mono">{zoneAreas.length}</div>
                </div>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                  <div className="text-[10px] uppercase font-bold text-slate-400">Couriers In Zone</div>
                  <div className="text-base font-black text-indigo-600 font-mono">{zoneAgents.length}</div>
                </div>
              </div>

              {/* Area Tags preview */}
              <div>
                <div className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                  Service Neighborhoods
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {zoneAreas.map((a) => (
                    <span
                      key={a.id}
                      className="px-2.5 py-1 rounded-lg bg-slate-50 border border-slate-200 text-[11px] font-medium text-slate-700"
                    >
                      {a.name} ({a.pincode})
                    </span>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Zone Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Create New Delivery Zone"
        subtitle="Establish a new regional territory for courier routing"
      >
        <form onSubmit={handleCreateZone} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Zone Name</label>
              <input
                type="text"
                required
                value={zoneName}
                onChange={(e) => setZoneName(e.target.value)}
                placeholder="e.g. Zone D - Coastal Port"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-indigo-500 focus:bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Zone Code</label>
              <input
                type="text"
                required
                value={zoneCode}
                onChange={(e) => setZoneCode(e.target.value)}
                placeholder="ZONE-D"
                className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-indigo-500 focus:bg-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">City / Region</label>
            <input
              type="text"
              required
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-indigo-500 focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Description</label>
            <textarea
              rows={2}
              value={zoneDesc}
              onChange={(e) => setZoneDesc(e.target.value)}
              placeholder="e.g. Encompasses coastal commercial port and harbor warehouses..."
              className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-indigo-500 focus:bg-white"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs transition-all cursor-pointer"
          >
            Create Operational Zone
          </button>
        </form>
      </Modal>
    </div>
  );
};
