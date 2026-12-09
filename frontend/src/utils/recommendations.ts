import { EventDesign, Product } from '../types';

export const COMPLEMENTARY_PRODUCT_CATEGORIES: Record<string, string[]> = {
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

export const EVENT_COMPLEMENTARY_CATEGORIES: Record<string, string[]> = {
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

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function getLocalProductRecommendations(
  currentProduct: Product,
  allProducts: Product[],
  limit = 4
): { youMayAlsoLike: Product[]; frequentlyViewedTogether: Product[] } {
  const sameCategoryPool = allProducts.filter(
    (p) => p.category === currentProduct.category && p.id !== currentProduct.id
  );
  const youMayAlsoLike = shuffleArray(sameCategoryPool).slice(0, limit);

  const excludedIds = new Set<string>([
    currentProduct.id,
    ...youMayAlsoLike.map((p) => p.id),
  ]);

  const compCats = COMPLEMENTARY_PRODUCT_CATEGORIES[currentProduct.category] || [
    'Gift Hampers',
    'Floral Candles',
    'Home Decor',
    'Floral Photo Frames',
  ];

  // Prioritize one item from each complementary category first for variety
  const complementaryPool = allProducts.filter(
    (p) => compCats.includes(p.category) && !excludedIds.has(p.id)
  );
  const frequentlyViewedTogether = shuffleArray(complementaryPool).slice(0, limit);

  return { youMayAlsoLike, frequentlyViewedTogether };
}

export function getLocalEventRecommendations(
  eventCategory: string,
  allDesigns: EventDesign[],
  allProducts: Product[],
  limit = 4
): { eventDesigns: EventDesign[]; complementaryProducts: Product[] } {
  const matchingDesigns = allDesigns.filter((d) => d.category === eventCategory);
  const eventDesigns = shuffleArray(matchingDesigns).slice(0, limit);

  const compCats = EVENT_COMPLEMENTARY_CATEGORIES[eventCategory] || [
    'Gift Hampers',
    'Floral Photo Frames',
    'Floral Candles',
    'Home Decor',
  ];
  const matchingProducts = allProducts.filter((p) => compCats.includes(p.category));
  const complementaryProducts = shuffleArray(matchingProducts).slice(0, limit);

  return { eventDesigns, complementaryProducts };
}
