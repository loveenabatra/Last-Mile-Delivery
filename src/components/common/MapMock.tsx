import React, { useState } from 'react';
import {
  Navigation,
  ZoomIn,
  ZoomOut,
  Radio,
  Clock,
  Layers,
} from 'lucide-react';
import { DeliveryAgent, Order } from '../../types';

interface MapMockProps {
  order?: Order | null;
  agents?: DeliveryAgent[];
  activeOrders?: Order[];
  height?: string;
  showControls?: boolean;
  showDetailsOverlay?: boolean;
  interactive?: boolean;
  onSelectAgent?: (agent: DeliveryAgent) => void;
  onSelectOrder?: (order: Order) => void;
}

export const MapMock: React.FC<MapMockProps> = ({
  order,
  agents = [],
  activeOrders = [],
  height = 'h-96',
  showControls = true,
  showDetailsOverlay = true,
  interactive = true,
  onSelectAgent,
  onSelectOrder,
}) => {
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [showTraffic, setShowTraffic] = useState<boolean>(true);
  const [selectedEntity, setSelectedEntity] = useState<string | null>(null);

  const isSingleOrder = !!order;

  return (
    <div
      className={`relative w-full ${height} rounded-2xl overflow-hidden bg-slate-50 border border-slate-200 shadow-xs select-none`}
      style={{
        backgroundImage: 'radial-gradient(#cbd5e1 1.2px, transparent 1.2px)',
        backgroundSize: '20px 20px',
      }}
    >
      {/* SVG Cartography Canvas */}
      <svg
        className="absolute inset-0 w-full h-full"
        xmlns="http://www.w3.org/2000/svg"
        style={{ transform: `scale(${zoomLevel})`, transformOrigin: 'center center', transition: 'transform 0.3s ease' }}
      >
        <defs>
          <linearGradient id="sleekRouteGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#4F46E5" />
            <stop offset="60%" stopColor="#6366F1" />
            <stop offset="100%" stopColor="#10B981" />
          </linearGradient>
          <radialGradient id="sleekPulseGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(79, 70, 229, 0.3)" />
            <stop offset="100%" stopColor="rgba(79, 70, 229, 0)" />
          </radialGradient>
        </defs>

        {/* Arterials and Rings */}
        <g stroke="rgba(148, 163, 184, 0.35)" fill="none" strokeWidth="1.5">
          <circle cx="50%" cy="50%" r="160" strokeDasharray="6 6" />
          <circle cx="50%" cy="50%" r="280" strokeDasharray="8 8" />
          
          <line x1="10%" y1="20%" x2="90%" y2="80%" strokeWidth="2" stroke="rgba(148, 163, 184, 0.4)" />
          <line x1="20%" y1="85%" x2="80%" y2="15%" strokeWidth="2" stroke="rgba(148, 163, 184, 0.4)" />
          <line x1="5%" y1="50%" x2="95%" y2="50%" strokeWidth="1.5" stroke="rgba(148, 163, 184, 0.3)" />
          <line x1="50%" y1="5%" x2="50%" y2="95%" strokeWidth="1.5" stroke="rgba(148, 163, 184, 0.3)" />
        </g>

        {/* Zone Boundaries */}
        <g opacity="0.6">
          <path
            d="M 60,80 L 260,60 L 290,200 L 110,220 Z"
            fill="rgba(79, 70, 229, 0.05)"
            stroke="rgba(79, 70, 229, 0.4)"
            strokeWidth="1.5"
            strokeDasharray="4 4"
          />
          <text x="140" y="140" fill="#4F46E5" fontSize="11" fontWeight="700" opacity="0.8">
            ZONE A (METRO)
          </text>

          <path
            d="M 320,80 L 520,70 L 560,240 L 340,250 Z"
            fill="rgba(16, 185, 129, 0.05)"
            stroke="rgba(16, 185, 129, 0.4)"
            strokeWidth="1.5"
            strokeDasharray="4 4"
          />
          <text x="400" y="160" fill="#059669" fontSize="11" fontWeight="700" opacity="0.8">
            ZONE B (SOUTH)
          </text>

          <path
            d="M 220,280 L 480,270 L 520,440 L 260,450 Z"
            fill="rgba(124, 58, 237, 0.05)"
            stroke="rgba(124, 58, 237, 0.4)"
            strokeWidth="1.5"
            strokeDasharray="4 4"
          />
          <text x="320" y="360" fill="#7C3AED" fontSize="11" fontWeight="700" opacity="0.8">
            ZONE C (TECH PARK)
          </text>
        </g>

        {/* Traffic Flow */}
        {showTraffic && (
          <g strokeLinecap="round">
            <path
              d="M 120,110 Q 240,160 360,180 T 520,220"
              fill="none"
              stroke="#10B981"
              strokeWidth="3.5"
              strokeOpacity="0.6"
            />
            <path
              d="M 180,240 Q 300,290 440,310 T 560,380"
              fill="none"
              stroke="#F59E0B"
              strokeWidth="3.5"
              strokeOpacity="0.7"
              strokeDasharray="6 4"
            />
          </g>
        )}

        {/* Single Order Route Visualization */}
        {isSingleOrder && (
          <g>
            <path
              id="activeDeliveryRoute"
              d="M 180,260 C 260,210 320,150 440,120"
              fill="none"
              stroke="url(#sleekRouteGrad)"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray="8 6"
            />

            {/* Pickup Node */}
            <circle cx="180" cy="260" r="14" fill="rgba(16, 185, 129, 0.2)" />
            <circle cx="180" cy="260" r="7" fill="#10B981" stroke="#FFFFFF" strokeWidth="2" />
            <text x="180" y="290" fill="#047857" fontSize="11" fontWeight="700" textAnchor="middle">
              PICKUP
            </text>

            {/* Drop Node */}
            <circle cx="440" cy="120" r="14" fill="rgba(79, 70, 229, 0.2)" />
            <circle cx="440" cy="120" r="7" fill="#4F46E5" stroke="#FFFFFF" strokeWidth="2" />
            <text x="440" y="100" fill="#4338CA" fontSize="11" fontWeight="700" textAnchor="middle">
              DESTINATION
            </text>

            {/* Animated Vehicle Pulse Marker */}
            <g transform="translate(310, 180)">
              <circle cx="0" cy="0" r="22" fill="url(#sleekPulseGlow)" className="animate-ping" />
              <circle cx="0" cy="0" r="11" fill="#4F46E5" stroke="#FFFFFF" strokeWidth="3" className="shadow-lg" />
            </g>
          </g>
        )}

        {/* Multiple Agents Pins */}
        {!isSingleOrder &&
          agents.map((agent, i) => {
            const x = 120 + ((i * 73 + 30) % 480);
            const y = 80 + ((i * 59 + 40) % 300);
            const isOnline = agent.status === 'ONLINE';

            return (
              <g
                key={agent.id}
                transform={`translate(${x}, ${y})`}
                className="cursor-pointer transition-transform hover:scale-125"
                onClick={() => {
                  setSelectedEntity(`agent-${agent.id}`);
                  onSelectAgent?.(agent);
                }}
              >
                {isOnline && (
                  <circle cx="0" cy="0" r="16" fill="rgba(79, 70, 229, 0.2)" className="animate-ping" />
                )}
                <circle
                  cx="0"
                  cy="0"
                  r="9"
                  fill={isOnline ? '#4F46E5' : '#64748B'}
                  stroke="#FFFFFF"
                  strokeWidth="2.5"
                />
                <text x="0" y="20" fill="#1E293B" fontSize="9" fontWeight="700" textAnchor="middle">
                  {agent.name.split(' ')[0]}
                </text>
              </g>
            );
          })}

        {/* Multiple Active Orders */}
        {!isSingleOrder &&
          activeOrders.slice(0, 8).map((ord, i) => {
            const x = 160 + ((i * 61 + 80) % 440);
            const y = 100 + ((i * 47 + 70) % 260);

            return (
              <g
                key={ord.id}
                transform={`translate(${x}, ${y})`}
                className="cursor-pointer hover:scale-125 transition-transform"
                onClick={() => {
                  setSelectedEntity(`order-${ord.id}`);
                  onSelectOrder?.(ord);
                }}
              >
                <circle cx="0" cy="0" r="14" fill="rgba(245, 158, 11, 0.2)" />
                <circle cx="0" cy="0" r="7" fill="#F59E0B" stroke="#FFFFFF" strokeWidth="2" />
                <text x="0" y="-12" fill="#B45309" fontSize="9" fontWeight="800" textAnchor="middle">
                  {ord.orderNumber}
                </text>
              </g>
            );
          })}
      </svg>

      {/* Top Left Compass & Status Pill */}
      <div className="absolute top-4 left-4 z-10 flex items-center gap-2">
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/95 border border-slate-200 shadow-sm text-xs text-slate-700 backdrop-blur-xs">
          <Radio className="w-3.5 h-3.5 text-indigo-600 animate-pulse" />
          <span className="font-bold text-slate-800">Live Monitor</span>
          <span className="text-slate-300">•</span>
          <span className="font-mono text-slate-500 text-[11px]">GPS 10Hz Real-Time</span>
        </div>
      </div>

      {/* Top Right Map Controls */}
      {showControls && (
        <div className="absolute top-4 right-4 z-10 flex flex-col gap-1.5">
          <button
            onClick={() => setZoomLevel((z) => Math.min(1.6, z + 0.15))}
            className="p-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:text-slate-900 hover:bg-slate-50 transition-colors shadow-xs"
            title="Zoom In"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            onClick={() => setZoomLevel((z) => Math.max(0.8, z - 0.15))}
            className="p-2 rounded-xl bg-white border border-slate-200 text-slate-700 hover:text-slate-900 hover:bg-slate-50 transition-colors shadow-xs"
            title="Zoom Out"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            onClick={() => setShowTraffic((t) => !t)}
            className={`p-2 rounded-xl border transition-colors shadow-xs ${
              showTraffic
                ? 'bg-indigo-50 border-indigo-200 text-indigo-700 font-bold'
                : 'bg-white border-slate-200 text-slate-500 hover:text-slate-800'
            }`}
            title="Toggle Traffic"
          >
            <Layers className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Bottom Live Tracking Status Card (When focused on single order) */}
      {isSingleOrder && showDetailsOverlay && (
        <div className="absolute bottom-4 inset-x-4 z-10">
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl bg-white border border-slate-200 shadow-md backdrop-blur-xs">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-indigo-600">
                <Navigation className="w-5 h-5 animate-pulse" />
              </div>
              <div>
                <div className="text-xs text-slate-500 font-medium">Estimated Doorstep Arrival</div>
                <div className="text-sm font-bold text-slate-900 font-mono flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-indigo-600" />
                  {order.expectedDeliveryTime}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4 text-xs">
              <div className="hidden sm:block text-right">
                <div className="text-slate-500">Current Velocity</div>
                <div className="font-bold text-slate-800 font-mono">28 km/h</div>
              </div>
              <div className="text-right">
                <div className="text-slate-500">Distance</div>
                <div className="font-bold text-indigo-600 font-mono">1.2 km away</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
