import { Order, DeliveryAgent } from '../types';
import { mockStorage } from './mockStorage';
import { mockOrderService } from './orderService';
import { mockNotificationService } from './notificationService';

export interface AgentMatchScore extends DeliveryAgent {
  matchScore: number;
  matchReason: string;
}

export const mockAssignmentService = {
  async getUnassignedOrders(): Promise<Order[]> {
    const orders = mockStorage.getOrders();
    return Promise.resolve(
      orders.filter((o) => o.status === 'ORDER_CREATED' || !o.assignedAgentId)
    );
  },

  async getSuggestedAgents(order: Order): Promise<AgentMatchScore[]> {
    const agents = mockStorage.getAgents();
    const scored: AgentMatchScore[] = agents.map((agent) => {
      let score = 50;
      let reason = 'Available in general fleet';

      // Zone match bonus
      if (agent.zoneId === order.pickupZoneId) {
        score += 35;
        reason = `Operating in same pickup zone (${order.pickupZoneName.split(' ')[0]})`;
      } else {
        score -= 15;
      }

      // Online status bonus
      if (agent.status === 'ONLINE') {
        score += 20;
      } else if (agent.status === 'BUSY') {
        score -= 10;
      } else {
        score -= 40;
      }

      // Workload optimization
      if (agent.activeDeliveriesCount <= 2) {
        score += 15;
      } else if (agent.activeDeliveriesCount >= 4) {
        score -= 20;
      }

      // Heavy package vehicle requirement
      if (order.package.chargeableWeightKg > 4 && agent.vehicleType === 'VAN') {
        score += 20;
        reason += ' • Van capacity match';
      }

      // Rating bonus
      score += Math.round(agent.rating * 5);

      return {
        ...agent,
        matchScore: Math.min(99, Math.max(20, score)),
        matchReason: reason,
        distanceFromPickupKm:
          agent.zoneId === order.pickupZoneId
            ? Number((0.8 + Math.random() * 2.2).toFixed(1))
            : Number((4.5 + Math.random() * 5.0).toFixed(1)),
      };
    });

    scored.sort((a, b) => b.matchScore - a.matchScore);
    return Promise.resolve(scored);
  },

  async getSuggestedAgentsForOrder(orderId: string): Promise<AgentMatchScore[]> {
    const order = await mockOrderService.getOrderById(orderId);
    if (!order) return [];
    return this.getSuggestedAgents(order);
  },

  async assignAgent(orderId: string, agentId: string): Promise<Order> {
    const orders = mockStorage.getOrders();
    const agents = mockStorage.getAgents();

    const orderIdx = orders.findIndex(
      (o) => o.id === orderId || o.orderNumber === orderId
    );
    if (orderIdx === -1) throw new Error('Order not found');

    const agent = agents.find((a) => a.id === agentId);
    if (!agent) throw new Error('Agent not found');

    const order = { ...orders[orderIdx] };
    order.assignedAgentId = agent.id;
    order.assignedAgentName = agent.name;
    order.assignedAgentPhone = agent.phone;
    order.assignedAgentRating = agent.rating;
    order.status = 'ASSIGNED';

    const now = new Date();
    const timeStr = now.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
    const dateStr = now.toISOString().split('T')[0];
    order.updatedAt = `${dateStr} ${timeStr}`;

    order.timeline.push({
      id: `tl-assign-${Date.now()}`,
      status: 'ASSIGNED',
      title: 'Agent Assigned',
      description: `Assigned to ${agent.name} (${agent.vehicleType.replace('_', ' ')})`,
      timestamp: `${dateStr} ${timeStr}`,
      actor: 'Operations Admin',
      actorRole: 'ADMIN',
      location: order.pickupArea,
    });

    orders[orderIdx] = order;
    mockStorage.setOrders(orders);

    agent.activeDeliveriesCount += 1;
    mockStorage.setAgents(agents);

    mockNotificationService.logNotification({
      orderNumber: order.orderNumber,
      event: 'ASSIGNED',
      recipient: order.customerEmail,
      recipientRole: 'CUSTOMER',
      channel: 'EMAIL',
      content: `Your shipment ${order.orderNumber} has been assigned to ${agent.name}.`,
    });

    return Promise.resolve(order);
  },

  async autoAssign(orderId: string): Promise<Order> {
    const order = await mockOrderService.getOrderById(orderId);
    if (!order) throw new Error('Order not found');

    const suggestions = await this.getSuggestedAgents(order);
    const bestAgent = suggestions[0];
    if (!bestAgent) throw new Error('No available agents');

    return this.assignAgent(order.id, bestAgent.id);
  },

  async autoAssignAllPending(): Promise<{ assignedCount: number }> {
    const unassigned = await this.getUnassignedOrders();
    let count = 0;
    for (const ord of unassigned) {
      try {
        await this.autoAssign(ord.id);
        count++;
      } catch (err) {
        // Skip if no match
      }
    }
    return { assignedCount: count };
  },
};
