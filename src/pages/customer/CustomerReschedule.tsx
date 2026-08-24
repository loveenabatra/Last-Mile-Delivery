import React, { useState, useEffect } from 'react';
import {
  Clock,
  Calendar,
  AlertCircle,
  CheckCircle2,
  RotateCcw,
} from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { mockOrderService } from '../../services/orderService';
import { useToast } from '../../context/ToastContext';
import { Order } from '../../types';
import { getRecipientDetails } from '../../utils/addressUtils';

interface CustomerRescheduleProps {
  orderId: string;
  onNavigate: (route: string) => void;
}

export const CustomerReschedule: React.FC<CustomerRescheduleProps> = ({
  orderId,
  onNavigate,
}) => {
  const { success, error } = useToast();
  const [order, setOrder] = useState<Order | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>('Tomorrow (Next Day)');
  const [selectedSlot, setSelectedSlot] = useState<string>('Morning: 09:00 AM - 01:00 PM');
  const [instructions, setInstructions] = useState<string>('Please ring bell or call alternate number if main line is busy.');
  const [altPhone, setAltPhone] = useState<string>('+91 98409 87654');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isRescheduled, setIsRescheduled] = useState<boolean>(false);

  useEffect(() => {
    mockOrderService.getOrderById(orderId).then(setOrder);
  }, [orderId]);

  if (!order) {
    return (
      <div className="text-center py-20 text-slate-500">
        <h3 className="text-base font-bold text-slate-900">Loading Shipment Information...</h3>
      </div>
    );
  }

  const handleConfirmReschedule = async () => {
    setIsSubmitting(true);
    try {
      await mockOrderService.rescheduleOrder(
        order.id,
        selectedDate,
        selectedSlot,
        `${instructions} (Alt: ${altPhone})`
      );
      setIsRescheduled(true);
      success('Delivery Rescheduled Successfully', 'A fresh delivery slot and courier will be assigned.');
    } catch {
      error('Reschedule Failed', 'Could not reschedule order.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isRescheduled) {
    return (
      <div className="max-w-xl mx-auto py-12 text-center space-y-6">
        <div className="w-16 h-16 rounded-2xl bg-green-50 border border-green-200 flex items-center justify-center text-green-600 mx-auto shadow-xs">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-black text-slate-900">Delivery Rescheduled!</h2>
        <p className="text-xs text-slate-500 leading-relaxed font-medium">
          Your delivery attempt for order <strong className="text-slate-900 font-mono font-bold">{order.orderNumber}</strong> has been successfully rescheduled for{' '}
          <strong className="text-green-700 font-bold">{selectedDate} ({selectedSlot})</strong>. A delivery agent will be assigned for the fresh attempt.
        </p>

        <div className="pt-4 flex items-center justify-center gap-3">
          <button
            onClick={() => onNavigate(`/customer/orders/${order.id}`)}
            className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-all shadow-xs cursor-pointer"
          >
            View Order Details
          </button>
          <button
            onClick={() => onNavigate('/customer/dashboard')}
            className="px-5 py-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 text-xs font-bold transition-colors cursor-pointer shadow-xs"
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <PageHeader
        title="Reschedule Missed Delivery"
        subtitle="Select a new convenient date and delivery window"
        breadcrumbs={[
          { label: 'Orders', onClick: () => onNavigate('/customer/orders') },
          { label: order.orderNumber, onClick: () => onNavigate(`/customer/orders/${order.id}`) },
          { label: 'Reschedule', active: true },
        ]}
      />

      {/* Missed Delivery Notice Banner */}
      <div className="rounded-2xl border border-rose-200 bg-rose-50/50 p-6 shadow-xs space-y-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-rose-100 border border-rose-200 flex items-center justify-center text-rose-600 shrink-0">
            <AlertCircle className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-rose-900">Delivery Attempt Unsuccessful</h3>
            <p className="text-xs text-rose-700 font-medium">
              Reason: {order.failureReason || 'Customer was unavailable at the delivery address.'}
            </p>
          </div>
        </div>
        <div className="text-[11px] text-slate-500 pt-2 border-t border-rose-100 font-medium">
          Last Attempt: {order.expectedDeliveryTime} • Destination: {getRecipientDetails(order).street}, {getRecipientDetails(order).area}
        </div>
      </div>

      {/* Form Options */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-6">
        {/* Date Selection */}
        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">
            Select Preferred Date
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {['Tomorrow (Next Day)', 'Day After Tomorrow', 'Weekend Slot'].map((dateOpt) => (
              <button
                key={dateOpt}
                type="button"
                onClick={() => setSelectedDate(dateOpt)}
                className={`p-3 rounded-xl border text-xs font-bold text-left transition-all cursor-pointer ${
                  selectedDate === dateOpt
                    ? 'bg-indigo-50/70 border-indigo-600 text-indigo-700 ring-2 ring-indigo-600/20'
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <Calendar className="w-4 h-4 mb-2 text-indigo-600" />
                <div>{dateOpt}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Time Slot Selection */}
        <div>
          <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-3">
            Select Time Window
          </label>
          <div className="space-y-2">
            {[
              'Morning: 09:00 AM - 01:00 PM',
              'Afternoon: 01:00 PM - 05:00 PM',
              'Evening Express: 05:00 PM - 08:30 PM',
            ].map((slot) => (
              <div
                key={slot}
                onClick={() => setSelectedSlot(slot)}
                className={`p-3 rounded-xl border flex items-center justify-between cursor-pointer text-xs font-bold transition-all ${
                  selectedSlot === slot
                    ? 'bg-indigo-50/70 border-indigo-600 text-indigo-700 ring-2 ring-indigo-600/20'
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-indigo-600" />
                  <span>{slot}</span>
                </div>
                {selectedSlot === slot && <CheckCircle2 className="w-4 h-4 text-indigo-600" />}
              </div>
            ))}
          </div>
        </div>

        {/* Instructions & Alternate Phone */}
        <div className="space-y-4 pt-4 border-t border-slate-100">
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Alternate Phone Number
            </label>
            <input
              type="tel"
              value={altPhone}
              onChange={(e) => setAltPhone(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 font-mono focus:outline-none focus:border-indigo-500 focus:bg-white"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Doorstep Delivery Instructions
            </label>
            <textarea
              rows={2}
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-indigo-500 focus:bg-white"
            />
          </div>
        </div>

        {/* Submit */}
        <button
          onClick={handleConfirmReschedule}
          disabled={isSubmitting}
          className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          <span>{isSubmitting ? 'Rescheduling...' : 'Confirm Delivery Reschedule'}</span>
        </button>
      </div>
    </div>
  );
};
