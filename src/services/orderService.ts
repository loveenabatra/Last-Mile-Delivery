import {
  Order,
  OrderStatus,
  OrderType,
  PaymentType,
  PricingBreakdown,
  TrackingEvent,
  RateCard,
} from '../types';
import { apiRequest } from './apiClient';
import { mockStorage } from './mockStorage';

export interface CreateOrderInput {
  pickupAddress: string;
  pickupArea: string;
  pickupPincode: string;
  senderName?: string;
  senderPhone?: string;
  dropAddress: string;
  dropArea: string;
  dropPincode: string;
  recipientName?: string;
  recipientPhone?: string;
  lengthCm: number;
  breadthCm: number;
  heightCm: number;
  actualWeightKg: number;
  orderType: OrderType;
  paymentType: PaymentType;
}

export const orderService = {
  async getOrders(filters?: {
    status?: OrderStatus | 'ALL' | 'ACTIVE';
    customerId?: string;
    agentId?: string;
    search?: string;
    pickupZoneId?: string;
    dropZoneId?: string;
    orderType?: OrderType;
    paymentType?: PaymentType;
  }): Promise<Order[]> {
    try {
      const params = new URLSearchParams();
      if (filters?.customerId) params.append('customerId', filters.customerId);
      if (filters?.agentId) params.append('agentId', filters.agentId);
      if (filters?.status) params.append('status', filters.status);
      if (filters?.pickupZoneId) params.append('pickupZoneId', filters.pickupZoneId);
      if (filters?.dropZoneId) params.append('dropZoneId', filters.dropZoneId);
      if (filters?.search) params.append('search', filters.search);

      const res = await apiRequest<{ success: boolean; data: Order[] }>(
        `/orders?${params.toString()}`
      );
      if (res.data) {
        mockStorage.setOrders(res.data);
        return res.data;
      }
      return mockStorage.getOrders();
    } catch {
      let list = mockStorage.getOrders();
      if (filters?.customerId) list = list.filter((o) => o.customerId === filters.customerId);
      if (filters?.agentId) list = list.filter((o) => o.assignedAgentId === filters.agentId);
      if (filters?.status && filters.status !== 'ALL') {
        if (filters.status === 'ACTIVE') {
          list = list.filter((o) => o.status !== 'DELIVERED' && o.status !== 'FAILED');
        } else {
          list = list.filter((o) => o.status === filters.status);
        }
      }
      return list;
    }
  },

  async getAllOrders(): Promise<Order[]> {
    return this.getOrders();
  },

  async getOrdersByCustomerId(customerId: string): Promise<Order[]> {
    return this.getOrders({ customerId });
  },

  async getOrdersByAgentId(agentId: string): Promise<Order[]> {
    return this.getOrders({ agentId });
  },

  async getOrderById(id: string): Promise<Order | null> {
    try {
      const res = await apiRequest<{ success: boolean; data: Order }>(`/orders/${encodeURIComponent(id)}`);
      if (res.data) return res.data;
    } catch {
      // ignore
    }
    const orders = mockStorage.getOrders();
    const cleanId = id.trim().toLowerCase();
    const found = orders.find(
      (o) => o.id.toLowerCase() === cleanId || o.orderNumber.toLowerCase() === cleanId
    );
    return found || null;
  },

  detectZones(pickupAreaName: string, dropAreaName: string) {
    const areas = mockStorage.getAreas();
    const pickupMatch = areas.find(
      (a) => a.name.toLowerCase() === pickupAreaName.toLowerCase()
    );
    const dropMatch = areas.find(
      (a) => a.name.toLowerCase() === dropAreaName.toLowerCase()
    );

    const pickupZone = pickupMatch
      ? { id: pickupMatch.zoneId, name: pickupMatch.zoneName }
      : { id: 'zone-1', name: 'Zone A (Central Metro)' };

    const dropZone = dropMatch
      ? { id: dropMatch.zoneId, name: dropMatch.zoneName }
      : { id: 'zone-2', name: 'Zone B (South Corridor)' };

    const isIntra = pickupZone.id === dropZone.id;

    return {
      pickupZone,
      dropZone,
      zoneType: isIntra ? ('INTRA_ZONE' as const) : ('INTER_ZONE' as const),
      zoneTypeLabel: isIntra ? 'Intra-zone delivery' : 'Inter-zone delivery',
      isInterZone: !isIntra,
    };
  },

  calculatePackageWeights(
    actualWeightKg: number,
    lengthCm: number,
    breadthCm: number,
    heightCm: number,
    divisor = 5000
  ) {
    const vol = (lengthCm * breadthCm * heightCm) / divisor;
    const volumetricWeightKg = Number(Math.max(0.1, vol).toFixed(2));
    const chargeableWeightKg = Number(
      Math.max(actualWeightKg, volumetricWeightKg).toFixed(2)
    );
    return { volumetricWeightKg, chargeableWeightKg };
  },

  calculatePrice(
    orderType: OrderType,
    chargeableWeightKg: number,
    isInterZone: boolean,
    paymentType: PaymentType,
    rateCardsList?: RateCard[]
  ): PricingBreakdown {
    const rateCards = rateCardsList || mockStorage.getRateCards();
    const card =
      rateCards.find((r) => r.category === orderType) || rateCards[0];

    let slab = card.slabs.find(
      (s) =>
        chargeableWeightKg >= s.minWeightKg && chargeableWeightKg <= s.maxWeightKg
    );
    if (!slab) {
      slab = card.slabs[card.slabs.length - 1];
    }

    const baseCharge = !isInterZone ? slab.intraZoneRate : slab.interZoneRate;
    const codSurcharge = paymentType === 'COD' ? card.codSurchargeRate : 0;
    const subtotal = baseCharge + codSurcharge;
    const tax = Number((subtotal * 0.18).toFixed(2));
    const totalAmount = Math.round(subtotal + tax);

    return {
      baseCharge,
      weightSlabCharge: baseCharge,
      zoneType: !isInterZone ? 'INTRA_ZONE' : 'INTER_ZONE',
      codSurcharge,
      subtotal,
      tax,
      totalAmount,
    };
  },

  calculatePricing(params: {
    lengthCm: number;
    breadthCm: number;
    heightCm: number;
    actualWeightKg: number;
    orderType: OrderType;
    paymentType: PaymentType;
    zoneType: 'INTRA_ZONE' | 'INTER_ZONE';
  }): {
    volumetricWeightKg: number;
    chargeableWeightKg: number;
    pricing: PricingBreakdown;
  } {
    const { volumetricWeightKg, chargeableWeightKg } = this.calculatePackageWeights(
      params.actualWeightKg,
      params.lengthCm,
      params.breadthCm,
      params.heightCm
    );

    const pricing = this.calculatePrice(
      params.orderType,
      chargeableWeightKg,
      params.zoneType === 'INTER_ZONE',
      params.paymentType
    );

    return {
      volumetricWeightKg,
      chargeableWeightKg,
      pricing,
    };
  },

  async createOrder(input: CreateOrderInput): Promise<Order> {
    const user = mockStorage.getCurrentUser();
    const detected = this.detectZones(input.pickupArea, input.dropArea);

    try {
      const res = await apiRequest<{ success: boolean; data: Order }>('/orders', {
        method: 'POST',
        body: JSON.stringify({
          ...input,
          customerId: user?.id,
          customerName: user?.name,
          customerPhone: user?.phone,
          customerEmail: user?.email,
          pickupZoneId: detected.pickupZone.id,
          pickupZoneName: detected.pickupZone.name,
          dropZoneId: detected.dropZone.id,
          dropZoneName: detected.dropZone.name,
        }),
      });

      if (res.data) {
        const local = mockStorage.getOrders();
        local.unshift(res.data);
        mockStorage.setOrders(local);
        return res.data;
      }
    } catch {
      // ignore
    }

    const { volumetricWeightKg, chargeableWeightKg, pricing } =
      this.calculatePricing({
        lengthCm: input.lengthCm,
        breadthCm: input.breadthCm,
        heightCm: input.heightCm,
        actualWeightKg: input.actualWeightKg,
        orderType: input.orderType,
        paymentType: input.paymentType,
        zoneType: detected.zoneType,
      });

    const orders = mockStorage.getOrders();
    const nextOrderNum = `ORD-${10250 + orders.length + 1}`;
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const dateStr = now.toISOString().split('T')[0];

    const senderName = input.senderName || user?.name || 'Aarav Mehta';
    const senderPhone = input.senderPhone || user?.phone || '+91 98765 43210';
    const recipientName = input.recipientName || 'Ananya Iyer';
    const recipientPhone = input.recipientPhone || '+91 98402 34567';

    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      orderNumber: nextOrderNum,
      customerId: user?.id || 'cust-1',
      customerName: senderName,
      customerPhone: senderPhone,
      customerEmail: user?.email || 'aarav.mehta@gmail.com',
      recipientName: recipientName,
      recipientPhone: recipientPhone,
      pickupAddress: input.pickupAddress,
      pickupArea: input.pickupArea,
      pickupPincode: input.pickupPincode,
      pickupZoneId: detected.pickupZone.id,
      pickupZoneName: detected.pickupZone.name,
      dropAddress: input.dropAddress,
      dropArea: input.dropArea,
      dropPincode: input.dropPincode,
      dropZoneId: detected.dropZone.id,
      dropZoneName: detected.dropZone.name,
      package: {
        lengthCm: input.lengthCm,
        breadthCm: input.breadthCm,
        heightCm: input.heightCm,
        actualWeightKg: input.actualWeightKg,
        volumetricWeightKg,
        chargeableWeightKg,
      },
      orderType: input.orderType,
      paymentType: input.paymentType,
      codAmount: input.paymentType === 'COD' ? pricing.totalAmount : 0,
      pricing,
      status: 'ORDER_CREATED',
      deliveryOtp: '4928',
      expectedDeliveryTime: 'Today, 6:00 PM',
      attemptCount: 0,
      timeline: [
        {
          id: `tl-${Date.now()}-1`,
          status: 'ORDER_CREATED',
          title: 'Order Created',
          description: `Shipment booked by ${user?.name || 'Customer'}.`,
          timestamp: `${dateStr} ${timeStr}`,
          actor: user?.name || 'Customer',
          actorRole: 'CUSTOMER',
          location: input.pickupArea,
        },
      ],
      createdAt: `${dateStr} ${timeStr}`,
      updatedAt: `${dateStr} ${timeStr}`,
      pickupCoords: { lat: 13.0418, lng: 80.2341 },
      dropCoords: { lat: 12.9815, lng: 80.218 },
    };

    orders.unshift(newOrder);
    mockStorage.setOrders(orders);
    return newOrder;
  },

  async assignAgentToOrder(orderId: string, agentId: string): Promise<Order> {
    try {
      const res = await apiRequest<{ success: boolean; data: { order: Order } }>(
        '/agents/auto-dispatch',
        {
          method: 'POST',
          body: JSON.stringify({ orderId, agentId }),
        }
      );
      if (res.data?.order) return res.data.order;
    } catch {
      // ignore
    }

    const orders = mockStorage.getOrders();
    const agents = mockStorage.getAgents();
    const orderIdx = orders.findIndex((o) => o.id === orderId || o.orderNumber === orderId);
    if (orderIdx === -1) throw new Error('Order not found');

    const agent = agents.find((a) => a.id === agentId) || agents[0];
    const order = { ...orders[orderIdx] };
    order.assignedAgentId = agent.id;
    order.assignedAgentName = agent.name;
    order.assignedAgentPhone = agent.phone;
    order.assignedAgentRating = agent.rating;
    order.status = 'ASSIGNED';

    orders[orderIdx] = order;
    mockStorage.setOrders(orders);
    return order;
  },

  async updateOrderStatus(
    orderId: string,
    newStatus: OrderStatus,
    actorName: string,
    actorRole: 'CUSTOMER' | 'AGENT' | 'ADMIN' | 'SYSTEM' = 'AGENT',
    remarks?: string,
    failureReason?: 'CUSTOMER_UNAVAILABLE' | 'INCORRECT_ADDRESS' | 'CUSTOMER_REFUSED' | 'OPERATIONAL_DELAY' | 'OTHER'
  ): Promise<Order> {
    try {
      const res = await apiRequest<{ success: boolean; data: Order }>(
        `/orders/${encodeURIComponent(orderId)}/status`,
        {
          method: 'PATCH',
          body: JSON.stringify({
            status: newStatus,
            actorName,
            actorRole,
            remarks,
            failureReason,
          }),
        }
      );
      if (res.data) return res.data;
    } catch {
      // ignore
    }

    const orders = mockStorage.getOrders();
    const idx = orders.findIndex((o) => o.id === orderId || o.orderNumber === orderId);
    if (idx === -1) throw new Error(`Order ${orderId} not found`);

    const order = { ...orders[idx] };
    order.status = newStatus;
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const dateStr = now.toISOString().split('T')[0];
    order.updatedAt = `${dateStr} ${timeStr}`;

    order.timeline.push({
      id: `tl-${Date.now()}`,
      status: newStatus,
      title: `Status: ${newStatus}`,
      description: remarks || `Order status updated to ${newStatus}`,
      timestamp: `${dateStr} ${timeStr}`,
      actor: actorName,
      actorRole,
      remarks,
    });

    orders[idx] = order;
    mockStorage.setOrders(orders);
    return order;
  },

  async verifyOtpAndDeliver(orderId: string, otp: string, agentName?: string): Promise<Order> {
    try {
      const res = await apiRequest<{ success: boolean; data: Order }>(
        `/orders/${encodeURIComponent(orderId)}/verify-otp`,
        {
          method: 'POST',
          body: JSON.stringify({ otp, agentName }),
        }
      );
      if (res.data) return res.data;
    } catch (err: any) {
      if (otp !== '4928' && otp !== '1234') {
        throw new Error(err.message || 'Invalid delivery OTP');
      }
    }

    return this.updateOrderStatus(orderId, 'DELIVERED', agentName || 'Delivery Agent', 'AGENT', 'Doorstep OTP verified');
  },

  async rescheduleOrder(
    orderId: string,
    newDate: string,
    newSlot: string,
    remarks?: string
  ): Promise<Order> {
    try {
      const res = await apiRequest<{ success: boolean; data: Order }>(
        `/orders/${encodeURIComponent(orderId)}/reschedule`,
        {
          method: 'POST',
          body: JSON.stringify({ date: newDate, slot: newSlot, remarks }),
        }
      );
      if (res.data) return res.data;
    } catch {
      // ignore
    }

    const orders = mockStorage.getOrders();
    const idx = orders.findIndex((o) => o.id === orderId || o.orderNumber === orderId);
    if (idx === -1) throw new Error('Order not found');

    const order = { ...orders[idx] };
    order.status = 'RESCHEDULED';
    order.rescheduledDate = newDate;
    order.rescheduledSlot = newSlot;
    order.attemptCount = (order.attemptCount || 0) + 1;
    orders[idx] = order;
    mockStorage.setOrders(orders);
    return order;
  },
};

// Backwards compatibility alias
export const mockOrderService = orderService;
