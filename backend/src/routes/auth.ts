import { Router, Request } from 'express';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { z } from 'zod';
import { AuthActivityLog, EventBooking, Order, Product, SavedAIDesign, User } from '../models/index.js';
import { requireAuth, signToken } from '../middleware/auth.js';
import { sendEmail } from '../services/emailService.js';

export const authRouter = Router();

const registerSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  password: z.string().min(8).max(128),
  phone: z.string().optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

function extractClientMeta(req: Request) {
  const forwarded = req.headers['x-forwarded-for'];
  const ipAddress =
    typeof forwarded === 'string'
      ? forwarded.split(',')[0].trim()
      : req.socket.remoteAddress || 'unknown';
  const userAgent = (req.headers['user-agent'] || 'unknown').slice(0, 240);
  return { ipAddress, userAgent };
}

authRouter.post('/register', async (req, res, next) => {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid registration input.', details: parsed.error.flatten() });
      return;
    }

    const { name, email, password, phone } = parsed.data;
    const normalizedEmail = email.toLowerCase().trim();

    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    const saltRounds = Number(process.env.BCRYPT_SALT_ROUNDS || 12);
    const passwordHash = await bcrypt.hash(password, saltRounds);
    const verificationToken = crypto.randomBytes(32).toString('hex');

    const user = await User.create({
      name,
      email: normalizedEmail,
      passwordHash,
      phone,
      role: 'CUSTOMER',
      emailVerified: false,
      verificationToken,
      lastLoginAt: new Date(),
    });

    const { ipAddress, userAgent } = extractClientMeta(req);
    await AuthActivityLog.create({
      userId: user._id,
      userName: user.name,
      email: user.email,
      role: user.role,
      eventType: 'REGISTER',
      ipAddress,
      userAgent,
    });

    const token = signToken({
      userId: String(user._id),
      email: user.email,
      role: user.role,
    });

    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
    const verifyLink = `${frontendUrl}/auth?verifyToken=${verificationToken}`;
    void sendEmail({
      to: user.email,
      subject: 'Verify your Bloom Cycle account email',
      text: `Namaste ${user.name},\n\nWelcome to Bloom Cycle! Please verify your email address by clicking the link below:\n\n${verifyLink}\n\nGiving Flowers a Second Life.\nBloom Cycle Team`,
    });

    res.status(201).json({
      token,
      user: {
        id: String(user._id),
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        emailVerified: user.emailVerified,
      },
    });
  } catch (err) {
    next(err);
  }
});

authRouter.post('/login', async (req, res, next) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid email or password format.' });
      return;
    }

    const normalizedEmail = parsed.data.email.toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail });
    const { ipAddress, userAgent } = extractClientMeta(req);

    if (!user || !(await bcrypt.compare(parsed.data.password, user.passwordHash))) {
      await AuthActivityLog.create({
        userId: user?._id,
        userName: user?.name,
        email: normalizedEmail,
        role: user?.role || 'UNKNOWN',
        eventType: 'FAILED_LOGIN',
        ipAddress,
        userAgent,
      });
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }

    user.lastLoginAt = new Date();
    await user.save();

    await AuthActivityLog.create({
      userId: user._id,
      userName: user.name,
      email: user.email,
      role: user.role,
      eventType: 'SIGN_IN',
      ipAddress,
      userAgent,
    });

    const token = signToken({
      userId: String(user._id),
      email: user.email,
      role: user.role,
    });

    res.json({
      token,
      user: {
        id: String(user._id),
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        emailVerified: user.emailVerified,
      },
    });
  } catch (err) {
    next(err);
  }
});

authRouter.post('/logout', requireAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.user!.userId);
    const { ipAddress, userAgent } = extractClientMeta(req);

    if (user) {
      user.lastLogoutAt = new Date();
      await user.save();

      await AuthActivityLog.create({
        userId: user._id,
        userName: user.name,
        email: user.email,
        role: user.role,
        eventType: 'SIGN_OUT',
        ipAddress,
        userAgent,
      });
    }

    res.json({ message: 'Signed out successfully.' });
  } catch (err) {
    next(err);
  }
});

authRouter.get('/me', requireAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.user!.userId)
      .select('name email phone role emailVerified addresses wishlist lastLoginAt lastLogoutAt createdAt')
      .lean();

    if (!user) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }

    const escapedEmail = user.email.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const emailRegex = new RegExp(`^${escapedEmail}$`, 'i');

    const [orders, bookings, savedDesigns, allProducts] = await Promise.all([
      Order.find({
        $or: [{ userId: req.user!.userId }, { shippingEmail: emailRegex }],
      })
        .sort({ createdAt: -1 })
        .limit(30)
        .lean(),
      EventBooking.find({
        $or: [{ userId: req.user!.userId }, { customerEmail: emailRegex }],
      })
        .sort({ createdAt: -1 })
        .limit(30)
        .lean(),
      SavedAIDesign.find({ userId: req.user!.userId }).sort({ createdAt: -1 }).limit(30).lean(),
      Product.find().select('productId reuseWeightKg').lean(),
    ]);

    const productWeightMap = new Map<string, number>(
      allProducts.map((p) => [p.productId, Number(p.reuseWeightKg) || 0])
    );

    const activeOrders = orders.filter(
      (o) => o.status !== 'CANCELLED' && o.status !== 'REFUNDED'
    );

    const rawReusedKg = activeOrders.reduce(
      (sum, o) =>
        sum +
        (o.items || []).reduce((s, i) => {
          const fallbackWeight = productWeightMap.get(i.productId) || 0.25;
          const unitWeight =
            Number(i.reuseWeightKg) > 0 ? Number(i.reuseWeightKg) : fallbackWeight;
          return s + unitWeight * (Number(i.quantity) || 1);
        }, 0),
      0
    );
    const personalReusedKg = Number(rawReusedKg.toFixed(2));

    const bookingCollectedKg = bookings
      .filter((b) => b.status !== 'REJECTED')
      .reduce((sum, b) => {
        const recorded = Number(b.collectionWeightKg) || 0;
        if (recorded > 0) return sum + recorded;
        if (b.status === 'CONFIRMED' || b.status === 'COMPLETED') {
          return sum + Math.max(5, Math.round((Number(b.guestCount) || 50) * 0.25));
        }
        return sum;
      }, 0);

    // Floral waste collected/diverted includes event collections plus ~1.4x raw petals diverted per kg of upcycled order products
    const personalCollectedKg = Number(
      (bookingCollectedKg + personalReusedKg * 1.4).toFixed(2)
    );

    const earnedPoints =
      activeOrders.reduce(
        (sum, o) => sum + Math.max(10, Math.floor((Number(o.totalInr) || 0) / 10)),
        0
      ) +
      bookings.filter((b) => b.status !== 'REJECTED').length * 100;

    const totalRedeemedPoints = activeOrders.reduce(
      (sum, o) => sum + (Number(o.pointsRedeemed) || 0),
      0
    );

    const rewardPoints = Math.max(0, earnedPoints - totalRedeemedPoints);

    res.json({
      user: {
        id: String(user._id),
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        emailVerified: user.emailVerified,
        addresses: user.addresses,
        wishlist: user.wishlist,
        createdAt: user.createdAt,
      },
      orders,
      bookings,
      savedDesigns,
      sustainability: {
        personalReusedKg: Math.round(personalReusedKg * 100) / 100,
        personalCollectedKg: Math.round(personalCollectedKg * 100) / 100,
        rewardPoints,
      },
    });
  } catch (err) {
    next(err);
  }
});

authRouter.post('/wishlist', requireAuth, async (req, res, next) => {
  try {
    const { productId } = z.object({ productId: z.string().min(1) }).parse(req.body);
    const user = await User.findById(req.user!.userId);
    if (!user) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }

    const exists = user.wishlist.includes(productId);
    user.wishlist = exists
      ? user.wishlist.filter((id) => id !== productId)
      : [...user.wishlist, productId];
    await user.save();

    res.json({ wishlist: user.wishlist });
  } catch (err) {
    next(err);
  }
});

authRouter.post('/addresses', requireAuth, async (req, res, next) => {
  try {
    const schema = z.object({
      label: z.string().min(1).max(40).default('Home'),
      fullName: z.string().min(2),
      phone: z.string().min(8),
      line1: z.string().min(4),
      line2: z.string().optional(),
      city: z.string().min(2),
      state: z.string().min(2),
      pincode: z.string().min(4),
      isDefault: z.boolean().default(false),
    });
    const addr = schema.parse(req.body);
    const user = await User.findById(req.user!.userId);
    if (!user) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }
    if (addr.isDefault) {
      user.addresses.forEach((a) => {
        a.isDefault = false;
      });
    }
    user.addresses.push(addr);
    await user.save();
    res.status(201).json({ addresses: user.addresses });
  } catch (err) {
    next(err);
  }
});

authRouter.delete('/addresses/:addressId', requireAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.user!.userId);
    if (!user) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }
    user.addresses = user.addresses.filter(
      (a) => String((a as unknown as { _id?: unknown })._id) !== req.params.addressId
    );
    await user.save();
    res.json({ addresses: user.addresses });
  } catch (err) {
    next(err);
  }
});

authRouter.post('/verify-email', async (req, res, next) => {
  try {
    const { token } = z.object({ token: z.string().min(10) }).parse(req.body);
    const user = await User.findOne({ verificationToken: token });
    if (!user) {
      res.status(400).json({ error: 'Invalid or expired verification link.' });
      return;
    }

    user.emailVerified = true;
    user.verificationToken = undefined;
    await user.save();

    res.json({ verified: true, email: user.email, message: 'Email verified successfully.' });
  } catch (err) {
    next(err);
  }
});

authRouter.post('/resend-verification', requireAuth, async (req, res, next) => {
  try {
    const user = await User.findById(req.user!.userId);
    if (!user) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }
    if (user.emailVerified) {
      res.json({ message: 'Email is already verified.' });
      return;
    }

    const verificationToken = crypto.randomBytes(32).toString('hex');
    user.verificationToken = verificationToken;
    await user.save();

    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
    const verifyLink = `${frontendUrl}/auth?verifyToken=${verificationToken}`;
    const sent = await sendEmail({
      to: user.email,
      subject: 'Verify your Bloom Cycle account email',
      text: `Namaste ${user.name},\n\nClick below to verify your email address:\n\n${verifyLink}\n\nBloom Cycle Team`,
    });

    res.json({ sent, message: sent ? 'Verification email sent.' : 'SMTP not configured.' });
  } catch (err) {
    next(err);
  }
});

authRouter.post('/request-password-reset', async (req, res, next) => {
  try {
    const { email } = z.object({ email: z.string().email() }).parse(req.body);
    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (user) {
      user.resetToken = crypto.randomBytes(32).toString('hex');
      user.resetTokenExpiresAt = new Date(Date.now() + 60 * 60 * 1000);
      await user.save();
    }
    res.json({
      message: 'If an account exists for this email, a password reset link has been queued.',
    });
  } catch (err) {
    next(err);
  }
});
