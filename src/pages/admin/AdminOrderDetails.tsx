import React, { useState, useEffect } from 'react';
import {
  Package,
  UserCheck,
  Edit,
  ShieldCheck,
  Phone,
} from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { StatusBadge } from '../../components/common/StatusBadge';
import { TrackingTimeline } from '../../components/common/TrackingTimeline';
import { PricingBreakdown } from '../../components/common/PricingBreakdown';
import { RouteWaypointCard } from '../../components/common/RouteWaypointCard';
import { UserAvatar } from '../../components/common/UserAvatar';
import { Modal } from '../../components/common/Modal';
import { mockOrderService } from '../../services/orderService';
import { mockAgentService } from '../../services/agentService';
import { useToast } from '../../context/ToastContext';
import { Order, DeliveryAgent, OrderStatus } from '../../types';

interface AdminOrderDetailsProps {
  orderId: string;
  onNavigate: (route: string) => void;
}

export const AdminOrderDetails: React.FC<AdminOrderDetailsProps> = ({
  orderId,
  onNavigate,
}) => {
  const { success, error } = useToast();
  const [order, setOrder] = useState<Order | null>(null);
  const [agent, setAgent] = useState<DeliveryAgent | null>(null);
  const [availableAgents, setAvailableAgents] = useState<DeliveryAgent[]>([]);

  // Override Status Modal
  const [showOverrideModal, setShowOverrideModal] = useState<boolean>(false);
  const [newStatus, setNewStatus] = useState<OrderStatus>('IN_TRANSIT');

  // Assign Agent Modal
  const [showAssignModal, setShowAssignModal] = useState<boolean>(false);
  const [selectedAgentId, setSelectedAgentId] = useState<string>('');

  useEffect(() => {
    mockOrderService.getOrderById(orderId).then((ord) => {
      if (ord) {
        setOrder(ord);
        if (ord.assignedAgentId || (ord as any).agentId) {
          mockAgentService.getAgentById(ord.assignedAgentId || (ord as any).agentId).then(setAgent);
        }
      }
    });
    mockAgentService.getAllAgents().then(setAvailableAgents);
  }, [orderId]);

  if (!order) {
    return (
      <div className="text-center py-20 text-slate-500">
        <Package className="w-12 h-12 mx-auto text-slate-300 mb-3 animate-bounce" />
        <h3 className="text-base font-bold text-slate-900">Loading Order Audit Record...</h3>
      </div>
    );
  }

  const weightKg = order.packageDetails?.actualWeightKg ?? order.package?.actualWeightKg ?? 1.2;
  const chargeableKg = order.packageDetails?.chargeableWeightKg ?? order.package?.chargeableWeightKg ?? 1.2;

  const handleOverrideStatus = async () => {
    try {
      const updated = await mockOrderService.updateOrderStatus(
        order.id,
        newStatus,
        'Ops Admin',
        'ADMIN',
        'Manual status override applied by operations command.'
      );
      setOrder(updated);
      setShowOverrideModal(false);
      success(`Status Overridden: ${newStatus}`, 'Order tracking timeline updated.');
    } catch {
      error('Override Failed', 'Could not update status.');
    }
  };

  const handleAssignAgent = async () => {
    if (!selectedAgentId) return;
    try {
      const updated = await mockOrderService.assignAgentToOrder(order.id, selectedAgentId);
      setOrder(updated);
      const assigned = availableAgents.find((a) => a.id === selectedAgentId);
      if (assigned) setAgent(assigned);
      setShowAssignModal(false);
      success('Agent Assigned', `Assigned order to ${assigned?.name || 'courier'}.`);
    } catch {
      error('Assignment Failed', 'Could not assign agent.');
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <PageHeader
        title={`Audit: ${order.orderNumber}`}
        subtitle={`Created on ${order.createdAt} • ${order.orderType} Tier Logistics`}
        breadcrumbs={[
          { label: 'Operations Hub', onClick: () => onNavigate('/admin/dashboard') },
          { label: 'Shipments', onClick: () => onNavigate('/admin/orders') },
          { label: order.orderNumber, active: true },
        ]}
        actions={
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setSelectedAgentId(order.assignedAgentId || (order as any).agentId || availableAgents[0]?.id || '');
                setShowAssignModal(true);
              }}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition-colors cursor-pointer"
            >
              <UserCheck className="w-4 h-4 text-indigo-600" />
              <span>{order.assignedAgentId || (order as any).agentId ? 'Reassign Courier' : 'Assign Courier'}</span>
            </button>

            <button
              onClick={() => {
                setNewStatus(order.status);
                setShowOverrideModal(true);
              }}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs transition-all cursor-pointer"
            >
              <Edit className="w-4 h-4" />
              <span>Override Status</span>
            </button>
          </div>
        }
      />

      {/* Top Details Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600 font-bold">
            <Package className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <span className="text-lg font-bold text-slate-900 font-mono">{order.orderNumber}</span>
              <StatusBadge status={order.status} size="md" />
            </div>
            <div className="text-xs text-slate-500 mt-1 flex flex-wrap items-center gap-2 font-medium">
              <span>Customer ID: <strong className="font-mono text-slate-700">{order.customerId}</strong></span>
              <span>•</span>
              <span>Security OTP: <strong className="font-mono font-bold text-emerald-700">{order.deliveryOtp || '5821'}</strong></span>
              <span>•</span>
              <span>Weight: <strong className="text-slate-800">{weightKg} kg</strong> ({chargeableKg} kg billable)</span>
            </div>
          </div>
        </div>

        <div className="text-right">
          <div className="text-xs font-black text-indigo-600 font-mono text-xl">
            ₹{order.pricing.totalAmount}
          </div>
          <div className="text-[11px] text-slate-500 uppercase font-bold">
            {order.paymentType} • {order.orderType}
          </div>
        </div>
      </div>

      {/* 2-Column Inspection Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Complete Route Waypoints & Event Timeline */}
        <div className="lg:col-span-2 space-y-6">
          {/* Waypoints */}
          <RouteWaypointCard order={order} variant="full" showCallButton={true} />

          {/* Full Audit Tracking Timeline */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">Full Event Audit Trail</h3>
              <span className="text-xs text-slate-500 font-mono">
                {(order.trackingHistory || order.timeline || []).length} checkpoints
              </span>
            </div>
            <TrackingTimeline
              events={order.trackingHistory || order.timeline || []}
              currentStatus={order.status}
              variant="vertical"
            />
          </div>
        </div>

        {/* Right 1 Col: Assigned Agent & Pricing */}
        <div className="space-y-6">
          {/* Agent Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 uppercase">Assigned Courier</span>
              {agent && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                  {agent.status || 'ONLINE'}
                </span>
              )}
            </div>

            {agent ? (
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <UserAvatar
                    name={agent.name}
                    src={agent.avatar}
                    role="AGENT"
                    size="md"
                    status={agent.status}
                    showStatusDot={true}
                  />
                  <div className="min-w-0">
                    <h4 className="text-sm font-bold text-slate-900 truncate">{agent.name}</h4>
                    <div className="text-xs text-slate-500 font-mono">{agent.phone}</div>
                    <div className="text-[11px] text-slate-500">{agent.vehicleNumber} ({agent.vehicleType})</div>
                  </div>
                </div>

                <a
                  href={`tel:${agent.phone}`}
                  className="w-full py-2 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-800 text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Phone className="w-3.5 h-3.5 text-indigo-600" />
                  <span>Call Courier ({agent.phone})</span>
                </a>
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 text-center font-medium">
                No courier currently assigned to this shipment.
              </div>
            )}
          </div>

          {/* Pricing Breakdown Component */}
          <PricingBreakdown
            pkg={order.packageDetails || order.package}
            pricing={order.pricing}
            orderType={order.orderType}
            paymentType={order.paymentType}
          />
        </div>
      </div>

      {/* Override Status Modal */}
      <Modal
        isOpen={showOverrideModal}
        onClose={() => setShowOverrideModal(false)}
        title="Admin Status Override"
        subtitle="Manually update shipment state in operations ledger"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Target Status</label>
            <select
              value={newStatus}
              onChange={(e) => setNewStatus(e.target.value as OrderStatus)}
              className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-900 focus:outline-none focus:border-indigo-500"
            >
              <option value="ORDER_CREATED">ORDER_CREATED (New Booking)</option>
              <option value="ASSIGNED">ASSIGNED (Courier Dispatched)</option>
              <option value="PICKED_UP">PICKED_UP (Merchant Scanned)</option>
              <option value="IN_TRANSIT">IN_TRANSIT (Corridor Transit)</option>
              <option value="OUT_FOR_DELIVERY">OUT_FOR_DELIVERY (Doorstep Run)</option>
              <option value="DELIVERED">DELIVERED (Handover Verified)</option>
              <option value="FAILED">FAILED (Exception Logged)</option>
              <option value="RESCHEDULED">RESCHEDULED (Customer Reslot)</option>
            </select>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              onClick={() => setShowOverrideModal(false)}
              className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              Cancel
            </button>
            <button
              onClick={handleOverrideStatus}
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs transition-all cursor-pointer"
            >
              Apply Status Override
            </button>
          </div>
        </div>
      </Modal>

      {/* Assign Agent Modal */}
      <Modal
        isOpen={showAssignModal}
        onClose={() => setShowAssignModal(false)}
        title="Manual Courier Dispatch"
        subtitle="Assign or transfer order to a dedicated field agent"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">Select Agent</label>
            <select
              value={selectedAgentId}
              onChange={(e) => setSelectedAgentId(e.target.value)}
              className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-900 focus:outline-none focus:border-indigo-500"
            >
              <option value="">Choose an agent...</option>
              {availableAgents.map((agt) => (
                <option key={agt.id} value={agt.id}>
                  {agt.name} ({agt.zoneName}) - {agt.activeDeliveriesCount} active - ★{agt.rating}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              onClick={() => setShowAssignModal(false)}
              className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              Cancel
            </button>
            <button
              onClick={handleAssignAgent}
              disabled={!selectedAgentId}
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs transition-all cursor-pointer disabled:opacity-50"
            >
              Confirm Dispatch Assignment
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
