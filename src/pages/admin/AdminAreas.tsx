import React, { useState, useEffect } from 'react';
import {
  Plus,
  Search,
} from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { Modal } from '../../components/common/Modal';
import { mockZoneService } from '../../services/zoneService';
import { useToast } from '../../context/ToastContext';
import { Area, Zone } from '../../types';

interface AdminAreasProps {
  onNavigate: (route: string) => void;
}

export const AdminAreas: React.FC<AdminAreasProps> = ({ onNavigate }) => {
  const { success } = useToast();
  const [areas, setAreas] = useState<Area[]>([]);
  const [zones, setZones] = useState<Zone[]>([]);
  const [search, setSearch] = useState<string>('');
  const [selectedZone, setSelectedZone] = useState<string>('ALL');

  // Add Area Modal
  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [name, setName] = useState<string>('');
  const [pincode, setPincode] = useState<string>('');
  const [zoneId, setZoneId] = useState<string>('zone-1');

  const loadData = () => {
    mockZoneService.getAllAreas().then(setAreas);
    mockZoneService.getAllZones().then(setZones);
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredAreas = areas.filter((a) => {
    if (selectedZone !== 'ALL' && a.zoneId !== selectedZone) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return a.name.toLowerCase().includes(q) || a.pincode.includes(q);
    }
    return true;
  });

  const getZoneName = (zid: string) => {
    const z = zones.find((item) => item.id === zid);
    return z ? z.name : 'Unknown Zone';
  };

  const handleCreateArea = async (e: React.FormEvent) => {
    e.preventDefault();
    await mockZoneService.createArea({
      name,
      pincode,
      zoneId,
      latitude: 13.0827,
      longitude: 80.2707,
      isActive: true,
    });
    setShowAddModal(false);
    setName('');
    setPincode('');
    success('Service Area Added', `${name} (${pincode}) is now covered.`);
    loadData();
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Service Areas & Pincodes"
        subtitle={`Managing ${areas.length} serviceable postal sectors across the metropolitan grid`}
        breadcrumbs={[
          { label: 'Operations Hub', onClick: () => onNavigate('/admin/dashboard') },
          { label: 'Zones', onClick: () => onNavigate('/admin/zones') },
          { label: 'Service Areas', active: true },
        ]}
        actions={
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Service Area</span>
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
              placeholder="Search Area name or Pincode..."
              className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white"
            />
          </div>

          <select
            value={selectedZone}
            onChange={(e) => setSelectedZone(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 font-medium focus:outline-none focus:border-indigo-500 focus:bg-white"
          >
            <option value="ALL">All Zones</option>
            {zones.map((z) => (
              <option key={z.id} value={z.id}>
                {z.name} ({z.code})
              </option>
            ))}
          </select>
        </div>

        <div className="text-xs text-slate-500">
          Showing <strong className="text-slate-900 font-mono">{filteredAreas.length}</strong> sectors
        </div>
      </div>

      {/* Table */}
      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
        <table className="w-full text-left text-xs text-slate-600">
          <thead className="bg-slate-50 text-[10px] uppercase font-bold tracking-wider text-slate-500 border-b border-slate-200">
            <tr>
              <th className="py-3.5 px-4">Area / Neighborhood</th>
              <th className="py-3.5 px-4">Postal Pincode</th>
              <th className="py-3.5 px-4">Assigned Delivery Zone</th>
              <th className="py-3.5 px-4">Coverage Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredAreas.map((area) => (
              <tr key={area.id} className="hover:bg-slate-50/80 transition-colors">
                <td className="py-3.5 px-4 font-bold text-slate-900">
                  {area.name}
                </td>
                <td className="py-3.5 px-4 font-mono font-bold text-indigo-600">
                  {area.pincode}
                </td>
                <td className="py-3.5 px-4 text-slate-700 font-medium">
                  {getZoneName(area.zoneId)}
                </td>
                <td className="py-3.5 px-4">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-green-100 text-green-700 border border-green-200">
                    Active Delivery
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add Area Modal */}
      <Modal
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        title="Add Serviceable Pincode Sector"
        subtitle="Expand courier coverage into a new neighborhood"
      >
        <form onSubmit={handleCreateArea} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Area Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Besant Nagar"
              className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-indigo-500 focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Postal Pincode</label>
            <input
              type="text"
              required
              maxLength={6}
              value={pincode}
              onChange={(e) => setPincode(e.target.value)}
              placeholder="600090"
              className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 font-mono focus:outline-none focus:border-indigo-500 focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Assigned Delivery Zone</label>
            <select
              value={zoneId}
              onChange={(e) => setZoneId(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-indigo-500 focus:bg-white"
            >
              {zones.map((z) => (
                <option key={z.id} value={z.id}>
                  {z.name} ({z.code})
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs transition-all cursor-pointer"
          >
            Add Pincode to Grid
          </button>
        </form>
      </Modal>
    </div>
  );
};
