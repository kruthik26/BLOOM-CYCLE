import { Product } from '../types';

export interface ViewHistory {
  productIds: string[];
  productCategories: string[];
  flowerTypes: string[];
  eventCategories: string[];
  lastViewedType?: 'product' | 'event';
  lastViewedLabel?: string;
  updatedAt: number;
}

const STORAGE_KEY = 'bc_view_history';

export function getViewHistory(): ViewHistory {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<ViewHistory>;
      return {
        productIds: Array.isArray(parsed.productIds) ? parsed.productIds : [],
        productCategories: Array.isArray(parsed.productCategories) ? parsed.productCategories : [],
        flowerTypes: Array.isArray(parsed.flowerTypes) ? parsed.flowerTypes : [],
        eventCategories: Array.isArray(parsed.eventCategories) ? parsed.eventCategories : [],
        lastViewedType: parsed.lastViewedType,
        lastViewedLabel: parsed.lastViewedLabel,
        updatedAt: parsed.updatedAt || 0,
      };
    }
  } catch {
    // Ignore storage parse error
  }
  return {
    productIds: [],
    productCategories: [],
    flowerTypes: [],
    eventCategories: [],
    updatedAt: 0,
  };
}

function saveViewHistory(history: ViewHistory): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
    window.dispatchEvent(new Event('bc-view-updated'));
  } catch {
    // Ignore quota errors
  }
}

export function recordProductView(product: Product): void {
  const prev = getViewHistory();
  const next: ViewHistory = {
    ...prev,
    productIds: [product.id, ...prev.productIds.filter((id) => id !== product.id)].slice(0, 10),
    productCategories: [
      product.category,
      ...prev.productCategories.filter((c) => c !== product.category),
    ].slice(0, 6),
    flowerTypes: [
      product.flowerType,
      ...prev.flowerTypes.filter((f) => f !== product.flowerType),
    ].slice(0, 6),
    lastViewedType: 'product',
    lastViewedLabel: product.name,
    updatedAt: Date.now(),
  };
  saveViewHistory(next);
}

export function recordEventView(categoryName: string, designName?: string): void {
  const prev = getViewHistory();
  const next: ViewHistory = {
    ...prev,
    eventCategories: [
      categoryName,
      ...prev.eventCategories.filter((c) => c !== categoryName),
    ].slice(0, 6),
    lastViewedType: 'event',
    lastViewedLabel: designName || categoryName,
    updatedAt: Date.now(),
  };
  saveViewHistory(next);
}

export function getSuggestedProducts(products: Product[], limit = 4): Product[] {
  const history = getViewHistory();
  if (
    history.productCategories.length === 0 &&
    history.flowerTypes.length === 0 &&
    history.eventCategories.length === 0
  ) {
    return [];
  }

  const viewedSet = new Set(history.productIds);
  const scored = products
    .filter((p) => !viewedSet.has(p.id))
    .map((p) => {
      let score = 0;
      if (history.productCategories[0] === p.category) score += 4;
      else if (history.productCategories.includes(p.category)) score += 2;
      if (history.flowerTypes.includes(p.flowerType)) score += 3;
      if (history.eventCategories.length > 0 && p.category === 'Gift Hampers') score += 2;
      return { product: p, score };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score || b.product.rating - a.product.rating);

  return scored.slice(0, limit).map((s) => s.product);
}
