import React from 'react';
import { OrderStatus } from '../../types';
import {
  PackagePlus,
  UserCheck,
  PackageCheck,
  Truck,
  Navigation,
  CheckCircle2,
  XCircle,
  Clock,
} from 'lucide-react';

interface StatusBadgeProps {
  status: OrderStatus;
  size?: 'sm' | 'md' | 'lg';
  showIcon?: boolean;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  size = 'md',
  showIcon = true,
}) => {
  const configs: Record<
    OrderStatus,
    {
      label: string;
      icon: React.ReactNode;
      bg: string;
      text: string;
      border: string;
      dot: string;
    }
  > = {
    ORDER_CREATED: {
      label: 'Order Created',
      icon: <PackagePlus className="w-3.5 h-3.5" />,
      bg: 'bg-slate-100',
      text: 'text-slate-700',
      border: 'border-slate-200',
      dot: 'bg-slate-500',
    },
    ASSIGNED: {
      label: 'Agent Assigned',
      icon: <UserCheck className="w-3.5 h-3.5" />,
      bg: 'bg-indigo-50',
      text: 'text-indigo-700',
      border: 'border-indigo-200',
      dot: 'bg-indigo-600',
    },
    PICKED_UP: {
      label: 'Picked Up',
      icon: <PackageCheck className="w-3.5 h-3.5" />,
      bg: 'bg-sky-50',
      text: 'text-sky-700',
      border: 'border-sky-200',
      dot: 'bg-sky-600',
    },
    IN_TRANSIT: {
      label: 'In Transit',
      icon: <Truck className="w-3.5 h-3.5" />,
      bg: 'bg-blue-50',
      text: 'text-blue-700',
      border: 'border-blue-200',
      dot: 'bg-blue-600 animate-pulse',
    },
    OUT_FOR_DELIVERY: {
      label: 'Out for Delivery',
      icon: <Navigation className="w-3.5 h-3.5" />,
      bg: 'bg-amber-50',
      text: 'text-amber-800',
      border: 'border-amber-200',
      dot: 'bg-amber-500 animate-ping',
    },
    DELIVERED: {
      label: 'Delivered',
      icon: <CheckCircle2 className="w-3.5 h-3.5" />,
      bg: 'bg-green-100',
      text: 'text-green-700',
      border: 'border-green-200',
      dot: 'bg-green-600',
    },
    FAILED: {
      label: 'Delivery Failed',
      icon: <XCircle className="w-3.5 h-3.5" />,
      bg: 'bg-red-50',
      text: 'text-red-700',
      border: 'border-red-200',
      dot: 'bg-red-600',
    },
    RESCHEDULED: {
      label: 'Rescheduled',
      icon: <Clock className="w-3.5 h-3.5" />,
      bg: 'bg-purple-50',
      text: 'text-purple-700',
      border: 'border-purple-200',
      dot: 'bg-purple-600',
    },
  };

  const config = configs[status] || configs.ORDER_CREATED;

  const sizeClasses = {
    sm: 'text-[11px] px-2 py-0.5 gap-1.5 font-medium',
    md: 'text-xs px-2.5 py-1 gap-1.5 font-semibold',
    lg: 'text-sm px-3.5 py-1.5 gap-2 font-bold',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border shadow-2xs font-sans transition-all ${config.bg} ${config.text} ${config.border} ${sizeClasses[size]}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${config.dot}`} />
      {showIcon && <span className="shrink-0">{config.icon}</span>}
      <span className="truncate whitespace-nowrap">{config.label}</span>
    </span>
  );
};
