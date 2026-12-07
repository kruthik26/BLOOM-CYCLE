export interface Product {
  id: string;
  slug: string;
  name: string;
  category: ProductCategory;
  description: string;
  priceInr: number;
  stockQuantity: number;
  ingredients: string[];
  flowerType: string;
  environmentalBenefit: string;
  rating: number;
  reviewCount: number;
  customizationOptions: string[];
  imageUrl: string;
  isSampleCatalog: boolean;
  isAvailable?: boolean;
  featured?: boolean;
  flowersRecycledGrams?: number;
}

export type ProductCategory =
  | 'Recycled Flower Soaps'
  | 'Floral Candles'
  | 'Agarbatti'
  | 'Dhoop Sticks'
  | 'Floral Perfume Products'
  | 'Decorative Bottles'
  | 'Floral Photo Frames'
  | 'Home Decor'
  | 'Gift Hampers';

export type EventCategoryName =
  | 'Marriage'
  | 'Reception'
  | 'Birthday'
  | 'Haldi'
  | 'Housewarming'
  | 'Engagement'
  | 'Baby Shower'
  | 'Naming Ceremony'
  | 'Ganapathi Decoration'
  | 'Temple Decoration'
  | 'Corporate Events'
  | 'Customized Events';

export interface EventDesign {
  id: string;
  name: string;
  category: EventCategoryName;
  imageUrl: string;
  description: string;
  flowerTypes: string[];
  recycledMaterials: string[];
  colorTheme: string;
  style: 'Traditional' | 'Modern' | 'Luxury' | 'Minimalist';
  venueType: 'Indoor' | 'Outdoor' | 'Indoor / Outdoor';
  eventSize: 'Small' | 'Medium' | 'Large';
  priceMinInr: number;
  priceMaxInr: number;
  customizationOptions: string[];
  setupRequirements: string;
  eventDate?: string;
  location?: string;
  status?: 'AVAILABLE' | 'FEATURED' | 'ARCHIVED';
  isIllustrativeConcept: boolean;
}

export interface CartItem {
  product: Product;
  quantity: number;
  customization?: string;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: 'CUSTOMER' | 'ADMIN';
  emailVerified: boolean;
  phone?: string;
}

export interface EnvironmentalStat {
  id: string;
  month: string;
  year: number;
  flowersCollectedKg: number;
  flowersReusedKg: number;
  productsCreated: number;
  eventsDecorated: number;
  customersServed: number;
  categoryBreakdown: Record<string, number>;
  isVerifiedMeasurement: boolean;
  notes?: string;
}

export interface PreviousProject {
  id: string;
  title: string;
  eventType: EventCategoryName;
  location: string;
  description: string;
  beforeImageUrl?: string;
  afterImageUrl: string;
  videoUrl?: string;
  flowersReused: string;
  wasteDivertedKg: number;
  decorationDetails: string;
  isSamplePortfolio: boolean;
}
