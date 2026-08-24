import React, { useState, useEffect } from 'react';
import {
  Package,
  PlusCircle,
  Truck,
  CheckCircle2,
  AlertCircle,
  Clock,
  Navigation,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import { MetricCard } from '../../components/common/MetricCard';
import { StatusBadge } from '../../components/common/StatusBadge';
import { TrackingTimeline } from '../../components/common/TrackingTimeline';
import { RouteWaypointCard } from '../../components/common/RouteWaypointCard';
import { useAuth } from '../../context/AuthContext';
import { mockOrderService } from '../../services/orderService';
import { Order } from '../../types';
import { getSenderDetails, getRecipientDetails } from '../../utils/addressUtils';

interface CustomerDashboardProps {
  onNavigate: (route: string) => void;
}

export const CustomerDashboard: React.FC<CustomerDashboardProps> = ({ onNavigate }) => {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [activeOrder, setActiveOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (user?.id) {
      mockOrderService.getOrdersByCustomerId(user.id).then((ords) => {
        setOrders(ords);
        // Find active in-progress order
        const active = ords.find(
          (o) =>
            o.status === 'OUT_FOR_DELIVERY' ||
            o.status === 'IN_TRANSIT' ||
            o.status === 'ASSIGNED' ||
            o.status === 'PICKED_UP'
        );
        setActiveOrder(active || ords[0] || null);
      });
    }
  }, [user]);

  const activeCount = orders.filter(
    (o) =>
      o.status === 'ORDER_CREATED' ||
      o.status === 'ASSIGNED' ||
      o.status === 'PICKED_UP' ||
      o.status === 'IN_TRANSIT' ||
      o.status === 'OUT_FOR_DELIVERY'
  ).length;

  const deliveredCount = orders.filter((o) => o.status === 'DELIVERED').length;
  const failedCount = orders.filter((o) => o.status === 'FAILED').length;

  return (
    <div className="space-y-6">
      {/* Welcome Banner with Action */}
      <div className="relative overflow-hidden rounded-2xl bg-white border border-slate-200 p-6 sm:p-8 shadow-xs">
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-indigo-600 mb-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Customer Console</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Good day, {user?.name.split(' ')[0]} 👋
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-slate-500 max-w-xl">
              You have <strong className="text-slate-900 font-bold">{activeCount} active shipments</strong> currently moving through our high-speed courier network.
            </p>
          </div>

          <button
            onClick={() => onNavigate('/customer/orders/new')}
            className="flex items-center gap-2 px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs transition-all group shrink-0 cursor-pointer"
          >
            <PlusCircle className="w-4 h-4 group-hover:rotate-90 transition-transform" />
            <span>Book New Delivery</span>
          </button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Active Deliveries"
          value={activeCount}
          icon={Truck}
          variant="indigo"
          subtitle="Real-time moving parcels"
        />
        <MetricCard
          title="Delivered Successfully"
          value={deliveredCount}
          icon={CheckCircle2}
          variant="emerald"
          subtitle="Completed to doorstep"
        />
        <MetricCard
          title="Action Needed"
          value={failedCount}
          icon={AlertCircle}
          variant="rose"
          subtitle="Failed or rescheduled"
          onClick={failedCount > 0 ? () => onNavigate('/customer/orders?filter=FAILED') : undefined}
        />
        <MetricCard
          title="Total Shipments"
          value={orders.length}
          icon={Package}
          variant="slate"
          subtitle="All-time bookings"
        />
      </div>

      {/* Prominent Active Delivery Card (Hero Focus) */}
      {activeOrder && (
        <div className="rounded-2xl border border-indigo-200 bg-white p-6 shadow-xs relative overflow-hidden space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 font-bold">
                <Navigation className="w-5 h-5 animate-pulse" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-slate-900 font-mono">{activeOrder.orderNumber}</h3>
                  <StatusBadge status={activeOrder.status} size="sm" />
                </div>
                <div className="text-xs text-slate-500 font-medium">
                  {activeOrder.orderType} Parcel • {activeOrder.packageDetails?.actualWeightKg ?? activeOrder.package?.actualWeightKg ?? 1.2} kg ({activeOrder.packageDetails?.chargeableWeightKg ?? activeOrder.package?.chargeableWeightKg ?? 1.2} kg chargeable)
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="text-right hidden sm:block">
                <div className="text-[11px] text-slate-400 font-medium">Expected Arrival</div>
                <div className="text-sm font-black text-green-700 font-mono flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" />
                  {activeOrder.expectedDeliveryTime}
                </div>
              </div>

              <button
                onClick={() => onNavigate(`/customer/orders/${activeOrder.id}/tracking`)}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs transition-all cursor-pointer"
              >
                <span>Live Radar</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Stepper Progress Visual */}
          <div className="my-2">
            <TrackingTimeline
              events={activeOrder.trackingHistory || activeOrder.timeline || []}
              currentStatus={activeOrder.status}
              variant="stepper"
            />
          </div>

          {/* Clear FROM & TO Waypoints for Active Order */}
          <RouteWaypointCard order={activeOrder} variant="compact" showCallButton={false} />
        </div>
      )}

      {/* Recent Orders List Section */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div>
            <h3 className="text-base font-bold text-slate-900">Recent Deliveries</h3>
            <p className="text-xs text-slate-500 font-medium">Track and manage your recent shipment history</p>
          </div>
          <button
            onClick={() => onNavigate('/customer/orders')}
            className="text-xs font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1 cursor-pointer"
          >
            <span>View All Orders ({orders.length})</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="mt-4 space-y-3">
          {orders.slice(0, 4).map((ord) => {
            const isFailed = ord.status === 'FAILED';
            const recipient = getRecipientDetails(ord);
            const sender = getSenderDetails(ord);

            return (
              <div
                key={ord.id}
                onClick={() => onNavigate(`/customer/orders/${ord.id}`)}
                className="group flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl bg-slate-50 border border-slate-200 hover:border-slate-300 transition-all gap-3 cursor-pointer"
              >
                <div className="flex items-start sm:items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-600 shrink-0 group-hover:border-indigo-200 group-hover:text-indigo-600 transition-colors shadow-xs">
                    <Package className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-slate-900 font-mono">{ord.orderNumber}</span>
                      <StatusBadge status={ord.status} size="sm" />
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5 flex flex-wrap items-center gap-2 font-medium">
                      <span>Sender: <strong className="text-slate-800">{sender.contactName} ({sender.area})</strong></span>
                      <span>→</span>
                      <span>Recipient: <strong className="text-slate-800">{recipient.contactName} ({recipient.area})</strong></span>
                      <span>•</span>
                      <span className="font-mono font-bold text-indigo-600">₹{ord.pricing.totalAmount}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-200">
                  <span className="text-[11px] text-slate-400 font-mono">{ord.createdAt}</span>

                  {isFailed ? (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onNavigate(`/customer/orders/${ord.id}/reschedule`);
                      }}
                      className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition-all shadow-xs cursor-pointer"
                    >
                      Reschedule
                    </button>
                  ) : (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onNavigate(`/customer/orders/${ord.id}/tracking`);
                      }}
                      className="p-2 text-slate-400 group-hover:text-indigo-600 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
                    >
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
