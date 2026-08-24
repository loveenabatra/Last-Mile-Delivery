import React, { useState, useEffect } from 'react';
import {
  Star,
  ShieldCheck,
  LogOut,
  Truck,
  MapPin,
  CheckCircle2,
} from 'lucide-react';
import { UserAvatar } from '../../components/common/UserAvatar';
import { useAuth } from '../../context/AuthContext';
import { mockAgentService } from '../../services/agentService';
import { DeliveryAgent } from '../../types';

interface AgentProfileProps {
  onNavigate: (route: string) => void;
}

export const AgentProfile: React.FC<AgentProfileProps> = ({ onNavigate }) => {
  const { user, logout } = useAuth();
  const [agent, setAgent] = useState<DeliveryAgent | null>(null);

  useEffect(() => {
    if (user?.id) {
      mockAgentService.getAgentById(user.id).then((agt) => {
        if (agt) setAgent(agt);
      });
    }
  }, [user]);

  const totalDelivered = agent?.totalCompletedCount ?? (agent as any)?.completedDeliveries ?? 280;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Profile Header */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center space-y-4 shadow-xs">
        <div className="flex justify-center">
          <UserAvatar
            name={user?.name || 'Agent Courier'}
            src={user?.avatar || agent?.avatar}
            role="AGENT"
            size="2xl"
            shape="circle"
            status={agent?.status || 'ONLINE'}
            showStatusDot={true}
          />
        </div>

        <div>
          <h2 className="text-xl font-bold text-slate-900">{user?.name}</h2>
          <p className="text-xs text-slate-500 font-mono">{user?.phone} • Courier ID #{agent?.id || 'agt-101'}</p>
          <div className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Verified Fleet Courier • Active</span>
          </div>
        </div>

        <button
          onClick={() => logout()}
          className="w-full py-2.5 rounded-xl bg-slate-50 hover:bg-rose-50 hover:text-rose-700 text-slate-700 text-xs font-bold flex items-center justify-center gap-2 border border-slate-200 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>

      {/* Fleet & Vehicle Details */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4 shadow-xs">
        <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
          Courier Fleet Configuration
        </h3>

        <div className="space-y-3 text-xs">
          <div className="flex justify-between py-2 border-b border-slate-100 text-slate-500">
            <span>Assigned Operational Zone:</span>
            <span className="font-bold text-slate-900">{agent?.zoneName || 'Zone A (Central Metro)'}</span>
          </div>
          <div className="flex justify-between py-2 border-b border-slate-100 text-slate-500">
            <span>Vehicle Type:</span>
            <span className="font-bold text-slate-900">{agent?.vehicleType || 'Electric Scooter'}</span>
          </div>
          <div className="flex justify-between py-2 border-b border-slate-100 text-slate-500">
            <span>Vehicle License Registration:</span>
            <span className="font-bold font-mono text-indigo-600">{agent?.vehicleNumber || 'TN-01-AB-4455'}</span>
          </div>
          <div className="flex justify-between py-2 border-b border-slate-100 text-slate-500">
            <span>Courier Rating Score:</span>
            <span className="font-bold text-amber-700 flex items-center gap-1">
              <Star className="w-3.5 h-3.5 fill-current text-amber-500" />
              {agent?.rating || 4.92} / 5.0
            </span>
          </div>
          <div className="flex justify-between py-2 border-b border-slate-100 text-slate-500">
            <span>Completed Today:</span>
            <span className="font-bold text-emerald-700 font-mono">{agent?.completedTodayCount || 6} parcels</span>
          </div>
          <div className="flex justify-between py-2 text-slate-500">
            <span>Total Lifetime Deliveries:</span>
            <span className="font-bold text-slate-900 font-mono">{totalDelivered}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
