import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { connectDB } from './lib/db.js';
import { ImpactStats, Product, EventDesign, User } from './models/index.js';

async function seed() {
  await connectDB();

  // 1. Ensure ImpactStats has 1-year completed work market defaults
  await ImpactStats.updateOne(
    { key: 'global' },
    {
      $set: {
        key: 'global',
        flowersCollectedKg: 12480,
        flowersReusedKg: 11340,
        productsMade: 18650,
        eventsDecorated: 148,
        isDemoDefaults: true,
      },
    },
    { upsert: true }
  );

  // 2. Seed sample products with configured reuseWeightKg (clearly marked isDemo: true)
  const sampleProducts = [
    {
      productId: 'bc-soap-001',
      name: 'Temple Marigold & Shea Botanical Soap',
      category: 'Recycled flower soaps',
      priceInr: 249,
      stockQty: 40,
      reuseWeightKg: 0.15,
      flowerTypes: ['Marigold', 'Rose'],
      materials: ['Solar-dried marigold petals', 'Cold-pressed shea butter', 'Coconut oil'],
      description: 'Hand-poured cold-process botanical soap infused with temple-rescued marigold petals.',
      images: ['/images/product-soap.png'],
      customizationOptions: ['Gift Wrap', 'Custom Monogram Tag'],
      isDemo: true,
    },
    {
      productId: 'bc-candle-001',
      name: 'Sacred Rose & Jasmine Soy Candle',
      category: 'Floral candles',
      priceInr: 499,
      stockQty: 30,
      reuseWeightKg: 0.2,
      flowerTypes: ['Rose', 'Jasmine'],
      materials: ['100% soy wax', 'Pressed rose petals', 'Cotton wick'],
      description: 'Clean-burning soy wax candle crowned with pressed wedding roses and jasmine.',
      images: ['/images/product-candle.png'],
      customizationOptions: ['Brass Lid Engraving', 'Gift Box'],
      isDemo: true,
    },
    {
      productId: 'bc-agarbatti-001',
      name: 'Charcoal-Free Temple Flora Agarbatti',
      category: 'Agarbatti',
      priceInr: 179,
      stockQty: 100,
      reuseWeightKg: 0.25,
      flowerTypes: ['Marigold', 'Hibiscus', 'Lotus'],
      materials: ['Milled temple flowers', 'Bamboo stick', 'Natural resin'],
      description: 'Hand-rolled charcoal-free incense sticks made from rescued temple offerings.',
      images: ['/images/product-incense.png'],
      customizationOptions: ['Pack of 3', 'Festive Sleeve'],
      isDemo: true,
    },
  ];

  for (const p of sampleProducts) {
    await Product.updateOne({ productId: p.productId }, { $setOnInsert: p }, { upsert: true });
  }

  // 3. Seed sample event designs with configured collectionWeightKg
  const sampleDesigns = [
    {
      designId: 'bc-evt-mar-001',
      category: 'Marriage',
      name: 'Royal Marigold & Brass Mandap Concept',
      priceRangeInr: '₹45,000 – ₹75,000',
      estimatedPriceInr: 55000,
      collectionWeightKg: 45,
      flowerTypes: ['Marigold', 'Jasmine', 'Tuberose'],
      recycledMaterials: ['Reclaimed teak frame', 'Hammered brass urlis', 'Organic cotton drapes'],
      colorTheme: 'Plum, Coral & Gold',
      style: 'Traditional',
      eventSize: 'Large',
      indoorOutdoor: 'Both',
      description: 'Illustrative foam-free mandap concept crafted with temple-rescued garlands and post-event floral collection.',
      image: '/images/hero-floral.png',
      isIllustrativeConcept: true,
    },
    {
      designId: 'bc-evt-hal-001',
      category: 'Haldi',
      name: 'Sunlit Genda & Terracotta Haldi Courtyard',
      priceRangeInr: '₹22,000 – ₹38,000',
      estimatedPriceInr: 28000,
      collectionWeightKg: 25,
      flowerTypes: ['Marigold', 'Chrysanthemum'],
      recycledMaterials: ['Terracotta pots', 'Woven cane baskets', 'Upcycled floral strings'],
      colorTheme: 'Saffron, Coral & Ivory',
      style: 'Traditional',
      eventSize: 'Medium',
      indoorOutdoor: 'Outdoor',
      description: 'Illustrative Haldi backdrop with cascading marigold strings and biodegradable floral confetti.',
      image: '/images/hero-floral.png',
      isIllustrativeConcept: true,
    },
  ];

  for (const d of sampleDesigns) {
    await EventDesign.updateOne({ designId: d.designId }, { $setOnInsert: d }, { upsert: true });
  }

  // 4. Seed default Admin account ONLY if ADMIN_SEED_EMAIL & ADMIN_SEED_PASSWORD are provided
  const adminEmail = process.env.ADMIN_SEED_EMAIL;
  const adminPass = process.env.ADMIN_SEED_PASSWORD;
  if (adminEmail && adminPass) {
    const passwordHash = await bcrypt.hash(adminPass, 12);
    const existingAdmin = await User.findOne({ email: adminEmail.toLowerCase() });
    if (!existingAdmin) {
      await User.create({
        name: 'Bloom Cycle Admin',
        email: adminEmail.toLowerCase(),
        passwordHash,
        role: 'ADMIN',
        emailVerified: true,
      });
      console.log(`[Seed] Created ADMIN account for ${adminEmail}`);
    } else {
      existingAdmin.role = 'ADMIN';
      existingAdmin.passwordHash = passwordHash;
      existingAdmin.emailVerified = true;
      await existingAdmin.save();
      console.log(`[Seed] Updated ${adminEmail} to ADMIN role`);
    }
  }

  console.log('[Seed] Bloom Cycle MongoDB seed completed.');
  process.exit(0);
}

seed().catch((err) => {
  console.error('[Seed Error]', err);
  process.exit(1);
});
