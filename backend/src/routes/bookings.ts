import { Router } from 'express';
import { z } from 'zod';
import { CustomerEnquiry, EventBooking, EventDesign, FlowerDonationPickup } from '../models/index.js';
import { optionalAuth } from '../middleware/auth.js';
import { recordEventCollectionImpact } from '../services/impactService.js';
import { sendBusinessNotificationEmail } from '../services/emailService.js';

export const bookingsRouter = Router();
export const enquiriesRouter = Router();

const bookingSchema = z.object({
  customerName: z.string().min(2),
  customerEmail: z.string().email(),
  customerPhone: z.string().min(8),
  eventCategory: z.string().min(2),
  designId: z.string().optional(),
  designName: z.string().optional(),
  eventDate: z.string(),
  location: z.string().min(2),
  guestCount: z.number().int().positive(),
  budgetInr: z.number().int().positive(),
  collectionWeightKg: z.number().nonnegative().optional(),
  customizationNotes: z.string().optional(),
  referenceImageUrl: z.string().optional(),
});

/**
 * Places an event decoration booking/quotation request and automatically records
 * configured flower waste collected (idempotently).
 */
bookingsRouter.post('/', optionalAuth, async (req, res, next) => {
  try {
    const parsed = bookingSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid booking request.', details: parsed.error.flatten() });
      return;
    }

    const data = parsed.data;
    let configuredCollectionKg = Number(data.collectionWeightKg) || 0;

    if (data.designId) {
      const designDoc = await EventDesign.findOne({ designId: data.designId }).lean();
      if (designDoc && typeof designDoc.collectionWeightKg === 'number') {
        configuredCollectionKg = designDoc.collectionWeightKg;
      }
    }

    const booking = await EventBooking.create({
      userId: req.user?.userId || undefined,
      customerName: data.customerName,
      customerEmail: data.customerEmail,
      customerPhone: data.customerPhone,
      eventCategory: data.eventCategory,
      designId: data.designId || undefined,
      designName: data.designName || undefined,
      eventDate: new Date(data.eventDate),
      location: data.location,
      guestCount: data.guestCount,
      budgetInr: data.budgetInr,
      collectionWeightKg: configuredCollectionKg,
      customizationNotes: data.customizationNotes || undefined,
      referenceImageUrl: data.referenceImageUrl || undefined,
      status: 'REQUESTED',
      impactRecorded: false,
    });

    // Automatically & idempotently increase flower waste collected when event order is placed
    const impactResult = await recordEventCollectionImpact({
      bookingId: String(booking._id),
      collectionWeightKg: configuredCollectionKg,
      eventCategory: data.eventCategory,
      actorId: req.user?.userId || 'EVENT_BOOKING',
    });

    void sendBusinessNotificationEmail({
      subject: `[Bloom Cycle Event Request] ${data.eventCategory} — ${data.customerName}`,
      replyTo: data.customerEmail,
      text: `New Event Decoration / Bulk Order Request\n\nBooking ID: ${String(booking._id)}\nCustomer: ${data.customerName}\nEmail: ${data.customerEmail}\nPhone: ${data.customerPhone}\nCategory: ${data.eventCategory}\nPackage/Design: ${data.designName || data.designId || 'Custom'}\nEvent Date: ${data.eventDate}\nLocation: ${data.location}\nGuest Count: ${data.guestCount}\nBudget: ₹${data.budgetInr}\nNotes: ${data.customizationNotes || 'None'}`,
    });

    res.status(201).json({
      bookingId: String(booking._id),
      status: booking.status,
      collectionWeightKg: configuredCollectionKg,
      impactApplied: impactResult.applied,
      message: 'Event decoration request submitted successfully.',
    });
  } catch (err) {
    next(err);
  }
});

const enquirySchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  subject: z.string().min(2),
  message: z.string().min(5),
});

enquiriesRouter.post('/', async (req, res, next) => {
  try {
    const parsed = enquirySchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid enquiry fields.' });
      return;
    }

    const enquiry = await CustomerEnquiry.create(parsed.data);
    const targetEmail = process.env.BUSINESS_EMAIL || 'kruthikd836@gmail.com';
    const emailSent = await sendBusinessNotificationEmail({
      subject: `[Bloom Cycle Query] ${parsed.data.subject}`,
      replyTo: parsed.data.email,
      text: `Customer Name: ${parsed.data.name}\nCustomer Email: ${parsed.data.email}\n\nMessage:\n${parsed.data.message}`,
    });

    res.status(201).json({
      id: String(enquiry._id),
      emailSent,
      targetEmail,
      message: emailSent
        ? `Enquiry sent directly to ${targetEmail}.`
        : 'Enquiry saved. Configure SMTP_USER & SMTP_PASS (or EMAIL_SERVICE_API_KEY) for automatic server email delivery.',
    });
  } catch (err) {
    next(err);
  }
});

const donationPickupSchema = z.object({
  donorName: z.string().min(2),
  donorType: z.enum(['Temple', 'Wedding Hall', 'Family / Home', 'Community / Corporate']),
  phone: z.string().min(8),
  email: z.string().email(),
  pickupAddress: z.string().min(8),
  pickupDate: z.string().min(4),
  estimatedWeightKg: z.number().positive(),
  flowerTypes: z.string().optional(),
});

bookingsRouter.post('/donate-flowers', optionalAuth, async (req, res, next) => {
  try {
    const parsed = donationPickupSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid flower donation pickup details.' });
      return;
    }

    const d = parsed.data;
    const rewardPointsEarned = Math.max(50, Math.round(d.estimatedWeightKg * 10));
    const couponCode = 'BLOOMDONOR10';

    const pickup = await FlowerDonationPickup.create({
      userId: req.user?.userId || undefined,
      donorName: d.donorName,
      donorType: d.donorType,
      phone: d.phone,
      email: d.email,
      pickupAddress: d.pickupAddress,
      pickupDate: new Date(d.pickupDate),
      estimatedWeightKg: d.estimatedWeightKg,
      flowerTypes: d.flowerTypes || 'Mixed Temple / Event Flowers',
      couponCode,
      rewardPointsEarned,
      status: 'SCHEDULED',
    });

    void sendBusinessNotificationEmail({
      subject: `[Bloom Cycle Flower Pickup] ${d.donorType}: ${d.donorName} (${d.estimatedWeightKg} kg)`,
      replyTo: d.email,
      text: `New "Donate Your Flowers" Pickup Scheduled\n\nPickup ID: ${String(pickup._id)}\nDonor: ${d.donorName} (${d.donorType})\nPhone: ${d.phone}\nEmail: ${d.email}\nPickup Address: ${d.pickupAddress}\nPickup Date: ${d.pickupDate}\nEstimated Weight: ${d.estimatedWeightKg} kg\nFlowers: ${d.flowerTypes || 'Mixed'}\nReward Points Awarded: ${rewardPointsEarned}`,
    });

    res.status(201).json({
      pickupId: String(pickup._id),
      couponCode,
      rewardPointsEarned,
      status: pickup.status,
      message: 'Flower waste pickup scheduled! Thank you for giving flowers a second life.',
    });
  } catch (err) {
    next(err);
  }
});
