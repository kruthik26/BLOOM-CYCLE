import { Router } from 'express';
import { z } from 'zod';
import {
  AuthActivityLog,
  CustomerEnquiry,
  EventBooking,
  EventDesign,
  FlowerDonationPickup,
  ImpactAuditLog,
  Order,
  PortfolioProject,
  Product,
  SiteStats,
  User,
} from '../models/index.js';
import { requireAdmin } from '../middleware/auth.js';
import { sendBusinessNotificationEmail, sendEmail } from '../services/emailService.js';
import {
  adjustImpactByAdmin,
  getOrCreateImpactStats,
  recordOrderReuseImpact,
} from '../services/impactService.js';

export const adminRouter = Router();

// Strictly enforce ADMIN role across every admin endpoint
adminRouter.use(requireAdmin);

adminRouter.get('/overview', async (_req, res, next) => {
  try {
    const [ordersCount, bookingsCount, usersCount, productsCount, enquiriesCount, impact, siteStats] =
      await Promise.all([
        Order.countDocuments(),
        EventBooking.countDocuments(),
        User.countDocuments({ role: 'CUSTOMER' }),
        Product.countDocuments(),
        CustomerEnquiry.countDocuments({ status: 'OPEN' }),
        getOrCreateImpactStats(),
        SiteStats.findOne({ key: 'global' }).lean(),
      ]);

    const paidOrders = await Order.find({ status: { $in: ['PAID', 'PROCESSING', 'SHIPPED', 'DELIVERED'] } })
      .select('totalInr')
      .lean();
    const approvedBookings = await EventBooking.find({ status: { $in: ['CONFIRMED', 'COMPLETED'] } })
      .select('budgetInr quotation')
      .lean();

    const productSalesInr = paidOrders.reduce((sum, o) => sum + (o.totalInr || 0), 0);
    const eventSalesInr = approvedBookings.reduce(
      (sum, b) => sum + (b.quotation?.quotedAmountInr || b.budgetInr || 0),
      0
    );
    const totalSalesInr = productSalesInr + eventSalesInr;
    const estimatedCostInr = Math.round(totalSalesInr * 0.52);
    const netProfitInr = totalSalesInr - estimatedCostInr;

    res.json({
      ordersCount,
      bookingsCount,
      usersCount,
      productsCount,
      openEnquiriesCount: enquiriesCount,
      websiteVisits: siteStats?.totalVisits || 0,
      totalSalesInr,
      estimatedCostInr,
      netProfitInr,
      flowersCollectedKg: impact.flowersCollectedKg,
      flowersReusedKg: impact.flowersReusedKg,
      productsMade: impact.productsMade,
      eventsDecorated: impact.eventsDecorated,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * Admin-only: View customer sign-in, sign-out, registration, and failed-login audit logs from MongoDB.
 */
adminRouter.get('/auth-logs', async (req, res, next) => {
  try {
    const limit = Math.min(200, Number(req.query.limit) || 100);
    const logs = await AuthActivityLog.find()
      .sort({ timestamp: -1 })
      .limit(limit)
      .select('userId userName email role eventType ipAddress userAgent timestamp')
      .lean();
    res.json(logs);
  } catch (err) {
    next(err);
  }
});

/**
 * Admin-only: View customer directory with least-privilege fields (NEVER returns passwordHash or tokens).
 */
adminRouter.get('/customers', async (_req, res, next) => {
  try {
    const customers = await User.find()
      .sort({ createdAt: -1 })
      .select('name email phone role emailVerified lastLoginAt lastLogoutAt createdAt')
      .lean();
    res.json(customers);
  } catch (err) {
    next(err);
  }
});

adminRouter.delete('/customers/:userId', async (req, res, next) => {
  try {
    const { userId } = req.params;
    if (req.user?.userId === userId) {
      res.status(400).json({ error: 'You cannot delete your own active admin account.' });
      return;
    }

    const target = await User.findById(userId).select('role email').lean();
    if (!target) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }
    if (target.role === 'ADMIN') {
      res.status(400).json({ error: 'Admin accounts cannot be deleted from this panel.' });
      return;
    }

    await User.findByIdAndDelete(userId);
    res.json({ deleted: true, userId });
  } catch (err) {
    next(err);
  }
});

adminRouter.get('/orders', async (_req, res, next) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 }).lean();
    res.json(orders);
  } catch (err) {
    next(err);
  }
});

adminRouter.patch('/orders/:id/status', async (req, res, next) => {
  try {
    const status = z
      .enum([
        'PENDING_PAYMENT',
        'PAID',
        'PACKED',
        'PROCESSING',
        'SHIPPED',
        'OUT_FOR_DELIVERY',
        'DELIVERED',
        'CANCELLED',
        'REFUNDED',
      ])
      .parse(req.body.status);

    const updated = await Order.findByIdAndUpdate(req.params.id, { $set: { status } }, { new: true });
    if (!updated) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }

    // If admin marks an order PAID and payment is verified, ensure reuse impact is recorded idempotently
    if (status === 'PAID' && updated.payment?.status === 'VERIFIED') {
      await recordOrderReuseImpact({
        orderId: String(updated._id),
        actorId: req.user?.userId,
      });
    }

    const orderRef = String(updated._id).slice(-8).toUpperCase();
    const itemLines = (updated.items || [])
      .map((i) => `- ${i.name} x ${i.quantity} (₹${i.unitPriceInr * i.quantity})`)
      .join('\n');
    const readableStatus = status.replace(/_/g, ' ');

    void sendBusinessNotificationEmail({
      subject: `[Bloom Cycle Tracking Update] Order #${orderRef} -> ${readableStatus}`,
      replyTo: updated.shippingEmail,
      text: `Order #${orderRef} status updated to ${readableStatus}.\n\nCustomer: ${updated.shippingName} (${updated.shippingEmail})\nItems:\n${itemLines}\nTotal: ₹${updated.totalInr}`,
    });

    if (updated.shippingEmail) {
      void sendEmail({
        to: updated.shippingEmail,
        subject: `Bloom Cycle Order #${orderRef} — ${readableStatus}`,
        text: `Hi ${updated.shippingName},\n\nYour Bloom Cycle order #${orderRef} is now: ${readableStatus}.\n\nItems:\n${itemLines}\n\nTrack your order anytime in My Orders on Bloom Cycle.\n\nWarm regards,\nBloom Cycle Team`,
      });
    }

    res.json(updated);
  } catch (err) {
    next(err);
  }
});

adminRouter.get('/bookings', async (_req, res, next) => {
  try {
    const bookings = await EventBooking.find().sort({ createdAt: -1 }).lean();
    res.json(bookings);
  } catch (err) {
    next(err);
  }
});

adminRouter.post('/bookings/:id/quotation', async (req, res, next) => {
  try {
    const schema = z.object({
      quotedAmountInr: z.number().int().positive(),
      breakdownNotes: z.string().min(5),
      validUntil: z.string(),
    });
    const parsed = schema.parse(req.body);

    const booking = await EventBooking.findByIdAndUpdate(
      req.params.id,
      {
        $set: {
          status: 'QUOTATION_SENT',
          quotation: {
            quotedAmountInr: parsed.quotedAmountInr,
            breakdownNotes: parsed.breakdownNotes,
            validUntil: new Date(parsed.validUntil),
            createdAt: new Date(),
          },
        },
      },
      { new: true }
    );

    if (!booking) {
      res.status(404).json({ error: 'Booking not found.' });
      return;
    }

    res.status(201).json(booking);
  } catch (err) {
    next(err);
  }
});

adminRouter.patch('/bookings/:id/status', async (req, res, next) => {
  try {
    const status = z
      .enum(['REQUESTED', 'QUOTATION_SENT', 'CONFIRMED', 'COMPLETED', 'REJECTED'])
      .parse(req.body.status);

    const booking = await EventBooking.findByIdAndUpdate(
      req.params.id,
      { $set: { status } },
      { new: true }
    );
    res.json(booking);
  } catch (err) {
    next(err);
  }
});

adminRouter.get('/impact/audit', async (_req, res, next) => {
  try {
    const [stats, logs] = await Promise.all([
      getOrCreateImpactStats(),
      ImpactAuditLog.find().sort({ timestamp: -1 }).limit(100).lean(),
    ]);
    res.json({ stats, logs });
  } catch (err) {
    next(err);
  }
});

adminRouter.post('/impact/adjust', async (req, res, next) => {
  try {
    const schema = z.object({
      collectedDeltaKg: z.number().default(0),
      reusedDeltaKg: z.number().default(0),
      productsMadeDelta: z.number().int().default(0),
      eventsDecoratedDelta: z.number().int().default(0),
      note: z.string().min(3),
    });
    const parsed = schema.parse(req.body);

    const result = await adjustImpactByAdmin({
      ...parsed,
      adminId: req.user!.userId,
    });

    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
});

adminRouter.post('/products', async (req, res, next) => {
  try {
    const schema = z.object({
      productId: z.string().min(2),
      slug: z.string().optional(),
      name: z.string().min(2),
      category: z.string().min(2),
      priceInr: z.number().int().positive(),
      stockQty: z.number().int().nonnegative(),
      reuseWeightKg: z.number().nonnegative().default(0),
      flowerTypes: z.array(z.string()).default([]),
      materials: z.array(z.string()).default([]),
      description: z.string().default(''),
      images: z.array(z.string()).default([]),
      customizationOptions: z.array(z.string()).default([]),
      isAvailable: z.boolean().default(true),
    });
    const data = schema.parse(req.body);
    const slug =
      data.slug ||
      data.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
    const product = await Product.create({ ...data, slug, isDemo: false });
    res.status(201).json(product);
  } catch (err: unknown) {
    if ((err as { code?: number })?.code === 11000) {
      res.status(409).json({ error: 'A product with this productId already exists.' });
      return;
    }
    next(err);
  }
});

adminRouter.patch('/products/:productId', async (req, res, next) => {
  try {
    const schema = z.object({
      slug: z.string().optional(),
      name: z.string().min(2).optional(),
      category: z.string().min(2).optional(),
      priceInr: z.number().int().positive().optional(),
      stockQty: z.number().int().nonnegative().optional(),
      reuseWeightKg: z.number().nonnegative().optional(),
      flowerTypes: z.array(z.string()).optional(),
      materials: z.array(z.string()).optional(),
      description: z.string().optional(),
      images: z.array(z.string()).optional(),
      customizationOptions: z.array(z.string()).optional(),
      isAvailable: z.boolean().optional(),
    });
    const data = schema.parse(req.body);
    const updated = await Product.findOneAndUpdate(
      { productId: req.params.productId },
      { $set: data },
      { new: true }
    );
    if (!updated) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

adminRouter.delete('/products/:productId', async (req, res, next) => {
  try {
    const deleted = await Product.findOneAndDelete({ productId: req.params.productId });
    if (!deleted) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    res.json({ deleted: true, productId: req.params.productId });
  } catch (err) {
    next(err);
  }
});

adminRouter.post('/events', async (req, res, next) => {
  try {
    const schema = z.object({
      designId: z.string().min(2),
      name: z.string().min(2),
      category: z.string().min(2),
      priceRangeInr: z.string().default(''),
      estimatedPriceInr: z.number().nonnegative().default(0),
      collectionWeightKg: z.number().nonnegative().default(0),
      flowerTypes: z.array(z.string()).default([]),
      recycledMaterials: z.array(z.string()).default([]),
      colorTheme: z.string().default(''),
      style: z.string().default('Traditional'),
      eventSize: z.string().default('Medium'),
      indoorOutdoor: z.string().default('Indoor / Outdoor'),
      description: z.string().default(''),
      image: z.string().default('/images/wedding-mandap.png'),
      eventDate: z.string().default(''),
      location: z.string().default(''),
      status: z.enum(['AVAILABLE', 'FEATURED', 'ARCHIVED']).default('AVAILABLE'),
    });
    const data = schema.parse(req.body);
    const design = await EventDesign.create({ ...data, isIllustrativeConcept: false });
    res.status(201).json(design);
  } catch (err: unknown) {
    if ((err as { code?: number })?.code === 11000) {
      res.status(409).json({ error: 'An event design with this designId already exists.' });
      return;
    }
    next(err);
  }
});

adminRouter.patch('/events/:designId', async (req, res, next) => {
  try {
    const schema = z.object({
      name: z.string().min(2).optional(),
      category: z.string().min(2).optional(),
      priceRangeInr: z.string().optional(),
      estimatedPriceInr: z.number().nonnegative().optional(),
      collectionWeightKg: z.number().nonnegative().optional(),
      flowerTypes: z.array(z.string()).optional(),
      recycledMaterials: z.array(z.string()).optional(),
      colorTheme: z.string().optional(),
      style: z.string().optional(),
      eventSize: z.string().optional(),
      indoorOutdoor: z.string().optional(),
      description: z.string().optional(),
      image: z.string().optional(),
      eventDate: z.string().optional(),
      location: z.string().optional(),
      status: z.enum(['AVAILABLE', 'FEATURED', 'ARCHIVED']).optional(),
    });
    const data = schema.parse(req.body);
    const updated = await EventDesign.findOneAndUpdate(
      { designId: req.params.designId },
      { $set: data },
      { new: true }
    );
    if (!updated) {
      res.status(404).json({ error: 'Event design not found.' });
      return;
    }
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

adminRouter.delete('/events/:designId', async (req, res, next) => {
  try {
    const deleted = await EventDesign.findOneAndDelete({ designId: req.params.designId });
    if (!deleted) {
      res.status(404).json({ error: 'Event design not found.' });
      return;
    }
    res.json({ deleted: true, designId: req.params.designId });
  } catch (err) {
    next(err);
  }
});

adminRouter.post('/image-discovery/suggest', async (req, res, next) => {
  try {
    const schema = z.object({
      id: z.string().optional(),
      name: z.string().min(2),
      category: z.string().min(2),
      flowers: z.array(z.string()).default([]),
      style: z.string().default(''),
      colorTheme: z.string().default(''),
      imageUrl: z.string().optional(),
    });
    const data = schema.parse(req.body);
    const flowerTerms = data.flowers.slice(0, 2).join(' ');
    const queries = [
      `${data.name} ${data.category}`.trim(),
      `${data.style} ${flowerTerms} ${data.category} floral`.replace(/\s+/g, ' ').trim(),
      `${data.colorTheme} ${flowerTerms} eco floral design`.replace(/\s+/g, ' ').trim(),
    ];
    const pinterestUrls = queries.map(
      (q) => `https://www.pinterest.com/search/pins/?q=${encodeURIComponent(q)}`
    );

    let duplicateOfId: string | null = null;
    if (data.imageUrl) {
      const existingProduct = await Product.findOne({
        images: data.imageUrl,
        ...(data.id ? { productId: { $ne: data.id } } : {}),
      })
        .select('productId')
        .lean();
      if (existingProduct) {
        duplicateOfId = existingProduct.productId;
      } else {
        const existingDesign = await EventDesign.findOne({
          image: data.imageUrl,
          ...(data.id ? { designId: { $ne: data.id } } : {}),
        })
          .select('designId')
          .lean();
        if (existingDesign) {
          duplicateOfId = existingDesign.designId;
        }
      }
    }

    res.json({
      queries,
      pinterestUrls,
      isDuplicate: Boolean(duplicateOfId),
      duplicateOfId,
    });
  } catch (err) {
    next(err);
  }
});

adminRouter.patch('/orders/:id/return', async (req, res, next) => {
  try {
    const { decision } = z.object({ decision: z.enum(['APPROVED', 'REJECTED']) }).parse(req.body);
    const update: Record<string, unknown> = {
      'returnRequest.status': decision,
      'returnRequest.resolvedAt': new Date(),
    };
    if (decision === 'APPROVED') {
      update.status = 'REFUNDED';
    }
    const order = await Order.findByIdAndUpdate(req.params.id, { $set: update }, { new: true });
    if (!order) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    res.json(order);
  } catch (err) {
    next(err);
  }
});

adminRouter.get('/analytics', async (_req, res, next) => {
  try {
    const [orders, lowStockProducts, totalCustomers, impact] = await Promise.all([
      Order.find().lean(),
      Product.find({ stockQty: { $lte: 10 } }).select('productId name category stockQty priceInr').lean(),
      User.countDocuments({ role: 'CUSTOMER' }),
      getOrCreateImpactStats(),
    ]);

    const paidOrders = orders.filter((o) =>
      ['PAID', 'PROCESSING', 'SHIPPED', 'DELIVERED'].includes(o.status)
    );
    const totalRevenueInr = paidOrders.reduce((s, o) => s + (o.totalInr || 0), 0);

    const productSalesMap: Record<string, { name: string; qty: number; revenueInr: number }> = {};
    for (const o of paidOrders) {
      for (const item of o.items || []) {
        if (!productSalesMap[item.productId]) {
          productSalesMap[item.productId] = { name: item.name, qty: 0, revenueInr: 0 };
        }
        productSalesMap[item.productId].qty += item.quantity;
        productSalesMap[item.productId].revenueInr += item.unitPriceInr * item.quantity;
      }
    }
    const bestsellingProducts = Object.entries(productSalesMap)
      .map(([productId, val]) => ({ productId, ...val }))
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 5);

    res.json({
      totalRevenueInr,
      totalOrders: orders.length,
      paidOrdersCount: paidOrders.length,
      totalCustomers,
      lowStockProducts,
      bestsellingProducts,
      sustainability: impact,
    });
  } catch (err) {
    next(err);
  }
});

adminRouter.post('/event-designs', async (req, res, next) => {
  try {
    const schema = z.object({
      designId: z.string().min(2),
      category: z.string().min(2),
      name: z.string().min(2),
      priceRangeInr: z.string().default(''),
      estimatedPriceInr: z.number().int().nonnegative().default(0),
      collectionWeightKg: z.number().nonnegative().default(0),
      flowerTypes: z.array(z.string()).default([]),
      recycledMaterials: z.array(z.string()).default([]),
      colorTheme: z.string().default(''),
      style: z.string().default(''),
      eventSize: z.string().default(''),
      indoorOutdoor: z.string().default(''),
      description: z.string().default(''),
      image: z.string().default(''),
    });
    const data = schema.parse(req.body);
    const design = await EventDesign.create({ ...data, isIllustrativeConcept: true });
    res.status(201).json(design);
  } catch (err) {
    next(err);
  }
});

adminRouter.get('/enquiries', async (_req, res, next) => {
  try {
    const enquiries = await CustomerEnquiry.find().sort({ createdAt: -1 }).lean();
    res.json(enquiries);
  } catch (err) {
    next(err);
  }
});

adminRouter.get('/donations', async (_req, res, next) => {
  try {
    const donations = await FlowerDonationPickup.find().sort({ createdAt: -1 }).lean();
    res.json(donations);
  } catch (err) {
    next(err);
  }
});

adminRouter.patch('/donations/:id/status', async (req, res, next) => {
  try {
    const status = z.enum(['SCHEDULED', 'COLLECTED', 'CANCELLED']).parse(req.body.status);
    const updated = await FlowerDonationPickup.findByIdAndUpdate(
      req.params.id,
      { $set: { status } },
      { new: true }
    );
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

adminRouter.post('/portfolio', async (req, res, next) => {
  try {
    const schema = z.object({
      title: z.string().min(2),
      eventType: z.string().min(2),
      location: z.string().min(2),
      description: z.string().min(5),
      flowersReused: z.array(z.string()).default([]),
      wasteDivertedKg: z.number().nonnegative().default(0),
      beforeImageUrl: z.string().optional(),
      afterImageUrl: z.string().optional(),
      videoUrl: z.string().optional(),
      isVerifiedCompleted: z.boolean().default(true),
    });
    const project = await PortfolioProject.create(schema.parse(req.body));
    res.status(201).json(project);
  } catch (err) {
    next(err);
  }
});
