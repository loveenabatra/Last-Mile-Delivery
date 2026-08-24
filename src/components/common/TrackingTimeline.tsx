import React from 'react';
import { TrackingEvent, OrderStatus } from '../../types';
import {
  PackagePlus,
  UserCheck,
  PackageCheck,
  Truck,
  Navigation,
  CheckCircle2,
  XCircle,
  Clock,
  MapPin,
  User,
} from 'lucide-react';

interface TrackingTimelineProps {
  events: TrackingEvent[];
  currentStatus: OrderStatus;
  variant?: 'vertical' | 'stepper';
}

export const TrackingTimeline: React.FC<TrackingTimelineProps> = ({
  events,
  currentStatus,
  variant = 'vertical',
}) => {
  const statusIcons: Record<OrderStatus, React.ReactNode> = {
    ORDER_CREATED: <PackagePlus className="w-3.5 h-3.5" />,
    ASSIGNED: <UserCheck className="w-3.5 h-3.5" />,
    PICKED_UP: <PackageCheck className="w-3.5 h-3.5" />,
    IN_TRANSIT: <Truck className="w-3.5 h-3.5" />,
    OUT_FOR_DELIVERY: <Navigation className="w-3.5 h-3.5" />,
    DELIVERED: <CheckCircle2 className="w-3.5 h-3.5" />,
    FAILED: <XCircle className="w-3.5 h-3.5" />,
    RESCHEDULED: <Clock className="w-3.5 h-3.5" />,
  };

  // Horizontal Stepper for Order summary cards
  if (variant === 'stepper') {
    const steps: { key: OrderStatus; label: string }[] = [
      { key: 'ORDER_CREATED', label: 'Created' },
      { key: 'ASSIGNED', label: 'Assigned' },
      { key: 'PICKED_UP', label: 'Picked Up' },
      { key: 'IN_TRANSIT', label: 'In Transit' },
      { key: 'OUT_FOR_DELIVERY', label: 'Out for Delivery' },
      { key: 'DELIVERED', label: 'Delivered' },
    ];

    const currentIdx = steps.findIndex((s) => s.key === currentStatus);
    const isFailed = currentStatus === 'FAILED';

    return (
      <div className="w-full py-3">
        <div className="flex items-center justify-between relative">
          {/* Background Bar */}
          <div className="absolute top-1/2 left-0 right-0 h-1 -translate-y-1/2 bg-slate-200 z-0" />
          {/* Active Filled Bar */}
          <div
            className="absolute top-1/2 left-0 h-1 -translate-y-1/2 bg-indigo-600 z-0 transition-all duration-500"
            style={{
              width: isFailed
                ? '50%'
                : `${Math.max(0, (currentIdx / (steps.length - 1)) * 100)}%`,
            }}
          />

          {steps.map((step, idx) => {
            const isCompleted = currentIdx > idx || currentStatus === 'DELIVERED';
            const isCurrent = step.key === currentStatus;

            let circleStyle = 'bg-white border-slate-300 text-slate-400';
            if (isCompleted) {
              circleStyle = 'bg-indigo-600 border-indigo-600 text-white shadow-xs';
            } else if (isCurrent) {
              circleStyle = isFailed
                ? 'bg-rose-600 border-rose-600 text-white'
                : 'bg-white border-indigo-600 text-indigo-600 ring-4 ring-indigo-100 font-bold';
            }

            return (
              <div key={step.key} className="relative z-10 flex flex-col items-center group">
                <div
                  className={`w-7 h-7 rounded-full border-2 flex items-center justify-center text-xs font-bold transition-all ${circleStyle}`}
                >
                  {isCompleted ? (
                    <CheckCircle2 className="w-4 h-4" />
                  ) : (
                    idx + 1
                  )}
                </div>
                <span
                  className={`mt-1.5 text-[11px] font-medium tracking-tight whitespace-nowrap hidden sm:block ${
                    isCurrent ? 'text-slate-900 font-bold' : isCompleted ? 'text-slate-700' : 'text-slate-400'
                  }`}
                >
                  {step.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Full Vertical Detailed Tracking Timeline
  return (
    <div className="relative pl-6 space-y-4 before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
      {events.map((evt, idx) => {
        const isLatest = idx === events.length - 1;
        const isFailure = evt.status === 'FAILED';

        return (
          <div key={evt.id} className="relative group">
            {/* Node Dot */}
            <div
              className={`absolute -left-6 top-1 w-6 h-6 rounded-full border-2 flex items-center justify-center text-xs transition-transform group-hover:scale-110 ${
                isLatest
                  ? isFailure
                  ? 'bg-rose-50 border-rose-600 text-rose-600 ring-4 ring-rose-100'
                  : 'bg-indigo-50 border-indigo-600 text-indigo-600 ring-4 ring-indigo-100'
                  : 'bg-white border-slate-300 text-slate-500'
              }`}
            >
              {statusIcons[evt.status] || <PackageCheck className="w-3 h-3" />}
            </div>

            {/* Event Content */}
            <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-2xs transition-colors hover:border-slate-300">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <h4 className="text-sm font-bold text-slate-900 tracking-tight">{evt.title}</h4>
                  {isLatest && (
                    <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100 uppercase tracking-wider">
                      Current
                    </span>
                  )}
                </div>
                <time className="text-xs text-slate-500 font-mono">{evt.timestamp}</time>
              </div>

              <p className="mt-1 text-xs text-slate-600 leading-relaxed">{evt.description}</p>

              {/* Actor & Location footer */}
              <div className="mt-3 flex flex-wrap items-center gap-3 pt-2.5 border-t border-slate-100 text-[11px] text-slate-500">
                <div className="flex items-center gap-1">
                  <User className="w-3 h-3 text-slate-400" />
                  <span className="font-semibold text-slate-700">{evt.actor}</span>
                  <span className="text-slate-400">({evt.actorRole})</span>
                </div>

                {evt.location && (
                  <div className="flex items-center gap-1 text-slate-500">
                    <MapPin className="w-3 h-3 text-slate-400" />
                    <span>{evt.location}</span>
                  </div>
                )}

                {evt.remarks && (
                  <div className="w-full mt-1 p-2 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                    <span className="font-bold">Note:</span> {evt.remarks}
                  </div>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
