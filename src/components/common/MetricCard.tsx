import React from 'react';
import { motion } from 'motion/react';
import { LucideIcon } from 'lucide-react';

interface MetricCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  subtitle?: string;
  change?: {
    value: string;
    isPositive: boolean;
  };
  variant?: 'indigo' | 'emerald' | 'amber' | 'rose' | 'sky' | 'slate';
  onClick?: () => void;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  icon: Icon,
  subtitle,
  change,
  variant = 'indigo',
  onClick,
}) => {
  const variantStyles = {
    indigo: {
      iconBg: 'bg-indigo-50 text-indigo-600 border border-indigo-100',
    },
    emerald: {
      iconBg: 'bg-emerald-50 text-emerald-600 border border-emerald-100',
    },
    amber: {
      iconBg: 'bg-amber-50 text-amber-600 border border-amber-100',
    },
    rose: {
      iconBg: 'bg-rose-50 text-rose-600 border border-rose-100',
    },
    sky: {
      iconBg: 'bg-sky-50 text-sky-600 border border-sky-100',
    },
    slate: {
      iconBg: 'bg-slate-100 text-slate-600 border border-slate-200',
    },
  };

  const style = variantStyles[variant];

  return (
    <motion.div
      whileHover={onClick ? { y: -2 } : {}}
      onClick={onClick}
      className={`relative overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-all hover:shadow-sm ${
        onClick ? 'cursor-pointer hover:border-indigo-300' : ''
      }`}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">{title}</p>
          <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">{value}</h3>
        </div>
        <div className={`p-2.5 rounded-xl ${style.iconBg}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>

      {(subtitle || change) && (
        <div className="mt-3 flex items-center justify-between text-xs text-slate-500 pt-3 border-t border-slate-100">
          {subtitle && <span>{subtitle}</span>}
          {change && (
            <span
              className={`font-semibold flex items-center gap-1 ${
                change.isPositive ? 'text-green-600' : 'text-red-600'
              }`}
            >
              {change.isPositive ? '↑' : '↓'} {change.value}
            </span>
          )}
        </div>
      )}
    </motion.div>
  );
};
