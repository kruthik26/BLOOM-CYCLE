import 'dotenv/config';
import express, { NextFunction, Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { connectDB, getDBStatus } from './lib/db.js';
import { authRouter } from './routes/auth.js';
import { ordersRouter } from './routes/orders.js';
import { bookingsRouter, enquiriesRouter } from './routes/bookings.js';
import { aiRouter } from './routes/ai.js';
import { adminRouter } from './routes/admin.js';
import { catalogRouter } from './routes/catalog.js';
import { ensureCatalogSeededInMongo } from './services/catalogSeedService.js';

const app = express();
const port = Number(process.env.PORT || 5000);

app.use(helmet());
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json({ limit: '2mb' }));

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 2000,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api', apiLimiter);

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'bloom-cycle-backend',
    database: getDBStatus(),
  });
});

app.use('/api/auth', authRouter);
app.use('/api/catalog', catalogRouter);
app.use('/api/orders', ordersRouter);
app.use('/api/bookings', bookingsRouter);
app.use('/api/enquiries', enquiriesRouter);
app.use('/api/ai', aiRouter);
app.use('/api/admin', adminRouter);

app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  console.error('[BloomCycle API Error]', err.message);
  res.status(500).json({ error: 'An unexpected server error occurred.' });
});

async function start() {
  try {
    await connectDB();
    await ensureCatalogSeededInMongo();
  } catch (err) {
    console.warn(
      '[BloomCycle DB Warning] Could not connect to MongoDB on startup:',
      (err as Error).message
    );
  }

  app.listen(port, () => {
    console.log(`Bloom Cycle backend listening on http://localhost:${port}`);
  });
}

start();
