import React, { useState, useEffect } from 'react';
import {
  CheckCircle2,
  Phone,
  ArrowRight,
  MapPin,
  Receipt,
  Sparkles,
  ShieldCheck,
} from 'lucide-react';
import { StatusBadge } from '../../components/common/StatusBadge';
import { RouteWaypointCard } from '../../components/common/RouteWaypointCard';
import { useAuth } from '../../context/AuthContext';
import { mockOrderService } from '../../services/orderService';
import { mockAgentService } from '../../services/agentService';
import { Order, DeliveryAgent } from '../../types';
import { getSenderDetails, getRecipientDetails } from '../../utils/addressUtils';

interface AgentDashboardProps {
  onNavigate: (route: string) => void;
}

export const AgentDashboard: React.FC<AgentDashboardProps> = ({ onNavigate }) => {
  const { user } = useAuth();
  const [agent, setAgent] = useState<DeliveryAgent | null>(null);
  const [assignedOrders, setAssignedOrders] = useState<Order[]>([]);

  useEffect(() => {
    if (user?.id) {
      mockAgentService.getAgentById(user.id).then((agt) => {
        if (agt) setAgent(agt);
      });
      mockOrderService.getOrdersByAgentId(user.id).then(setAssignedOrders);
    }
  }, [user]);

  const activeOrders = assignedOrders.filter(
    (o) =>
      o.status === 'ASSIGNED' ||
      o.status === 'PICKED_UP' ||
      o.status === 'IN_TRANSIT' ||
      o.status === 'OUT_FOR_DELIVERY'
  );

  const completedToday = assignedOrders.filter((o) => o.status === 'DELIVERED').length;
  const failedToday = assignedOrders.filter((o) => o.status === 'FAILED').length;

  // Next primary delivery to complete
  const nextDelivery = activeOrders[0] || null;

  return (
    <div className="space-y-5 max-w-3xl mx-auto">
      {/* Today's Tally Strip */}
      <div className="grid grid-cols-3 gap-2 sm:gap-4 text-center">
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Pending Tasks
          </div>
          <div className="text-2xl font-black text-amber-700 font-mono mt-1">
            {activeOrders.length}
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Completed Today
          </div>
          <div className="text-2xl font-black text-green-700 font-mono mt-1">
            {completedToday}
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Failed Attempts
          </div>
          <div className="text-2xl font-black text-rose-700 font-mono mt-1">
            {failedToday}
          </div>
        </div>
      </div>

      {/* Hero Focus Card: NEXT DELIVERY PRIORITY */}
      {nextDelivery ? (
        <div className="rounded-2xl border border-indigo-200 bg-white p-6 shadow-xs space-y-4 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-200 uppercase tracking-wide flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Next Delivery Target</span>
              </span>
              <StatusBadge status={nextDelivery.status} size="sm" />
            </div>
            <span className="text-xs font-mono text-slate-500 font-medium">ETA: {nextDelivery.expectedDeliveryTime}</span>
          </div>

          <div>
            <div className="text-2xl font-black text-slate-900 font-mono">{nextDelivery.orderNumber}</div>
            <div className="text-xs text-slate-500 mt-0.5 font-medium">
              {nextDelivery.orderType} Parcel • {nextDelivery.packageDetails?.actualWeightKg ?? nextDelivery.package?.actualWeightKg ?? 1.2} kg • {nextDelivery.paymentType}
            </div>
          </div>

          {/* Recipient & Pickup Route Waypoints */}
          <RouteWaypointCard order={nextDelivery} variant="compact" showCallButton={false} />

          {nextDelivery.paymentType === 'COD' && (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 text-amber-800 font-bold">
                <Receipt className="w-4 h-4" />
                <span>Collect COD Cash / QR:</span>
              </div>
              <div className="text-base font-black text-amber-800 font-mono">
                ₹{nextDelivery.pricing.totalAmount}
              </div>
            </div>
          )}

          {/* Primary Action */}
          <button
            onClick={() => onNavigate(`/agent/deliveries/${nextDelivery.id}`)}
            className="w-full py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Open Delivery Execution</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div className="p-8 rounded-2xl border border-slate-200 bg-white text-center space-y-2 shadow-xs">
          <CheckCircle2 className="w-12 h-12 text-green-600 mx-auto" />
          <h3 className="text-base font-bold text-slate-900">All Active Tasks Completed!</h3>
          <p className="text-xs text-slate-500">
            Great job! You have no pending deliveries assigned in your current queue.
          </p>
        </div>
      )}

      {/* Remaining Assigned Deliveries Queue */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
            Assigned Queue ({activeOrders.length})
          </h3>
          <button
            onClick={() => onNavigate('/agent/deliveries')}
            className="text-xs font-bold text-indigo-600 hover:text-indigo-700 cursor-pointer"
          >
            View All
          </button>
        </div>

        <div className="space-y-2.5">
          {activeOrders.slice(1).map((ord) => {
            const sender = getSenderDetails(ord);
            const recipient = getRecipientDetails(ord);

            return (
              <div
                key={ord.id}
                onClick={() => onNavigate(`/agent/deliveries/${ord.id}`)}
                className="flex items-center justify-between p-3.5 rounded-xl bg-slate-50 border border-slate-200 hover:border-slate-300 transition-colors cursor-pointer"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs text-slate-900 font-mono">{ord.orderNumber}</span>
                    <StatusBadge status={ord.status} size="sm" />
                  </div>
                  <div className="text-xs text-slate-500 truncate mt-0.5 font-medium">
                    {sender.area} → {recipient.contactName} ({recipient.area})
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-xs font-black font-mono text-indigo-600">
                    ₹{ord.pricing.totalAmount}
                  </span>
                  <ArrowRight className="w-4 h-4 text-slate-400" />
                </div>
              </div>
            );
          })}

          {activeOrders.length <= 1 && (
            <div className="text-center py-4 text-xs text-slate-400">
              No further deliveries in your queue.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
