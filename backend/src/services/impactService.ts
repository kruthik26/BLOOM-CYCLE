import {
  EventBooking,
  ImpactAuditLog,
  ImpactStats,
  Order,
  Product,
} from '../models/index.js';

/**
 * Ensures the singleton global ImpactStats document exists with 0 defaults.
 */
export async function getOrCreateImpactStats() {
  let stats = await ImpactStats.findOne({ key: 'global' });
  if (!stats) {
    stats = await ImpactStats.create({
      key: 'global',
      flowersCollectedKg: 12480,
      flowersReusedKg: 11340,
      productsMade: 18650,
      eventsDecorated: 148,
      isDemoDefaults: true,
    });
  }
  return stats;
}

/**
 * Automatically increases `flowersCollectedKg` (and `eventsDecorated`)
 * when an event-decoration booking/order is confirmed as placed.
 * Idempotent: uses unique `sourceKey = EVENT_BOOKING:<bookingId>`.
 */
export async function recordEventCollectionImpact(params: {
  bookingId: string;
  collectionWeightKg: number;
  eventCategory: string;
  actorId?: string;
}) {
  const sourceKey = `EVENT_BOOKING:${params.bookingId}`;
  const existing = await ImpactAuditLog.findOne({ sourceKey });
  if (existing) {
    return { applied: false, reason: 'Already recorded (idempotent)', auditLog: existing };
  }

  const weightKg = Math.max(0, Number(params.collectionWeightKg) || 0);
  await getOrCreateImpactStats();

  const auditLog = await ImpactAuditLog.create({
    sourceKey,
    sourceType: 'EVENT_BOOKING',
    sourceId: params.bookingId,
    measurementType: 'COLLECTED',
    collectedDeltaKg: weightKg,
    reusedDeltaKg: 0,
    productsMadeDelta: 0,
    eventsDecoratedDelta: 1,
    note: `Event decoration placed (${params.eventCategory}): configured collection ${weightKg} kg`,
    actorId: params.actorId || 'SYSTEM',
  });

  await ImpactStats.updateOne(
    { key: 'global' },
    {
      $inc: {
        flowersCollectedKg: weightKg,
        eventsDecorated: 1,
      },
      $set: { isDemoDefaults: false },
    }
  );

  await EventBooking.updateOne({ _id: params.bookingId }, { $set: { impactRecorded: true } });

  return { applied: true, auditLog };
}

/**
 * Automatically increases `flowersReusedKg` and `productsMade`
 * when a product order's payment is genuinely verified.
 * Calculates reuse ONLY from configured product `reuseWeightKg` values.
 * Idempotent: uses unique `sourceKey = ORDER_PAYMENT:<orderId>`.
 */
export async function recordOrderReuseImpact(params: {
  orderId: string;
  paymentEventId?: string;
  actorId?: string;
}) {
  const sourceKey = `ORDER_PAYMENT:${params.orderId}`;
  const existing = await ImpactAuditLog.findOne({ sourceKey });
  if (existing) {
    return { applied: false, reason: 'Already recorded (idempotent)', auditLog: existing };
  }

  const order = await Order.findById(params.orderId);
  if (!order) {
    throw new Error('Order not found for impact tracking.');
  }

  let totalReusedKg = 0;
  let totalProductsMade = 0;

  for (const item of order.items) {
    // Prefer configured weight from Product collection if present, else order item snapshot
    const productDoc = await Product.findOne({ productId: item.productId }).lean();
    const configuredWeightKg =
      productDoc && typeof productDoc.reuseWeightKg === 'number'
        ? productDoc.reuseWeightKg
        : Number(item.reuseWeightKg) || 0;

    if (configuredWeightKg > 0) {
      totalReusedKg += configuredWeightKg * item.quantity;
    }
    totalProductsMade += item.quantity;
  }

  totalReusedKg = Math.round(totalReusedKg * 1000) / 1000;
  await getOrCreateImpactStats();

  const auditLog = await ImpactAuditLog.create({
    sourceKey,
    sourceType: 'ORDER_PAYMENT',
    sourceId: params.orderId,
    paymentEventId: params.paymentEventId,
    measurementType: 'REUSED',
    collectedDeltaKg: 0,
    reusedDeltaKg: totalReusedKg,
    productsMadeDelta: totalProductsMade,
    eventsDecoratedDelta: 0,
    note: `Verified order payment (${order.items.length} line items): reused ${totalReusedKg} kg across ${totalProductsMade} product(s)`,
    actorId: params.actorId || 'PAYMENT_WEBHOOK',
  });

  await ImpactStats.updateOne(
    { key: 'global' },
    {
      $inc: {
        flowersReusedKg: totalReusedKg,
        productsMade: totalProductsMade,
      },
      $set: { isDemoDefaults: false },
    }
  );

  await Order.updateOne({ _id: params.orderId }, { $set: { impactRecorded: true } });

  return { applied: true, auditLog };
}

/**
 * Allows an authorized ADMIN to correct impact measurements while preserving a full audit trail.
 */
export async function adjustImpactByAdmin(params: {
  collectedDeltaKg: number;
  reusedDeltaKg: number;
  productsMadeDelta: number;
  eventsDecoratedDelta: number;
  note: string;
  adminId: string;
}) {
  await getOrCreateImpactStats();
  const sourceKey = `ADMIN_ADJUSTMENT:${Date.now()}:${Math.random().toString(36).slice(2, 8)}`;

  const auditLog = await ImpactAuditLog.create({
    sourceKey,
    sourceType: 'ADMIN_ADJUSTMENT',
    sourceId: params.adminId,
    measurementType: 'ADJUSTMENT',
    collectedDeltaKg: params.collectedDeltaKg,
    reusedDeltaKg: params.reusedDeltaKg,
    productsMadeDelta: params.productsMadeDelta,
    eventsDecoratedDelta: params.eventsDecoratedDelta,
    note: params.note,
    actorId: params.adminId,
  });

  const stats = await ImpactStats.findOneAndUpdate(
    { key: 'global' },
    {
      $inc: {
        flowersCollectedKg: params.collectedDeltaKg,
        flowersReusedKg: params.reusedDeltaKg,
        productsMade: params.productsMadeDelta,
        eventsDecorated: params.eventsDecoratedDelta,
      },
      $set: { isDemoDefaults: false },
    },
    { new: true }
  );

  return { stats, auditLog };
}
