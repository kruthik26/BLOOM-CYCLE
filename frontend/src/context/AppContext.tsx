import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  CartItem,
  EnvironmentalStat,
  EventDesign,
  PreviousProject,
  Product,
  UserProfile,
} from '../types';
import { PRODUCTS_CATALOG } from '../data/products';
import { EVENT_DESIGNS_CATALOG } from '../data/eventDesigns';
import { DEMO_ENVIRONMENTAL_STATS, DEMO_PORTFOLIO_PROJECTS } from '../data/impactAndPortfolio';
import { SupportedLanguage } from '../data/translations';

export interface SavedAIDesign {
  id: string;
  prompt: string;
  eventType: string;
  budgetInr: number;
  colors: string[];
  style: string;
  planSummary: string;
  estimatedCostInr: number;
  materials: string[];
  recommendedProductIds: string[];
  recommendedDesignIds: string[];
  createdAt: string;
}

export interface LiveImpactLog {
  id: string;
  type: 'PRODUCT_PURCHASE' | 'DESIGN_BOOKING';
  title: string;
  flowersReusedKg: number;
  flowerWastePreventedKg: number;
  timestamp: string;
}

interface AppContextValue {
  products: Product[];
  eventDesigns: EventDesign[];
  cart: CartItem[];
  wishlist: string[];
  user: UserProfile | null;
  token: string | null;
  envStats: EnvironmentalStat[];
  impactLogs: LiveImpactLog[];
  portfolio: PreviousProject[];
  savedAiDesigns: SavedAIDesign[];
  totalCollectedKg: number;
  totalReusedKg: number;
  totalProductsCreated: number;
  totalEventsDecorated: number;
  addToCart: (product: Product, quantity?: number, customization?: string) => void;
  removeFromCart: (productId: string) => void;
  updateCartQty: (productId: string, quantity: number) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  login: (user: UserProfile, token: string) => void;
  logout: () => Promise<void>;
  addEnvStat: (stat: EnvironmentalStat) => void;
  addPortfolioProject: (project: PreviousProject) => void;
  addProduct: (product: Product) => Promise<void>;
  updateProduct: (productId: string, patch: Partial<Product>) => Promise<void>;
  deleteProduct: (productId: string) => Promise<void>;
  addEventDesign: (design: EventDesign) => Promise<void>;
  updateEventDesign: (designId: string, patch: Partial<EventDesign>) => Promise<void>;
  deleteEventDesign: (designId: string) => Promise<void>;
  refreshCatalogFromBackend: () => Promise<void>;
  saveAiDesign: (design: SavedAIDesign) => void;
  recordProductPurchase: (items: CartItem[]) => void;
  recordDesignBooking: (
    designName: string,
    eventCategory: string,
    configuredCollectionKg?: number
  ) => void;
  refreshImpactFromBackend: () => Promise<void>;
  language: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => void;
  theme: 'light' | 'dark';
  setTheme: (theme: 'light' | 'dark') => void;
  toggleTheme: () => void;
  cartCount: number;
  cartSubtotal: number;
}

const AppContext = createContext<AppContextValue | null>(null);

function readDeletedIds(key: string): Set<string> {
  try {
    const raw = localStorage.getItem(key);
    return new Set(raw ? (JSON.parse(raw) as string[]) : []);
  } catch {
    return new Set();
  }
}

function addDeletedId(key: string, id: string): void {
  const set = readDeletedIds(key);
  set.add(id);
  localStorage.setItem(key, JSON.stringify(Array.from(set)));
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>(() => {
    const deleted = readDeletedIds('bc_deleted_products');
    return PRODUCTS_CATALOG.filter((p) => !deleted.has(p.id));
  });
  const [eventDesigns, setEventDesigns] = useState<EventDesign[]>(() => {
    const deleted = readDeletedIds('bc_deleted_designs');
    return EVENT_DESIGNS_CATALOG.filter((d) => !deleted.has(d.id));
  });
  const getUserScopeKey = (u: UserProfile | null): string =>
    u ? (u.id || u.email || 'user').toLowerCase() : 'guest';

  const readScopedJson = <T,>(key: string, fallback: T): T => {
    try {
      const saved = localStorage.getItem(key);
      return saved ? (JSON.parse(saved) as T) : fallback;
    } catch {
      return fallback;
    }
  };

  const [user, setUser] = useState<UserProfile | null>(() => {
    try {
      const saved = localStorage.getItem('bc_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('bc_token'));
  const [cart, setCart] = useState<CartItem[]>(() => {
    let initialUser: UserProfile | null = null;
    try {
      const savedUser = localStorage.getItem('bc_user');
      initialUser = savedUser ? JSON.parse(savedUser) : null;
    } catch {
      initialUser = null;
    }
    return readScopedJson<CartItem[]>(`bc_cart_${getUserScopeKey(initialUser)}`, []);
  });
  const [wishlist, setWishlist] = useState<string[]>(() => {
    let initialUser: UserProfile | null = null;
    try {
      const savedUser = localStorage.getItem('bc_user');
      initialUser = savedUser ? JSON.parse(savedUser) : null;
    } catch {
      initialUser = null;
    }
    return readScopedJson<string[]>(`bc_wishlist_${getUserScopeKey(initialUser)}`, []);
  });
  const [envStats, setEnvStats] = useState<EnvironmentalStat[]>(() => {
    try {
      const saved = localStorage.getItem('bc_env_stats_v3');
      return saved ? JSON.parse(saved) : DEMO_ENVIRONMENTAL_STATS;
    } catch {
      return DEMO_ENVIRONMENTAL_STATS;
    }
  });
  const [impactLogs, setImpactLogs] = useState<LiveImpactLog[]>(() => {
    try {
      const saved = localStorage.getItem('bc_impact_logs_v2');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [portfolio, setPortfolio] = useState<PreviousProject[]>(DEMO_PORTFOLIO_PROJECTS);
  const [savedAiDesigns, setSavedAiDesigns] = useState<SavedAIDesign[]>(() => {
    try {
      const saved = localStorage.getItem('bc_ai_designs');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [language, setLanguageState] = useState<SupportedLanguage>(() => {
    const saved = localStorage.getItem('bc_lang') as SupportedLanguage | null;
    return saved && ['en', 'kn', 'hi', 'te', 'ta'].includes(saved) ? saved : 'en';
  });
  const setLanguage = (lang: SupportedLanguage) => {
    setLanguageState(lang);
    localStorage.setItem('bc_lang', lang);
  };

  const [theme, setThemeState] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem('bc_theme');
    return saved === 'dark' ? 'dark' : 'light';
  });
  const setTheme = (nextTheme: 'light' | 'dark') => {
    setThemeState(nextTheme);
    localStorage.setItem('bc_theme', nextTheme);
  };
  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  const refreshImpactFromBackend = async () => {
    try {
      const res = await fetch('/api/catalog/impact');
      if (!res.ok) return;
      const data = await res.json();
      if (data?.stats) {
        const collected = Number(data.stats.flowersCollectedKg) || 12480;
        const reused = Number(data.stats.flowersReusedKg) || 11340;
        const productsMade = Number(data.stats.productsMade) || 18650;
        const eventsDecorated = Number(data.stats.eventsDecorated) || 148;
        setEnvStats([
          {
            id: 'IMP-1YR-LIVE',
            month: '1-Year Completed + Live',
            year: new Date().getFullYear(),
            flowersCollectedKg: collected,
            flowersReusedKg: reused,
            productsCreated: productsMade,
            eventsDecorated: eventsDecorated,
            customersServed: 3500,
            categoryBreakdown: {
              Agarbatti: 4650,
              'Dhoop Sticks': 2400,
              Soaps: 1690,
              'Floral Candles': 1260,
              'Event Decor Reuse': 1340,
            },
            isVerifiedMeasurement: true,
            notes: '1-Year completed work baseline + live MongoDB ledger updates.',
          },
        ]);
      }
      if (Array.isArray(data?.recentLogs)) {
        setImpactLogs(
          data.recentLogs.map((l: Record<string, unknown>, idx: number) => ({
            id: String(l._id || idx),
            type: l.sourceType === 'EVENT_BOOKING' ? 'DESIGN_BOOKING' : 'PRODUCT_PURCHASE',
            title: String(l.note || 'Impact update'),
            flowersReusedKg: Number(l.reusedDeltaKg) || 0,
            flowerWastePreventedKg: Number(l.collectedDeltaKg) || 0,
            timestamp: String(l.timestamp || new Date().toISOString()),
          }))
        );
      }
    } catch {
      // Backend optional in offline preview
    }
  };

  useEffect(() => {
    refreshImpactFromBackend();
    refreshCatalogFromBackend();
    fetch('/api/catalog/track-visit', { method: 'POST' }).catch(() => {});
  }, []);

  useEffect(() => {
    localStorage.setItem(`bc_cart_${getUserScopeKey(user)}`, JSON.stringify(cart));
  }, [cart, user]);

  useEffect(() => {
    localStorage.setItem(`bc_wishlist_${getUserScopeKey(user)}`, JSON.stringify(wishlist));
  }, [wishlist, user]);

  useEffect(() => {
    localStorage.setItem('bc_ai_designs', JSON.stringify(savedAiDesigns));
  }, [savedAiDesigns]);

  useEffect(() => {
    localStorage.setItem('bc_env_stats_v3', JSON.stringify(envStats));
  }, [envStats]);

  useEffect(() => {
    localStorage.setItem('bc_impact_logs_v2', JSON.stringify(impactLogs));
  }, [impactLogs]);

  const addToCart = (product: Product, quantity = 1, customization?: string) => {
    setCart((prev) => {
      const idx = prev.findIndex((i) => i.product.id === product.id);
      if (idx > -1) {
        const next = [...prev];
        next[idx] = {
          ...next[idx],
          quantity: next[idx].quantity + quantity,
          customization: customization || next[idx].customization,
        };
        return next;
      }
      return [...prev, { product, quantity, customization }];
    });
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((i) => i.product.id !== productId));
  };

  const updateCartQty = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart((prev) =>
      prev.map((i) => (i.product.id === productId ? { ...i, quantity } : i))
    );
  };

  const clearCart = () => setCart([]);

  const toggleWishlist = (productId: string) => {
    setWishlist((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  };

  const login = (newUser: UserProfile, newToken: string) => {
    localStorage.removeItem('bc_cart');
    localStorage.removeItem('bc_wishlist');
    const nextScope = getUserScopeKey(newUser);
    const savedUserCart = readScopedJson<CartItem[]>(`bc_cart_${nextScope}`, []);
    const savedUserWishlist = readScopedJson<string[]>(`bc_wishlist_${nextScope}`, []);
    setUser(newUser);
    setToken(newToken);
    setCart(savedUserCart);
    setWishlist(savedUserWishlist);
    localStorage.setItem('bc_user', JSON.stringify(newUser));
    localStorage.setItem('bc_token', newToken);
  };

  const logout = async () => {
    const activeToken = token;
    if (user) {
      localStorage.setItem(`bc_cart_${getUserScopeKey(user)}`, JSON.stringify(cart));
      localStorage.setItem(`bc_wishlist_${getUserScopeKey(user)}`, JSON.stringify(wishlist));
    }
    localStorage.removeItem('bc_cart');
    localStorage.removeItem('bc_cart_guest');
    localStorage.removeItem('bc_wishlist');
    localStorage.removeItem('bc_wishlist_guest');
    setUser(null);
    setToken(null);
    setCart([]);
    setWishlist([]);
    localStorage.removeItem('bc_user');
    localStorage.removeItem('bc_token');
    if (activeToken) {
      try {
        await fetch('/api/auth/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${activeToken}` },
        });
      } catch {
        // Non-fatal if backend offline
      }
    }
  };

  const addEnvStat = (stat: EnvironmentalStat) => setEnvStats((prev) => [...prev, stat]);
  const addPortfolioProject = (project: PreviousProject) =>
    setPortfolio((prev) => [project, ...prev]);
  const mapBackendProduct = (raw: Record<string, unknown>): Product => {
    const id = String(raw.productId || raw.id || '');
    const name = String(raw.name || '');
    const stockQty = Number(raw.stockQty ?? raw.stockQuantity ?? 0);
    const images = Array.isArray(raw.images) ? (raw.images as string[]) : [];
    const flowerTypes = Array.isArray(raw.flowerTypes) ? (raw.flowerTypes as string[]) : [];
    const materials = Array.isArray(raw.materials) ? (raw.materials as string[]) : [];
    const reuseWeightKg = Number(raw.reuseWeightKg ?? 0);
    return {
      id,
      slug: String(
        raw.slug ||
          name
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-|-$/g, '')
      ),
      name,
      category: String(raw.category || 'Home Decor') as Product['category'],
      description: String(raw.description || ''),
      priceInr: Number(raw.priceInr || 0),
      stockQuantity: stockQty,
      ingredients: materials.length > 0 ? materials : ['Upcycled Flowers', 'Natural Botanicals'],
      flowerType: flowerTypes[0] || 'Temple Marigold',
      environmentalBenefit: 'Crafted from rescued floral waste.',
      rating: 5.0,
      reviewCount: 0,
      customizationOptions: Array.isArray(raw.customizationOptions) && raw.customizationOptions.length > 0
        ? (raw.customizationOptions as string[])
        : ['Standard Eco Pack'],
      imageUrl: images[0] || '/images/floral-products.png',
      isSampleCatalog: Boolean(raw.isDemo),
      isAvailable: raw.isAvailable !== false && stockQty > 0,
      flowersRecycledGrams: reuseWeightKg > 0 ? Math.round(reuseWeightKg * 1000) : undefined,
    };
  };

  const mapBackendEvent = (raw: Record<string, unknown>): EventDesign => {
    const id = String(raw.designId || raw.id || '');
    const estimated = Number(raw.estimatedPriceInr || 0);
    const rangeStr = String(raw.priceRangeInr || '');
    const nums = rangeStr.replace(/,/g, '').match(/\d+/g)?.map(Number) || [];
    const priceMinInr = nums[0] || estimated || 45000;
    const priceMaxInr = nums[1] || Math.round(priceMinInr * 1.6);
    return {
      id,
      name: String(raw.name || ''),
      category: String(raw.category || 'Marriage') as EventDesign['category'],
      imageUrl: String(raw.image || raw.imageUrl || '/images/wedding-mandap.png'),
      description: String(raw.description || ''),
      flowerTypes: Array.isArray(raw.flowerTypes) ? (raw.flowerTypes as string[]) : ['Temple Marigold'],
      recycledMaterials: Array.isArray(raw.recycledMaterials)
        ? (raw.recycledMaterials as string[])
        : ['Reclaimed teak framing', 'Handspun cotton'],
      colorTheme: String(raw.colorTheme || 'Yellow & White'),
      style: (String(raw.style || 'Traditional') as EventDesign['style']),
      venueType: (String(raw.indoorOutdoor || 'Indoor / Outdoor') as EventDesign['venueType']),
      eventSize: (String(raw.eventSize || 'Medium') as EventDesign['eventSize']),
      priceMinInr,
      priceMaxInr,
      customizationOptions: ['Custom floral palette'],
      setupRequirements: '5-7 hours setup',
      eventDate: raw.eventDate ? String(raw.eventDate) : undefined,
      location: raw.location ? String(raw.location) : undefined,
      status: (raw.status as EventDesign['status']) || 'AVAILABLE',
      isIllustrativeConcept: Boolean(raw.isIllustrativeConcept),
    };
  };

  const refreshCatalogFromBackend = async () => {
    try {
      const [prodRes, evtRes] = await Promise.all([
        fetch('/api/catalog/products'),
        fetch('/api/catalog/events'),
      ]);
      if (prodRes.ok) {
        const dbProds = (await prodRes.json()) as Array<Record<string, unknown>>;
        const deleted = readDeletedIds('bc_deleted_products');
        if (Array.isArray(dbProds) && dbProds.length > 0) {
          const mapped = dbProds.map(mapBackendProduct).filter((p) => !deleted.has(p.id));
          const dbIds = new Set(mapped.map((p) => p.id));
          setProducts([
            ...mapped,
            ...PRODUCTS_CATALOG.filter((p) => !dbIds.has(p.id) && !deleted.has(p.id)),
          ]);
        }
      }
      if (evtRes.ok) {
        const dbEvents = (await evtRes.json()) as Array<Record<string, unknown>>;
        const deleted = readDeletedIds('bc_deleted_designs');
        if (Array.isArray(dbEvents) && dbEvents.length > 0) {
          const mapped = dbEvents.map(mapBackendEvent).filter((d) => !deleted.has(d.id));
          const dbIds = new Set(mapped.map((d) => d.id));
          setEventDesigns([
            ...mapped,
            ...EVENT_DESIGNS_CATALOG.filter((d) => !dbIds.has(d.id) && !deleted.has(d.id)),
          ]);
        }
      }
    } catch {
      // Fall back to local catalog if backend/MongoDB is offline
    }
  };

  const addProduct = async (product: Product) => {
    if (token && user?.role === 'ADMIN') {
      const res = await fetch('/api/admin/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          productId: product.id,
          slug: product.slug,
          name: product.name,
          category: product.category,
          priceInr: product.priceInr,
          stockQty: product.stockQuantity,
          reuseWeightKg: product.flowersRecycledGrams ? product.flowersRecycledGrams / 1000 : 0.25,
          flowerTypes: [product.flowerType],
          materials: product.ingredients,
          description: product.description,
          images: [product.imageUrl],
          customizationOptions: product.customizationOptions,
          isAvailable: product.isAvailable ?? product.stockQuantity > 0,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Failed to save product to MongoDB.');
      }
      const saved = mapBackendProduct(data);
      setProducts((prev) => [saved, ...prev.filter((p) => p.id !== saved.id)]);
      return;
    }
    setProducts((prev) => [product, ...prev]);
  };

  const updateProduct = async (productId: string, patch: Partial<Product>) => {
    if (token && user?.role === 'ADMIN') {
      const payload: Record<string, unknown> = {};
      if (patch.name !== undefined) payload.name = patch.name;
      if (patch.category !== undefined) payload.category = patch.category;
      if (patch.priceInr !== undefined) payload.priceInr = patch.priceInr;
      if (patch.stockQuantity !== undefined) payload.stockQty = patch.stockQuantity;
      if (patch.description !== undefined) payload.description = patch.description;
      if (patch.imageUrl !== undefined) payload.images = [patch.imageUrl];
      if (patch.isAvailable !== undefined) payload.isAvailable = patch.isAvailable;
      const res = await fetch(`/api/admin/products/${encodeURIComponent(productId)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const updated = mapBackendProduct(await res.json());
        setProducts((prev) => prev.map((p) => (p.id === productId ? { ...p, ...updated } : p)));
        return;
      }
    }
    setProducts((prev) => prev.map((p) => (p.id === productId ? { ...p, ...patch } : p)));
  };

  const deleteProduct = async (productId: string) => {
    if (token && user?.role === 'ADMIN') {
      const res = await fetch(`/api/admin/products/${encodeURIComponent(productId)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok && res.status !== 404) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Failed to delete product.');
      }
    }
    addDeletedId('bc_deleted_products', productId);
    setProducts((prev) => prev.filter((p) => p.id !== productId));
  };

  const addEventDesign = async (design: EventDesign) => {
    if (token && user?.role === 'ADMIN') {
      const res = await fetch('/api/admin/events', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          designId: design.id,
          name: design.name,
          category: design.category,
          priceRangeInr: `${design.priceMinInr}-${design.priceMaxInr}`,
          estimatedPriceInr: design.priceMinInr,
          flowerTypes: design.flowerTypes,
          recycledMaterials: design.recycledMaterials,
          colorTheme: design.colorTheme,
          style: design.style,
          eventSize: design.eventSize,
          indoorOutdoor: design.venueType,
          description: design.description,
          image: design.imageUrl,
          eventDate: design.eventDate || '',
          location: design.location || '',
          status: design.status || 'AVAILABLE',
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Failed to save event design to MongoDB.');
      }
      const saved = mapBackendEvent(data);
      setEventDesigns((prev) => [saved, ...prev.filter((d) => d.id !== saved.id)]);
      return;
    }
    setEventDesigns((prev) => [design, ...prev]);
  };

  const updateEventDesign = async (designId: string, patch: Partial<EventDesign>) => {
    if (token && user?.role === 'ADMIN') {
      const payload: Record<string, unknown> = {};
      if (patch.name !== undefined) payload.name = patch.name;
      if (patch.category !== undefined) payload.category = patch.category;
      if (patch.description !== undefined) payload.description = patch.description;
      if (patch.imageUrl !== undefined) payload.image = patch.imageUrl;
      if (patch.location !== undefined) payload.location = patch.location;
      if (patch.eventDate !== undefined) payload.eventDate = patch.eventDate;
      if (patch.status !== undefined) payload.status = patch.status;
      if (patch.priceMinInr !== undefined) payload.estimatedPriceInr = patch.priceMinInr;
      const res = await fetch(`/api/admin/events/${encodeURIComponent(designId)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        const updated = mapBackendEvent(await res.json());
        setEventDesigns((prev) => prev.map((d) => (d.id === designId ? { ...d, ...updated } : d)));
        return;
      }
    }
    setEventDesigns((prev) => prev.map((d) => (d.id === designId ? { ...d, ...patch } : d)));
  };

  const deleteEventDesign = async (designId: string) => {
    if (token && user?.role === 'ADMIN') {
      const res = await fetch(`/api/admin/events/${encodeURIComponent(designId)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok && res.status !== 404) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Failed to delete event design.');
      }
    }
    addDeletedId('bc_deleted_designs', designId);
    setEventDesigns((prev) => prev.filter((d) => d.id !== designId));
  };
  const saveAiDesign = (design: SavedAIDesign) => setSavedAiDesigns((prev) => [design, ...prev]);

  /**
   * Increases flowersReusedKg & productsCreated ONLY from configured product weights
   * after payment is verified.
   */
  const recordProductPurchase = (items: CartItem[]) => {
    const totalGrams = items.reduce(
      (sum, item) => sum + (item.product.flowersRecycledGrams || 0) * item.quantity,
      0
    );
    const totalKg = Number((totalGrams / 1000).toFixed(2));
    const totalQty = items.reduce((sum, i) => sum + i.quantity, 0);

    setEnvStats((prev) => {
      if (prev.length === 0) return prev;
      const updated = [...prev];
      const latest = { ...updated[updated.length - 1] };
      latest.flowersReusedKg = Number((latest.flowersReusedKg + totalKg).toFixed(2));
      latest.productsCreated += totalQty;
      updated[updated.length - 1] = latest;
      return updated;
    });

    setImpactLogs((prev) => [
      {
        id: `LOG-${Date.now()}`,
        type: 'PRODUCT_PURCHASE',
        title: `Verified Product Order (${totalQty} item${totalQty > 1 ? 's' : ''})`,
        flowersReusedKg: totalKg,
        flowerWastePreventedKg: 0,
        timestamp: new Date().toISOString(),
      },
      ...prev.slice(0, 19),
    ]);
  };

  /**
   * Increases flowersCollectedKg & eventsDecorated ONLY from configured event weight
   * when an event-decoration order is confirmed as placed.
   */
  const recordDesignBooking = (
    designName: string,
    eventCategory: string,
    configuredCollectionKg = 0
  ) => {
    const collectionKg = Math.max(0, Number(configuredCollectionKg) || 0);

    setEnvStats((prev) => {
      if (prev.length === 0) return prev;
      const updated = [...prev];
      const latest = { ...updated[updated.length - 1] };
      latest.flowersCollectedKg = Number((latest.flowersCollectedKg + collectionKg).toFixed(2));
      latest.eventsDecorated += 1;
      updated[updated.length - 1] = latest;
      return updated;
    });

    setImpactLogs((prev) => [
      {
        id: `LOG-${Date.now()}`,
        type: 'DESIGN_BOOKING',
        title: `${eventCategory}: ${designName || 'Event Decoration'}`,
        flowersReusedKg: 0,
        flowerWastePreventedKg: collectionKg,
        timestamp: new Date().toISOString(),
      },
      ...prev.slice(0, 19),
    ]);
  };

  const totalCollectedKg = Number(
    envStats.reduce((s, e) => s + (e.flowersCollectedKg || 0), 0).toFixed(2)
  );
  const totalReusedKg = Number(
    envStats.reduce((s, e) => s + (e.flowersReusedKg || 0), 0).toFixed(2)
  );
  const totalProductsCreated = envStats.reduce((s, e) => s + (e.productsCreated || 0), 0);
  const totalEventsDecorated = envStats.reduce((s, e) => s + (e.eventsDecorated || 0), 0);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartSubtotal = cart.reduce((sum, item) => sum + item.product.priceInr * item.quantity, 0);

  return (
    <AppContext.Provider
      value={{
        products,
        eventDesigns,
        cart,
        wishlist,
        user,
        token,
        envStats,
        impactLogs,
        portfolio,
        savedAiDesigns,
        totalCollectedKg,
        totalReusedKg,
        totalProductsCreated,
        totalEventsDecorated,
        addToCart,
        removeFromCart,
        updateCartQty,
        clearCart,
        toggleWishlist,
        login,
        logout,
        addEnvStat,
        addPortfolioProject,
        addProduct,
        updateProduct,
        deleteProduct,
        addEventDesign,
        updateEventDesign,
        deleteEventDesign,
        refreshCatalogFromBackend,
        saveAiDesign,
        recordProductPurchase,
        recordDesignBooking,
        refreshImpactFromBackend,
        language,
        setLanguage,
        theme,
        setTheme,
        toggleTheme,
        cartCount,
        cartSubtotal,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
