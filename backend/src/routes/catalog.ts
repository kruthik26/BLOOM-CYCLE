import { Router } from 'express';
import { EventDesign, ImpactAuditLog, Order, PortfolioProject, Product, SiteStats } from '../models/index.js';
import { getOrCreateImpactStats } from '../services/impactService.js';

export const catalogRouter = Router();

catalogRouter.post('/track-visit', async (_req, res) => {
  try {
    const doc = await SiteStats.findOneAndUpdate(
      { key: 'global' },
      { $inc: { totalVisits: 1 } },
      { upsert: true, new: true }
    ).lean();
    res.json({ totalVisits: doc?.totalVisits || 1 });
  } catch {
    res.json({ totalVisits: 0 });
  }
});

const COMPLEMENTARY_PRODUCT_CATEGORIES: Record<string, string[]> = {
  Agarbatti: ['Dhoop Sticks', 'Home Decor', 'Gift Hampers', 'Floral Candles'],
  'Dhoop Sticks': ['Agarbatti', 'Home Decor', 'Floral Candles', 'Gift Hampers'],
  'Floral Candles': ['Home Decor', 'Floral Photo Frames', 'Recycled Flower Soaps', 'Gift Hampers'],
  'Recycled Flower Soaps': ['Gift Hampers', 'Floral Candles', 'Decorative Bottles', 'Floral Perfume Products'],
  'Floral Perfume Products': ['Recycled Flower Soaps', 'Floral Candles', 'Gift Hampers', 'Decorative Bottles'],
  'Decorative Bottles': ['Home Decor', 'Floral Photo Frames', 'Floral Candles', 'Gift Hampers'],
  'Floral Photo Frames': ['Home Decor', 'Gift Hampers', 'Floral Candles', 'Decorative Bottles'],
  'Home Decor': ['Floral Photo Frames', 'Decorative Bottles', 'Floral Candles', 'Gift Hampers'],
  'Gift Hampers': ['Recycled Flower Soaps', 'Floral Candles', 'Agarbatti', 'Floral Photo Frames'],
};

const EVENT_COMPLEMENTARY_CATEGORIES: Record<string, string[]> = {
  Marriage: ['Gift Hampers', 'Floral Photo Frames', 'Floral Candles', 'Decorative Bottles'],
  Reception: ['Gift Hampers', 'Floral Photo Frames', 'Floral Candles', 'Decorative Bottles'],
  Engagement: ['Gift Hampers', 'Floral Photo Frames', 'Floral Candles', 'Floral Perfume Products'],
  Haldi: ['Recycled Flower Soaps', 'Gift Hampers', 'Floral Candles', 'Floral Photo Frames'],
  Birthday: ['Gift Hampers', 'Floral Photo Frames', 'Decorative Bottles', 'Floral Candles'],
  Housewarming: ['Agarbatti', 'Dhoop Sticks', 'Home Decor', 'Floral Candles', 'Floral Photo Frames'],
  'Baby Shower': ['Recycled Flower Soaps', 'Gift Hampers', 'Floral Photo Frames', 'Floral Candles'],
  'Naming Ceremony': ['Gift Hampers', 'Floral Photo Frames', 'Recycled Flower Soaps', 'Agarbatti'],
  'Ganapathi Decoration': ['Agarbatti', 'Dhoop Sticks', 'Home Decor', 'Floral Candles', 'Floral Photo Frames'],
  'Temple Decoration': ['Agarbatti', 'Dhoop Sticks', 'Home Decor', 'Floral Candles'],
  'Corporate Events': ['Gift Hampers', 'Floral Candles', 'Home Decor', 'Decorative Bottles'],
  'Customized Events': ['Gift Hampers', 'Floral Photo Frames', 'Floral Candles', 'Home Decor'],
};

function shuffleItems<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

catalogRouter.get('/recommendations', async (req, res, next) => {
  try {
    const productId = typeof req.query.productId === 'string' ? req.query.productId.trim() : '';
    const categoryQuery = typeof req.query.category === 'string' ? req.query.category.trim() : '';
    const eventCategory = typeof req.query.eventCategory === 'string' ? req.query.eventCategory.trim() : '';
    const limit = Math.min(8, Math.max(1, Number(req.query.limit) || 4));

    if (eventCategory) {
      const targetCats = EVENT_COMPLEMENTARY_CATEGORIES[eventCategory] || [
        'Gift Hampers',
        'Floral Photo Frames',
        'Floral Candles',
        'Home Decor',
      ];
      const [matchingDesigns, matchingProducts] = await Promise.all([
        EventDesign.find({ category: eventCategory }).lean(),
        Product.find({ category: { $in: targetCats }, isAvailable: true }).lean(),
      ]);

      const uniqueDesigns = Array.from(
        new Map(matchingDesigns.map((d) => [d.designId, d])).values()
      );
      const uniqueProducts = Array.from(
        new Map(matchingProducts.map((p) => [p.productId, p])).values()
      );

      res.json({
        youMayAlsoLike: [],
        frequentlyViewedTogether: [],
        eventDesigns: shuffleItems(uniqueDesigns).slice(0, limit),
        complementaryProducts: shuffleItems(uniqueProducts).slice(0, limit),
      });
      return;
    }

    let activeCategory = categoryQuery;
    if (productId && !activeCategory) {
      const currentProduct = await Product.findOne({ productId }).lean();
      activeCategory = currentProduct?.category || '';
    }

    // 1. You May Also Like: same category, excluding current product
    const sameCategoryDocs = activeCategory
      ? await Product.find({
          category: activeCategory,
          ...(productId ? { productId: { $ne: productId } } : {}),
          isAvailable: true,
        }).lean()
      : [];

    const dedupedSameCategory = Array.from(
      new Map(sameCategoryDocs.map((p) => [p.productId, p])).values()
    );
    const youMayAlsoLike = shuffleItems(dedupedSameCategory).slice(0, limit);
    const usedIds = new Set<string>([
      ...(productId ? [productId] : []),
      ...youMayAlsoLike.map((p) => p.productId),
    ]);

    // 2. Frequently Viewed Together: co-purchased products from Orders + complementary categories
    const coPurchasedCounts = new Map<string, number>();
    if (productId) {
      const ordersWithItem = await Order.find({
        'items.productId': productId,
        status: { $nin: ['CANCELLED', 'REFUNDED'] },
      })
        .select('items.productId')
        .limit(40)
        .lean();

      for (const ord of ordersWithItem) {
        for (const item of ord.items || []) {
          if (item.productId && !usedIds.has(item.productId)) {
            coPurchasedCounts.set(
              item.productId,
              (coPurchasedCounts.get(item.productId) || 0) + 1
            );
          }
        }
      }
    }

    const compCategories = COMPLEMENTARY_PRODUCT_CATEGORIES[activeCategory] || [
      'Gift Hampers',
      'Floral Candles',
      'Home Decor',
      'Floral Photo Frames',
    ];
    const compDocs = await Product.find({
      category: { $in: compCategories },
      productId: { $nin: Array.from(usedIds) },
      isAvailable: true,
    }).lean();

    const dedupedComp = Array.from(new Map(compDocs.map((p) => [p.productId, p])).values());
    const coPurchasedProducts = dedupedComp
      .filter((p) => coPurchasedCounts.has(p.productId))
      .sort(
        (a, b) =>
          (coPurchasedCounts.get(b.productId) || 0) - (coPurchasedCounts.get(a.productId) || 0)
      );

    const remainingComp = shuffleItems(
      dedupedComp.filter((p) => !coPurchasedCounts.has(p.productId))
    );

    const frequentlyViewedTogether = [...coPurchasedProducts, ...remainingComp].slice(0, limit);

    res.json({
      youMayAlsoLike,
      frequentlyViewedTogether,
      eventDesigns: [],
      complementaryProducts: [],
    });
  } catch (err) {
    next(err);
  }
});

catalogRouter.get('/products', async (_req, res, next) => {
  try {
    const products = await Product.find().sort({ createdAt: -1, productId: 1 }).lean();
    res.setHeader('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
    res.json(products);
  } catch (err) {
    next(err);
  }
});

catalogRouter.get('/products/:productId', async (req, res, next) => {
  try {
    const product = await Product.findOne({ productId: req.params.productId }).lean();
    if (!product) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    res.json(product);
  } catch (err) {
    next(err);
  }
});

catalogRouter.get('/events', async (_req, res, next) => {
  try {
    const designs = await EventDesign.find().sort({ createdAt: -1, designId: 1 }).lean();
    res.setHeader('Cache-Control', 'public, max-age=60, stale-while-revalidate=300');
    res.json(designs);
  } catch (err) {
    next(err);
  }
});

catalogRouter.get('/events/:designId', async (req, res, next) => {
  try {
    const design = await EventDesign.findOne({ designId: req.params.designId }).lean();
    if (!design) {
      res.status(404).json({ error: 'Event design not found.' });
      return;
    }
    res.json(design);
  } catch (err) {
    next(err);
  }
});

catalogRouter.get('/impact', async (_req, res, next) => {
  try {
    const [stats, recentLogs] = await Promise.all([
      getOrCreateImpactStats(),
      ImpactAuditLog.find()
        .sort({ timestamp: -1 })
        .limit(15)
        .select('sourceType measurementType collectedDeltaKg reusedDeltaKg productsMadeDelta eventsDecoratedDelta note timestamp')
        .lean(),
    ]);
    res.json({ stats, recentLogs });
  } catch (err) {
    next(err);
  }
});

catalogRouter.get('/portfolio', async (_req, res, next) => {
  try {
    const projects = await PortfolioProject.find({ isVerifiedCompleted: true })
      .sort({ createdAt: -1 })
      .lean();
    res.json(projects);
  } catch (err) {
    next(err);
  }
});
