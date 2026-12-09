import { EventDesign, Product } from '../models/index.js';
import { SEED_EVENT_DESIGNS, SEED_PRODUCTS } from '../data/catalogSeedData.js';

/**
 * Ensures MongoDB `products` and `eventdesigns` collections are populated
 * with unique IDs (`productId` / `designId`) when initially empty.
 * Never overwrites existing records or re-adds items once populated.
 */
export async function ensureCatalogSeededInMongo(): Promise<void> {
  const [productCount, eventCount] = await Promise.all([
    Product.countDocuments(),
    EventDesign.countDocuments(),
  ]);

  if (productCount < 5 && SEED_PRODUCTS.length > 0) {
    await Product.bulkWrite(
      SEED_PRODUCTS.map((p) => ({
        updateOne: {
          filter: { productId: p.productId },
          update: { $setOnInsert: p },
          upsert: true,
        },
      })),
      { ordered: false }
    );
    console.log(`[BloomCycle Seed] Populated ${SEED_PRODUCTS.length} products in MongoDB.`);
  } else {
    // Sync Agarbatti product images if they still point to old placeholder images
    const agarbattiProducts = SEED_PRODUCTS.filter((p) => p.category === 'Agarbatti');
    if (agarbattiProducts.length > 0) {
      await Product.bulkWrite(
        agarbattiProducts.map((p) => ({
          updateOne: {
            filter: {
              productId: p.productId,
              isDemo: true,
              images: { $in: ['/images/cat-incense.jpg', '/images/prod-dhoop-rose-temple.jpg'] },
            },
            update: { $set: { images: p.images } },
          },
        })),
        { ordered: false }
      );
    }
  }

  if (eventCount < 5 && SEED_EVENT_DESIGNS.length > 0) {
    await EventDesign.bulkWrite(
      SEED_EVENT_DESIGNS.map((e) => ({
        updateOne: {
          filter: { designId: e.designId },
          update: { $setOnInsert: e },
          upsert: true,
        },
      })),
      { ordered: false }
    );
    console.log(`[BloomCycle Seed] Populated ${SEED_EVENT_DESIGNS.length} event designs in MongoDB.`);
  }
}
