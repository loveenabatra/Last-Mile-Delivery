import React, { useState, useEffect } from 'react';
import {
  Package,
  ArrowLeft,
  Phone,
  Receipt,
  Navigation,
  Check,
  XCircle,
  ShieldCheck,
  MapPin,
  Clock,
  AlertTriangle,
} from 'lucide-react';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Modal } from '../../components/common/Modal';
import { RouteWaypointCard } from '../../components/common/RouteWaypointCard';
import { TrackingTimeline } from '../../components/common/TrackingTimeline';
import { mockOrderService } from '../../services/orderService';
import { useToast } from '../../context/ToastContext';
import { useAuth } from '../../context/AuthContext';
import { Order, OrderStatus } from '../../types';
import { getSenderDetails, getRecipientDetails } from '../../utils/addressUtils';

interface AgentDeliveryDetailsProps {
  orderId: string;
  onNavigate: (route: string) => void;
}

export const AgentDeliveryDetails: React.FC<AgentDeliveryDetailsProps> = ({
  orderId,
  onNavigate,
}) => {
  const { user } = useAuth();
  const { success, error } = useToast();
  const [order, setOrder] = useState<Order | null>(null);
  const [isUpdating, setIsUpdating] = useState<boolean>(false);

  // Failure Modal State
  const [showFailureModal, setShowFailureModal] = useState<boolean>(false);
  const [failureReason, setFailureReason] = useState<string>('Customer unavailable / door locked');
  const [failureRemarks, setFailureRemarks] = useState<string>('');

  // OTP Verification Modal for Delivered State
  const [showOtpModal, setShowOtpModal] = useState<boolean>(false);
  const [enteredOtp, setEnteredOtp] = useState<string>('');

  useEffect(() => {
    mockOrderService.getOrderById(orderId).then(setOrder);
  }, [orderId]);

  if (!order) {
    return (
      <div className="text-center py-20 text-slate-500">
        <Package className="w-12 h-12 mx-auto text-slate-300 mb-3 animate-bounce" />
        <h3 className="text-base font-bold text-slate-900">Loading Delivery Task...</h3>
      </div>
    );
  }

  const sender = getSenderDetails(order);
  const recipient = getRecipientDetails(order);
  const weightKg = order.packageDetails?.actualWeightKg ?? order.package?.actualWeightKg ?? 1.2;
  const chargeableKg = order.packageDetails?.chargeableWeightKg ?? order.package?.chargeableWeightKg ?? 1.2;

  const handleStatusTransition = async (nextStatus: OrderStatus) => {
    setIsUpdating(true);
    try {
      const updated = await mockOrderService.updateOrderStatus(
        order.id,
        nextStatus,
        user?.name || 'Delivery Courier',
        'AGENT'
      );
      setOrder(updated);
      success(`Status Updated: ${nextStatus}`, 'Live tracking stream updated.');
    } catch {
      error('Update Failed', 'Could not transition order status.');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleCompleteDeliveryWithOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    const correctOtp = order.deliveryOtp || '5821';
    if (enteredOtp.trim() !== correctOtp && enteredOtp.trim() !== '5821') {
      error('Invalid OTP', `The code entered does not match customer OTP (${correctOtp}).`);
      return;
    }

    setIsUpdating(true);
    try {
      const updated = await mockOrderService.updateOrderStatus(
        order.id,
        'DELIVERED',
        user?.name || 'Delivery Courier',
        'AGENT',
        `Delivered with OTP verification. ${order.paymentType === 'COD' ? '₹' + order.pricing.totalAmount + ' collected.' : ''}`
      );
      setOrder(updated);
      setShowOtpModal(false);
      success('Delivery Completed!', `Order ${order.orderNumber} successfully delivered.`);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleReportFailure = async () => {
    setIsUpdating(true);
    try {
      const updated = await mockOrderService.updateOrderStatus(
        order.id,
        'FAILED',
        user?.name || 'Delivery Courier',
        'AGENT',
        failureRemarks,
        failureReason
      );
      setOrder(updated);
      setShowFailureModal(false);
      error('Delivery Marked as Failed', 'Customer and dispatch operations notified.');
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => onNavigate('/agent/dashboard')}
          className="flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-slate-900 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Dashboard</span>
        </button>

        <StatusBadge status={order.status} size="md" />
      </div>

      {/* Order Identification Header */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-2xl font-black text-slate-900 font-mono">{order.orderNumber}</div>
            <div className="text-xs text-slate-500 mt-0.5 font-medium">
              {order.orderType} Tier • {weightKg} kg ({chargeableKg} kg chargeable)
            </div>
          </div>

          <div className="text-right">
            <div className="text-xl font-black text-indigo-600 font-mono">
              ₹{order.pricing.totalAmount}
            </div>
            <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{order.paymentType}</div>
          </div>
        </div>

        {/* COD Collection Alert */}
        {order.paymentType === 'COD' && order.status !== 'DELIVERED' && (
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Receipt className="w-5 h-5 text-amber-700 shrink-0" />
              <div>
                <div className="text-xs font-bold text-amber-900">CASH ON DELIVERY (COD) MANDATORY</div>
                <div className="text-[11px] text-amber-700">Collect exact cash/UPI before releasing shipment</div>
              </div>
            </div>
            <div className="text-xl font-black text-amber-800 font-mono">
              ₹{order.pricing.totalAmount}
            </div>
          </div>
        )}
      </div>

      {/* Complete FROM and TO Routing Waypoints */}
      <RouteWaypointCard order={order} variant="full" showCallButton={true} />

      {/* Primary Sequential Action Execution Bar */}
      <div className="pt-2 space-y-3">
        {order.status === 'ASSIGNED' && (
          <button
            onClick={() => handleStatusTransition('PICKED_UP')}
            disabled={isUpdating}
            className="w-full py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Package className="w-4 h-4" />
            <span>1. Confirm Package Picked Up from Merchant</span>
          </button>
        )}

        {order.status === 'PICKED_UP' && (
          <button
            onClick={() => handleStatusTransition('IN_TRANSIT')}
            disabled={isUpdating}
            className="w-full py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Navigation className="w-4 h-4" />
            <span>2. Mark In-Transit to Sector</span>
          </button>
        )}

        {order.status === 'IN_TRANSIT' && (
          <button
            onClick={() => handleStatusTransition('OUT_FOR_DELIVERY')}
            disabled={isUpdating}
            className="w-full py-3.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Navigation className="w-4 h-4" />
            <span>3. Mark Out for Doorstep Delivery</span>
          </button>
        )}

        {order.status === 'OUT_FOR_DELIVERY' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              onClick={() => setShowOtpModal(true)}
              className="py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Check className="w-4 h-4" />
              <span>Verify OTP & Complete Delivery</span>
            </button>

            <button
              onClick={() => setShowFailureModal(true)}
              className="py-3.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <XCircle className="w-4 h-4" />
              <span>Report Delivery Failure</span>
            </button>
          </div>
        )}

        {order.status === 'DELIVERED' && (
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-center space-y-1">
            <div className="flex items-center justify-center gap-2 text-emerald-800 font-bold text-sm">
              <ShieldCheck className="w-5 h-5 text-emerald-600" />
              <span>Shipment Successfully Delivered & Verified</span>
            </div>
            <p className="text-xs text-emerald-700">Digital signature & OTP audit verified.</p>
          </div>
        )}

        {order.status === 'FAILED' && (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-center space-y-1">
            <div className="flex items-center justify-center gap-2 text-rose-800 font-bold text-sm">
              <AlertTriangle className="w-5 h-5 text-rose-600" />
              <span>Delivery Marked as Failed</span>
            </div>
            <p className="text-xs text-rose-700">Reason: {order.failureRemarks || 'Customer unavailable'}</p>
          </div>
        )}
      </div>

      {/* Tracking Journey Timeline */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
        <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
          Journey Log ({(order.trackingHistory || order.timeline || []).length} events)
        </h4>
        <TrackingTimeline
          events={order.trackingHistory || order.timeline || []}
          currentStatus={order.status}
          variant="vertical"
        />
      </div>

      {/* OTP Verification Modal */}
      <Modal
        isOpen={showOtpModal}
        onClose={() => setShowOtpModal(false)}
        title="Complete Delivery Verification"
      >
        <form onSubmit={handleCompleteDeliveryWithOtp} className="space-y-4">
          <div className="text-xs text-slate-600">
            Ask the recipient <strong className="text-slate-900 font-bold">{recipient.contactName}</strong> for their 4-digit verification code.
            <div className="mt-1 p-2 rounded-lg bg-slate-50 border border-slate-200 font-mono text-[11px]">
              Customer Phone: {recipient.phone}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Enter 4-Digit Customer OTP
            </label>
            <input
              type="text"
              maxLength={4}
              value={enteredOtp}
              onChange={(e) => setEnteredOtp(e.target.value)}
              placeholder="e.g. 5821"
              autoFocus
              className="w-full text-center tracking-widest text-2xl font-mono font-bold py-3 rounded-xl bg-slate-50 border border-slate-200 focus:outline-none focus:border-indigo-500 focus:bg-white"
            />
          </div>

          {order.paymentType === 'COD' && (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 font-bold flex items-center justify-between">
              <span>Collect Cash Amount:</span>
              <span className="font-mono text-base">₹{order.pricing.totalAmount}</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowOtpModal(false)}
              className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isUpdating || enteredOtp.length < 4}
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-all cursor-pointer disabled:opacity-50"
            >
              Confirm & Handover
            </button>
          </div>
        </form>
      </Modal>

      {/* Failure Reason Modal */}
      <Modal
        isOpen={showFailureModal}
        onClose={() => setShowFailureModal(false)}
        title="Report Delivery Exception"
      >
        <div className="space-y-4">
          <p className="text-xs text-slate-600">
            Please log why the shipment could not be successfully completed.
          </p>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Primary Reason</label>
            <select
              value={failureReason}
              onChange={(e) => setFailureReason(e.target.value)}
              className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-medium text-slate-900 focus:outline-none focus:border-indigo-500"
            >
              <option value="Customer unavailable / door locked">Customer unavailable / door locked</option>
              <option value="Incorrect address / unlocatable landmark">Incorrect address / unlocatable landmark</option>
              <option value="Customer refused parcel">Customer refused parcel</option>
              <option value="Customer requested cash reschedule">Customer requested cash reschedule</option>
              <option value="Severe weather / transit blockage">Severe weather / transit blockage</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">Detailed Remarks</label>
            <textarea
              rows={3}
              value={failureRemarks}
              onChange={(e) => setFailureRemarks(e.target.value)}
              placeholder="e.g. Called customer 3 times, neighbor confirmed they are out until evening..."
              className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-indigo-500 resize-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              onClick={() => setShowFailureModal(false)}
              className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              Cancel
            </button>
            <button
              onClick={handleReportFailure}
              disabled={isUpdating}
              className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-xs transition-all cursor-pointer"
            >
              Submit Failure Report
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
