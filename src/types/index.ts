export type UserRole = 'CUSTOMER' | 'AGENT' | 'ADMIN';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  avatar?: string;
  address?: string;
  zoneId?: string;
  assignedZone?: string;
  createdAt: string;
}

export type OrderStatus =
  | 'ORDER_CREATED'
  | 'ASSIGNED'
  | 'PICKED_UP'
  | 'IN_TRANSIT'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED'
  | 'FAILED'
  | 'RESCHEDULED';

export type OrderType = 'B2C' | 'B2B';
export type PaymentType = 'PREPAID' | 'COD';

export interface AddressDetail {
  contactName: string;
  phone: string;
  street: string;
  area: string;
  pincode: string;
}

export interface PackageDimensions {
  lengthCm: number;
  breadthCm: number;
  heightCm: number;
  actualWeightKg: number;
  volumetricWeightKg: number;
  chargeableWeightKg: number;
}

export interface PricingBreakdown {
  baseCharge: number;
  weightSlabCharge: number;
  zoneType: 'INTRA_ZONE' | 'INTER_ZONE';
  codSurcharge: number;
  subtotal: number;
  tax: number;
  totalAmount: number;
}

export interface TrackingEvent {
  id: string;
  status: OrderStatus;
  title: string;
  description: string;
  timestamp: string;
  actor: string;
  actorRole: UserRole | 'SYSTEM';
  location?: string;
  remarks?: string;
}

export interface Order {
  id: string;
  orderNumber: string; // e.g. ORD-10245
  customerId: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  recipientName?: string;
  recipientPhone?: string;
  
  pickupAddress: AddressDetail | string | any;
  pickupArea: string;
  pickupPincode: string;
  pickupZoneId: string;
  pickupZoneName: string;
  
  dropAddress: AddressDetail | string | any;
  dropArea: string;
  dropPincode: string;
  dropZoneId: string;
  dropZoneName: string;
  
  package: PackageDimensions;
  packageDetails?: PackageDimensions;
  orderType: OrderType;
  paymentType: PaymentType;
  codAmount?: number;
  pricing: PricingBreakdown;
  
  status: OrderStatus;
  assignedAgentId?: string;
  assignedAgentName?: string;
  assignedAgentPhone?: string;
  assignedAgentRating?: number;
  deliveryOtp?: string;
  
  expectedDeliveryTime: string;
  deliveredAt?: string;
  
  // Failure / Reschedule metadata
  failureReason?: 'CUSTOMER_UNAVAILABLE' | 'INCORRECT_ADDRESS' | 'CUSTOMER_REFUSED' | 'OPERATIONAL_DELAY' | 'OTHER';
  failureRemarks?: string;
  failedAt?: string;
  rescheduledDate?: string;
  rescheduledSlot?: string;
  attemptCount: number;
  
  timeline: TrackingEvent[];
  trackingHistory?: TrackingEvent[];
  createdAt: string;
  updatedAt: string;
  
  // Mock Coordinates for map visualization
  pickupCoords: { lat: number; lng: number };
  dropCoords: { lat: number; lng: number };
  currentCoords?: { lat: number; lng: number };
}

export interface DeliveryAgent {
  id: string;
  name: string;
  email: string;
  phone: string;
  avatar: string;
  zoneId: string;
  zoneName: string;
  isAvailable: boolean;
  status: 'ONLINE' | 'BUSY' | 'OFFLINE' | 'ON_BREAK';
  vehicleType: 'BIKE' | 'SCOOTER' | 'VAN' | 'ELECTRIC_SCOOTER';
  vehicleNumber: string;
  rating: number;
  currentCoords: { lat: number; lng: number };
  currentLocationName: string;
  activeDeliveriesCount: number;
  completedTodayCount: number;
  failedTodayCount: number;
  totalCompletedCount: number;
  joinedDate: string;
  distanceFromPickupKm?: number;
}

export interface CustomerProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  defaultAddress: string;
  defaultArea: string;
  defaultPincode: string;
  ordersCount: number;
  activeOrdersCount: number;
  joinedDate: string;
  status: 'ACTIVE' | 'INACTIVE';
  avatar?: string;
}

export interface Zone {
  id: string;
  name: string; // e.g. Zone A (Central Chennai)
  code: string; // ZA
  city: string;
  areaCount: number;
  activeAgentsCount: number;
  activeOrdersCount: number;
  color: string;
  areas: string[];
  status: 'ACTIVE' | 'INACTIVE';
}

export interface Area {
  id: string;
  name: string;
  pincode: string;
  zoneId: string;
  zoneName: string;
  status: 'ACTIVE' | 'INACTIVE';
}

export interface WeightSlabRate {
  slab: string; // e.g. "0 - 1 kg", "1 - 2 kg", "2 - 5 kg", "5 - 10 kg"
  minWeightKg: number;
  maxWeightKg: number;
  intraZoneRate: number;
  interZoneRate: number;
}

export interface RateCard {
  id: string;
  category: 'B2C' | 'B2B';
  name: string;
  description: string;
  baseWeightKg: number;
  codSurchargeRate: number; // e.g. ₹30 or 2%
  fuelSurchargePercentage: number;
  gstPercentage: number;
  slabs: WeightSlabRate[];
  updatedAt: string;
}

export interface NotificationLog {
  id: string;
  orderNumber: string;
  event: string;
  recipient: string;
  recipientRole: UserRole;
  channel: 'EMAIL' | 'SMS' | 'WHATSAPP';
  status: 'SENT' | 'FAILED' | 'PENDING';
  content: string;
  timestamp: string;
}
