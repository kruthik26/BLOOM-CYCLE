import { Product, ProductCategory } from '../types';

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  'Recycled Flower Soaps',
  'Floral Candles',
  'Agarbatti',
  'Dhoop Sticks',
  'Floral Perfume Products',
  'Decorative Bottles',
  'Floral Photo Frames',
  'Home Decor',
  'Gift Hampers',
];

const CATEGORY_IMAGES: Record<ProductCategory, string> = {
  'Recycled Flower Soaps': '/images/cat-soap.jpg',
  'Floral Candles': '/images/cat-candle.jpg',
  'Agarbatti': '/images/cat-incense.jpg',
  'Dhoop Sticks': '/images/cat-dhoop.jpg',
  'Floral Perfume Products': '/images/cat-perfume.jpg',
  'Decorative Bottles': '/images/cat-bottle.jpg',
  'Floral Photo Frames': '/images/cat-frame.jpg',
  'Home Decor': '/images/cat-homedecor.jpg',
  'Gift Hampers': '/images/cat-hamper.jpg',
};

interface CategorySeed {
  category: ProductCategory;
  code: string;
  basePrice: number;
  flowerOptions: string[];
  ingredientsBase: string[];
  benefit: string;
  customOptions: string[];
  items: Array<{ name: string; desc: string; priceOffset: number; grams: number }>;
}

const CATEGORY_SEEDS: CategorySeed[] = [
  {
    category: 'Recycled Flower Soaps',
    code: 'SOAP',
    basePrice: 249,
    flowerOptions: ['Temple Marigold & Turmeric', 'Wedding Rose & Sandalwood', 'Jasmine & Vetiver', 'Hibiscus & Kokum', 'Lotus & White Tea'],
    ingredientsBase: ['Cold-pressed Coconut Oil', 'Shea Butter', 'Upcycled Sun-dried Petals', 'Natural Glycerin'],
    benefit: 'Replaces synthetic exfoliants with sun-dried temple petals and biodegradable botanicals.',
    customOptions: ['Monogram Stamp', 'Kraft Gift Wrap', 'Essential Oil Intensity'],
    items: [
      { name: 'Marigold Sunrise Cold-Process Bar', desc: 'Gentle exfoliating bath bar infused with temple-rescued marigold petals and wild turmeric.', priceOffset: 0, grams: 45 },
      { name: 'Damask Rose Velvet Cleansing Bar', desc: 'Creamy shea-enriched soap crafted from celebration roses and Kashmiri saffron.', priceOffset: 40, grams: 50 },
      { name: 'Madurai Jasmine Dew Artisan Soap', desc: 'Soothing evening bath bar blending rescued jasmine buds with cold-pressed almond oil.', priceOffset: 30, grams: 40 },
      { name: 'Sacred Lotus & Clay Detox Bar', desc: 'Purifying botanical bar combining pond lotus petals with mineral-rich Multani mitti.', priceOffset: 50, grams: 45 },
      { name: 'Hibiscus & Kokum Silk Soap', desc: 'Richly lathering conditioning bar made from crimson hibiscus offerings and kokum butter.', priceOffset: 20, grams: 42 },
      { name: 'Saffron & Mogra Heritage Bar', desc: 'Aromatic ceremonial soap bar inspired by traditional Indian bridal ubtan rituals.', priceOffset: 70, grams: 48 },
      { name: 'Chamomile & Marigold Baby-Soft Bar', desc: 'Ultra-mild, fragrance-light soap suitable for sensitive skin with crushed marigold.', priceOffset: 35, grams: 38 },
      { name: 'Vetiver Root & Rose Scrub Bar', desc: 'Earthy, cooling exfoliating bar blending khus root fibres with dried rose dust.', priceOffset: 45, grams: 55 },
      { name: 'Sacred Basil & Genda Purifying Soap', desc: 'Refreshing daily bar uniting tulsi leaf extracts and recycled marigold blossoms.', priceOffset: 15, grams: 44 },
      { name: 'Botanical Petal Trio Travel Set', desc: 'Three travel-sized cold-process bars (Rose, Jasmine, Marigold) in reusable cotton pouch.', priceOffset: 180, grams: 95 },
    ],
  },
  {
    category: 'Floral Candles',
    code: 'CNDL',
    basePrice: 449,
    flowerOptions: ['Pressed Rose & Cedar', 'Marigold & Sweet Orange', 'Jasmine & White Musk', 'Lavender & Eucalyptus', 'Champa & Amber'],
    ingredientsBase: ['100% Natural Soy Wax', 'Lead-free Cotton Wick', 'Upcycled Pressed Petals', 'Pure Botanical Oils'],
    benefit: 'Paraffin-free soy wax infused with rescued floral essences in reusable glass vessels.',
    customOptions: ['Custom Label Message', 'Jar Finish (Amber / Clear)', 'Gift Box Ribbon'],
    items: [
      { name: 'Pressed Rose & Cedarwood Soy Jar', desc: 'Hand-poured soy candle crowned with dehydrated wedding rose petals and warm cedar.', priceOffset: 0, grams: 35 },
      { name: 'Golden Marigold & Citrus Apothecary Candle', desc: 'Bright, uplifting botanical candle celebrating temple marigolds and sweet orange peel.', priceOffset: 30, grams: 40 },
      { name: 'Night-Blooming Jasmine Sanctuary Candle', desc: 'Slow-burning 40-hour candle infused with rescued mogra and calming sandalwood.', priceOffset: 60, grams: 38 },
      { name: 'Champa & Frankincense Meditation Pillar', desc: 'Sculpted botanical pillar candle blending temple champa blossoms with pure loban.', priceOffset: 90, grams: 50 },
      { name: 'Lotus & Bergamot Floating Tealights (Set of 6)', desc: 'Eco-friendly soy tealights topped with delicate dried lotus stamens for evening tables.', priceOffset: -50, grams: 45 },
      { name: 'Eucalyptus & White Rose Ceramic Vessel', desc: 'Reusable stoneware candle filled with crisp eucalyptus and rescued white rose oil.', priceOffset: 140, grams: 42 },
      { name: 'Festive Diya Soy Wax Refill Pods (Set of 4)', desc: 'Zero-waste floral wax melts designed to refill brass and terracotta festive diyas.', priceOffset: -80, grams: 60 },
      { name: 'Sandalwood & Hibiscus Heritage Tin', desc: 'Travel-friendly brushed brass tin candle with warm Mysore sandalwood notes.', priceOffset: 20, grams: 30 },
      { name: 'Botanical Wax Melts — Temple Bouquet', desc: 'Flameless soy wax tarts embedded with crushed marigold and jasmine for diffusers.', priceOffset: -120, grams: 55 },
      { name: 'Twin-Wick Celebration Centerpiece Candle', desc: 'Statement ceramic bowl candle adorned with dried botanicals for dining tables.', priceOffset: 350, grams: 85 },
    ],
  },
  {
    category: 'Agarbatti',
    code: 'AGAR',
    basePrice: 179,
    flowerOptions: ['Temple Marigold', 'Sacred Rose', 'Mogra Jasmine', 'Nag Champa', 'Lotus & Sandal'],
    ingredientsBase: ['Upcycled Temple Flower Powder', 'Natural Jigat Bark Binder', 'Bamboo Splint', 'Pure Resin'],
    benefit: 'Charcoal-free incense hand-rolled from dried temple flowers, preventing river dumping.',
    customOptions: ['Pack Size (40 / 80 / 160 Sticks)', 'Ceramic Holder Add-on'],
    items: [
      { name: 'Charcoal-Free Temple Marigold Agarbatti', desc: 'Hand-rolled incense sticks crafted from sacred marigold offerings with warm honeyed notes.', priceOffset: 0, grams: 120 },
      { name: 'Kashi Rose & Guggul Incense Sticks', desc: 'Delicate floral-resinous aroma made by sun-drying wedding roses and pure guggul.', priceOffset: 20, grams: 130 },
      { name: 'Madurai Jasmine Morning Prayer Sticks', desc: 'Sweet, uplifting jasmine agarbatti rolled without synthetic dip perfumes or charcoal.', priceOffset: 25, grams: 115 },
      { name: 'Sacred Lotus & Mysore Sandal Agarbatti', desc: 'Meditative, woody-floral incense ideal for yoga studios and quiet morning rituals.', priceOffset: 50, grams: 140 },
      { name: 'Nag Champa & Vetiver Earth Sticks', desc: 'Classic temple fragrance reimagined using 100% recycled blossoms and khus root.', priceOffset: 30, grams: 125 },
      { name: 'Tulsi & Marigold Air-Purifying Incense', desc: 'Crisp herbal-floral blend crafted from holy basil leaves and rescued festival garlands.', priceOffset: 10, grams: 120 },
      { name: 'Saffron & White Rose Evening Incense', desc: 'Luxurious, gentle smoke incense crafted for serene living spaces and guest welcomes.', priceOffset: 65, grams: 135 },
      { name: 'Lavender & Chamomile Sleep Agarbatti', desc: 'Calming botanical sticks rolled from upcycled event lavender and chamomile blooms.', priceOffset: 45, grams: 110 },
      { name: 'Cedar & Hibiscus Forest Incense', desc: 'Grounding Himalayan cedarwood paired with sun-dried crimson hibiscus petals.', priceOffset: 35, grams: 125 },
      { name: 'Five-Element Temple Incense Assortment', desc: 'Curated box of 5 botanical blends with a handcrafted terracotta ash catcher.', priceOffset: 170, grams: 280 },
    ],
  },
  {
    category: 'Dhoop Sticks',
    code: 'DHOP',
    basePrice: 199,
    flowerOptions: ['Loban & Marigold', 'Rose & Guggal', 'Camphor & Jasmine', 'Sandal & Lotus', 'Havan Herb Blend'],
    ingredientsBase: ['Dehydrated Floral Pulp', 'Cow Ghee & Natural Resins', 'Halmid & Honey', 'Essential Oils'],
    benefit: '100% bamboo-less dhoop cones and cups made from recycled floral biomass.',
    customOptions: ['Brass Dhoop Stand Add-on', 'Refill Pouch'],
    items: [
      { name: 'Sambrani Loban & Marigold Dhoop Cups (12 pcs)', desc: 'Ready-to-light floral husk cups filled with pure benzoin resin and marigold dust.', priceOffset: 0, grams: 180 },
      { name: 'Bamboo-Less Rose Petal Dhoop Cones', desc: 'Hand-molded cones of crushed celebration roses and natural guggal for clean burning.', priceOffset: 20, grams: 150 },
      { name: 'Sacred Havan Samagri Dhoop Sticks', desc: 'Traditional purifying blend of recycled temple flowers, desi ghee, and aromatic herbs.', priceOffset: 40, grams: 165 },
      { name: 'Bhimseni Camphor & Jasmine Dhoop Cones', desc: 'Crisp, clearing aroma combining pure camphor crystals with upcycled mogra.', priceOffset: 50, grams: 140 },
      { name: 'Panchagavya & Marigold Temple Dhoop', desc: 'Eco-conscious dhoop cylinders crafted with floral waste and traditional purifying botanicals.', priceOffset: 30, grams: 175 },
      { name: 'Mysore Sandal & Lotus Dhoop Logs', desc: 'Thick, slow-smoldering dhoop sticks for deep meditation and architectural spaces.', priceOffset: 80, grams: 190 },
      { name: 'Kesar & Chameli Festive Dhoop Cones', desc: 'Warm saffron and jasmine cones packaged in a reusable embossed brass tin.', priceOffset: 70, grams: 155 },
      { name: 'Citronella & Marigold Patio Dhoop Coils', desc: 'Outdoor botanical coils that naturally freshen garden spaces using recycled petals.', priceOffset: 45, grams: 210 },
      { name: 'Vetiver & Hibiscus Cooling Dhoop', desc: 'Earthy summer dhoop crafted from khus root and sun-cured hibiscus blossoms.', priceOffset: 25, grams: 150 },
      { name: 'Brass Burner & 30-Cone Floral Sanctuary Set', desc: 'Complete dhoop ritual kit featuring a hand-beaten brass holder and 30 floral cones.', priceOffset: 240, grams: 300 },
    ],
  },
  {
    category: 'Floral Perfume Products',
    code: 'PERF',
    basePrice: 549,
    flowerOptions: ['Kannauj Rose', 'Mogra Jasmine', 'Marigold & Neroli', 'Champa & Oud', 'Lotus Mist'],
    ingredientsBase: ['Steam-Distilled Floral Hydrosol', 'Jojoba Carrier Oil', 'Upcycled Blossom Extracts', 'Botanical Alcohol'],
    benefit: 'Small-batch botanical fragrances capturing second-life essences of rescued celebration blooms.',
    customOptions: ['Engraved Glass Bottle', 'Gift Pouch'],
    items: [
      { name: 'Kannauj Rose & Vetiver Roll-On Attar', desc: 'Alcohol-free botanical attar distilled from rescued wedding roses in a jojoba base.', priceOffset: 0, grams: 80 },
      { name: 'Madurai Mogra Pure Floral Mist (100 ml)', desc: 'Refreshing linen and body mist hydrosol extracted from upcycled jasmine garlands.', priceOffset: 50, grams: 120 },
      { name: 'Golden Marigold & Neroli Eau de Parfum', desc: 'Bright, sunlit natural perfume pairing temple marigold absolutes with bitter orange.', priceOffset: 350, grams: 140 },
      { name: 'Sacred Champa & Sandalwood Solid Perfume', desc: 'Beeswax-free candelilla solid balm in a pocket-sized hammered brass compact.', priceOffset: -80, grams: 65 },
      { name: 'Night Lotus & White Tea Room Spray', desc: 'Botanical home mist crafted to refresh upholstery and living rooms naturally.', priceOffset: 100, grams: 110 },
      { name: 'Hibiscus & Bergamot Hair & Body Mist', desc: 'Lightweight conditioning fragrance mist made with upcycled hibiscus distillate.', priceOffset: 40, grams: 95 },
      { name: 'Saffron & Damask Rose Evening Elixir', desc: 'Concentrated botanical oil perfume with warm amber and rescued rose heart notes.', priceOffset: 420, grams: 130 },
      { name: 'Cedar & Temple Blossom Wardrobe Sachets (Set of 4)', desc: 'Linen-wrapped dried petal and essential oil sachets for closets and luggage.', priceOffset: -150, grams: 160 },
      { name: 'Botanical Reed Diffuser — Jasmine Courtyard', desc: '150 ml amber glass diffuser with natural rattan reeds and floral hydrosol blend.', priceOffset: 250, grams: 150 },
      { name: 'Discovery Trio: 3x10ml Recycled Floral Attars', desc: 'Curated sampler featuring Rose, Mogra, and Champa botanical roll-ons.', priceOffset: 150, grams: 145 },
    ],
  },
  {
    category: 'Decorative Bottles',
    code: 'BOTL',
    basePrice: 499,
    flowerOptions: ['Pressed Marigold & Fern', 'Crimson Rose & Gold Leaf', 'Lavender & Baby Breath', 'Bougainvillea', 'Jasmine & Eucalyptus'],
    ingredientsBase: ['Reclaimed Glass Bottle', 'Bio-Resin / Dried Preservation', 'Cork Stopper', 'Pressed Flowers'],
    benefit: 'Double upcycling: reclaimed glass bottles preserved with rescued celebration flowers.',
    customOptions: ['Warm Fairy Lights Inside', 'Custom Name Calligraphy'],
    items: [
      { name: 'Pressed Marigold & Fern Apothecary Bottle', desc: 'Reclaimed amber glass vessel showcasing sun-dried temple marigolds and wild fern.', priceOffset: 0, grams: 60 },
      { name: 'Illuminated Rose & Eucalyptus Glass Lamp Bottle', desc: 'Upcycled wine bottle filled with preserved wedding roses and warm copper LEDs.', priceOffset: 150, grams: 75 },
      { name: 'Bougainvillea & Gold-Leaf Table Vase', desc: 'Vibrant magenta pressed bougainvillea suspended in a minimalist clear glass silhouette.', priceOffset: 80, grams: 65 },
      { name: 'Lavender & Baby’s Breath Bedside Carafe', desc: 'Delicate pastel botanical bottle bringing calm French-country charm to nightstands.', priceOffset: 100, grams: 55 },
      { name: 'Twin Corked Herbarium Display Bottles', desc: 'Pair of tall apothecary bottles preserving contrasting yellow and white wedding blooms.', priceOffset: 240, grams: 110 },
      { name: 'Hand-Painted Mandala & Dried Petal Bottle', desc: 'Artisan-painted recycled bottle accented with sealed marigold and rose motifs.', priceOffset: 180, grams: 70 },
      { name: 'Minimalist Single-Stem Dried Lotus Bud Vase', desc: 'Sleek frosted glass vessel paired with a preserved lotus pod and eucalyptus sprig.', priceOffset: 50, grams: 50 },
      { name: 'Festive Toran Accent Hanging Bottles (Set of 3)', desc: 'Miniature jute-tied glass bottles filled with colorful dried festival petals.', priceOffset: 120, grams: 90 },
      { name: 'Monogrammed Wedding Memory Bottle', desc: 'Bespoke keepsake bottle preserving actual dried petals with custom date calligraphy.', priceOffset: 300, grams: 85 },
      { name: 'Amber Glass Botanical Oil & Herb Display Set', desc: 'Trio of kitchen/dining counter decorative bottles with preserved citrus and blooms.', priceOffset: 280, grams: 120 },
    ],
  },
  {
    category: 'Floral Photo Frames',
    code: 'FRAM',
    basePrice: 699,
    flowerOptions: ['Wedding Rose & Jasmine', 'Marigold & Mango Leaf', 'Pastel Hydrangea', 'Lotus & Fern', 'Mixed Celebration'],
    ingredientsBase: ['Reclaimed Teak Wood', 'Handmade Floral Seed Paper', 'Pressed Petals', 'Clear Glass'],
    benefit: 'Frames crafted from reclaimed wood and handmade recycled-flower paper.',
    customOptions: ['Frame Size (5x7 / 8x10)', 'Engraved Brass Plaque'],
    items: [
      { name: 'Pressed Wedding Rose Floating Glass Frame', desc: 'Double-glass brass-edged frame suspending preserved crimson roses around your photo.', priceOffset: 0, grams: 70 },
      { name: 'Reclaimed Teak & Marigold Border Frame', desc: 'Warm timber frame inlaid with sealed golden marigold petals and natural resin.', priceOffset: 120, grams: 85 },
      { name: 'Handmade Floral Paper Mat Collage Frame', desc: 'Archival frame featuring a deckle-edged mat crafted from 100% recycled flower pulp.', priceOffset: 50, grams: 60 },
      { name: 'Jasmine & Eucalyptus Shadow Box Frame', desc: 'Deep shadow box preserving 3D dried garlands alongside cherished family portraits.', priceOffset: 280, grams: 130 },
      { name: 'Minimalist Herbarium Botanical Art Frame', desc: 'Ready-to-hang framed botanical composition of pressed lotus petals and fern fronds.', priceOffset: -50, grams: 55 },
      { name: 'Golden Anniversary Pressed Garland Keepsake', desc: 'Museum-style frame designed to preserve ceremonial wedding varmala petals.', priceOffset: 450, grams: 160 },
      { name: 'Baby’s First Portrait Pastel Petal Frame', desc: 'Soft sage and cream frame adorned with delicate dried baby’s breath and rosebuds.', priceOffset: 90, grams: 65 },
      { name: 'Tabletop Brass & Dried Hibiscus Easel Frame', desc: 'Standing brass portrait frame with pressed crimson hibiscus corner accents.', priceOffset: 140, grams: 75 },
      { name: 'Triptych Wall Gallery Floral Frame Set', desc: 'Set of three coordinated teak frames with matching pressed botanical borders.', priceOffset: 650, grams: 180 },
      { name: 'Custom Engraved Couple Name Floral Frame', desc: 'Personalized gift frame combining laser-etched wood with preserved celebration blooms.', priceOffset: 250, grams: 95 },
    ],
  },
  {
    category: 'Home Decor',
    code: 'DECO',
    basePrice: 599,
    flowerOptions: ['Marigold & Cane', 'Rose & Brass', 'Lotus & Terracotta', 'Lavender & Linen', 'Eucalyptus'],
    ingredientsBase: ['Pressed Floral Pulp', 'Natural Cane & Jute', 'Terracotta', 'Recycled Cotton'],
    benefit: 'Biodegradable, artisan-crafted home accents replacing plastic decor.',
    customOptions: ['Color Accent', 'Size Variant'],
    items: [
      { name: 'Pressed Floral Pulp Lampshade — Warm Amber', desc: 'Translucent handmade lamp shade embedded with real dried petals that glow softly.', priceOffset: 300, grams: 140 },
      { name: 'Handwoven Jute & Dried Marigold Wall Hanging', desc: 'Boho-traditional wall tapestry woven with upcycled marigold pompoms and cotton cord.', priceOffset: 0, grams: 180 },
      { name: 'Botanical Resin & Wood Serving Coasters (Set of 4)', desc: 'Reclaimed acacia coasters inlaid with pressed jasmine, rose, and fern leaves.', priceOffset: -100, grams: 90 },
      { name: 'Terracotta Urli Bowl with Dried Lotus Potpourri', desc: 'Hand-thrown clay urli paired with fragrant sun-dried petals for entryway consoles.', priceOffset: 220, grams: 210 },
      { name: 'Recycled Flower Paper Table Runner', desc: 'Textured, petal-flecked artisanal table runner for sustainable dinner hosting.', priceOffset: -150, grams: 120 },
      { name: 'Preserved Eucalyptus & Rose Door Wreath', desc: 'Long-lasting natural grapevine wreath dressed in dehydrated celebration florals.', priceOffset: 400, grams: 260 },
      { name: 'Floral-Dyed Organic Cotton Cushion Covers (Pair)', desc: 'Soft handloom cushion covers naturally dyed using temple marigold and hibiscus.', priceOffset: 280, grams: 190 },
      { name: 'Pressed Botanical Tray — Brass & Glass', desc: 'Vanity and tea serving tray featuring a preserved meadow of rescued petals.', priceOffset: 350, grams: 115 },
      { name: 'Macrame Plant Hanger with Floral Dyed Tassels', desc: 'Hand-knotted cotton hanger accented with marigold-dyed botanical tassels.', priceOffset: -80, grams: 80 },
      { name: 'Centerpiece Cane Basket with Dried Floral Bouquet', desc: 'Woven bamboo basket filled with a zero-maintenance preserved floral arrangement.', priceOffset: 320, grams: 240 },
    ],
  },
  {
    category: 'Gift Hampers',
    code: 'HAMP',
    basePrice: 1299,
    flowerOptions: ['Royal Rose & Sandal', 'Festive Marigold', 'Serene Jasmine', 'Temple Wellness', 'Eco-Luxury Mix'],
    ingredientsBase: ['Handwoven Cane Basket', 'Seed Paper Greeting Card', 'Upcycled Floral Products', 'Cotton Ribbon'],
    benefit: 'Zero-plastic gifting hampers supporting circular floral economies and women artisans.',
    customOptions: ['Corporate Logo Sleeve', 'Handwritten Note Card'],
    items: [
      { name: 'The Second Life Sanctuary Hamper', desc: 'Includes floral soy candle, two cold-process soaps, agarbatti, and seed paper card.', priceOffset: 0, grams: 280 },
      { name: 'Royal Wedding Return Gift Hamper', desc: 'Elegant keepsake box with Kannauj rose attar, dhoop cones, and pressed petal frame.', priceOffset: 350, grams: 310 },
      { name: 'Festive Diwali Zero-Waste Celebration Box', desc: 'Cane hamper with floral rangoli, soy diya refills, sambrani cups, and brass holder.', priceOffset: 200, grams: 420 },
      { name: 'Mindful Corporate Welcome Kit', desc: 'Recycled-flower notebook, botanical desk candle, herbal incense, and seed pencil.', priceOffset: 150, grams: 260 },
      { name: 'Bridal Haldi & Spa Self-Care Basket', desc: 'Marigold ubtan soap, jasmine mist, rose bath salts, and handloom cotton towel.', priceOffset: 450, grams: 340 },
      { name: 'Housewarming Blessing Trunk', desc: 'Terracotta urli, dried potpourri, sandal agarbatti, and floral kumkum-haldi set.', priceOffset: 550, grams: 480 },
      { name: 'Mother’s Day Botanical Keepsake Box', desc: 'Pressed rose bottle lamp, solid perfume compact, and hibiscus silk soap.', priceOffset: 300, grams: 290 },
      { name: 'Sacred Temple Devotee Gift Set', desc: 'Five-element temple incense, loban dhoop, chandan paste, and cotton mala.', priceOffset: -200, grams: 360 },
      { name: 'Eco-Luxury Home Fragrance Trio Hamper', desc: 'Reed diffuser, linen mist, and wardrobe sachets in a reusable linen-lined box.', priceOffset: 500, grams: 320 },
      { name: 'Grand Sustainable Celebration Trunk', desc: 'Our flagship 8-piece artisanal collection celebrating circular floral craftsmanship.', priceOffset: 1200, grams: 650 },
    ],
  },
];

const FLOWER_IMAGE_POOL = [
  '/images/cat-soap.jpg',
  '/images/cat-candle.jpg',
  '/images/cat-incense.jpg',
  '/images/cat-dhoop.jpg',
  '/images/cat-pooja.jpg',
  '/images/cat-perfume.jpg',
  '/images/cat-bottle.jpg',
  '/images/cat-frame.jpg',
  '/images/cat-homedecor.jpg',
  '/images/cat-hamper.jpg',
  '/images/cat-festival.jpg',
  '/images/cat-customgift.jpg',
  '/images/floral-products.png',
  '/images/haldi-decor.png',
  '/images/hero-floral.png',
  '/images/wedding-mandap.png',
];

const buildPool = (folder: string, count: number): string[] =>
  Array.from({ length: count }, (_, i) => `/images/${folder}/${String(i + 1).padStart(2, '0')}.jpg`);

const CATEGORY_PRODUCT_IMAGES: Partial<Record<ProductCategory, string[]>> = {
  'Recycled Flower Soaps': [
    '/images/prod-soap-rose-marble.jpg',
    '/images/prod-soap-botanical-rose.jpg',
    '/images/prod-soap-pink-rosebud.jpg',
    '/images/prod-soap-rose-trio.jpg',
    '/images/prod-soap-duo-wood.jpg',
    '/images/prod-soap-chamomile.jpg',
    '/images/prod-soap-daisy-linen.jpg',
    '/images/cat-soap.jpg',
  ],
  'Floral Perfume Products': buildPool('products/perfumes', 35),
  'Floral Candles': [
    '/images/prod-candle-rose-pillars.jpg',
    '/images/prod-candle-lavender-glow.jpg',
    '/images/prod-candle-amaranth-trio.jpg',
    '/images/prod-candle-mosaic-pillar.jpg',
    '/images/prod-candle-rosebud-rim.jpg',
    '/images/prod-candle-vibrant-bloom.jpg',
    '/images/prod-candle-handheld-glow.jpg',
    '/images/prod-candle-botanical-taper.jpg',
    '/images/cat-candle.jpg',
  ],
  'Dhoop Sticks': buildPool('products/dhoop', 13),
  'Decorative Bottles': buildPool('products/bottles', 13),
  'Floral Photo Frames': buildPool('products/frames', 20),
  'Home Decor': buildPool('products/homedecor', 17),
  'Gift Hampers': buildPool('products/hampers', 21),
  Agarbatti: ['/images/cat-incense.jpg', '/images/prod-dhoop-rose-temple.jpg'],
};

function getDistinctProductImage(
  category: ProductCategory,
  _catIdx: number,
  itemIdx: number,
  _flowerType: string
): string {
  const catList = CATEGORY_PRODUCT_IMAGES[category];
  if (catList && catList.length > 0) {
    return catList[itemIdx % catList.length];
  }
  return CATEGORY_IMAGES[category];
}

export const PRODUCTS_CATALOG: Product[] = CATEGORY_SEEDS.flatMap((seed, catIdx) =>
  seed.items.map((item, itemIdx) => {
    const idNum = String(catIdx * 10 + itemIdx + 1).padStart(3, '0');
    const flowerType = seed.flowerOptions[itemIdx % seed.flowerOptions.length];
    const price = Math.max(99, seed.basePrice + item.priceOffset);
    return {
      id: `BC-${seed.code}-${idNum}`,
      slug: `${seed.code.toLowerCase()}-${idNum}-${item.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
      name: item.name,
      category: seed.category,
      description: item.desc,
      priceInr: price,
      stockQuantity: 15 + ((catIdx * 7 + itemIdx * 5) % 45),
      ingredients: [...seed.ingredientsBase, flowerType],
      flowerType,
      environmentalBenefit: seed.benefit,
      rating: Number((4.5 + ((itemIdx + catIdx) % 5) * 0.1).toFixed(1)),
      reviewCount: 4 + ((catIdx * 3 + itemIdx * 2) % 18),
      customizationOptions: seed.customOptions,
      imageUrl: getDistinctProductImage(seed.category, catIdx, itemIdx, flowerType),
      isSampleCatalog: true,
      featured: itemIdx < 2 && catIdx < 6,
      flowersRecycledGrams: item.grams,
    };
  })
);
