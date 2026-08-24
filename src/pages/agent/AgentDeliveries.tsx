import React, { useState, useEffect } from 'react';
import {
  Package,
  ArrowRight,
  Search,
  Navigation,
} from 'lucide-react';
import { StatusBadge } from '../../components/common/StatusBadge';
import { EmptyState } from '../../components/common/EmptyState';
import { RouteWaypointCard } from '../../components/common/RouteWaypointCard';
import { useAuth } from '../../context/AuthContext';
import { mockOrderService } from '../../services/orderService';
import { Order } from '../../types';
import { getSenderDetails, getRecipientDetails } from '../../utils/addressUtils';

interface AgentDeliveriesProps {
  onNavigate: (route: string) => void;
}

export const AgentDeliveries: React.FC<AgentDeliveriesProps> = ({ onNavigate }) => {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [filter, setFilter] = useState<string>('ACTIVE');
  const [search, setSearch] = useState<string>('');

  useEffect(() => {
    if (user?.id) {
      mockOrderService.getOrdersByAgentId(user.id).then(setOrders);
    }
  }, [user]);

  const filteredOrders = orders.filter((o) => {
    if (filter === 'ACTIVE') {
      const isActive =
        o.status === 'ASSIGNED' ||
        o.status === 'PICKED_UP' ||
        o.status === 'IN_TRANSIT' ||
        o.status === 'OUT_FOR_DELIVERY';
      if (!isActive) return false;
    } else if (filter === 'COMPLETED') {
      if (o.status !== 'DELIVERED') return false;
    } else if (filter === 'FAILED') {
      if (o.status !== 'FAILED') return false;
    }

    if (search.trim()) {
      const q = search.toLowerCase();
      const sender = getSenderDetails(o);
      const recipient = getRecipientDetails(o);
      return (
        o.orderNumber.toLowerCase().includes(q) ||
        sender.contactName.toLowerCase().includes(q) ||
        sender.area.toLowerCase().includes(q) ||
        recipient.contactName.toLowerCase().includes(q) ||
        recipient.area.toLowerCase().includes(q)
      );
    }

    return true;
  });

  return (
    <div className="space-y-4 max-w-3xl mx-auto">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Assigned Delivery Queue</h1>
        <p className="text-xs text-slate-500">Inspect pickup origins, drop destinations, and update execution milestones</p>
      </div>

      {/* Filter Tabs and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-2 rounded-2xl border border-slate-200 shadow-xs">
        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0">
          {[
            { id: 'ACTIVE', label: 'Active Queue' },
            { id: 'ALL', label: 'All Shipments' },
            { id: 'COMPLETED', label: 'Delivered' },
            { id: 'FAILED', label: 'Failed' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilter(tab.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                filter === tab.id
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-56">
          <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-slate-400">
            <Search className="w-3.5 h-3.5" />
          </div>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search order or address..."
            className="w-full pl-8 pr-3 py-1 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white"
          />
        </div>
      </div>

      {/* List */}
      {filteredOrders.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No deliveries match criteria"
          description="Your current filter has no corresponding orders in queue."
        />
      ) : (
        <div className="space-y-3">
          {filteredOrders.map((ord) => {
            const weightKg = ord.packageDetails?.actualWeightKg ?? ord.package?.actualWeightKg ?? 1.2;

            return (
              <div
                key={ord.id}
                onClick={() => onNavigate(`/agent/deliveries/${ord.id}`)}
                className="p-4 rounded-2xl bg-white border border-slate-200 hover:border-slate-300 transition-all cursor-pointer shadow-xs space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-slate-900 font-mono">{ord.orderNumber}</span>
                    <StatusBadge status={ord.status} size="sm" />
                    <span className="text-[11px] text-slate-400 font-medium">({weightKg} kg)</span>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-mono font-bold text-indigo-600">
                      ₹{ord.pricing.totalAmount}
                    </span>
                    <span className="text-[10px] text-slate-400 ml-1.5 uppercase font-bold">{ord.paymentType}</span>
                  </div>
                </div>

                {/* Routing Block */}
                <RouteWaypointCard order={ord} variant="compact" showCallButton={false} />

                <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs">
                  <div className="text-slate-500 text-[11px] truncate">
                    Expected Slot: <strong className="text-slate-800">{ord.expectedDeliveryTime}</strong>
                  </div>
                  <div className="flex items-center gap-1 text-indigo-600 font-bold text-xs">
                    <span>Open Task & Actions</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
