import React, { useState, useEffect } from 'react';
import {
  Package,
  Search,
  ArrowRight,
  UserCheck,
  MapPin,
} from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { StatusBadge } from '../../components/common/StatusBadge';
import { EmptyState } from '../../components/common/EmptyState';
import { UserAvatar } from '../../components/common/UserAvatar';
import { mockOrderService } from '../../services/orderService';
import { mockAgentService } from '../../services/agentService';
import { Order, DeliveryAgent } from '../../types';
import { getSenderDetails, getRecipientDetails } from '../../utils/addressUtils';

interface AdminOrdersProps {
  onNavigate: (route: string) => void;
  initialStatus?: string;
}

export const AdminOrders: React.FC<AdminOrdersProps> = ({
  onNavigate,
  initialStatus = 'ALL',
}) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [agents, setAgents] = useState<DeliveryAgent[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>(initialStatus);
  const [typeFilter, setTypeFilter] = useState<string>('ALL');
  const [paymentFilter, setPaymentFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');

  useEffect(() => {
    mockOrderService.getAllOrders().then(setOrders);
    mockAgentService.getAllAgents().then(setAgents);
  }, []);

  const filteredOrders = orders.filter((o) => {
    if (statusFilter !== 'ALL' && o.status !== statusFilter) return false;
    if (typeFilter !== 'ALL' && o.orderType !== typeFilter) return false;
    if (paymentFilter !== 'ALL' && o.paymentType !== paymentFilter) return false;

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const sender = getSenderDetails(o);
      const recipient = getRecipientDetails(o);

      return (
        o.orderNumber.toLowerCase().includes(q) ||
        sender.contactName.toLowerCase().includes(q) ||
        sender.area.toLowerCase().includes(q) ||
        recipient.contactName.toLowerCase().includes(q) ||
        recipient.area.toLowerCase().includes(q) ||
        (o.assignedAgentName && o.assignedAgentName.toLowerCase().includes(q))
      );
    }

    return true;
  });

  const getAgent = (agentId?: string) => {
    if (!agentId) return null;
    return agents.find((a) => a.id === agentId) || null;
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Shipment Dispatch Hub"
        subtitle={`Tracking ${orders.length} orders across the courier network with real-time waypoint routing`}
        breadcrumbs={[
          { label: 'Operations Hub', onClick: () => onNavigate('/admin/dashboard') },
          { label: 'Shipments', active: true },
        ]}
        actions={
          <button
            onClick={() => onNavigate('/admin/assignment')}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs transition-all cursor-pointer"
          >
            <UserCheck className="w-4 h-4" />
            <span>Open Auto-Dispatch Center</span>
          </button>
        }
      />

      {/* Multi-Criteria Filters Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-xs">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          {/* Search Box */}
          <div className="relative w-full sm:w-64">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Order #, Contact, Area..."
              className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 focus:bg-white"
            />
          </div>

          {/* Status Dropdown */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 font-medium focus:outline-none focus:border-indigo-500 focus:bg-white"
          >
            <option value="ALL">All Statuses</option>
            <option value="ORDER_CREATED">Order Created</option>
            <option value="ASSIGNED">Assigned</option>
            <option value="PICKED_UP">Picked Up</option>
            <option value="IN_TRANSIT">In Transit</option>
            <option value="OUT_FOR_DELIVERY">Out for Delivery</option>
            <option value="DELIVERED">Delivered</option>
            <option value="FAILED">Failed</option>
            <option value="RESCHEDULED">Rescheduled</option>
          </select>

          {/* Type Filter */}
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 font-medium focus:outline-none focus:border-indigo-500 focus:bg-white"
          >
            <option value="ALL">All Tiers</option>
            <option value="B2C">B2C Retail</option>
            <option value="B2B">B2B Express</option>
          </select>

          {/* Payment Filter */}
          <select
            value={paymentFilter}
            onChange={(e) => setPaymentFilter(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700 font-medium focus:outline-none focus:border-indigo-500 focus:bg-white"
          >
            <option value="ALL">All Payments</option>
            <option value="PREPAID">Prepaid</option>
            <option value="COD">Cash on Delivery</option>
          </select>
        </div>

        <div className="text-xs text-slate-500 font-medium">
          Showing <span className="font-bold text-slate-900 font-mono">{filteredOrders.length}</span> orders
        </div>
      </div>

      {/* Main Operational Table */}
      {filteredOrders.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No orders found"
          description="Adjust your search filters or status criteria."
        />
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 text-[10px] uppercase font-bold tracking-wider text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="py-3.5 px-4">Order #</th>
                  <th className="py-3.5 px-4">Pickup Sender (From)</th>
                  <th className="py-3.5 px-4">Delivery Recipient (To)</th>
                  <th className="py-3.5 px-4">Assigned Courier</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Tier / Mode</th>
                  <th className="py-3.5 px-4 text-right">Amount</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredOrders.map((ord) => {
                  const sender = getSenderDetails(ord);
                  const recipient = getRecipientDetails(ord);
                  const agent = getAgent(ord.assignedAgentId || (ord as any).agentId);
                  const weightKg = ord.packageDetails?.actualWeightKg ?? ord.package?.actualWeightKg ?? 1.2;

                  return (
                    <tr
                      key={ord.id}
                      onClick={() => onNavigate(`/admin/orders/${ord.id}`)}
                      className="hover:bg-slate-50/80 transition-colors cursor-pointer group"
                    >
                      <td className="py-3.5 px-4 font-mono font-bold text-slate-900 whitespace-nowrap">
                        {ord.orderNumber}
                      </td>

                      {/* Pickup (FROM) */}
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-900">{sender.contactName}</div>
                        <div className="text-[11px] text-slate-500">{sender.area} ({sender.pincode})</div>
                        <div className="text-[10px] text-slate-400 font-mono">{sender.phone}</div>
                      </td>

                      {/* Drop (TO) */}
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-900">{recipient.contactName}</div>
                        <div className="text-[11px] text-slate-500">{recipient.area} ({recipient.pincode})</div>
                        <div className="text-[10px] text-slate-400 font-mono">{recipient.phone}</div>
                      </td>

                      {/* Assigned Courier */}
                      <td className="py-3.5 px-4">
                        {agent ? (
                          <div className="flex items-center gap-2">
                            <UserAvatar
                              name={agent.name}
                              src={agent.avatar}
                              role="AGENT"
                              size="xs"
                              shape="circle"
                            />
                            <div className="min-w-0">
                              <div className="font-semibold text-slate-900 truncate">{agent.name}</div>
                              <div className="text-[10px] text-slate-400 font-mono">{agent.phone}</div>
                            </div>
                          </div>
                        ) : ord.assignedAgentName ? (
                          <span className="font-semibold text-slate-800">{ord.assignedAgentName}</span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-bold">
                            Unassigned
                          </span>
                        )}
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4">
                        <StatusBadge status={ord.status} size="sm" />
                      </td>

                      {/* Tier & Payment */}
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-900">{ord.orderType} • {weightKg} kg</div>
                        <div className="text-[10px] text-slate-400 uppercase font-bold">{ord.paymentType}</div>
                      </td>

                      {/* Amount */}
                      <td className="py-3.5 px-4 text-right font-mono font-bold text-slate-900">
                        ₹{ord.pricing.totalAmount}
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            onNavigate(`/admin/orders/${ord.id}`);
                          }}
                          className="p-1.5 text-slate-400 hover:text-indigo-600 rounded-lg hover:bg-slate-100 transition-colors"
                        >
                          <ArrowRight className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
