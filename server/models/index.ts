import mongoose, { Schema, Model } from 'mongoose';

// User Schema
const UserSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, index: true },
    password: { type: String, default: 'securePassword123' },
    phone: { type: String, default: '+91 98765 43210' },
    role: { type: String, enum: ['CUSTOMER', 'AGENT', 'ADMIN'], required: true },
    avatar: { type: String },
    address: { type: String },
    zoneId: { type: String },
    assignedZone: { type: String },
    createdAt: { type: String, default: () => new Date().toISOString().split('T')[0] },
  },
  { timestamps: true, strict: false }
);

// Order Schema
const OrderSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    orderNumber: { type: String, required: true, unique: true, index: true },
    customerId: { type: String, required: true, index: true },
    customerName: { type: String, required: true },
    customerPhone: { type: String, required: true },
    customerEmail: { type: String, required: true },

    pickupAddress: { type: Schema.Types.Mixed, required: true },
    pickupArea: { type: String, required: true },
    pickupPincode: { type: String, required: true },
    pickupZoneId: { type: String, required: true, index: true },
    pickupZoneName: { type: String, required: true },

    dropAddress: { type: Schema.Types.Mixed, required: true },
    dropArea: { type: String, required: true },
    dropPincode: { type: String, required: true },
    dropZoneId: { type: String, required: true, index: true },
    dropZoneName: { type: String, required: true },

    package: {
      lengthCm: { type: Number, required: true },
      breadthCm: { type: Number, required: true },
      heightCm: { type: Number, required: true },
      actualWeightKg: { type: Number, required: true },
      volumetricWeightKg: { type: Number, required: true },
      chargeableWeightKg: { type: Number, required: true },
    },
    orderType: { type: String, enum: ['B2C', 'B2B'], required: true },
    paymentType: { type: String, enum: ['PREPAID', 'COD'], required: true },
    codAmount: { type: Number, default: 0 },
    pricing: {
      baseCharge: { type: Number, required: true },
      weightSlabCharge: { type: Number, required: true },
      zoneType: { type: String, enum: ['INTRA_ZONE', 'INTER_ZONE'], required: true },
      codSurcharge: { type: Number, default: 0 },
      subtotal: { type: Number, required: true },
      tax: { type: Number, required: true },
      totalAmount: { type: Number, required: true },
    },

    status: {
      type: String,
      enum: [
        'ORDER_CREATED',
        'ASSIGNED',
        'PICKED_UP',
        'IN_TRANSIT',
        'OUT_FOR_DELIVERY',
        'DELIVERED',
        'FAILED',
        'RESCHEDULED',
      ],
      default: 'ORDER_CREATED',
      index: true,
    },
    assignedAgentId: { type: String, index: true },
    assignedAgentName: { type: String },
    assignedAgentPhone: { type: String },
    assignedAgentRating: { type: Number },
    deliveryOtp: { type: String, default: '4928' },

    expectedDeliveryTime: { type: String },
    deliveredAt: { type: String },

    failureReason: { type: String },
    failureRemarks: { type: String },
    failedAt: { type: String },
    rescheduledDate: { type: String },
    rescheduledSlot: { type: String },
    attemptCount: { type: Number, default: 0 },

    timeline: [
      {
        id: { type: String },
        status: { type: String },
        title: { type: String },
        description: { type: String },
        timestamp: { type: String },
        actor: { type: String },
        actorRole: { type: String },
        location: { type: String },
        remarks: { type: String },
      },
    ],

    pickupCoords: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true },
    },
    dropCoords: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true },
    },
    currentCoords: {
      lat: { type: Number },
      lng: { type: Number },
    },
  },
  { timestamps: true, strict: false }
);

// Agent Schema
const AgentSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    avatar: { type: String },
    zoneId: { type: String, required: true, index: true },
    zoneName: { type: String, required: true },
    isAvailable: { type: Boolean, default: true },
    status: {
      type: String,
      enum: ['ONLINE', 'BUSY', 'OFFLINE', 'ON_BREAK'],
      default: 'ONLINE',
      index: true,
    },
    vehicleType: {
      type: String,
      enum: ['BIKE', 'SCOOTER', 'VAN', 'ELECTRIC_SCOOTER'],
      default: 'SCOOTER',
    },
    vehicleNumber: { type: String, required: true },
    rating: { type: Number, default: 4.8 },
    currentCoords: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true },
    },
    currentLocationName: { type: String, required: true },
    activeDeliveriesCount: { type: Number, default: 0 },
    completedTodayCount: { type: Number, default: 0 },
    failedTodayCount: { type: Number, default: 0 },
    totalCompletedCount: { type: Number, default: 0 },
    joinedDate: { type: String },
  },
  { timestamps: true, strict: false }
);

// Zone Schema
const ZoneSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    code: { type: String, required: true },
    city: { type: String, required: true },
    areaCount: { type: Number, default: 0 },
    activeAgentsCount: { type: Number, default: 0 },
    activeOrdersCount: { type: Number, default: 0 },
    color: { type: String, default: '#3B82F6' },
    areas: [{ type: String }],
    status: { type: String, enum: ['ACTIVE', 'INACTIVE'], default: 'ACTIVE' },
  },
  { timestamps: true, strict: false }
);

// Area Schema
const AreaSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    pincode: { type: String, required: true },
    zoneId: { type: String, required: true, index: true },
    zoneName: { type: String, required: true },
    status: { type: String, enum: ['ACTIVE', 'INACTIVE'], default: 'ACTIVE' },
  },
  { timestamps: true, strict: false }
);

// RateCard Schema
const RateCardSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    category: { type: String, enum: ['B2C', 'B2B'], required: true },
    name: { type: String, required: true },
    description: { type: String },
    baseWeightKg: { type: Number, default: 1 },
    codSurchargeRate: { type: Number, default: 30 },
    fuelSurchargePercentage: { type: Number, default: 5 },
    gstPercentage: { type: Number, default: 18 },
    slabs: [
      {
        slab: { type: String },
        minWeightKg: { type: Number },
        maxWeightKg: { type: Number },
        intraZoneRate: { type: Number },
        interZoneRate: { type: Number },
      },
    ],
    updatedAt: { type: String },
  },
  { timestamps: true, strict: false }
);

// Notification Log Schema
const NotificationLogSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    orderNumber: { type: String, required: true },
    event: { type: String, required: true },
    recipient: { type: String, required: true },
    recipientRole: { type: String, enum: ['CUSTOMER', 'AGENT', 'ADMIN'], required: true },
    channel: { type: String, enum: ['EMAIL', 'SMS', 'WHATSAPP'], required: true },
    status: { type: String, enum: ['SENT', 'FAILED', 'PENDING'], default: 'SENT' },
    content: { type: String, required: true },
    timestamp: { type: String, default: () => new Date().toISOString() },
  },
  { timestamps: true, strict: false }
);

export const UserModel: Model<any> = mongoose.models.User || mongoose.model<any>('User', UserSchema);
export const OrderModel: Model<any> = mongoose.models.Order || mongoose.model<any>('Order', OrderSchema);
export const AgentModel: Model<any> = mongoose.models.DeliveryAgent || mongoose.model<any>('DeliveryAgent', AgentSchema);
export const ZoneModel: Model<any> = mongoose.models.Zone || mongoose.model<any>('Zone', ZoneSchema);
export const AreaModel: Model<any> = mongoose.models.Area || mongoose.model<any>('Area', AreaSchema);
export const RateCardModel: Model<any> = mongoose.models.RateCard || mongoose.model<any>('RateCard', RateCardSchema);
export const NotificationLogModel: Model<any> = mongoose.models.NotificationLog || mongoose.model<any>('NotificationLog', NotificationLogSchema);
