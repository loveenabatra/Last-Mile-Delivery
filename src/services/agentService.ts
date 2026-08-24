import { DeliveryAgent, OrderStatus } from '../types';
import { apiRequest } from './apiClient';
import { mockStorage } from './mockStorage';
import { orderService } from './orderService';

export const agentService = {
  async getAgents(filters?: {
    zoneId?: string;
    status?: 'ONLINE' | 'BUSY' | 'OFFLINE' | 'ON_BREAK';
    isAvailable?: boolean;
    search?: string;
  }): Promise<DeliveryAgent[]> {
    try {
      const params = new URLSearchParams();
      if (filters?.zoneId) params.append('zoneId', filters.zoneId);
      if (filters?.status) params.append('status', filters.status);
      const res = await apiRequest<{ success: boolean; data: DeliveryAgent[] }>(
        `/agents?${params.toString()}`
      );
      if (res.data) {
        mockStorage.setAgents(res.data);
        return res.data;
      }
    } catch {
      // ignore
    }

    let list = mockStorage.getAgents();
    if (filters?.zoneId) list = list.filter((a) => a.zoneId === filters.zoneId);
    if (filters?.status) list = list.filter((a) => a.status === filters.status);
    if (filters?.isAvailable !== undefined) list = list.filter((a) => a.isAvailable === filters.isAvailable);
    if (filters?.search) {
      const q = filters.search.toLowerCase().trim();
      list = list.filter(
        (a) =>
          a.name.toLowerCase().includes(q) ||
          a.zoneName.toLowerCase().includes(q) ||
          a.phone.includes(q)
      );
    }
    return list;
  },

  async getAllAgents(): Promise<DeliveryAgent[]> {
    return this.getAgents();
  },

  async getAgentById(id: string): Promise<DeliveryAgent | null> {
    try {
      const res = await apiRequest<{ success: boolean; data: DeliveryAgent }>(`/agents/${id}`);
      if (res.data) return res.data;
    } catch {
      // ignore
    }
    const list = mockStorage.getAgents();
    return list.find((a) => a.id === id) || null;
  },

  async toggleAvailability(agentId: string): Promise<DeliveryAgent> {
    const agent = await this.getAgentById(agentId);
    const nextStatus = agent?.status === 'ONLINE' ? 'OFFLINE' : 'ONLINE';
    return this.updateAgentStatus(agentId, nextStatus, nextStatus === 'ONLINE');
  },

  async updateAgentStatus(
    agentId: string,
    status: 'ONLINE' | 'BUSY' | 'OFFLINE' | 'ON_BREAK',
    isAvailable?: boolean
  ): Promise<DeliveryAgent> {
    try {
      const res = await apiRequest<{ success: boolean; data: DeliveryAgent }>(
        `/agents/${agentId}/status`,
        {
          method: 'PATCH',
          body: JSON.stringify({ status, isAvailable }),
        }
      );
      if (res.data) return res.data;
    } catch {
      // ignore
    }

    const agents = mockStorage.getAgents();
    const idx = agents.findIndex((a) => a.id === agentId);
    if (idx === -1) throw new Error('Agent not found');

    const updated = { ...agents[idx] };
    updated.status = status;
    updated.isAvailable = isAvailable !== undefined ? isAvailable : status === 'ONLINE';
    agents[idx] = updated;
    mockStorage.setAgents(agents);
    return updated;
  },

  async addAgent(input: any): Promise<DeliveryAgent> {
    const agents = mockStorage.getAgents();
    const zones = mockStorage.getZones();
    const zone = zones.find((z) => z.id === input.zoneId) || zones[0];

    const newAgent: DeliveryAgent = {
      id: `agt-${Date.now()}`,
      name: input.name,
      email: input.email,
      phone: input.phone,
      avatar: input.avatar || `https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80`,
      zoneId: zone.id,
      zoneName: zone.name,
      isAvailable: input.isAvailable !== undefined ? input.isAvailable : true,
      status: input.status || 'ONLINE',
      vehicleType: input.vehicleType || 'ELECTRIC_SCOOTER',
      vehicleNumber: input.vehicleNumber || `TN-01-LM-${Math.floor(1000 + Math.random() * 9000)}`,
      rating: input.rating || 5.0,
      currentCoords: { lat: input.currentLatitude || 13.0418, lng: input.currentLongitude || 80.2341 },
      currentLocationName: `${zone.name.split(' ')[0]} Hub`,
      activeDeliveriesCount: input.activeDeliveriesCount || 0,
      completedTodayCount: 0,
      failedTodayCount: 0,
      totalCompletedCount: input.completedDeliveries || 0,
      joinedDate: new Date().toISOString().split('T')[0],
      distanceFromPickupKm: 1.0,
    };

    agents.unshift(newAgent);
    mockStorage.setAgents(agents);
    return newAgent;
  },

  async createAgent(input: any): Promise<DeliveryAgent> {
    return this.addAgent(input);
  },

  async toggleAgentActiveStatus(agentId: string): Promise<DeliveryAgent> {
    return this.toggleAvailability(agentId);
  },

  async getAgentDeliveries(agentId: string) {
    return orderService.getOrders({ agentId });
  },

  async markDeliveryStatus(orderId: string, nextStatus: OrderStatus, agentName: string) {
    return orderService.updateOrderStatus(orderId, nextStatus, agentName, 'AGENT');
  },

  async reportDeliveryFailure(
    orderId: string,
    agentName: string,
    reason: 'CUSTOMER_UNAVAILABLE' | 'INCORRECT_ADDRESS' | 'CUSTOMER_REFUSED' | 'OPERATIONAL_DELAY' | 'OTHER',
    remarks?: string
  ) {
    return orderService.updateOrderStatus(orderId, 'FAILED', agentName, 'AGENT', remarks, reason);
  },
};

// Backwards compatibility alias
export const mockAgentService = agentService;
