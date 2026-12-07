export interface CustomerReview {
  id: string;
  userName: string;
  city: string;
  type: 'Event Decoration' | 'Product';
  itemTitle: string;
  rating: number;
  comment: string;
  date: string;
}

export const CUSTOMER_REVIEWS: CustomerReview[] = [
  {
    id: 'REV-001',
    userName: 'Ananya Deshmukh',
    city: 'Bengaluru',
    type: 'Event Decoration',
    itemTitle: 'Sunlit Courtyard Wedding Mandap (Marriage)',
    rating: 5,
    comment:
      'Our mandap looked breathtaking! Guests could not believe every marigold and mogra garland was foam-free and collected for upcycling after the pheras.',
    date: 'Oct 2026',
  },
  {
    id: 'REV-002',
    userName: 'Rohan Kulkarni',
    city: 'Pune',
    type: 'Product',
    itemTitle: 'Marigold Sunrise Cold-Process Bar',
    rating: 5,
    comment:
      'Rich lather, gentle earthy marigold aroma, and zero synthetic harshness. Knowing it is crafted from temple-rescued petals makes it my daily staple.',
    date: 'Nov 2026',
  },
  {
    id: 'REV-003',
    userName: 'Meera & Karthik Iyer',
    city: 'Chennai',
    type: 'Event Decoration',
    itemTitle: 'Zero-Waste Haldi Brass Urli Courtyard (Haldi)',
    rating: 5,
    comment:
      'The terracotta pots, brass urlis, and cascading saffron marigolds made our Haldi morning unforgettable without a single piece of plastic.',
    date: 'Sep 2026',
  },
  {
    id: 'REV-004',
    userName: 'Priya Nair',
    city: 'Kochi',
    type: 'Product',
    itemTitle: 'Sacred Rose & Jasmine Soy Candle',
    rating: 5,
    comment:
      'Clean burn with no black soot, and the pressed rosebuds on top look gorgeous on our dining table. Gifted three jars to friends already!',
    date: 'Oct 2026',
  },
  {
    id: 'REV-005',
    userName: 'Vikramaditya Rao',
    city: 'Hyderabad',
    type: 'Event Decoration',
    itemTitle: 'Corporate Sustainable Gifting & ESG Stage',
    rating: 5,
    comment:
      'Bloom Cycle handled our 200-person summit stage and delivered custom recycled-flower soy candle hampers for every attendee.',
    date: 'Nov 2026',
  },
  {
    id: 'REV-006',
    userName: 'Sneha Joshi',
    city: 'Mysuru',
    type: 'Product',
    itemTitle: 'Charcoal-Free Temple Flora Agarbatti',
    rating: 5,
    comment:
      'Soft, pure floral fragrance during morning pooja without heavy charcoal smoke. Love the eco-friendly kraft packaging.',
    date: 'Aug 2026',
  },
  {
    id: 'REV-007',
    userName: 'Arjun & Divya Menon',
    city: 'Bengaluru',
    type: 'Event Decoration',
    itemTitle: 'Botanical Jungle Birthday Canopy (Birthday)',
    rating: 5,
    comment:
      'We wanted a balloon-free 1st birthday and Bloom Cycle delivered a magical floral canopy with zero plastic waste.',
    date: 'Oct 2026',
  },
  {
    id: 'REV-008',
    userName: 'Kavitha Subramanian',
    city: 'Coimbatore',
    type: 'Product',
    itemTitle: 'Pressed Rose & Fern Keepsake Frame',
    rating: 5,
    comment:
      'Ordered a custom frame made from my sister’s wedding garland petals—it arrived beautifully preserved in walnut wood.',
    date: 'Sep 2026',
  },
];
