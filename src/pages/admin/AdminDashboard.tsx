import React, { useState, useEffect } from 'react';
import {
  Package,
  UserCheck,
  Truck,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  TrendingUp,
  Radio,
  MapPin,
} from 'lucide-react';
import { MetricCard } from '../../components/common/MetricCard';
import { StatusBadge } from '../../components/common/StatusBadge';
import { mockOrderService } from '../../services/orderService';
import { mockAgentService } from '../../services/agentService';
import { Order, DeliveryAgent } from '../../types';

interface AdminDashboardProps {
  onNavigate: (route: string) => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onNavigate }) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [agents, setAgents] = useState<DeliveryAgent[]>([]);

  useEffect(() => {
    mockOrderService.getAllOrders().then(setOrders);
    mockAgentService.getAllAgents().then(setAgents);
  }, []);

  const totalOrders = orders.length;
  const inTransitCount = orders.filter(
    (o) => o.status === 'IN_TRANSIT' || o.status === 'OUT_FOR_DELIVERY'
  ).length;
  const deliveredCount = orders.filter((o) => o.status === 'DELIVERED').length;
  const unassignedCount = orders.filter((o) => o.status === 'ORDER_CREATED').length;
  const onlineAgents = agents.filter((a) => a.status === 'ONLINE').length;

  return (
    <div className="space-y-6">
      {/* Command Header Banner */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-7 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-600 mb-1">
            <Radio className="w-3.5 h-3.5 animate-pulse text-indigo-600" />
            <span>Operations Command Center</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Network Operations Dashboard
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-500">
            Real-time fleet telemetry, dispatch optimization, and logistics SLA monitoring.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigate('/admin/assignment')}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs transition-all cursor-pointer"
          >
            <UserCheck className="w-4 h-4" />
            <span>Assignment Center ({unassignedCount})</span>
          </button>
        </div>
      </div>

      {/* KPI Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Total Shipments"
          value={totalOrders}
          icon={Package}
          variant="indigo"
          subtitle="All active & completed"
          onClick={() => onNavigate('/admin/orders')}
        />
        <MetricCard
          title="In Transit / Out"
          value={inTransitCount}
          icon={Truck}
          variant="sky"
          subtitle="Moving through zones"
          onClick={() => onNavigate('/admin/tracking')}
        />
        <MetricCard
          title="Delivered Orders"
          value={deliveredCount}
          icon={CheckCircle2}
          variant="emerald"
          subtitle="Successful doorstep drop"
          onClick={() => onNavigate('/admin/orders?status=DELIVERED')}
        />
        <MetricCard
          title="Unassigned Queue"
          value={unassignedCount}
          icon={AlertCircle}
          variant="amber"
          subtitle="Requires agent dispatch"
          onClick={() => onNavigate('/admin/assignment')}
        />
      </div>

      {/* 2-Column Operational Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: High Priority Dispatch / Recent Orders */}
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div>
                <h3 className="text-base font-bold text-slate-900">Priority Dispatch Pipeline</h3>
                <p className="text-xs text-slate-500">Shipments requiring attention or in active transit</p>
              </div>
              <button
                onClick={() => onNavigate('/admin/orders')}
                className="text-xs font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1 cursor-pointer"
              >
                <span>View Full Table ({orders.length})</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="mt-4 space-y-2.5">
              {orders.slice(0, 5).map((ord) => (
                <div
                  key={ord.id}
                  onClick={() => onNavigate(`/admin/orders/${ord.id}`)}
                  className="flex flex-col sm:flex-row sm:items-center justify-between p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 hover:border-slate-300 hover:bg-slate-50/90 transition-all gap-3 cursor-pointer"
                >
                  <div className="flex items-start sm:items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-700 shrink-0 shadow-2xs">
                      <Package className="w-5 h-5 text-indigo-600" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-xs text-slate-900 font-mono">{ord.orderNumber}</span>
                        <StatusBadge status={ord.status} size="sm" />
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        {ord.pickupAddress?.area || ord.pickupArea} → {ord.dropAddress?.area || ord.dropArea} • {ord.packageDetails?.actualWeightKg ?? ord.package?.actualWeightKg ?? 1.2} kg
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-200 text-xs">
                    <span className="font-mono font-bold text-indigo-600">₹{ord.pricing.totalAmount}</span>
                    <span className="text-[11px] text-slate-400 font-mono">{ord.createdAt}</span>
                    <ArrowRight className="w-4 h-4 text-slate-400" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right 1 Col: Fleet Status & Quick Health */}
        <div className="space-y-6">
          {/* Active Fleet Health */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                Fleet Capacity
              </h3>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-green-100 text-green-700 border border-green-200">
                {onlineAgents} Online
              </span>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex justify-between py-2 border-b border-slate-100 text-slate-500">
                <span>Active Couriers:</span>
                <span className="font-bold text-slate-900 font-mono">{onlineAgents} / {agents.length}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100 text-slate-500">
                <span>Network Delivery SLA:</span>
                <span className="font-bold text-green-700 font-mono">99.1% On-Time</span>
              </div>
              <div className="flex justify-between py-2 text-slate-500">
                <span>Active City Zones:</span>
                <span className="font-bold text-slate-900 font-mono">8 Operational</span>
              </div>
            </div>

            <button
              onClick={() => onNavigate('/admin/agents')}
              className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-colors cursor-pointer"
            >
              Manage Fleet Agents
            </button>
          </div>

          {/* Quick Actions Shortcuts */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-3">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              Management Modules
            </h3>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => onNavigate('/admin/zones')}
                className="p-3 rounded-xl bg-slate-50 border border-slate-200 hover:border-slate-300 text-left text-xs font-bold text-slate-800 transition-colors cursor-pointer"
              >
                <MapPin className="w-4 h-4 text-indigo-600 mb-1" />
                <div>Zones & Areas</div>
              </button>
              <button
                onClick={() => onNavigate('/admin/rate-cards')}
                className="p-3 rounded-xl bg-slate-50 border border-slate-200 hover:border-slate-300 text-left text-xs font-bold text-slate-800 transition-colors cursor-pointer"
              >
                <TrendingUp className="w-4 h-4 text-emerald-600 mb-1" />
                <div>Rate Cards</div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
