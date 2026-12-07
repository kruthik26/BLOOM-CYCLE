import { Router } from 'express';
import { EventDesign, ImpactAuditLog, PortfolioProject, Product, SiteStats } from '../models/index.js';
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

catalogRouter.get('/products', async (_req, res, next) => {
  try {
    const products = await Product.find().sort({ createdAt: -1, productId: 1 }).lean();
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
