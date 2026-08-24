import React, { useState, useEffect } from 'react';
import {
  Package,
  Search,
  PlusCircle,
  ArrowRight,
  Clock,
  Navigation,
} from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { StatusBadge } from '../../components/common/StatusBadge';
import { EmptyState } from '../../components/common/EmptyState';
import { RouteWaypointCard } from '../../components/common/RouteWaypointCard';
import { useAuth } from '../../context/AuthContext';
import { mockOrderService } from '../../services/orderService';
import { Order } from '../../types';
import { getSenderDetails, getRecipientDetails } from '../../utils/addressUtils';

interface CustomerOrdersProps {
  onNavigate: (route: string) => void;
  initialFilter?: string;
}

export const CustomerOrders: React.FC<CustomerOrdersProps> = ({
  onNavigate,
  initialFilter = 'ALL',
}) => {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [activeTab, setActiveTab] = useState<string>(initialFilter);
  const [searchQuery, setSearchQuery] = useState<string>('');

  useEffect(() => {
    if (user?.id) {
      mockOrderService.getOrdersByCustomerId(user.id).then(setOrders);
    }
  }, [user]);

  const filteredOrders = orders.filter((o) => {
    // Tab filter
    if (activeTab === 'ACTIVE') {
      const isActive =
        o.status === 'ORDER_CREATED' ||
        o.status === 'ASSIGNED' ||
        o.status === 'PICKED_UP' ||
        o.status === 'IN_TRANSIT' ||
        o.status === 'OUT_FOR_DELIVERY';
      if (!isActive) return false;
    } else if (activeTab === 'DELIVERED') {
      if (o.status !== 'DELIVERED') return false;
    } else if (activeTab === 'FAILED') {
      if (o.status !== 'FAILED' && o.status !== 'RESCHEDULED') return false;
    }

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const sender = getSenderDetails(o);
      const recipient = getRecipientDetails(o);
      return (
        o.orderNumber.toLowerCase().includes(q) ||
        sender.area.toLowerCase().includes(q) ||
        sender.contactName.toLowerCase().includes(q) ||
        sender.street.toLowerCase().includes(q) ||
        recipient.area.toLowerCase().includes(q) ||
        recipient.contactName.toLowerCase().includes(q) ||
        recipient.street.toLowerCase().includes(q) ||
        (o.assignedAgentName && o.assignedAgentName.toLowerCase().includes(q))
      );
    }

    return true;
  });

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Deliveries & Shipments"
        subtitle="Manage, track, and inspect pickup and destination addresses across your parcels"
        breadcrumbs={[
          { label: 'Dashboard', onClick: () => onNavigate('/customer/dashboard') },
          { label: 'Orders', active: true },
        ]}
        actions={
          <button
            onClick={() => onNavigate('/customer/orders/new')}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs transition-all cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>New Shipment</span>
          </button>
        }
      />

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-3.5 rounded-2xl border border-slate-200 shadow-xs">
        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1 w-full sm:w-auto overflow-x-auto pb-1 sm:pb-0">
          {[
            { id: 'ALL', label: 'All Shipments' },
            { id: 'ACTIVE', label: 'Active In-Transit' },
            { id: 'DELIVERED', label: 'Delivered' },
            { id: 'FAILED', label: 'Needs Action' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search Field */}
        <div className="relative w-full sm:w-72">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search className="w-4 h-4" />
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by Order #, Contact, Area..."
            className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white font-medium"
          />
        </div>
      </div>

      {/* Orders List / Cards */}
      {filteredOrders.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No shipments found"
          description="Try adjusting your search criteria or book a new delivery to get started."
          actionLabel="Book a Delivery"
          onAction={() => onNavigate('/customer/orders/new')}
        />
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((ord) => {
            const isFailed = ord.status === 'FAILED';
            const weightKg = ord.packageDetails?.actualWeightKg ?? ord.package?.actualWeightKg ?? 1.2;

            return (
              <div
                key={ord.id}
                onClick={() => onNavigate(`/customer/orders/${ord.id}`)}
                className="group relative rounded-2xl border border-slate-200 bg-white p-5 hover:border-slate-300 transition-all cursor-pointer shadow-xs space-y-4"
              >
                {/* Top Info Header */}
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 font-bold">
                      <Package className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2.5">
                        <span className="font-bold text-sm text-slate-900 font-mono">{ord.orderNumber}</span>
                        <StatusBadge status={ord.status} size="sm" />
                      </div>
                      <span className="text-[11px] text-slate-500 font-medium">
                        Booked on {ord.createdAt} • {ord.orderType} Tier • {weightKg} kg
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <div className="text-sm font-black text-indigo-600 font-mono">
                        ₹{ord.pricing.totalAmount}
                      </div>
                      <div className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">{ord.paymentType}</div>
                    </div>
                  </div>
                </div>

                {/* Crystal Clear FROM and TO Routing Waypoints */}
                <RouteWaypointCard order={ord} variant="compact" showCallButton={false} />

                {/* Footer Controls */}
                <div className="flex flex-wrap items-center justify-between pt-2 border-t border-slate-100 text-xs gap-2">
                  <div className="text-slate-500 text-[11px] flex items-center gap-1.5 font-medium">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    <span>ETA: <strong className="text-slate-800">{ord.expectedDeliveryTime}</strong></span>
                    {ord.deliveryOtp && (
                      <span className="ml-2 px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200 font-mono font-bold text-[10px]">
                        OTP: {ord.deliveryOtp}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {isFailed && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onNavigate(`/customer/orders/${ord.id}/reschedule`);
                        }}
                        className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs transition-all shadow-xs cursor-pointer"
                      >
                        Reschedule Delivery
                      </button>
                    )}

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onNavigate(`/customer/orders/${ord.id}/tracking`);
                      }}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
                    >
                      <Navigation className="w-3.5 h-3.5 text-indigo-600" />
                      <span>Live Radar</span>
                      <ArrowRight className="w-3 h-3 text-slate-400" />
                    </button>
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
