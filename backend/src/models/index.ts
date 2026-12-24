import mongoose, { Schema, Document } from 'mongoose';

export interface IAddress {
  label: string;
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
}

export interface IUser extends Document {
  name: string;
  email: string;
  passwordHash: string;
  phone?: string;
  role: 'CUSTOMER' | 'ADMIN';
  emailVerified: boolean;
  verificationToken?: string;
  resetToken?: string;
  resetTokenExpiresAt?: Date;
  lastLoginAt?: Date;
  lastLogoutAt?: Date;
  addresses: IAddress[];
  wishlist: string[];
  createdAt: Date;
  updatedAt: Date;
}

const AddressSchema = new Schema<IAddress>(
  {
    label: { type: String, default: 'Home' },
    fullName: { type: String, required: true },
    phone: { type: String, required: true },
    line1: { type: String, required: true },
    line2: { type: String },
    city: { type: String, required: true },
    state: { type: String, required: true },
    pincode: { type: String, required: true },
    isDefault: { type: Boolean, default: false },
  },
  { _id: true }
);

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    passwordHash: { type: String, required: true },
    phone: { type: String },
    role: { type: String, enum: ['CUSTOMER', 'ADMIN'], default: 'CUSTOMER', index: true },
    emailVerified: { type: Boolean, default: false },
    verificationToken: { type: String },
    resetToken: { type: String },
    resetTokenExpiresAt: { type: Date },
    lastLoginAt: { type: Date },
    lastLogoutAt: { type: Date },
    addresses: { type: [AddressSchema], default: [] },
    wishlist: { type: [String], default: [] },
  },
  { timestamps: true }
);

export const User = mongoose.model<IUser>('User', UserSchema);

// ============================================================================
// Auth Activity Log (Admin-only Sign-In & Sign-Out Audit Records)
// ============================================================================
export interface IAuthActivityLog extends Document {
  userId?: mongoose.Types.ObjectId;
  userName?: string;
  email: string;
  role?: string;
  eventType: 'SIGN_IN' | 'SIGN_OUT' | 'REGISTER' | 'FAILED_LOGIN';
  ipAddress?: string;
  userAgent?: string;
  timestamp: Date;
}

const AuthActivityLogSchema = new Schema<IAuthActivityLog>({
  userId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
  userName: { type: String },
  email: { type: String, required: true, lowercase: true, index: true },
  role: { type: String },
  eventType: {
    type: String,
    enum: ['SIGN_IN', 'SIGN_OUT', 'REGISTER', 'FAILED_LOGIN'],
    required: true,
    index: true,
  },
  ipAddress: { type: String },
  userAgent: { type: String },
  timestamp: { type: Date, default: Date.now, index: true },
});

export const AuthActivityLog = mongoose.model<IAuthActivityLog>('AuthActivityLog', AuthActivityLogSchema);

// ============================================================================
// Products & Event Designs (Configurable reuse & collection weights)
// ============================================================================
export interface IProduct extends Document {
  productId: string;
  slug: string;
  name: string;
  category: string;
  priceInr: number;
  stockQty: number;
  reuseWeightKg: number;
  flowerTypes: string[];
  materials: string[];
  description: string;
  images: string[];
  customizationOptions: string[];
  isAvailable: boolean;
  isDemo: boolean;
}

const ProductSchema = new Schema<IProduct>(
  {
    productId: { type: String, required: true, unique: true, index: true },
    slug: { type: String, default: '' },
    name: { type: String, required: true },
    category: { type: String, required: true, index: true },
    priceInr: { type: Number, required: true, min: 0 },
    stockQty: { type: Number, default: 0, min: 0 },
    reuseWeightKg: { type: Number, default: 0, min: 0 },
    flowerTypes: { type: [String], default: [] },
    materials: { type: [String], default: [] },
    description: { type: String, default: '' },
    images: { type: [String], default: [] },
    customizationOptions: { type: [String], default: [] },
    isAvailable: { type: Boolean, default: true },
    isDemo: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Product = mongoose.model<IProduct>('Product', ProductSchema);

export interface IEventDesign extends Document {
  designId: string;
  category: string;
  name: string;
  priceRangeInr: string;
  estimatedPriceInr: number;
  collectionWeightKg: number;
  flowerTypes: string[];
  recycledMaterials: string[];
  colorTheme: string;
  style: string;
  eventSize: string;
  indoorOutdoor: string;
  description: string;
  image: string;
  eventDate: string;
  location: string;
  status: 'AVAILABLE' | 'FEATURED' | 'ARCHIVED';
  isIllustrativeConcept: boolean;
}

const EventDesignSchema = new Schema<IEventDesign>(
  {
    designId: { type: String, required: true, unique: true, index: true },
    category: { type: String, required: true, index: true },
    name: { type: String, required: true },
    priceRangeInr: { type: String, default: '' },
    estimatedPriceInr: { type: Number, default: 0, min: 0 },
    collectionWeightKg: { type: Number, default: 0, min: 0 },
    flowerTypes: { type: [String], default: [] },
    recycledMaterials: { type: [String], default: [] },
    colorTheme: { type: String, default: '' },
    style: { type: String, default: '' },
    eventSize: { type: String, default: '' },
    indoorOutdoor: { type: String, default: '' },
    description: { type: String, default: '' },
    image: { type: String, default: '' },
    eventDate: { type: String, default: '' },
    location: { type: String, default: '' },
    status: { type: String, enum: ['AVAILABLE', 'FEATURED', 'ARCHIVED'], default: 'AVAILABLE' },
    isIllustrativeConcept: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const EventDesign = mongoose.model<IEventDesign>('EventDesign', EventDesignSchema);

// ============================================================================
// Orders & Payment Webhook Idempotency
// ============================================================================
export interface IOrderItem {
  productId: string;
  name: string;
  quantity: number;
  unitPriceInr: number;
  reuseWeightKg: number;
  customization?: string;
}

export interface IOrder extends Document {
  userId?: mongoose.Types.ObjectId;
  status:
    | 'PENDING_PAYMENT'
    | 'PAID'
    | 'PACKED'
    | 'PROCESSING'
    | 'SHIPPED'
    | 'OUT_FOR_DELIVERY'
    | 'DELIVERED'
    | 'CANCELLED'
    | 'REFUNDED';
  items: IOrderItem[];
  subtotalInr: number;
  discountInr: number;
  deliveryInr: number;
  totalInr: number;
  discountCode?: string;
  pointsRedeemed?: number;
  shippingName: string;
  shippingEmail: string;
  shippingPhone: string;
  shippingAddress: string;
  billingAddress: string;
  payment: {
    provider: string;
    razorpayOrderId?: string;
    razorpayPaymentId?: string;
    razorpaySignature?: string;
    amountInr: number;
    status: 'CREATED' | 'VERIFIED' | 'FAILED' | 'REFUNDED';
    verifiedAt?: Date;
  };
  returnRequest?: {
    reason: string;
    status: 'REQUESTED' | 'APPROVED' | 'REJECTED';
    requestedAt: Date;
    resolvedAt?: Date;
  };
  impactRecorded: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const OrderSchema = new Schema<IOrder>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    status: {
      type: String,
      enum: [
        'PENDING_PAYMENT',
        'PAID',
        'PACKED',
        'PROCESSING',
        'SHIPPED',
        'OUT_FOR_DELIVERY',
        'DELIVERED',
        'CANCELLED',
        'REFUNDED',
      ],
      default: 'PENDING_PAYMENT',
      index: true,
    },
    items: [
      {
        productId: { type: String, required: true },
        name: { type: String, required: true },
        quantity: { type: Number, required: true, min: 1 },
        unitPriceInr: { type: Number, required: true, min: 0 },
        reuseWeightKg: { type: Number, default: 0, min: 0 },
        customization: { type: String },
      },
    ],
    subtotalInr: { type: Number, required: true, min: 0 },
    discountInr: { type: Number, default: 0, min: 0 },
    deliveryInr: { type: Number, default: 0, min: 0 },
    totalInr: { type: Number, required: true, min: 0 },
    discountCode: { type: String },
    pointsRedeemed: { type: Number, default: 0, min: 0 },
    shippingName: { type: String, required: true },
    shippingEmail: { type: String, required: true },
    shippingPhone: { type: String, required: true },
    shippingAddress: { type: String, required: true },
    billingAddress: { type: String, required: true },
    payment: {
      provider: { type: String, default: 'RAZORPAY' },
      razorpayOrderId: { type: String, index: true },
      razorpayPaymentId: { type: String },
      razorpaySignature: { type: String },
      amountInr: { type: Number, required: true },
      status: { type: String, enum: ['CREATED', 'VERIFIED', 'FAILED', 'REFUNDED'], default: 'CREATED' },
      verifiedAt: { type: Date },
    },
    returnRequest: {
      reason: { type: String },
      status: { type: String, enum: ['REQUESTED', 'APPROVED', 'REJECTED'] },
      requestedAt: { type: Date },
      resolvedAt: { type: Date },
    },
    impactRecorded: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const Order = mongoose.model<IOrder>('Order', OrderSchema);

export interface IPaymentWebhookEvent extends Document {
  eventId: string;
  eventType: string;
  razorpayOrderId?: string;
  processedAt: Date;
}

const PaymentWebhookEventSchema = new Schema<IPaymentWebhookEvent>({
  eventId: { type: String, required: true, unique: true, index: true },
  eventType: { type: String, required: true },
  razorpayOrderId: { type: String },
  processedAt: { type: Date, default: Date.now },
});

export const PaymentWebhookEvent = mongoose.model<IPaymentWebhookEvent>(
  'PaymentWebhookEvent',
  PaymentWebhookEventSchema
);

// ============================================================================
// Event Bookings & Quotations
// ============================================================================
export interface IEventBooking extends Document {
  userId?: mongoose.Types.ObjectId;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  eventCategory: string;
  designId?: string;
  designName?: string;
  eventDate: Date;
  location: string;
  guestCount: number;
  budgetInr: number;
  collectionWeightKg: number;
  customizationNotes?: string;
  referenceImageUrl?: string;
  status: 'REQUESTED' | 'QUOTATION_SENT' | 'CONFIRMED' | 'COMPLETED' | 'REJECTED';
  quotation?: {
    quotedAmountInr: number;
    breakdownNotes: string;
    validUntil: Date;
    createdAt: Date;
  };
  impactRecorded: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const EventBookingSchema = new Schema<IEventBooking>(
  {
    userId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
    customerName: { type: String, required: true },
    customerEmail: { type: String, required: true },
    customerPhone: { type: String, required: true },
    eventCategory: { type: String, required: true, index: true },
    designId: { type: String },
    designName: { type: String },
    eventDate: { type: Date, required: true },
    location: { type: String, required: true },
    guestCount: { type: Number, required: true, min: 1 },
    budgetInr: { type: Number, required: true, min: 0 },
    collectionWeightKg: { type: Number, default: 0, min: 0 },
    customizationNotes: { type: String },
    referenceImageUrl: { type: String },
    status: {
      type: String,
      enum: ['REQUESTED', 'QUOTATION_SENT', 'CONFIRMED', 'COMPLETED', 'REJECTED'],
      default: 'REQUESTED',
      index: true,
    },
    quotation: {
      quotedAmountInr: { type: Number },
      breakdownNotes: { type: String },
      validUntil: { type: Date },
      createdAt: { type: Date },
    },
    impactRecorded: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const EventBooking = mongoose.model<IEventBooking>('EventBooking', EventBookingSchema);

// ============================================================================
// Environmental Impact Stats & Auditable History
// ============================================================================
export interface IImpactStats extends Document {
  key: string;
  flowersCollectedKg: number;
  flowersReusedKg: number;
  productsMade: number;
  eventsDecorated: number;
  isDemoDefaults: boolean;
  updatedAt: Date;
}

const ImpactStatsSchema = new Schema<IImpactStats>(
  {
    key: { type: String, required: true, unique: true, default: 'global' },
    flowersCollectedKg: { type: Number, default: 0, min: 0 },
    flowersReusedKg: { type: Number, default: 0, min: 0 },
    productsMade: { type: Number, default: 0, min: 0 },
    eventsDecorated: { type: Number, default: 0, min: 0 },
    isDemoDefaults: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const ImpactStats = mongoose.model<IImpactStats>('ImpactStats', ImpactStatsSchema);

export interface IImpactAuditLog extends Document {
  sourceKey: string;
  sourceType: 'EVENT_BOOKING' | 'ORDER_PAYMENT' | 'ADMIN_ADJUSTMENT';
  sourceId: string;
  paymentEventId?: string;
  measurementType: 'COLLECTED' | 'REUSED' | 'ADJUSTMENT';
  collectedDeltaKg: number;
  reusedDeltaKg: number;
  productsMadeDelta: number;
  eventsDecoratedDelta: number;
  note: string;
  actorId?: string;
  timestamp: Date;
}

const ImpactAuditLogSchema = new Schema<IImpactAuditLog>({
  sourceKey: { type: String, required: true, unique: true, index: true },
  sourceType: {
    type: String,
    enum: ['EVENT_BOOKING', 'ORDER_PAYMENT', 'ADMIN_ADJUSTMENT'],
    required: true,
  },
  sourceId: { type: String, required: true },
  paymentEventId: { type: String },
  measurementType: { type: String, enum: ['COLLECTED', 'REUSED', 'ADJUSTMENT'], required: true },
  collectedDeltaKg: { type: Number, default: 0 },
  reusedDeltaKg: { type: Number, default: 0 },
  productsMadeDelta: { type: Number, default: 0 },
  eventsDecoratedDelta: { type: Number, default: 0 },
  note: { type: String, required: true },
  actorId: { type: String },
  timestamp: { type: Date, default: Date.now, index: true },
});

export const ImpactAuditLog = mongoose.model<IImpactAuditLog>('ImpactAuditLog', ImpactAuditLogSchema);

// ============================================================================
// Enquiries, Saved AI Designs, Portfolio Projects
// ============================================================================
export const CustomerEnquiry = mongoose.model(
  'CustomerEnquiry',
  new Schema(
    {
      name: { type: String, required: true },
      email: { type: String, required: true },
      subject: { type: String, required: true },
      message: { type: String, required: true },
      status: { type: String, enum: ['OPEN', 'RESOLVED'], default: 'OPEN' },
    },
    { timestamps: true }
  )
);

export const SavedAIDesign = mongoose.model(
  'SavedAIDesign',
  new Schema(
    {
      userId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
      prompt: { type: String, required: true },
      eventType: { type: String, required: true },
      budgetInr: { type: Number, required: true },
      colorTheme: { type: String, required: true },
      style: { type: String, required: true },
      planSummary: { type: String, required: true },
      recommendedProducts: { type: [String], default: [] },
    },
    { timestamps: true }
  )
);

export const PortfolioProject = mongoose.model(
  'PortfolioProject',
  new Schema(
    {
      title: { type: String, required: true },
      eventType: { type: String, required: true },
      location: { type: String, required: true },
      description: { type: String, required: true },
      flowersReused: { type: [String], default: [] },
      wasteDivertedKg: { type: Number, default: 0 },
      beforeImageUrl: { type: String },
      afterImageUrl: { type: String },
      videoUrl: { type: String },
      isVerifiedCompleted: { type: Boolean, default: false },
    },
    { timestamps: true }
  )
);

export const SiteStats = mongoose.model(
  'SiteStats',
  new Schema(
    {
      key: { type: String, required: true, unique: true, default: 'global' },
      totalVisits: { type: Number, default: 0 },
    },
    { timestamps: true }
  )
);

export const FlowerDonationPickup = mongoose.model(
  'FlowerDonationPickup',
  new Schema(
    {
      userId: { type: Schema.Types.ObjectId, ref: 'User', index: true },
      donorName: { type: String, required: true },
      donorType: {
        type: String,
        enum: ['Temple', 'Wedding Hall', 'Family / Home', 'Community / Corporate'],
        default: 'Temple',
      },
      phone: { type: String, required: true },
      email: { type: String, required: true },
      pickupAddress: { type: String, required: true },
      pickupDate: { type: Date, required: true },
      estimatedWeightKg: { type: Number, required: true, min: 1 },
      flowerTypes: { type: String, default: 'Mixed Temple / Event Flowers' },
      couponCode: { type: String, default: 'BLOOMDONOR10' },
      rewardPointsEarned: { type: Number, default: 0 },
      status: {
        type: String,
        enum: ['SCHEDULED', 'COLLECTED', 'CANCELLED'],
        default: 'SCHEDULED',
        index: true,
      },
    },
    { timestamps: true }
  )
);
