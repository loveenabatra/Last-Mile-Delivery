import React, { useState, useEffect } from 'react';
import {
  Package,
  Navigation,
  Clock,
  Phone,
  ShieldCheck,
  RotateCcw,
  Receipt,
} from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { StatusBadge } from '../../components/common/StatusBadge';
import { TrackingTimeline } from '../../components/common/TrackingTimeline';
import { PricingBreakdown } from '../../components/common/PricingBreakdown';
import { RouteWaypointCard } from '../../components/common/RouteWaypointCard';
import { UserAvatar } from '../../components/common/UserAvatar';
import { mockOrderService } from '../../services/orderService';
import { mockAgentService } from '../../services/agentService';
import { Order, DeliveryAgent } from '../../types';

interface CustomerOrderDetailsProps {
  orderId: string;
  onNavigate: (route: string) => void;
}

export const CustomerOrderDetails: React.FC<CustomerOrderDetailsProps> = ({
  orderId,
  onNavigate,
}) => {
  const [order, setOrder] = useState<Order | null>(null);
  const [agent, setAgent] = useState<DeliveryAgent | null>(null);

  useEffect(() => {
    mockOrderService.getOrderById(orderId).then((ord) => {
      if (ord) {
        setOrder(ord);
        if (ord.assignedAgentId) {
          mockAgentService.getAgentById(ord.assignedAgentId).then(setAgent);
        }
      }
    });
  }, [orderId]);

  if (!order) {
    return (
      <div className="text-center py-20 text-slate-500">
        <Package className="w-12 h-12 mx-auto text-slate-300 mb-3 animate-bounce" />
        <h3 className="text-base font-bold text-slate-900">Loading Order Details...</h3>
      </div>
    );
  }

  const isFailed = order.status === 'FAILED';
  const weightKg = order.packageDetails?.actualWeightKg ?? order.package?.actualWeightKg ?? 1.2;
  const chargeableKg = order.packageDetails?.chargeableWeightKg ?? order.package?.chargeableWeightKg ?? 1.2;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <PageHeader
        title={`Shipment ${order.orderNumber}`}
        subtitle={`Booked on ${order.createdAt} • ${order.orderType} Tier Logistics`}
        breadcrumbs={[
          { label: 'Dashboard', onClick: () => onNavigate('/customer/dashboard') },
          { label: 'Shipments', onClick: () => onNavigate('/customer/orders') },
          { label: order.orderNumber, active: true },
        ]}
        actions={
          <div className="flex items-center gap-2">
            {isFailed && (
              <button
                onClick={() => onNavigate(`/customer/orders/${order.id}/reschedule`)}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-xs transition-all cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Reschedule Delivery</span>
              </button>
            )}

            <button
              onClick={() => onNavigate(`/customer/orders/${order.id}/tracking`)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs transition-all cursor-pointer"
            >
              <Navigation className="w-4 h-4" />
              <span>Live GPS Radar</span>
            </button>
          </div>
        }
      />

      {/* Top Status & OTP Banner */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 font-bold">
            <Package className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <span className="text-lg font-black text-slate-900 font-mono">{order.orderNumber}</span>
              <StatusBadge status={order.status} size="md" />
            </div>
            <div className="text-xs text-slate-500 mt-1 flex items-center gap-2 font-medium">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              <span>Expected Delivery: <strong className="text-green-700 font-mono font-bold">{order.expectedDeliveryTime}</strong></span>
              <span>•</span>
              <span>Weight: <strong className="text-slate-800 font-bold">{weightKg} kg</strong> ({chargeableKg} kg billable)</span>
            </div>
          </div>
        </div>

        {/* Security Delivery OTP Pill */}
        <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-emerald-100 border border-emerald-200 flex items-center justify-center text-emerald-700">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[10px] uppercase font-bold text-slate-400">Delivery Security OTP</div>
            <div className="text-lg font-black text-slate-900 font-mono tracking-widest">
              {order.deliveryOtp || '5821'}
            </div>
          </div>
        </div>
      </div>

      {/* 2-Column Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Complete FROM/TO Routing and Timeline */}
        <div className="lg:col-span-2 space-y-6">
          {/* Complete FROM (Pickup) and TO (Destination) Visual Card */}
          <RouteWaypointCard order={order} variant="full" showCallButton={true} />

          {/* Detailed Tracking Events Timeline */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100">
              <div>
                <h3 className="text-base font-bold text-slate-900">Shipment Journey Log</h3>
                <p className="text-xs text-slate-500">Live operational timestamp audit</p>
              </div>
              <span className="text-xs text-slate-500 font-medium font-mono">
                {(order.trackingHistory || order.timeline || []).length} Checkpoints
              </span>
            </div>

            <TrackingTimeline
              events={order.trackingHistory || order.timeline || []}
              currentStatus={order.status}
              variant="vertical"
            />
          </div>
        </div>

        {/* Right Column: Courier Info and Pricing Breakdown */}
        <div className="space-y-6">
          {/* Assigned Agent Card with UserAvatar */}
          {agent && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Assigned Courier
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                  {agent.status || 'Active'}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <UserAvatar
                  name={agent.name}
                  src={agent.avatar}
                  role="AGENT"
                  size="lg"
                  status={agent.status}
                  showStatusDot={true}
                />
                <div className="min-w-0 flex-1">
                  <h4 className="text-sm font-bold text-slate-900 truncate">{agent.name}</h4>
                  <p className="text-xs text-slate-500 font-mono truncate">{agent.vehicleNumber} • {agent.vehicleType}</p>
                  <div className="text-[11px] text-amber-700 font-bold mt-0.5 flex items-center gap-1">
                    <span>★ {agent.rating || 4.9}</span>
                    <span className="text-slate-400">•</span>
                    <span className="text-slate-500 font-normal">
                      {agent.totalCompletedCount ?? (agent as any).completedDeliveries ?? 120} completed
                    </span>
                  </div>
                </div>
              </div>

              <a
                href={`tel:${agent.phone}`}
                className="w-full py-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-800 text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Phone className="w-3.5 h-3.5 text-indigo-600" />
                <span>Call Courier ({agent.phone})</span>
              </a>
            </div>
          )}

          {/* Pricing Summary Component */}
          <PricingBreakdown
            pkg={order.packageDetails || order.package}
            pricing={order.pricing}
            orderType={order.orderType}
            paymentType={order.paymentType}
          />
        </div>
      </div>
    </div>
  );
};
