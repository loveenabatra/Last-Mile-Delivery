import React, { useState, useEffect } from 'react';
import { StatusBadge } from '../../components/common/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { mockOrderService } from '../../services/orderService';
import { Order } from '../../types';

interface AgentHistoryProps {
  onNavigate: (route: string) => void;
}

export const AgentHistory: React.FC<AgentHistoryProps> = ({ onNavigate }) => {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    if (user?.id) {
      mockOrderService.getOrdersByAgentId(user.id).then(setOrders);
    }
  }, [user]);

  const pastOrders = orders.filter(
    (o) => o.status === 'DELIVERED' || o.status === 'FAILED' || o.status === 'RESCHEDULED'
  );

  const totalDelivered = pastOrders.filter((o) => o.status === 'DELIVERED').length;
  const totalCODCollected = pastOrders
    .filter((o) => o.status === 'DELIVERED' && o.paymentType === 'COD')
    .reduce((acc, o) => acc + o.pricing.totalAmount, 0);

  return (
    <div className="space-y-5 max-w-3xl mx-auto">
      <div>
        <h1 className="text-xl font-bold text-slate-900">Delivery Run History</h1>
        <p className="text-xs text-slate-500">Past completed deliveries, COD tallies, and performance records</p>
      </div>

      {/* Stats Header */}
      <div className="grid grid-cols-2 gap-3">
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Total Completed
          </div>
          <div className="text-2xl font-black text-green-700 font-mono mt-1">
            {totalDelivered} runs
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            COD Cash Collected
          </div>
          <div className="text-2xl font-black text-indigo-600 font-mono mt-1">
            ₹{totalCODCollected.toLocaleString()}
          </div>
        </div>
      </div>

      {/* History Items */}
      <div className="space-y-3">
        {pastOrders.map((ord) => (
          <div
            key={ord.id}
            onClick={() => onNavigate(`/agent/deliveries/${ord.id}`)}
            className="p-4 rounded-2xl bg-white border border-slate-200 hover:border-slate-300 transition-colors cursor-pointer space-y-2 shadow-xs"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="font-bold text-xs text-slate-900 font-mono">{ord.orderNumber}</span>
                <StatusBadge status={ord.status} size="sm" />
              </div>
              <span className="text-xs font-mono font-bold text-slate-900">
                ₹{ord.pricing.totalAmount}
              </span>
            </div>

            <div className="text-xs text-slate-600 flex items-center justify-between font-medium">
              <span>Recipient: <strong className="text-slate-800">{ord.recipientName || (typeof ord.dropAddress === 'object' && ord.dropAddress?.contactName) || 'Ananya Iyer'}</strong> ({ord.dropArea || (typeof ord.dropAddress === 'object' && ord.dropAddress?.area) || 'Adyar'})</span>
              <span className="text-[11px] font-mono text-slate-400">{ord.createdAt}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
