import {
  Order,
  DeliveryAgent,
  CustomerProfile,
  Zone,
  Area,
  RateCard,
  NotificationLog,
  User,
  PackageDimensions,
  AddressDetail,
  TrackingEvent,
  PricingBreakdown,
} from '../types';
import {
  INITIAL_ORDERS,
  INITIAL_AGENTS,
  INITIAL_CUSTOMERS,
  INITIAL_ZONES,
  INITIAL_AREAS,
  INITIAL_RATE_CARDS,
  INITIAL_NOTIFICATIONS,
  DEMO_USERS,
} from '../mock/data';

const STORAGE_KEYS = {
  ORDERS: 'lastmile_orders',
  AGENTS: 'lastmile_agents',
  CUSTOMERS: 'lastmile_customers',
  ZONES: 'lastmile_zones',
  AREAS: 'lastmile_areas',
  RATE_CARDS: 'lastmile_rate_cards',
  NOTIFICATIONS: 'lastmile_notifications',
  CURRENT_USER: 'lastmile_current_user',
};

// Event listeners for cross-component reactive updates
type Listener = () => void;
const listeners: Set<Listener> = new Set();

export const subscribeToStore = (listener: Listener) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

const notifyListeners = () => {
  listeners.forEach((l) => l());
};

export function normalizeOrder(order: any): Order {
  if (!order) return order;

  const pkg = order.packageDetails || order.package || {
    lengthCm: 25,
    breadthCm: 20,
    heightCm: 10,
    actualWeightKg: 1.2,
    volumetricWeightKg: 1.0,
    chargeableWeightKg: 1.2,
  };

  const safePkg: PackageDimensions = {
    lengthCm: Number(pkg.lengthCm) || 25,
    breadthCm: Number(pkg.breadthCm || pkg.widthCm) || 20,
    heightCm: Number(pkg.heightCm) || 10,
    actualWeightKg: Number(pkg.actualWeightKg) || 1.2,
    volumetricWeightKg: Number(pkg.volumetricWeightKg) || 1.0,
    chargeableWeightKg: Number(pkg.chargeableWeightKg) || Math.max(Number(pkg.actualWeightKg) || 1.2, Number(pkg.volumetricWeightKg) || 1.0),
  };

  const events: TrackingEvent[] = Array.isArray(order.trackingHistory) && order.trackingHistory.length > 0
    ? order.trackingHistory
    : Array.isArray(order.timeline) && order.timeline.length > 0
    ? order.timeline
    : [
        {
          id: `tl-${order.id || '1'}`,
          status: order.status || 'ORDER_CREATED',
          title: 'Order Created',
          description: 'Shipment recorded in dispatch ledger.',
          timestamp: order.createdAt || 'Today, 09:00 AM',
          actor: order.customerName || 'Customer',
          actorRole: 'CUSTOMER',
        },
      ];

  const normalizeAddress = (
    raw: any,
    defaultArea: string,
    defaultPincode: string,
    defaultName: string,
    defaultPhone: string
  ): AddressDetail => {
    if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
      return {
        contactName: raw.contactName || defaultName,
        phone: raw.phone || defaultPhone,
        street: raw.street || (typeof raw.toString === 'function' && raw.toString() !== '[object Object]' ? raw.toString() : `${defaultArea} Main Rd`),
        area: raw.area || defaultArea,
        pincode: raw.pincode || defaultPincode,
      };
    }
    const str = String(raw || '');
    return {
      contactName: defaultName,
      phone: defaultPhone,
      street: str || `${defaultArea} Central Corridor`,
      area: defaultArea,
      pincode: defaultPincode,
    };
  };

  const pickup = normalizeAddress(
    order.pickupAddress,
    order.pickupArea || 'T. Nagar',
    order.pickupPincode || '600017',
    order.customerName || 'Aarav Mehta',
    order.customerPhone || '+91 98765 43210'
  );

  const recipientName = order.recipientName || (typeof order.dropAddress === 'object' && order.dropAddress?.contactName) || 'Ananya Iyer';
  const recipientPhone = order.recipientPhone || (typeof order.dropAddress === 'object' && order.dropAddress?.phone) || '+91 98402 34567';

  const drop = normalizeAddress(
    order.dropAddress,
    order.dropArea || 'Adyar',
    order.dropPincode || '600020',
    recipientName,
    recipientPhone
  );

  const pricing: PricingBreakdown = order.pricing || {
    baseCharge: 110,
    weightSlabCharge: 110,
    zoneType: 'INTRA_ZONE',
    codSurcharge: 0,
    subtotal: 110,
    tax: 19.8,
    totalAmount: 130,
  };

  return {
    ...order,
    customerName: order.customerName || pickup.contactName,
    customerPhone: order.customerPhone || pickup.phone,
    recipientName: recipientName,
    recipientPhone: recipientPhone,
    package: safePkg,
    packageDetails: safePkg,
    timeline: events,
    trackingHistory: events,
    pickupAddress: pickup,
    dropAddress: drop,
    pickupArea: order.pickupArea || pickup.area,
    pickupPincode: order.pickupPincode || pickup.pincode,
    dropArea: order.dropArea || drop.area,
    dropPincode: order.dropPincode || drop.pincode,
    pricing,
    deliveryOtp: order.deliveryOtp || '5821',
  };
}

function getStorage<T>(key: string, fallback: T): T {
  try {
    const item = localStorage.getItem(key);
    if (!item) return fallback;
    return JSON.parse(item);
  } catch {
    return fallback;
  }
}

function setStorage<T>(key: string, data: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(data));
    notifyListeners();
  } catch (err) {
    console.error('Storage write error', err);
  }
}

export const mockStorage = {
  getOrders(): Order[] {
    const rawOrders = getStorage<Order[]>(STORAGE_KEYS.ORDERS, INITIAL_ORDERS);
    return rawOrders.map(normalizeOrder);
  },
  setOrders(orders: Order[]): void {
    const normalized = orders.map(normalizeOrder);
    setStorage(STORAGE_KEYS.ORDERS, normalized);
  },

  getAgents(): DeliveryAgent[] {
    return getStorage<DeliveryAgent[]>(STORAGE_KEYS.AGENTS, INITIAL_AGENTS);
  },
  setAgents(agents: DeliveryAgent[]): void {
    setStorage(STORAGE_KEYS.AGENTS, agents);
  },

  getCustomers(): CustomerProfile[] {
    return getStorage<CustomerProfile[]>(STORAGE_KEYS.CUSTOMERS, INITIAL_CUSTOMERS);
  },
  setCustomers(customers: CustomerProfile[]): void {
    setStorage(STORAGE_KEYS.CUSTOMERS, customers);
  },

  getZones(): Zone[] {
    return getStorage<Zone[]>(STORAGE_KEYS.ZONES, INITIAL_ZONES);
  },
  setZones(zones: Zone[]): void {
    setStorage(STORAGE_KEYS.ZONES, zones);
  },

  getAreas(): Area[] {
    return getStorage<Area[]>(STORAGE_KEYS.AREAS, INITIAL_AREAS);
  },
  setAreas(areas: Area[]): void {
    setStorage(STORAGE_KEYS.AREAS, areas);
  },

  getRateCards(): RateCard[] {
    return getStorage<RateCard[]>(STORAGE_KEYS.RATE_CARDS, INITIAL_RATE_CARDS);
  },
  setRateCards(rateCards: RateCard[]): void {
    setStorage(STORAGE_KEYS.RATE_CARDS, rateCards);
  },

  getNotifications(): NotificationLog[] {
    return getStorage<NotificationLog[]>(STORAGE_KEYS.NOTIFICATIONS, INITIAL_NOTIFICATIONS);
  },
  setNotifications(notifs: NotificationLog[]): void {
    setStorage(STORAGE_KEYS.NOTIFICATIONS, notifs);
  },

  getCurrentUser(): User | null {
    const raw = localStorage.getItem(STORAGE_KEYS.CURRENT_USER);
    if (raw === null) {
      // First time initialization: provide demo customer
      return DEMO_USERS.customer;
    }
    try {
      const parsed = JSON.parse(raw);
      return parsed; // Can be null if logged out
    } catch {
      return DEMO_USERS.customer;
    }
  },
  setCurrentUser(user: User | null): void {
    if (user === null) {
      localStorage.setItem(STORAGE_KEYS.CURRENT_USER, JSON.stringify(null));
    } else {
      setStorage(STORAGE_KEYS.CURRENT_USER, user);
    }
    notifyListeners();
  },

  resetAll(): void {
    localStorage.removeItem(STORAGE_KEYS.ORDERS);
    localStorage.removeItem(STORAGE_KEYS.AGENTS);
    localStorage.removeItem(STORAGE_KEYS.CUSTOMERS);
    localStorage.removeItem(STORAGE_KEYS.ZONES);
    localStorage.removeItem(STORAGE_KEYS.AREAS);
    localStorage.removeItem(STORAGE_KEYS.RATE_CARDS);
    localStorage.removeItem(STORAGE_KEYS.NOTIFICATIONS);
    localStorage.removeItem(STORAGE_KEYS.CURRENT_USER);
    notifyListeners();
  },
};
