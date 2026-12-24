import { Router } from 'express';
import crypto from 'crypto';
import { z } from 'zod';
import { EventBooking, Order, PaymentWebhookEvent, Product, User } from '../models/index.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';
import { recordOrderReuseImpact } from '../services/impactService.js';
import { sendBusinessNotificationEmail } from '../services/emailService.js';

export const ordersRouter = Router();

const checkoutSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        name: z.string().min(1),
        quantity: z.number().int().positive(),
        unitPriceInr: z.number().int().positive(),
        reuseWeightKg: z.number().nonnegative().optional(),
        customization: z.string().optional(),
      })
    )
    .min(1),
  shippingAddress: z.object({
    fullName: z.string().min(2),
    email: z.string().email(),
    phone: z.string().min(8),
    addressLine1: z.string().min(4),
    city: z.string().min(2),
    state: z.string().min(2),
    pincode: z.string().min(5),
    sameBilling: z.boolean().default(true),
    billingAddress: z.string().optional(),
  }),
  discountCode: z.string().nullable().optional(),
  pointsToRedeem: z.number().int().nonnegative().optional(),
  subtotalInr: z.number().int().nonnegative(),
  deliveryInr: z.number().int().nonnegative(),
  totalInr: z.number().int().positive(),
  paymentMethod: z.enum(['GPAY', 'PHONEPE', 'PAYTM', 'RAZORPAY', 'COD']).default('GPAY'),
});

/**
 * Creates an order strictly in PENDING_PAYMENT state.
 * Never simulates payment success.
 */
ordersRouter.post('/checkout', optionalAuth, async (req, res, next) => {
  try {
    const parsed = checkoutSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid checkout payload.', details: parsed.error.flatten() });
      return;
    }

    const {
      items,
      shippingAddress,
      discountCode,
      pointsToRedeem = 0,
      subtotalInr,
      deliveryInr,
      totalInr,
      paymentMethod,
    } = parsed.data;
    const discountInr = Math.max(0, subtotalInr + deliveryInr - totalInr);

    let verifiedPointsRedeemed = 0;
    if (pointsToRedeem > 0 && req.user?.userId) {
      const userDoc = await User.findById(req.user.userId).select('email').lean();
      if (userDoc) {
        const escapedEmail = userDoc.email.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const emailRegex = new RegExp(`^${escapedEmail}$`, 'i');
        const [userOrders, userBookings] = await Promise.all([
          Order.find({
            $or: [{ userId: req.user.userId }, { shippingEmail: emailRegex }],
          }).lean(),
          EventBooking.find({
            $or: [{ userId: req.user.userId }, { customerEmail: emailRegex }],
          }).lean(),
        ]);
        const activeOrders = userOrders.filter(
          (o) => o.status !== 'CANCELLED' && o.status !== 'REFUNDED'
        );
        const earned =
          activeOrders.reduce(
            (sum, o) => sum + Math.max(10, Math.floor((Number(o.totalInr) || 0) / 10)),
            0
          ) +
          userBookings.filter((b) => b.status !== 'REJECTED').length * 100;
        const alreadyRedeemed = activeOrders.reduce(
          (sum, o) => sum + (Number(o.pointsRedeemed) || 0),
          0
        );
        const availablePoints = Math.max(0, earned - alreadyRedeemed);
        const maxAllowedDiscountRupees = Math.floor(subtotalInr * 0.25);
        const redeemableRupees = Math.min(
          Math.floor(pointsToRedeem / 10),
          Math.floor(availablePoints / 10),
          maxAllowedDiscountRupees
        );
        verifiedPointsRedeemed = redeemableRupees * 10;
      }
    }

    // Enrich items with configured reuseWeightKg from Product collection where available
    const enrichedItems = await Promise.all(
      items.map(async (item) => {
        const productDoc = await Product.findOne({ productId: item.productId }).lean();
        return {
          ...item,
          reuseWeightKg:
            productDoc && typeof productDoc.reuseWeightKg === 'number' && productDoc.reuseWeightKg > 0
              ? productDoc.reuseWeightKg
              : Number(item.reuseWeightKg) > 0
              ? Number(item.reuseWeightKg)
              : 0.25,
        };
      })
    );

    const shippingStr = `${shippingAddress.addressLine1}, ${shippingAddress.city}, ${shippingAddress.state} - ${shippingAddress.pincode}`;
    const billingStr = shippingAddress.sameBilling
      ? shippingStr
      : shippingAddress.billingAddress || shippingStr;

    let razorpayOrderId: string | undefined;
    const rzpKeyId = process.env.RAZORPAY_KEY_ID;
    const rzpKeySecret = process.env.RAZORPAY_KEY_SECRET;

    if (paymentMethod !== 'COD' && rzpKeyId && rzpKeySecret) {
      const auth = Buffer.from(`${rzpKeyId}:${rzpKeySecret}`).toString('base64');
      const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: {
          Authorization: `Basic ${auth}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: totalInr * 100,
          currency: 'INR',
          receipt: `bc_${Date.now()}`,
        }),
      });
      if (!rzpRes.ok) {
        res.status(502).json({ error: 'Failed to create Razorpay payment order.' });
        return;
      }
      const rzpOrder = (await rzpRes.json()) as { id: string };
      razorpayOrderId = rzpOrder.id;
    }

    const order = await Order.create({
      userId: req.user?.userId || undefined,
      status: paymentMethod === 'COD' ? 'PROCESSING' : 'PENDING_PAYMENT',
      items: enrichedItems,
      subtotalInr,
      discountInr,
      deliveryInr,
      totalInr,
      discountCode: discountCode || undefined,
      pointsRedeemed: verifiedPointsRedeemed,
      shippingName: shippingAddress.fullName,
      shippingEmail: shippingAddress.email.trim().toLowerCase(),
      shippingPhone: shippingAddress.phone,
      shippingAddress: shippingStr,
      billingAddress: billingStr,
      payment: {
        provider: paymentMethod === 'COD' ? 'CASH_ON_DELIVERY' : `RAZORPAY_${paymentMethod}`,
        razorpayOrderId,
        amountInr: totalInr,
        status: 'CREATED',
      },
      impactRecorded: false,
    });

    const itemLines = enrichedItems
      .map(
        (i) =>
          `- ${i.name} x ${i.quantity} (₹${i.unitPriceInr * i.quantity})${i.customization ? ` [${i.customization}]` : ''}`
      )
      .join('\n');

    void sendBusinessNotificationEmail({
      subject: `[Bloom Cycle New Order] #${String(order._id).slice(-6).toUpperCase()} — ₹${totalInr}`,
      replyTo: shippingAddress.email,
      text: `New Order Placed (Status: ${order.status})\n\nOrder ID: ${String(order._id)}\nCustomer: ${shippingAddress.fullName}\nEmail: ${shippingAddress.email}\nPhone: ${shippingAddress.phone}\nShipping Address: ${shippingStr}\n\nItems Ordered:\n${itemLines}\n\nTotal Payable: ₹${totalInr}`,
    });

    const adminWhatsapp = (process.env.BUSINESS_WHATSAPP_NUMBER || '919686331480').replace(/[^\d]/g, '');
    const waText = encodeURIComponent(
      `New Bloom Cycle Order #${String(order._id).slice(-6).toUpperCase()}\nCustomer: ${shippingAddress.fullName} (${shippingAddress.phone})\nPayment: ${paymentMethod}\nTotal: ₹${totalInr}\nItems:\n${itemLines}\nAddress: ${shippingStr}`
    );
    const whatsappNotifyUrl = `https://wa.me/${adminWhatsapp}?text=${waText}`;

    res.status(201).json({
      orderId: String(order._id),
      status: order.status,
      paymentMethod,
      razorpayOrderId: razorpayOrderId || null,
      razorpayKeyId: paymentMethod === 'COD' ? null : rzpKeyId || null,
      whatsappNotifyUrl,
      message:
        paymentMethod === 'COD'
          ? 'Cash on Delivery order placed! Pay in cash or UPI upon delivery.'
          : razorpayOrderId
          ? 'Order created in PENDING_PAYMENT. Complete payment via Razorpay Checkout.'
          : 'Order saved in PENDING_PAYMENT. Configure RAZORPAY_KEY_ID & RAZORPAY_KEY_SECRET to initiate live payment.',
    });
  } catch (err) {
    next(err);
  }
});

/**
 * Verifies Razorpay Checkout signature on the backend and automatically records
 * flower waste reused & products made (idempotently).
 */
ordersRouter.post('/verify-payment', optionalAuth, async (req, res, next) => {
  try {
    const schema = z.object({
      orderId: z.string().min(1),
      razorpay_order_id: z.string().min(1),
      razorpay_payment_id: z.string().min(1),
      razorpay_signature: z.string().min(1),
    });

    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid payment verification payload.' });
      return;
    }

    const secret = process.env.RAZORPAY_KEY_SECRET;
    if (!secret) {
      res.status(503).json({ error: 'Payment gateway credentials are not configured on server.' });
      return;
    }

    const { orderId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = parsed.data;
    const expectedSig = crypto
      .createHmac('sha256', secret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest('hex');

    if (expectedSig !== razorpay_signature) {
      await Order.findByIdAndUpdate(orderId, {
        $set: { 'payment.status': 'FAILED' },
      }).catch(() => {});
      res.status(400).json({ error: 'Payment signature verification failed.' });
      return;
    }

    const order = await Order.findByIdAndUpdate(
      orderId,
      {
        $set: {
          status: 'PAID',
          'payment.status': 'VERIFIED',
          'payment.razorpayOrderId': razorpay_order_id,
          'payment.razorpayPaymentId': razorpay_payment_id,
          'payment.razorpaySignature': razorpay_signature,
          'payment.verifiedAt': new Date(),
        },
      },
      { new: true }
    );

    if (!order) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }

    // Automatically & idempotently record flower waste reused from verified product purchase
    const impactResult = await recordOrderReuseImpact({
      orderId: String(order._id),
      paymentEventId: razorpay_payment_id,
      actorId: req.user?.userId || 'RAZORPAY_CHECKOUT',
    });

    const paidLines = (order.items || [])
      .map((i) => `- ${i.name} x ${i.quantity} (₹${i.unitPriceInr * i.quantity})`)
      .join('\n');

    void sendBusinessNotificationEmail({
      subject: `[Bloom Cycle PAYMENT VERIFIED] #${String(order._id).slice(-6).toUpperCase()} — ₹${order.totalInr}`,
      replyTo: order.shippingEmail,
      text: `Payment Verified via Razorpay!\n\nOrder ID: ${String(order._id)}\nRazorpay Payment ID: ${razorpay_payment_id}\nCustomer: ${order.shippingName}\nEmail: ${order.shippingEmail}\nPhone: ${order.shippingPhone}\nShipping Address: ${order.shippingAddress}\n\nItems:\n${paidLines}\n\nTotal Paid: ₹${order.totalInr}`,
    });

    res.json({
      verified: true,
      orderId: String(order._id),
      status: 'PAID',
      impactApplied: impactResult.applied,
    });
  } catch (err) {
    next(err);
  }
});

/**
 * Razorpay Webhook endpoint with HMAC signature verification and duplicate-event protection.
 */
ordersRouter.post('/webhook/razorpay', async (req, res, next) => {
  try {
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
    const signature = req.headers['x-razorpay-signature'] as string | undefined;

    if (!webhookSecret || !signature) {
      res.status(400).json({ error: 'Missing webhook configuration or signature.' });
      return;
    }

    const bodyStr = JSON.stringify(req.body);
    const expected = crypto.createHmac('sha256', webhookSecret).update(bodyStr).digest('hex');

    if (expected !== signature) {
      res.status(400).json({ error: 'Invalid webhook signature.' });
      return;
    }

    const eventType = req.body?.event as string;
    const paymentEntity = req.body?.payload?.payment?.entity;
    const rzpOrderId = paymentEntity?.order_id as string | undefined;
    const rzpPaymentId = paymentEntity?.id as string | undefined;
    const eventId =
      (req.headers['x-razorpay-event-id'] as string | undefined) ||
      `${eventType}:${rzpPaymentId || rzpOrderId || Date.now()}`;

    // Idempotency check for duplicate webhooks
    const alreadyProcessed = await PaymentWebhookEvent.findOne({ eventId });
    if (alreadyProcessed) {
      res.json({ received: true, duplicate: true });
      return;
    }

    await PaymentWebhookEvent.create({
      eventId,
      eventType: eventType || 'unknown',
      razorpayOrderId: rzpOrderId,
    });

    if (eventType === 'payment.captured' && rzpOrderId) {
      const order = await Order.findOneAndUpdate(
        { 'payment.razorpayOrderId': rzpOrderId },
        {
          $set: {
            status: 'PAID',
            'payment.status': 'VERIFIED',
            'payment.razorpayPaymentId': rzpPaymentId,
            'payment.verifiedAt': new Date(),
          },
        },
        { new: true }
      );

      if (order) {
        await recordOrderReuseImpact({
          orderId: String(order._id),
          paymentEventId: eventId,
          actorId: 'RAZORPAY_WEBHOOK',
        });
      }
    }

    res.json({ received: true });
  } catch (err) {
    next(err);
  }
});

ordersRouter.post('/:id/upi-status', optionalAuth, async (req, res, next) => {
  try {
    const bodySchema = z.object({
      action: z.enum(['CHECK', 'ABANDON']).optional(),
      outcome: z.enum(['PAID', 'FAILED']).optional(),
    });
    const parsed = bodySchema.parse(req.body || {});
    const action =
      parsed.action || (parsed.outcome === 'FAILED' ? 'ABANDON' : 'CHECK');

    const order = await Order.findById(req.params.id);
    if (!order) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }

    if (action === 'ABANDON') {
      if (order.status === 'PENDING_PAYMENT') {
        order.status = 'CANCELLED';
        order.payment.status = 'FAILED';
        await order.save();
      }
      res.json({
        verified: false,
        orderId: String(order._id),
        status: order.status,
        paymentStatus: 'FAILED',
        message: 'Payment expired or was abandoned. Order remains unpaid.',
      });
      return;
    }

    // Already verified by Razorpay checkout or webhook
    if (order.status === 'PAID' && order.payment?.status === 'VERIFIED') {
      res.json({
        verified: true,
        orderId: String(order._id),
        status: order.status,
        paymentStatus: 'PAID',
        message: 'Payment confirmed.',
      });
      return;
    }

    // Query Razorpay Payments API if Razorpay order & credentials exist
    const rzpOrderId = order.payment?.razorpayOrderId;
    const rzpKeyId = process.env.RAZORPAY_KEY_ID;
    const rzpKeySecret = process.env.RAZORPAY_KEY_SECRET;

    if (rzpOrderId && rzpKeyId && rzpKeySecret) {
      const auth = Buffer.from(`${rzpKeyId}:${rzpKeySecret}`).toString('base64');
      const rzpRes = await fetch(
        `https://api.razorpay.com/v1/orders/${encodeURIComponent(rzpOrderId)}/payments`,
        {
          headers: { Authorization: `Basic ${auth}` },
        }
      );

      if (!rzpRes.ok) {
        res.json({
          verified: false,
          orderId: String(order._id),
          status: order.status,
          paymentStatus: 'PENDING',
          message: 'Unable to confirm payment status with provider yet. Order remains unpaid.',
        });
        return;
      }

      const rzpData = (await rzpRes.json()) as {
        items?: Array<{ id: string; status: string; error_description?: string }>;
      };
      const payments = Array.isArray(rzpData.items) ? rzpData.items : [];
      const captured = payments.find(
        (p) => p.status === 'captured' || p.status === 'authorized'
      );

      if (captured) {
        order.status = 'PAID';
        order.payment.status = 'VERIFIED';
        order.payment.razorpayPaymentId = captured.id;
        order.payment.verifiedAt = new Date();
        await order.save();

        await recordOrderReuseImpact({
          orderId: String(order._id),
          paymentEventId: captured.id,
          actorId: req.user?.userId || 'RAZORPAY_STATUS_CHECK',
        });

        const itemsSummary = (order.items || [])
          .map((i) => `- ${i.name} x ${i.quantity} (₹${i.unitPriceInr * i.quantity})`)
          .join('\n');

        void sendBusinessNotificationEmail({
          subject: `[Bloom Cycle Order Confirmed] #${String(order._id).slice(-6).toUpperCase()} — PAID (₹${order.totalInr})`,
          replyTo: order.shippingEmail,
          text: `Payment Verified with Provider (Status: PAID)\n\nOrder ID: ${String(order._id)}\nPayment ID: ${captured.id}\nCustomer: ${order.shippingName}\nEmail: ${order.shippingEmail}\nPhone: ${order.shippingPhone}\n\nItems:\n${itemsSummary}\n\nTotal Paid: ₹${order.totalInr}`,
        });

        res.json({
          verified: true,
          orderId: String(order._id),
          status: 'PAID',
          paymentStatus: 'PAID',
          message: 'Payment confirmed by Razorpay! Your order is now paid.',
        });
        return;
      }

      const failed = payments.find((p) => p.status === 'failed');
      if (failed) {
        order.payment.status = 'FAILED';
        await order.save();
        res.json({
          verified: false,
          orderId: String(order._id),
          status: order.status,
          paymentStatus: 'FAILED',
          message:
            failed.error_description ||
            'Payment failed at the payment provider. Order remains unpaid.',
        });
        return;
      }

      res.json({
        verified: false,
        orderId: String(order._id),
        status: order.status,
        paymentStatus: 'PENDING',
        message:
          'Payment is still pending confirmation from the payment provider. Order remains unpaid.',
      });
      return;
    }

    // Without a payment gateway confirmation, never mark an order as PAID or DELIVERED
    res.json({
      verified: false,
      orderId: String(order._id),
      status: order.status,
      paymentStatus: 'UNCONFIRMED',
      message:
        'Payment is unconfirmed. Your order remains unpaid (PENDING_PAYMENT) until verified by the payment provider.',
    });
  } catch (err) {
    next(err);
  }
});

ordersRouter.get('/my-orders', requireAuth, async (req, res, next) => {
  try {
    const orders = await Order.find({ userId: req.user!.userId }).sort({ createdAt: -1 }).lean();
    res.json(orders);
  } catch (err) {
    next(err);
  }
});

ordersRouter.post('/:id/return-request', requireAuth, async (req, res, next) => {
  try {
    const { reason } = z.object({ reason: z.string().min(5).max(500) }).parse(req.body);
    const order = await Order.findOne({ _id: req.params.id, userId: req.user!.userId });
    if (!order) {
      res.status(404).json({ error: 'Order not found for this account.' });
      return;
    }

    order.returnRequest = {
      reason,
      status: 'REQUESTED',
      requestedAt: new Date(),
    };
    await order.save();
    res.json({ order });
  } catch (err) {
    next(err);
  }
});
