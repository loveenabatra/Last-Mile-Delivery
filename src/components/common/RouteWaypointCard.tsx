import React from 'react';
import { MapPin, Phone, ArrowRight, Building, User, Copy, Check } from 'lucide-react';
import { Order } from '../../types';
import { getSenderDetails, getRecipientDetails, NormalizedAddress } from '../../utils/addressUtils';

export interface RouteWaypointCardProps {
  order?: Order;
  sender?: NormalizedAddress;
  recipient?: NormalizedAddress;
  variant?: 'full' | 'compact' | 'flow';
  showCallButton?: boolean;
  className?: string;
}

export const RouteWaypointCard: React.FC<RouteWaypointCardProps> = ({
  order,
  sender: customSender,
  recipient: customRecipient,
  variant = 'full',
  showCallButton = true,
  className = '',
}) => {
  const [copiedField, setCopiedField] = React.useState<string | null>(null);

  const sender = customSender || (order ? getSenderDetails(order) : null);
  const recipient = customRecipient || (order ? getRecipientDetails(order) : null);

  if (!sender || !recipient) return null;

  const copyToClipboard = (text: string, fieldId: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedField(fieldId);
    setTimeout(() => setCopiedField(null), 2000);
  };

  if (variant === 'compact') {
    return (
      <div className={`grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs ${className}`}>
        {/* FROM - Pickup Sender */}
        <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-emerald-50/60 border border-emerald-200/80 shadow-2xs">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-600 mt-1 shrink-0 ring-4 ring-emerald-100" />
          <div className="min-w-0 flex-1 space-y-0.5">
            <div className="flex items-center justify-between gap-1">
              <span className="text-[10px] uppercase font-black text-emerald-800 tracking-wider">Pickup Sender (Origin)</span>
              <span className="text-[10px] text-emerald-700 font-mono font-bold">{sender.area}</span>
            </div>
            <div className="font-bold text-slate-900 truncate text-[13px]">{sender.contactName}</div>
            <div className="text-slate-600 text-[11px] truncate font-medium">{sender.street}</div>
            <div className="text-slate-500 text-[10px] font-mono pt-1 flex items-center gap-1.5 border-t border-emerald-100/60">
              <span className="text-emerald-700 font-semibold">{sender.phone}</span>
              <span>•</span>
              <span>PIN: {sender.pincode}</span>
            </div>
          </div>
        </div>

        {/* TO - Delivery Recipient */}
        <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-indigo-50/60 border border-indigo-200/80 shadow-2xs">
          <div className="w-2.5 h-2.5 rounded-full bg-indigo-600 mt-1 shrink-0 ring-4 ring-indigo-100" />
          <div className="min-w-0 flex-1 space-y-0.5">
            <div className="flex items-center justify-between gap-1">
              <span className="text-[10px] uppercase font-black text-indigo-800 tracking-wider">Delivery Recipient (Destination)</span>
              <span className="text-[10px] text-indigo-700 font-mono font-bold">{recipient.area}</span>
            </div>
            <div className="font-bold text-slate-900 truncate text-[13px]">{recipient.contactName}</div>
            <div className="text-slate-600 text-[11px] truncate font-medium">{recipient.street}</div>
            <div className="text-slate-500 text-[10px] font-mono pt-1 flex items-center gap-1.5 border-t border-indigo-100/60">
              <span className="text-indigo-700 font-semibold">{recipient.phone}</span>
              <span>•</span>
              <span>PIN: {recipient.pincode}</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'flow') {
    return (
      <div className={`p-4 rounded-2xl bg-white border border-slate-200 shadow-2xs space-y-3 ${className}`}>
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Route Flow</span>
          {order?.pickupZoneName && (
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
              {order.pickupZoneName === order.dropZoneName ? 'Intra-Zone' : 'Inter-Zone Transit'}
            </span>
          )}
        </div>

        <div className="flex items-center gap-3">
          <div className="flex-1 min-w-0">
            <div className="text-[10px] font-black text-emerald-800 uppercase tracking-wider">Pickup Sender</div>
            <div className="text-sm font-bold text-slate-900 truncate">{sender.contactName}</div>
            <div className="text-xs text-slate-500 truncate">{sender.area} ({sender.pincode})</div>
          </div>

          <div className="flex flex-col items-center justify-center px-2">
            <ArrowRight className="w-4 h-4 text-indigo-600 animate-pulse" />
          </div>

          <div className="flex-1 min-w-0 text-right">
            <div className="text-[10px] font-black text-indigo-800 uppercase tracking-wider">Delivery Recipient</div>
            <div className="text-sm font-bold text-slate-900 truncate">{recipient.contactName}</div>
            <div className="text-xs text-slate-500 truncate">{recipient.area} ({recipient.pincode})</div>
          </div>
        </div>
      </div>
    );
  }

  // Default: 'full' 2-Card Layout
  return (
    <div className={`rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-4 ${className}`}>
      <div className="flex items-center justify-between pb-1">
        <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
          <MapPin className="w-4 h-4 text-indigo-600" />
          <span>Routing & Contact Waypoints</span>
        </h3>
        {order && (
          <span className="text-xs text-slate-500 font-mono">
            {order.pricing?.zoneType === 'INTRA_ZONE' ? 'Intra-Zone Run' : 'Inter-Zone Transit'}
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
        {/* FROM - Pickup Sender Card */}
        <div className="p-4 rounded-xl bg-emerald-50/40 border border-emerald-200/80 space-y-3 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-600 ring-4 ring-emerald-100" />
              <span className="text-[11px] font-black uppercase tracking-wider text-emerald-900">
                1. Pickup Sender (Origin)
              </span>
            </div>
            {sender.zoneName && (
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-emerald-100/70 text-emerald-800">
                {sender.zoneName}
              </span>
            )}
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 font-bold text-sm text-slate-900">
                <User className="w-3.5 h-3.5 text-slate-500" />
                <span>{sender.contactName}</span>
              </div>
              <button
                onClick={() => copyToClipboard(`${sender.contactName} (${sender.phone}), ${sender.fullFormatted}`, 'sender')}
                className="text-slate-400 hover:text-slate-700 p-1 rounded transition-colors"
                title="Copy sender details"
              >
                {copiedField === 'sender' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>

            <div className="text-slate-600 font-mono text-xs flex items-center gap-2">
              <Phone className="w-3 h-3 text-emerald-700 shrink-0" />
              <span>{sender.phone}</span>
            </div>
          </div>

          <div className="p-2.5 rounded-lg bg-white border border-emerald-100 text-slate-700 space-y-1">
            <div className="flex items-start gap-1.5">
              <Building className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
              <p className="leading-relaxed font-medium text-slate-800">{sender.street}</p>
            </div>
            <div className="flex items-center gap-2 text-[11px] text-slate-500 pt-1 border-t border-slate-100">
              <span>Area: <strong className="text-slate-800">{sender.area}</strong></span>
              <span>•</span>
              <span>PIN: <strong className="text-slate-800 font-mono">{sender.pincode}</strong></span>
            </div>
          </div>

          {showCallButton && (
            <a
              href={`tel:${sender.phone}`}
              className="w-full py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors shadow-2xs cursor-pointer"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>Call Sender ({sender.phone})</span>
            </a>
          )}
        </div>

        {/* TO - Delivery Recipient Card */}
        <div className="p-4 rounded-xl bg-indigo-50/40 border border-indigo-200/80 space-y-3 relative overflow-hidden">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-indigo-600 ring-4 ring-indigo-100" />
              <span className="text-[11px] font-black uppercase tracking-wider text-indigo-900">
                2. Delivery Recipient (Destination)
              </span>
            </div>
            {recipient.zoneName && (
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md bg-indigo-100/70 text-indigo-800">
                {recipient.zoneName}
              </span>
            )}
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 font-bold text-sm text-slate-900">
                <User className="w-3.5 h-3.5 text-slate-500" />
                <span>{recipient.contactName}</span>
              </div>
              <button
                onClick={() => copyToClipboard(`${recipient.contactName} (${recipient.phone}), ${recipient.fullFormatted}`, 'recipient')}
                className="text-slate-400 hover:text-slate-700 p-1 rounded transition-colors"
                title="Copy recipient details"
              >
                {copiedField === 'recipient' ? <Check className="w-3.5 h-3.5 text-indigo-600" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>

            <div className="text-slate-600 font-mono text-xs flex items-center gap-2">
              <Phone className="w-3 h-3 text-indigo-600 shrink-0" />
              <span>{recipient.phone}</span>
            </div>
          </div>

          <div className="p-2.5 rounded-lg bg-white border border-indigo-100 text-slate-700 space-y-1">
            <div className="flex items-start gap-1.5">
              <Building className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-0.5" />
              <p className="leading-relaxed font-medium text-slate-800">{recipient.street}</p>
            </div>
            <div className="flex items-center gap-2 text-[11px] text-slate-500 pt-1 border-t border-slate-100">
              <span>Area: <strong className="text-slate-800">{recipient.area}</strong></span>
              <span>•</span>
              <span>PIN: <strong className="text-slate-800 font-mono">{recipient.pincode}</strong></span>
            </div>
          </div>

          {showCallButton && (
            <a
              href={`tel:${recipient.phone}`}
              className="w-full py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors shadow-2xs cursor-pointer"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>Call Recipient ({recipient.phone})</span>
            </a>
          )}
        </div>
      </div>
    </div>
  );
};
