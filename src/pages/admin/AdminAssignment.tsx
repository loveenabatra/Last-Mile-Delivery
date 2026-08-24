import React, { useState, useEffect } from 'react';
import {
  UserCheck,
  Zap,
  CheckCircle2,
  MapPin,
  Sparkles,
} from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { EmptyState } from '../../components/common/EmptyState';
import { RouteWaypointCard } from '../../components/common/RouteWaypointCard';
import { UserAvatar } from '../../components/common/UserAvatar';
import { mockAssignmentService, AgentMatchScore } from '../../services/assignmentService';
import { useToast } from '../../context/ToastContext';
import { Order } from '../../types';
import { getSenderDetails, getRecipientDetails } from '../../utils/addressUtils';

interface AdminAssignmentProps {
  onNavigate: (route: string) => void;
}

export const AdminAssignment: React.FC<AdminAssignmentProps> = ({ onNavigate }) => {
  const { success } = useToast();
  const [unassignedOrders, setUnassignedOrders] = useState<Order[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [suggestions, setSuggestions] = useState<AgentMatchScore[]>([]);
  const [isAutoAssigning, setIsAutoAssigning] = useState<boolean>(false);

  const loadData = () => {
    mockAssignmentService.getUnassignedOrders().then((ords) => {
      setUnassignedOrders(ords);
      if (ords.length > 0) {
        setSelectedOrder(ords[0]);
        mockAssignmentService.getSuggestedAgentsForOrder(ords[0].id).then(setSuggestions);
      } else {
        setSelectedOrder(null);
        setSuggestions([]);
      }
    });
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSelectOrder = (order: Order) => {
    setSelectedOrder(order);
    mockAssignmentService.getSuggestedAgentsForOrder(order.id).then(setSuggestions);
  };

  const handleManualAssign = async (agentId: string, agentName: string) => {
    if (!selectedOrder) return;
    await mockAssignmentService.assignAgent(selectedOrder.id, agentId);
    success('Assignment Successful', `Assigned ${selectedOrder.orderNumber} to ${agentName}.`);
    loadData();
  };

  const handleAutoAssignAll = async () => {
    setIsAutoAssigning(true);
    try {
      const results = await mockAssignmentService.autoAssignAllPending();
      success(
        'Auto-Dispatch Complete',
        `Assigned ${results.assignedCount} pending orders to optimal agents based on zone & proximity.`
      );
      loadData();
    } finally {
      setIsAutoAssigning(false);
    }
  };

  const sender = selectedOrder ? getSenderDetails(selectedOrder) : null;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Automated Assignment & Dispatch Center"
        subtitle="Match unassigned shipment orders with available couriers using zone proximity algorithms"
        breadcrumbs={[
          { label: 'Operations Hub', onClick: () => onNavigate('/admin/dashboard') },
          { label: 'Assignment Center', active: true },
        ]}
        actions={
          <button
            onClick={handleAutoAssignAll}
            disabled={isAutoAssigning || unassignedOrders.length === 0}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-xs transition-all cursor-pointer disabled:opacity-50"
          >
            <Zap className="w-4 h-4" />
            <span>{isAutoAssigning ? 'Running Dispatch Algorithm...' : 'Auto-Assign All Eligible Orders'}</span>
          </button>
        }
      />

      {unassignedOrders.length === 0 ? (
        <EmptyState
          icon={CheckCircle2}
          title="All Shipments Assigned!"
          description="There are currently zero unassigned orders in the dispatch queue. All packages are actively assigned to courier agents."
          actionLabel="View All Orders"
          onAction={() => onNavigate('/admin/orders')}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column (5 Cols): Unassigned Orders Queue */}
          <div className="lg:col-span-5 space-y-3">
            <div className="flex items-center justify-between pb-1">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Unassigned Queue ({unassignedOrders.length})
              </div>
              <span className="text-[11px] text-amber-700 font-bold bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                Action Required
              </span>
            </div>

            <div className="space-y-2.5 max-h-[600px] overflow-y-auto pr-1">
              {unassignedOrders.map((ord) => {
                const isSelected = selectedOrder?.id === ord.id;
                const weightKg = ord.packageDetails?.actualWeightKg ?? ord.package?.actualWeightKg ?? 1.2;

                return (
                  <div
                    key={ord.id}
                    onClick={() => handleSelectOrder(ord)}
                    className={`p-4 rounded-2xl border transition-all cursor-pointer space-y-2.5 ${
                      isSelected
                        ? 'bg-indigo-50/50 border-indigo-400 shadow-xs ring-2 ring-indigo-100'
                        : 'bg-white border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-sm text-slate-900">{ord.orderNumber}</span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200 uppercase">
                        {ord.orderType}
                      </span>
                    </div>

                    <RouteWaypointCard order={ord} variant="compact" showCallButton={false} />

                    <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1.5 border-t border-slate-100 font-medium">
                      <span>Weight: <strong className="text-slate-900">{weightKg} kg</strong></span>
                      <span className="font-mono font-bold text-indigo-600">₹{ord.pricing.totalAmount} ({ord.paymentType})</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column (7 Cols): Match Scoring & Suggested Agents */}
          <div className="lg:col-span-7 space-y-4">
            {selectedOrder && sender ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-100">
                  <div>
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-indigo-600" />
                      <h3 className="text-base font-bold text-slate-900">
                        Recommended Couriers for {selectedOrder.orderNumber}
                      </h3>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Pickup in <strong className="text-slate-800">{sender.area}</strong> • Ranked by proximity & availability score
                    </p>
                  </div>
                </div>

                {/* Ranked List of Suggested Agents */}
                <div className="space-y-3">
                  {suggestions.map((match, idx) => {
                    const isTopMatch = idx === 0;

                    return (
                      <div
                        key={match.agent.id}
                        className={`p-4 rounded-xl border transition-all ${
                          isTopMatch
                            ? 'bg-indigo-50/30 border-indigo-200 shadow-2xs'
                            : 'bg-slate-50 border-slate-200'
                        }`}
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div className="flex items-start sm:items-center gap-3">
                            <UserAvatar
                              name={match.agent.name}
                              src={match.agent.avatar}
                              role="AGENT"
                              size="lg"
                              status={match.agent.status}
                              showStatusDot={true}
                            />
                            <div>
                              <div className="flex items-center gap-2">
                                <h4 className="text-sm font-bold text-slate-900">{match.agent.name}</h4>
                                {isTopMatch && (
                                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 border border-indigo-200">
                                    ★ Top Match
                                  </span>
                                )}
                              </div>
                              <div className="text-xs text-slate-500 mt-0.5 flex flex-wrap items-center gap-2">
                                <span>{match.agent.vehicleType}</span>
                                <span>•</span>
                                <span>Active Load: <strong className="text-slate-900">{match.agent.activeDeliveriesCount}</strong> orders</span>
                              </div>
                              <div className="text-[11px] text-slate-500 mt-1">
                                Match criteria: <span className="text-slate-700 font-medium">{match.reasons.join(', ')}</span>
                              </div>
                            </div>
                          </div>

                          <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                            <div className="text-right">
                              <div className="text-base font-black text-indigo-600 font-mono">
                                {match.matchScore}%
                              </div>
                              <div className="text-[10px] text-slate-400 uppercase font-bold">Match Score</div>
                            </div>

                            <button
                              onClick={() => handleManualAssign(match.agent.id, match.agent.name)}
                              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
                            >
                              <UserCheck className="w-3.5 h-3.5" />
                              <span>Assign Order</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="p-12 text-center text-slate-400 border border-slate-200 rounded-2xl bg-white">
                Select an unassigned order from the queue to inspect suggested couriers.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
