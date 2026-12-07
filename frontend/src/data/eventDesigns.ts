import { EventCategoryName, EventDesign } from '../types';

export interface EventCategoryMeta {
  name: EventCategoryName;
  slug: string;
  code: string;
  tagline: string;
  heroImage: string;
  baseMin: number;
  baseMax: number;
}

export const EVENT_CATEGORIES: EventCategoryMeta[] = [
  {
    name: 'Marriage',
    slug: 'marriage',
    code: 'MAR',
    tagline: 'Sacred mandaps, floral aisles & zero-waste wedding sanctuaries.',
    heroImage: '/images/wedding-mandap.png',
    baseMin: 45000,
    baseMax: 165000,
  },
  {
    name: 'Reception',
    slug: 'reception',
    code: 'REC',
    tagline: 'Candlelit botanical stages, suspended petal canopies & evening glamour.',
    heroImage: '/images/events/reception/01.jpg',
    baseMin: 40000,
    baseMax: 145000,
  },
  {
    name: 'Birthday',
    slug: 'birthday',
    code: 'BIR',
    tagline: 'Playful, vibrant recycled-petal photo walls and eco-table scapes.',
    heroImage: '/images/events/birthday/01.jpg',
    baseMin: 12000,
    baseMax: 48000,
  },
  {
    name: 'Haldi',
    slug: 'haldi',
    code: 'HAL',
    tagline: 'Sunlit marigold curtains, brass urlis & joyful turmeric-ritual backdrops.',
    heroImage: '/images/haldi-decor.png',
    baseMin: 15000,
    baseMax: 58000,
  },
  {
    name: 'Housewarming',
    slug: 'housewarming',
    code: 'HOU',
    tagline: 'Auspicious doorway torans, staircase garlands & courtyard blessings.',
    heroImage: '/images/events/housewarming/01.jpg',
    baseMin: 10000,
    baseMax: 42000,
  },
  {
    name: 'Engagement',
    slug: 'engagement',
    code: 'ENG',
    tagline: 'Romantic botanical rings, pastel dried-flower arches & intimate lounges.',
    heroImage: '/images/events/engagement/01.jpg',
    baseMin: 22000,
    baseMax: 78000,
  },
  {
    name: 'Baby Shower',
    slug: 'baby-shower',
    code: 'BBS',
    tagline: 'Gentle pastel cradles, soft jasmine canopies & storybook floral swings.',
    heroImage: '/images/events/baby-shower/01.jpg',
    baseMin: 14000,
    baseMax: 52000,
  },
  {
    name: 'Naming Ceremony',
    slug: 'naming-ceremony',
    code: 'NAM',
    tagline: 'Traditional cradle floral drapes, botanical name boards & serene altars.',
    heroImage: '/images/events/naming-ceremony/01.jpg',
    baseMin: 12000,
    baseMax: 45000,
  },
  {
    name: 'Ganapathi Decoration',
    slug: 'ganapathi-decoration',
    code: 'GAN',
    tagline: 'Eco-conscious makhar arches, temple-rescued lotus backdrops & brass accents.',
    heroImage: '/images/events/ganapathi-decoration/01.jpg',
    baseMin: 11000,
    baseMax: 55000,
  },
  {
    name: 'Temple Decoration',
    slug: 'temple-decoration',
    code: 'TMP',
    tagline: 'Sacred gopuram garlands, sanctum floral pillars & zero-plastic prasad halls.',
    heroImage: '/images/events/temple-decoration/01.jpg',
    baseMin: 18000,
    baseMax: 95000,
  },
  {
    name: 'Corporate Events',
    slug: 'corporate-events',
    code: 'CRP',
    tagline: 'ESG-aligned summit stages, botanical brand walls & sustainable gala tables.',
    heroImage: '/images/events/corporate-events/01.jpg',
    baseMin: 28000,
    baseMax: 125000,
  },
  {
    name: 'Customized Events',
    slug: 'customized-events',
    code: 'CST',
    tagline: 'Bespoke milestone, anniversary & intimate garden celebrations tailored to you.',
    heroImage: '/images/events/customized-events/01.jpg',
    baseMin: 18000,
    baseMax: 90000,
  },
];

// 13 architectural motifs x 8 botanical themes = 104 unique designs per category (1,352 total!)
const ARCHITECTURAL_MOTIFS = [
  'Pavilion Canopy',
  'Circular Moon-Gate Arch',
  'Cascading Floral Curtain',
  'Terraced Pillar Colonnade',
  'Woven Cane Mandap',
  'Suspended Chandelier Halo',
  'Botanical Pergola Walk',
  'Brass Urli Courtyard',
  'Asymmetrical Meadow Wall',
  'Heritage Brass-Bell Frame',
  'Tiered Amphitheatre Backdrop',
  'Minimalist Linen & Stem Scape',
  'Lantern-Lit Garden Pergola',
];

const BOTANICAL_THEMES: Array<{
  title: string;
  flowers: string[];
  colorTheme: string;
  style: EventDesign['style'];
  recycled: string[];
}> = [
  {
    title: 'Golden Marigold & Ivory Jasmine',
    flowers: ['Temple Marigold', 'Mogra Jasmine', 'Mango Leaves'],
    colorTheme: 'Yellow & White',
    style: 'Traditional',
    recycled: ['Temple-rescued marigold garlands', 'Reclaimed teak framing', 'Handspun cotton ties'],
  },
  {
    title: 'Crimson Rose & Heritage Brass',
    flowers: ['Damask Rose', 'Red Hibiscus', 'Eucalyptus'],
    colorTheme: 'Red & Gold',
    style: 'Luxury',
    recycled: ['Celebration rose petals', 'Upcycled brass bells', 'Compostable coir mesh'],
  },
  {
    title: 'Sage Eucalyptus & Cream Lotus',
    flowers: ['White Lotus', 'Eucalyptus', 'Baby’s Breath'],
    colorTheme: 'Green & Ivory',
    style: 'Minimalist',
    recycled: ['Dried lotus pods', 'Reclaimed bamboo poles', 'Unbleached organic linen'],
  },
  {
    title: 'Pastel Blush & Lavender Mist',
    flowers: ['Blush Rose', 'Dried Lavender', 'Hydrangea'],
    colorTheme: 'Pastel Pink & Lavender',
    style: 'Modern',
    recycled: ['Air-dried event roses', 'Upcycled glass bottles', 'Recycled flower-paper banners'],
  },
  {
    title: 'Saffron Marigold & Terracotta',
    flowers: ['Saffron Marigold', 'Tube Rose', 'Palm Fronds'],
    colorTheme: 'Orange & Earthy',
    style: 'Traditional',
    recycled: ['Festival marigold strings', 'Hand-thrown terracotta pots', 'Jute rope lattice'],
  },
  {
    title: 'Royal Orchid & Emerald Foliage',
    flowers: ['Purple Orchid', 'White Jasmine', 'Fern Fronds'],
    colorTheme: 'Purple & Emerald',
    style: 'Luxury',
    recycled: ['Reconditioned floral foam-free frames', 'Woven rattan screens', 'Pressed botanical panels'],
  },
  {
    title: 'Sunlit Sunflower & Cane Meadow',
    flowers: ['Sunflower', 'Yellow Chrysanthemum', 'Olive Foliage'],
    colorTheme: 'Sunlit Yellow & Sage',
    style: 'Modern',
    recycled: ['Dried citrus garlands', 'Upcycled cane baskets', 'Biodegradable jute backdrop'],
  },
  {
    title: 'Sacred Tulsi, Champa & Sandal',
    flowers: ['Champa Blossom', 'Sacred Tulsi', 'White Mogra'],
    colorTheme: 'Cream & Forest Green',
    style: 'Minimalist',
    recycled: ['Temple champa offerings', 'Reclaimed timber plinths', 'Natural clay diyas'],
  },
];

const VENUE_TYPES: EventDesign['venueType'][] = ['Indoor', 'Outdoor', 'Indoor / Outdoor'];
const EVENT_SIZES: EventDesign['eventSize'][] = ['Small', 'Medium', 'Large'];

const THEME_IMAGES = [
  '/images/haldi-decor.png',
  '/images/wedding-mandap.png',
  '/images/cat-homedecor.jpg',
  '/images/hero-floral.png',
  '/images/cat-festival.jpg',
  '/images/cat-pooja.jpg',
  '/images/cat-hamper.jpg',
  '/images/cat-frame.jpg',
];

const RECEPTION_IMAGES = [
  '/images/event-reception-ref.jpg',
  '/images/event-reception-jaali.jpg',
  '/images/event-reception-lotus.jpg',
  '/images/event-reception-arches.jpg',
  '/images/event-reception-burgundy.jpg',
  '/images/event-reception-emerald.jpg',
  '/images/event-reception-lavender.jpg',
  '/images/event-reception-peach.jpg',
];

const buildEventPool = (slug: string, count: number): string[] =>
  Array.from({ length: count }, (_, i) => `/images/events/${slug}/${String(i + 1).padStart(2, '0')}.jpg`);

const CATEGORY_EVENT_IMAGES: Record<string, string[]> = {
  marriage: buildEventPool('marriage', 22),
  reception: buildEventPool('reception', 19),
  birthday: buildEventPool('birthday', 20),
  haldi: buildEventPool('haldi', 16),
  housewarming: buildEventPool('housewarming', 21),
  engagement: buildEventPool('engagement', 20),
  'baby-shower': buildEventPool('baby-shower', 21),
  'naming-ceremony': buildEventPool('naming-ceremony', 24),
  'ganapathi-decoration': buildEventPool('ganapathi-decoration', 20),
  'temple-decoration': buildEventPool('temple-decoration', 17),
  'corporate-events': buildEventPool('corporate-events', 10),
  'customized-events': [...buildEventPool('customized-events', 26), ...buildEventPool('canopy', 10)],
};

function generateCategoryDesigns(meta: EventCategoryMeta): EventDesign[] {
  const designs: EventDesign[] = [];
  let index = 0;

  for (let m = 0; m < ARCHITECTURAL_MOTIFS.length; m++) {
    for (let b = 0; b < BOTANICAL_THEMES.length; b++) {
      index++;
      const motif = ARCHITECTURAL_MOTIFS[m];
      const theme = BOTANICAL_THEMES[b];
      const idNum = String(index).padStart(3, '0');
      const size = EVENT_SIZES[(m + b) % EVENT_SIZES.length];
      const venue = VENUE_TYPES[(m * 2 + b) % VENUE_TYPES.length];

      const sizeMultiplier = size === 'Small' ? 0.8 : size === 'Medium' ? 1.15 : 1.55;
      const priceMin = Math.round((meta.baseMin * sizeMultiplier + (m * 900 + b * 600)) / 500) * 500;
      const priceMax = Math.round((priceMin + (meta.baseMax - meta.baseMin) * 0.45) / 500) * 500;

      const setupHours = size === 'Small' ? '3–4 hours' : size === 'Medium' ? '5–7 hours' : '8–12 hours';
      const crewSize = size === 'Small' ? '3 artisans' : size === 'Medium' ? '5–6 artisans' : '8–10 artisans';

      const catImages = CATEGORY_EVENT_IMAGES[meta.slug];
      const imageUrl =
        catImages && catImages.length > 0
          ? catImages[(index - 1) % catImages.length]
          : b === 0 && m === 0
          ? meta.heroImage
          : THEME_IMAGES[(b + m) % THEME_IMAGES.length];

      designs.push({
        id: `EVT-${meta.code}-${idNum}`,
        name: `${theme.title} ${motif}`,
        category: meta.name,
        imageUrl,
        description: `A ${theme.style.toLowerCase()} ${meta.name.toLowerCase()} decoration featuring a ${motif.toLowerCase()} dressed in ${theme.flowers.join(', ')}. Built without single-use floral foam or plastic zip-ties, with post-event flower collection included for upcycling.`,
        flowerTypes: theme.flowers,
        recycledMaterials: theme.recycled,
        colorTheme: theme.colorTheme,
        style: theme.style,
        venueType: venue,
        eventSize: size,
        priceMinInr: priceMin,
        priceMaxInr: priceMax,
        customizationOptions: [
          'Custom color palette swap',
          'Couple / Event monogram on recycled flower paper',
          'Post-event garland preservation keepsake',
          'Add ambient warm LED fairy lighting',
        ],
        setupRequirements: `Setup time: ${setupHours} (${crewSize}). Requires clear ${size === 'Small' ? '10x10 ft' : size === 'Medium' ? '18x14 ft' : '28x20 ft'} floor/ground footprint and standard 15A power point for accent lighting.`,
        isIllustrativeConcept: true,
      });
    }
  }
  return designs;
}

export const EVENT_DESIGNS_CATALOG: EventDesign[] = EVENT_CATEGORIES.flatMap(generateCategoryDesigns);
