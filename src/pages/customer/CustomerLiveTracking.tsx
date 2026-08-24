import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Phone,
  ShieldCheck,
  Radio,
  Share2,
} from 'lucide-react';
import { MapMock } from '../../components/common/MapMock';
import { StatusBadge } from '../../components/common/StatusBadge';
import { TrackingTimeline } from '../../components/common/TrackingTimeline';
import { UserAvatar } from '../../components/common/UserAvatar';
import { mockOrderService } from '../../services/orderService';
import { mockAgentService } from '../../services/agentService';
import { useToast } from '../../context/ToastContext';
import { Order, DeliveryAgent } from '../../types';

interface CustomerLiveTrackingProps {
  orderId: string;
  onNavigate: (route: string) => void;
}

export const CustomerLiveTracking: React.FC<CustomerLiveTrackingProps> = ({
  orderId,
  onNavigate,
}) => {
  const { success } = useToast();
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
        <h3 className="text-base font-bold text-slate-900">Loading Live GPS Radar...</h3>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Top Header Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            onClick={() => onNavigate(`/customer/orders/${order.id}`)}
            className="p-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:text-slate-900 hover:bg-slate-50 transition-colors shadow-xs cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-black text-slate-900 font-mono tracking-tight">
                {order.orderNumber}
              </h1>
              <StatusBadge status={order.status} size="sm" />
            </div>
            <div className="text-xs text-slate-500 font-medium">Live Telemetry & Courier Location</div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="px-3 py-1.5 rounded-xl bg-green-50 border border-green-200 text-green-700 text-xs font-bold flex items-center gap-1.5">
            <Radio className="w-3.5 h-3.5 animate-pulse" />
            <span>GPS Tracking Active</span>
          </div>

          <button
            onClick={() => {
              navigator.clipboard?.writeText(window.location.href);
              success('Tracking Link Copied', 'Share this link to track live shipment.');
            }}
            className="p-2 rounded-xl bg-white border border-slate-200 text-slate-500 hover:text-slate-900 hover:bg-slate-50 transition-colors shadow-xs cursor-pointer"
            title="Share Tracking Link"
          >
            <Share2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Radar Screen Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Interactive Map Canvas */}
        <div className="lg:col-span-2 space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-2 shadow-xs overflow-hidden">
            <MapMock
              order={order}
              height="h-[420px] sm:h-[480px]"
              showControls={true}
              showDetailsOverlay={true}
            />
          </div>

          {/* Stepper overview */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <TrackingTimeline
              events={order.trackingHistory}
              currentStatus={order.status}
              variant="stepper"
            />
          </div>
        </div>

        {/* Right 1 Col: Live ETA, Courier & Security OTP */}
        <div className="space-y-4">
          {/* Estimated Doorstep Arrival Card */}
          <div className="rounded-2xl border border-indigo-200 bg-white p-6 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] uppercase font-bold tracking-wider text-indigo-700">
                Estimated Delivery Window
              </span>
              <span className="text-xs font-mono text-green-700 font-bold flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-green-600 animate-ping" />
                On Schedule
              </span>
            </div>

            <div className="text-3xl font-black text-slate-900 font-mono tracking-tight">
              {order.expectedDeliveryTime}
            </div>

            <p className="text-xs text-slate-500 leading-relaxed font-medium">
              Your courier is approximately <strong className="text-slate-900 font-bold">1.2 km away</strong> and approaching your doorstep.
            </p>
          </div>

          {/* Doorstep Delivery OTP Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-slate-600 uppercase">
              <ShieldCheck className="w-4 h-4 text-green-600" />
              <span>Doorstep Verification Code</span>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-center">
              <div className="text-3xl font-mono font-black tracking-[0.3em] text-slate-900">
                {order.deliveryOtp || '5821'}
              </div>
              <div className="text-[11px] text-slate-500 mt-1 font-medium">
                Share this 4-digit OTP with the delivery agent to receive your parcel
              </div>
            </div>
          </div>

          {/* Courier Card */}
          {agent && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
              <div className="flex items-center gap-3">
                <UserAvatar
                  name={agent.name}
                  src={agent.avatar}
                  role="AGENT"
                  size="lg"
                  status={agent.status}
                  showStatusDot={true}
                />
                <div>
                  <h4 className="text-sm font-bold text-slate-900">{agent.name}</h4>
                  <p className="text-xs text-slate-500 font-mono">
                    {agent.vehicleNumber} • {agent.vehicleType}
                  </p>
                  <div className="text-[11px] text-amber-700 font-bold mt-0.5">
                    ★ {agent.rating} Rating
                  </div>
                </div>
              </div>

              <a
                href={`tel:${agent.phone}`}
                className="w-full py-3 rounded-xl bg-green-600 hover:bg-green-700 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer"
              >
                <Phone className="w-4 h-4" />
                <span>Call Courier ({agent.phone})</span>
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
