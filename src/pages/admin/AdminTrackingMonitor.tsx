import React, { useState, useEffect } from 'react';
import {
  Radio,
  Navigation,
  ZoomIn,
  ZoomOut,
  Layers,
  Search,
  Battery,
  Zap,
  Activity,
  AlertTriangle,
  Send,
  RefreshCw,
  Clock,
  Eye,
  CheckCircle2,
  X,
  SlidersHorizontal,
  ChevronRight,
  ShieldCheck,
  Maximize2,
  Minimize2,
} from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { StatusBadge } from '../../components/common/StatusBadge';
import { UserAvatar } from '../../components/common/UserAvatar';
import { mockOrderService } from '../../services/orderService';
import { mockAgentService } from '../../services/agentService';
import { useToast } from '../../context/ToastContext';
import { Order, DeliveryAgent } from '../../types';

interface AdminTrackingMonitorProps {
  onNavigate: (route: string) => void;
}

interface SimulatedTelemetry {
  agentId: string;
  speedKmH: number;
  batteryPct: number;
  lat: number;
  lng: number;
  headingDeg: number;
  signalStrength: number;
  lastPingSecs: number;
}

export const AdminTrackingMonitor: React.FC<AdminTrackingMonitorProps> = ({ onNavigate }) => {
  const { success, info } = useToast();
  const [orders, setOrders] = useState<Order[]>([]);
  const [agents, setAgents] = useState<DeliveryAgent[]>([]);
  const [selectedAgent, setSelectedAgent] = useState<DeliveryAgent | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  // Filter & Search Controls
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedZoneFilter, setSelectedZoneFilter] = useState('ALL');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<'ALL' | 'ACTIVE' | 'IDLE'>('ALL');

  // Map Cartography Controls
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [showTraffic, setShowTraffic] = useState<boolean>(true);
  const [showZones, setShowZones] = useState<boolean>(true);
  const [showLabels, setShowLabels] = useState<boolean>(true);
  const [isFullscreenMap, setIsFullscreenMap] = useState<boolean>(false);

  // Broadcast Modal State
  const [showBroadcastModal, setShowBroadcastModal] = useState<boolean>(false);
  const [broadcastMessage, setBroadcastMessage] = useState<string>('');
  const [broadcastSeverity, setBroadcastSeverity] = useState<'INFO' | 'WARNING' | 'CRITICAL'>('INFO');

  // Real-Time Telemetry Simulation State
  const [telemetryData, setTelemetryData] = useState<Record<string, SimulatedTelemetry>>({});
  const [liveEventLogs, setLiveEventLogs] = useState<
    Array<{ id: string; time: string; text: string; type: 'DISPATCH' | 'GEOFENCE' | 'TELEMETRY' | 'ALERT' }>
  >([
    {
      id: 'log-1',
      time: 'Just now',
      text: 'Agent Vikram Singh entered Koramangala 4th Block delivery polygon',
      type: 'GEOFENCE',
    },
    {
      id: 'log-2',
      time: '1 min ago',
      text: 'Order #ORD-7821 customer generated active delivery verification OTP',
      type: 'DISPATCH',
    },
    {
      id: 'log-3',
      time: '2 mins ago',
      text: '10Hz Telemetry heartbeat synced with all 8 active fleet GPS nodes',
      type: 'TELEMETRY',
    },
  ]);

  // Initial Data Fetch
  useEffect(() => {
    mockOrderService.getAllOrders().then((ords) => {
      setOrders(ords);
      const active = ords.find((o) => o.status === 'IN_TRANSIT' || o.status === 'OUT_FOR_DELIVERY') || ords[0];
      if (active) setSelectedOrder(active);
    });

    mockAgentService.getAllAgents().then((agts) => {
      setAgents(agts);
      if (agts.length > 0) {
        setSelectedAgent(agts[0]);
        // Initialize simulated telemetry for each agent
        const initialTelemetry: Record<string, SimulatedTelemetry> = {};
        agts.forEach((agt, i) => {
          initialTelemetry[agt.id] = {
            agentId: agt.id,
            speedKmH: agt.status === 'ONLINE' ? 24 + (i * 7) % 18 : 0,
            batteryPct: 94 - i * 6,
            lat: agt.currentCoords.lat,
            lng: agt.currentCoords.lng,
            headingDeg: (i * 55 + 40) % 360,
            signalStrength: 4,
            lastPingSecs: 1,
          };
        });
        setTelemetryData(initialTelemetry);
      }
    });
  }, []);

  // Periodic Telemetry Simulation Loop (1.8s pulse)
  useEffect(() => {
    const interval = setInterval(() => {
      setTelemetryData((prev) => {
        const next = { ...prev };
        Object.keys(next).forEach((id) => {
          const current = next[id];
          const isMoving = current.speedKmH > 0;
          const driftLat = isMoving ? (Math.random() - 0.5) * 0.0004 : 0;
          const driftLng = isMoving ? (Math.random() - 0.5) * 0.0004 : 0;
          const speedVariance = isMoving ? Math.max(12, Math.min(48, current.speedKmH + (Math.random() * 4 - 2))) : 0;

          next[id] = {
            ...current,
            speedKmH: Math.round(speedVariance * 10) / 10,
            lat: Number((current.lat + driftLat).toFixed(5)),
            lng: Number((current.lng + driftLng).toFixed(5)),
            batteryPct: Math.max(12, current.batteryPct - 0.02),
            lastPingSecs: 1,
          };
        });
        return next;
      });
    }, 1800);

    return () => clearInterval(interval);
  }, []);

  const handleBroadcastSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!broadcastMessage.trim()) return;

    const newLog = {
      id: `log-${Date.now()}`,
      time: 'Just now',
      text: `HQ Broadcast [${broadcastSeverity}]: ${broadcastMessage}`,
      type: 'ALERT' as const,
    };

    setLiveEventLogs((prev) => [newLog, ...prev.slice(0, 15)]);
    success('Alert Broadcasted', `Sent priority notification to ${agents.length} active couriers.`);
    setBroadcastMessage('');
    setShowBroadcastModal(false);
  };

  // Filter Agents
  const filteredAgents = agents.filter((agt) => {
    if (selectedZoneFilter !== 'ALL' && agt.zoneId !== selectedZoneFilter) return false;
    if (selectedStatusFilter === 'ACTIVE' && agt.status !== 'ONLINE') return false;
    if (selectedStatusFilter === 'IDLE' && agt.status === 'ONLINE') return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        agt.name.toLowerCase().includes(q) ||
        agt.zoneName.toLowerCase().includes(q) ||
        agt.phone.includes(q) ||
        agt.id.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const activeParcelsCount = orders.filter(
    (o) => o.status === 'IN_TRANSIT' || o.status === 'OUT_FOR_DELIVERY' || o.status === 'PICKED_UP'
  ).length;

  const activeAgentsCount = agents.filter((a) => a.status === 'ONLINE').length;
  const currentAgentTelemetry = selectedAgent ? telemetryData[selectedAgent.id] : null;

  return (
    <div className="space-y-6">
      {/* Page Header with Telemetry Stats */}
      <PageHeader
        title="Live Fleet Telemetry & Network Radar"
        subtitle="Real-time multi-agent spatial tracking, route surveillance, and active incident dispatch"
        breadcrumbs={[
          { label: 'Operations HQ', onClick: () => onNavigate('/admin/dashboard') },
          { label: 'Live Network Radar', active: true },
        ]}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setShowBroadcastModal(true)}
              className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-white text-xs font-bold transition-all shadow-xs flex items-center gap-2 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5 text-indigo-400" />
              <span>Broadcast Fleet Notice</span>
            </button>
            <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
              <span className="w-2 h-2 rounded-full bg-emerald-600 animate-ping" />
              <Radio className="w-3.5 h-3.5" />
              <span>10Hz GPS Active</span>
            </div>
          </div>
        }
      />

      {/* Real-time KPI Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Active Couriers</span>
            <Activity className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900 font-mono">
              {activeAgentsCount}/{agents.length}
            </span>
            <span className="text-xs text-emerald-600 font-bold">Online</span>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>In-Transit Parcels</span>
            <Navigation className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900 font-mono">{activeParcelsCount}</span>
            <span className="text-xs text-slate-500 font-medium">Live on road</span>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>Avg Fleet Speed</span>
            <Zap className="w-4 h-4 text-amber-500" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900 font-mono">31.8</span>
            <span className="text-xs text-slate-500 font-medium">km/h</span>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 text-xs font-medium">
            <span>SLA On-Time Rate</span>
            <ShieldCheck className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <span className="text-2xl font-black text-slate-900 font-mono">98.6%</span>
            <span className="text-xs text-emerald-600 font-bold">Optimal</span>
          </div>
        </div>
      </div>

      {/* Main Radar Layout: 8 Cols Map Canvas + 4 Cols Live Fleet Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left 8 Cols: Map Canvas with Interactive Cartography */}
        <div className={`${isFullscreenMap ? 'fixed inset-4 z-50 bg-white p-4 rounded-3xl shadow-2xl' : 'lg:col-span-8'} space-y-4`}>
          <div className="rounded-3xl border border-slate-200 bg-slate-900 shadow-xl overflow-hidden relative">
            {/* Map Canvas Background */}
            <div
              className="relative w-full h-[520px] sm:h-[620px] bg-slate-950 overflow-hidden select-none"
              style={{
                backgroundImage: 'radial-gradient(#334155 1.2px, transparent 1.2px)',
                backgroundSize: '24px 24px',
              }}
            >
              {/* SVG Cartography Layer */}
              <svg
                className="absolute inset-0 w-full h-full"
                xmlns="http://www.w3.org/2000/svg"
                style={{
                  transform: `scale(${zoomLevel})`,
                  transformOrigin: 'center center',
                  transition: 'transform 0.3s ease',
                }}
              >
                <defs>
                  <linearGradient id="adminRouteGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#6366F1" />
                    <stop offset="50%" stopColor="#818CF8" />
                    <stop offset="100%" stopColor="#10B981" />
                  </linearGradient>
                  <radialGradient id="adminPulseGlow" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="rgba(99, 102, 241, 0.4)" />
                    <stop offset="100%" stopColor="rgba(99, 102, 241, 0)" />
                  </radialGradient>
                </defs>

                {/* Concentric Radar Rings */}
                <g stroke="rgba(51, 65, 85, 0.4)" fill="none" strokeWidth="1">
                  <circle cx="50%" cy="50%" r="140" strokeDasharray="4 4" />
                  <circle cx="50%" cy="50%" r="260" strokeDasharray="6 6" />
                  <circle cx="50%" cy="50%" r="380" strokeDasharray="8 8" />
                  <line x1="0%" y1="50%" x2="100%" y2="50%" stroke="rgba(51, 65, 85, 0.3)" />
                  <line x1="50%" y1="0%" x2="50%" y2="100%" stroke="rgba(51, 65, 85, 0.3)" />
                </g>

                {/* Zone Boundary Polygons */}
                {showZones && (
                  <g>
                    {/* Zone A: Metro Central */}
                    <path
                      d="M 60,70 L 280,50 L 320,230 L 90,250 Z"
                      fill="rgba(99, 102, 241, 0.08)"
                      stroke="rgba(99, 102, 241, 0.5)"
                      strokeWidth="1.5"
                      strokeDasharray="4 4"
                    />
                    <text x="140" y="110" fill="#818CF8" fontSize="11" fontWeight="800" letterSpacing="0.05em">
                      ZONE A • METRO CENTER
                    </text>

                    {/* Zone B: South Suburbs */}
                    <path
                      d="M 340,60 L 560,50 L 600,260 L 360,280 Z"
                      fill="rgba(16, 185, 129, 0.08)"
                      stroke="rgba(16, 185, 129, 0.5)"
                      strokeWidth="1.5"
                      strokeDasharray="4 4"
                    />
                    <text x="410" y="100" fill="#34D399" fontSize="11" fontWeight="800" letterSpacing="0.05em">
                      ZONE B • SOUTH REGION
                    </text>

                    {/* Zone C: Tech Corridor */}
                    <path
                      d="M 200,300 L 520,290 L 570,490 L 230,500 Z"
                      fill="rgba(245, 158, 11, 0.08)"
                      stroke="rgba(245, 158, 11, 0.5)"
                      strokeWidth="1.5"
                      strokeDasharray="4 4"
                    />
                    <text x="310" y="380" fill="#FBBF24" fontSize="11" fontWeight="800" letterSpacing="0.05em">
                      ZONE C • TECH CORRIDOR
                    </text>
                  </g>
                )}

                {/* Live Traffic Density Layer */}
                {showTraffic && (
                  <g strokeLinecap="round">
                    <path
                      d="M 80,120 Q 220,180 340,190 T 560,240"
                      fill="none"
                      stroke="#10B981"
                      strokeWidth="4"
                      strokeOpacity="0.4"
                    />
                    <path
                      d="M 140,260 Q 280,310 420,330 T 580,410"
                      fill="none"
                      stroke="#F59E0B"
                      strokeWidth="4"
                      strokeOpacity="0.5"
                      strokeDasharray="8 4"
                    />
                  </g>
                )}

                {/* Selected Order Route Polyline */}
                {selectedOrder && (
                  <g>
                    <path
                      d="M 180,260 C 260,200 340,160 480,130"
                      fill="none"
                      stroke="url(#adminRouteGrad)"
                      strokeWidth="4.5"
                      strokeLinecap="round"
                      strokeDasharray="8 6"
                    />
                    {/* Pickup Node */}
                    <circle cx="180" cy="260" r="14" fill="rgba(16, 185, 129, 0.2)" />
                    <circle cx="180" cy="260" r="7" fill="#10B981" stroke="#FFFFFF" strokeWidth="2.5" />
                    <text x="180" y="292" fill="#34D399" fontSize="10" fontWeight="800" textAnchor="middle">
                      PICKUP
                    </text>

                    {/* Dropoff Node */}
                    <circle cx="480" cy="130" r="14" fill="rgba(99, 102, 241, 0.2)" />
                    <circle cx="480" cy="130" r="7" fill="#6366F1" stroke="#FFFFFF" strokeWidth="2.5" />
                    <text x="480" y="110" fill="#A5B4FC" fontSize="10" fontWeight="800" textAnchor="middle">
                      DROP #{selectedOrder.orderNumber}
                    </text>
                  </g>
                )}

                {/* Interactive Multi-Agent Vehicle Pins */}
                {filteredAgents.map((agt, i) => {
                  const t = telemetryData[agt.id];
                  const x = 140 + ((i * 89 + 40) % 460);
                  const y = 90 + ((i * 71 + 50) % 360);
                  const isSelected = selectedAgent?.id === agt.id;
                  const isOnline = agt.status === 'ONLINE';

                  return (
                    <g
                      key={agt.id}
                      transform={`translate(${x}, ${y})`}
                      className="cursor-pointer transition-transform hover:scale-125"
                      onClick={() => setSelectedAgent(agt)}
                    >
                      {/* Pulse Ring for Online Moving Couriers */}
                      {isOnline && (
                        <circle cx="0" cy="0" r="18" fill="rgba(99, 102, 241, 0.25)" className="animate-ping" />
                      )}

                      {/* Selected Agent Halo */}
                      {isSelected && (
                        <circle cx="0" cy="0" r="22" fill="none" stroke="#818CF8" strokeWidth="2" strokeDasharray="3 3" />
                      )}

                      {/* Core Agent Dot */}
                      <circle
                        cx="0"
                        cy="0"
                        r="10"
                        fill={isOnline ? '#6366F1' : '#64748B'}
                        stroke="#FFFFFF"
                        strokeWidth="2.5"
                        className="shadow-lg"
                      />

                      {/* Agent Name & Speed Tag */}
                      {showLabels && (
                        <g transform="translate(0, 22)">
                          <rect
                            x="-36"
                            y="-4"
                            width="72"
                            height="16"
                            rx="4"
                            fill="rgba(15, 23, 42, 0.9)"
                            stroke="rgba(51, 65, 85, 0.8)"
                            strokeWidth="1"
                          />
                          <text x="0" y="8" fill="#F8FAFC" fontSize="9" fontWeight="700" textAnchor="middle">
                            {agt.name.split(' ')[0]} {t ? `(${Math.round(t.speedKmH)}k)` : ''}
                          </text>
                        </g>
                      )}
                    </g>
                  );
                })}
              </svg>

              {/* Map Canvas Floating Controls */}
              <div className="absolute top-4 left-4 z-20 flex items-center gap-2">
                <div className="px-3 py-1.5 rounded-xl bg-slate-900/90 border border-slate-800 backdrop-blur-md text-xs text-slate-300 font-mono flex items-center gap-2 shadow-lg">
                  <Radio className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
                  <span>SURVEILLANCE RADAR</span>
                  <span className="text-slate-600">|</span>
                  <span className="text-emerald-400 font-bold">{filteredAgents.length} BEACONS</span>
                </div>
              </div>

              {/* Top Right Tool Buttons */}
              <div className="absolute top-4 right-4 z-20 flex flex-col gap-1.5">
                <button
                  onClick={() => setZoomLevel((z) => Math.min(1.8, z + 0.2))}
                  className="p-2 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-800 text-slate-200 transition-colors shadow-lg cursor-pointer"
                  title="Zoom In"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setZoomLevel((z) => Math.max(0.7, z - 0.2))}
                  className="p-2 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-800 text-slate-200 transition-colors shadow-lg cursor-pointer"
                  title="Zoom Out"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setShowZones((z) => !z)}
                  className={`p-2 rounded-xl border transition-colors shadow-lg cursor-pointer ${
                    showZones
                      ? 'bg-indigo-600/30 border-indigo-500 text-indigo-300 font-bold'
                      : 'bg-slate-900/90 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                  title="Toggle Geofence Zones"
                >
                  <SlidersHorizontal className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setShowTraffic((t) => !t)}
                  className={`p-2 rounded-xl border transition-colors shadow-lg cursor-pointer ${
                    showTraffic
                      ? 'bg-emerald-600/30 border-emerald-500 text-emerald-300 font-bold'
                      : 'bg-slate-900/90 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                  title="Toggle Traffic Density"
                >
                  <Layers className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setIsFullscreenMap((f) => !f)}
                  className="p-2 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-800 text-slate-200 transition-colors shadow-lg cursor-pointer"
                  title={isFullscreenMap ? 'Exit Fullscreen' : 'Expand Radar'}
                >
                  {isFullscreenMap ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                </button>
              </div>

              {/* Bottom Spotlight Card for Selected Courier */}
              {selectedAgent && (
                <div className="absolute bottom-4 inset-x-4 z-20">
                  <div className="p-4 rounded-2xl bg-slate-900/95 border border-slate-800 backdrop-blur-xl shadow-2xl flex flex-wrap items-center justify-between gap-4 text-white">
                    <div className="flex items-center gap-3">
                      <UserAvatar
                        name={selectedAgent.name}
                        src={selectedAgent.avatar}
                        role="AGENT"
                        size="md"
                        status={selectedAgent.status}
                        showStatusDot={true}
                      />
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm text-white">{selectedAgent.name}</span>
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 border border-slate-700">
                            {selectedAgent.zoneName}
                          </span>
                        </div>
                        <div className="text-xs text-slate-400 mt-0.5 flex items-center gap-2">
                          <span>{selectedAgent.phone}</span>
                          <span>•</span>
                          <span className="text-indigo-400 font-medium">{selectedAgent.vehicleNumber}</span>
                        </div>
                      </div>
                    </div>

                    {/* Live Telemetry Stats */}
                    <div className="flex items-center gap-4 text-xs font-mono">
                      <div className="text-right">
                        <div className="text-[10px] text-slate-500 uppercase">Velocity</div>
                        <div className="font-bold text-emerald-400">
                          {currentAgentTelemetry ? `${currentAgentTelemetry.speedKmH} km/h` : '28 km/h'}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-[10px] text-slate-500 uppercase">EV Battery</div>
                        <div className="font-bold text-indigo-400 flex items-center gap-1">
                          <Battery className="w-3.5 h-3.5" />
                          <span>{currentAgentTelemetry ? `${Math.round(currentAgentTelemetry.batteryPct)}%` : '88%'}</span>
                        </div>
                      </div>
                      <div className="text-right hidden sm:block">
                        <div className="text-[10px] text-slate-500 uppercase">Coords</div>
                        <div className="font-bold text-slate-300 text-[11px]">
                          {currentAgentTelemetry ? `${currentAgentTelemetry.lat}, ${currentAgentTelemetry.lng}` : '13.04, 80.23'}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Live Incident Event Stream Under Canvas */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-3">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-indigo-600" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                  Live Dispatch & Geofence Event Feed
                </h3>
              </div>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                Auto-Updating Stream
              </span>
            </div>

            <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
              {liveEventLogs.map((log) => (
                <div
                  key={log.id}
                  className="flex items-start justify-between gap-3 text-xs p-2 rounded-xl bg-slate-50 border border-slate-100 hover:bg-slate-100/60 transition-colors"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className={`w-2 h-2 rounded-full shrink-0 ${
                        log.type === 'ALERT'
                          ? 'bg-red-500'
                          : log.type === 'GEOFENCE'
                          ? 'bg-indigo-500'
                          : 'bg-emerald-500'
                      }`}
                    />
                    <span className="text-slate-800 font-medium leading-relaxed">{log.text}</span>
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono shrink-0 whitespace-nowrap">{log.time}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right 4 Cols: Active Fleet List & Parcel Radar */}
        <div className="lg:col-span-4 space-y-4">
          {/* Filter & Search Bar */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search couriers by name, ID or phone..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-indigo-500 transition-colors"
              />
            </div>

            {/* Zone Filter Chips */}
            <div className="flex flex-wrap gap-1.5">
              {[
                { id: 'ALL', label: 'All Zones' },
                { id: 'zone-1', label: 'Zone A' },
                { id: 'zone-2', label: 'Zone B' },
                { id: 'zone-3', label: 'Zone C' },
              ].map((zone) => (
                <button
                  key={zone.id}
                  onClick={() => setSelectedZoneFilter(zone.id)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    selectedZoneFilter === zone.id
                      ? 'bg-indigo-600 text-white shadow-xs'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {zone.label}
                </button>
              ))}
            </div>
          </div>

          {/* Active Couriers Telemetry List */}
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
                Fleet Radar Nodes ({filteredAgents.length})
              </h3>
              <span className="text-[10px] text-slate-400 font-mono">Live GPS</span>
            </div>

            <div className="space-y-2.5 max-h-[480px] overflow-y-auto pr-1">
              {filteredAgents.map((agt) => {
                const isSelected = selectedAgent?.id === agt.id;
                const t = telemetryData[agt.id];
                const isOnline = agt.status === 'ONLINE';

                return (
                  <div
                    key={agt.id}
                    onClick={() => setSelectedAgent(agt)}
                    className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-indigo-50/70 border-indigo-400 shadow-xs ring-2 ring-indigo-100'
                        : 'bg-slate-50/70 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <UserAvatar
                          name={agt.name}
                          src={agt.avatar}
                          role="AGENT"
                          size="sm"
                          status={agt.status}
                          showStatusDot={true}
                        />
                        <div>
                          <div className="text-xs font-bold text-slate-900 leading-tight">{agt.name}</div>
                          <div className="text-[10px] text-slate-500 font-mono">{agt.zoneName}</div>
                        </div>
                      </div>

                      <div className="text-right font-mono text-[11px]">
                        <div className="font-bold text-indigo-600">{t ? `${t.speedKmH} km/h` : '28 km/h'}</div>
                        <div className="text-[10px] text-slate-500 flex items-center gap-1 justify-end">
                          <Battery className="w-3 h-3 text-emerald-500" />
                          <span>{t ? `${Math.round(t.batteryPct)}%` : '85%'}</span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-2 pt-2 border-t border-slate-200/60 flex items-center justify-between text-[11px] text-slate-500">
                      <span>Vehicle: <strong className="text-slate-700">{agt.vehicleNumber}</strong></span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onNavigate('/admin/agents');
                        }}
                        className="text-indigo-600 hover:text-indigo-700 font-bold flex items-center gap-0.5 cursor-pointer"
                      >
                        <span>Profile</span>
                        <ChevronRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Broadcast Alert Modal */}
      {showBroadcastModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xs">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Send className="w-4 h-4 text-indigo-600" />
                <h3 className="text-sm font-bold text-slate-900">Broadcast Fleet Operational Alert</h3>
              </div>
              <button
                onClick={() => setShowBroadcastModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleBroadcastSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Alert Severity</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['INFO', 'WARNING', 'CRITICAL'] as const).map((sev) => (
                    <button
                      key={sev}
                      type="button"
                      onClick={() => setBroadcastSeverity(sev)}
                      className={`py-2 text-xs font-bold rounded-xl border transition-all cursor-pointer ${
                        broadcastSeverity === sev
                          ? sev === 'CRITICAL'
                            ? 'bg-red-50 border-red-400 text-red-700'
                            : sev === 'WARNING'
                            ? 'bg-amber-50 border-amber-400 text-amber-700'
                            : 'bg-indigo-50 border-indigo-400 text-indigo-700'
                          : 'bg-slate-50 border-slate-200 text-slate-600'
                      }`}
                    >
                      {sev}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Message to Active Couriers
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder="e.g. Heavy rainfall in Zone A. Reduce maximum speed to 25km/h and prioritize water-resistant packaging."
                  value={broadcastMessage}
                  onChange={(e) => setBroadcastMessage(e.target.value)}
                  className="w-full p-3 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowBroadcastModal(false)}
                  className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md shadow-indigo-600/30 flex items-center justify-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send Broadcast</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
