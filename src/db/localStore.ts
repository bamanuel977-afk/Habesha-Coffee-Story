import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

export interface LocalUserRecord {
  id: number;
  uid: string;
  email: string;
  fullName: string;
  phone: string;
  role: 'owner' | 'manager' | 'staff' | 'customer';
  passwordHash: string;
  newsletterOptIn: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface LocalAddressRecord {
  id: number;
  userId: number;
  label: string;
  fullName: string;
  phone: string;
  street: string;
  city: string;
  notes: string;
  isDefault: boolean;
  createdAt: string;
}

export interface LocalCategoryRecord {
  id: number;
  slug: string;
  name: string;
  description: string;
  sortOrder: number;
  createdAt: string;
}

export interface LocalProductRecord {
  id: number;
  slug: string;
  name: string;
  categoryId: number | null;
  categorySlug: string;
  origin: string;
  region: string;
  supplierInfo: string;
  roastLevel: string;
  processingMethod: string;
  flavorNotes: string;
  description: string;
  basePriceEtb: number;
  weightLabel: string;
  stockQuantity: number;
  lowStockThreshold: number;
  isFeatured: boolean;
  isPublished: boolean;
  isDeleted: boolean;
  images: string[];
  variants: Array<{ label: string; priceEtb: number }>;
  ratingAvg: number;
  ratingCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface LocalArticleRecord {
  id: number;
  slug: string;
  title: string;
  category: string;
  author: string;
  excerpt: string;
  content: string;
  coverImage: string;
  readingMinutes: number;
  isPublished: boolean;
  publishedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface LocalCouponRecord {
  id: number;
  code: string;
  description: string;
  discountType: 'percent' | 'fixed';
  discountValue: number;
  minOrderEtb: number;
  maxUses: number;
  usedCount: number;
  isActive: boolean;
  createdAt: string;
}

export interface LocalCartItemRecord {
  id: number;
  productId: number | null;
  itemTitle: string;
  itemImage: string;
  variantLabel: string;
  unitPriceEtb: number;
  quantity: number;
  customMetadata: Record<string, unknown>;
}

export interface LocalOrderItemRecord {
  id: number;
  orderId: number;
  productId: number | null;
  productName: string;
  variantLabel: string;
  unitPriceEtb: number;
  quantity: number;
}

export interface LocalOrderRecord {
  id: number;
  referenceNumber: string;
  userId: number | null;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  deliveryMethod: string;
  deliveryAddress: string;
  city: string;
  deliveryNotes: string;
  paymentMethod: string;
  paymentStatus: string;
  orderStatus: string;
  subtotalEtb: number;
  discountEtb: number;
  deliveryFeeEtb: number;
  totalEtb: number;
  couponCode: string;
  currency: string;
  assignedDriver: string;
  statusHistory: Array<{ status: string; timestamp: string; note?: string }>;
  items: LocalOrderItemRecord[];
  createdAt: string;
  updatedAt: string;
}

export interface LocalReservationRecord {
  id: number;
  referenceCode: string;
  userId: number | null;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  reservationDate: string;
  reservationTime: string;
  guestCount: number;
  reservationType: 'table' | 'private_ceremony' | 'special_event';
  status: 'pending' | 'approved' | 'rejected' | 'cancelled';
  specialRequests: string;
  createdAt: string;
}

export interface LocalReviewRecord {
  id: number;
  productId: number;
  userId: number | null;
  authorName: string;
  rating: number;
  comment: string;
  isVerifiedPurchase: boolean;
  isApproved: boolean;
  createdAt: string;
}

export interface LocalSubscriptionRecord {
  id: number;
  userId: number;
  productId: number | null;
  productName: string;
  cadence: 'weekly' | 'monthly';
  weightLabel: string;
  priceEtb: number;
  deliveryAddress: string;
  status: 'active' | 'paused' | 'cancelled';
  nextDeliveryDate: string;
  createdAt: string;
  updatedAt: string;
}

export interface LocalNewsletterRecord {
  id: number;
  email: string;
  isActive: boolean;
  subscribedAt: string;
  unsubscribedAt: string | null;
}

export interface LocalMessageRecord {
  id: number;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: 'new' | 'replied' | 'resolved';
  createdAt: string;
}

export interface LocalTransactionRecord {
  id: number;
  orderId: number;
  provider: string;
  providerRef: string;
  amountEtb: number;
  status: string;
  createdAt: string;
}

export interface LocalStockMovementRecord {
  id: number;
  productId: number;
  delta: number;
  reason: string;
  actorUid: string;
  createdAt: string;
}

export interface LocalAuditLogRecord {
  id: number;
  actorUid: string;
  actorEmail: string;
  action: string;
  entityType: string;
  entityId: string;
  detailsJson: string;
  createdAt: string;
}

export interface LocalSiteContent {
  heroHeadline: string;
  heroSubheadline: string;
  promoBanner: string;
  promoBannerEnabled: boolean;
  storyMission: string;
  storyVision: string;
  address: string;
  phone: string;
  email: string;
  whatsappNumber: string;
  openingHours: string;
  deliveryFeeEtb: number;
  freeDeliveryThresholdEtb: number;
  codEnabled: boolean;
}

interface LocalDbData {
  counters: Record<string, number>;
  users: LocalUserRecord[];
  addresses: LocalAddressRecord[];
  favorites: Array<{ userId: number; productId: number }>;
  carts: Record<string, LocalCartItemRecord[]>;
  categories: LocalCategoryRecord[];
  products: LocalProductRecord[];
  articles: LocalArticleRecord[];
  coupons: LocalCouponRecord[];
  orders: LocalOrderRecord[];
  reservations: LocalReservationRecord[];
  reviews: LocalReviewRecord[];
  subscriptions: LocalSubscriptionRecord[];
  newsletterSubscribers: LocalNewsletterRecord[];
  messages: LocalMessageRecord[];
  transactions: LocalTransactionRecord[];
  stockMovements: LocalStockMovementRecord[];
  auditLogs: LocalAuditLogRecord[];
  siteContent: LocalSiteContent;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DATA_FILE = path.join(DATA_DIR, 'habesha_local_db.json');

const IMG = {
  heroCeremony: '/src/assets/images/hero_ceremony_scene_1796641345492.jpg',
  yirgacheffeBag: '/src/assets/images/coffee_yirgacheffe_bag_1796641367966.jpg',
  jebenaSet: '/src/assets/images/coffee_jebena_set_1796641371225.jpg',
  sidamaBeans: '/src/assets/images/coffee_sidama_beans_1796641369895.jpg',
  interior: '/src/assets/images/coffee_house_interior_1796641370561.jpg',
  highlands: '/src/assets/images/ethiopian_highlands_origin_1796641371607.jpg',
};

export const DEFAULT_LOCAL_SITE_CONTENT: LocalSiteContent = {
  heroHeadline: 'More Than Coffee. A Taste of Ethiopia.',
  heroSubheadline:
    'Experience the warmth, heritage, and exceptional taste of Ethiopian coffee.',
  promoBanner:
    'Complimentary Addis Ababa courier delivery on orders above 3,500 ETB · Use code HABESHA10',
  promoBannerEnabled: true,
  storyMission:
    'To honor Ethiopia as the birthplace of coffee by connecting discerning coffee lovers directly with traceable highland lots and authentic ceremonial hospitality.',
  storyVision:
    'A global specialty coffee house where Ethiopian craft, farmers, and cultural ceremony stand proudly at the summit of luxury hospitality.',
  address: 'Bole Medhanialem Road, Cameroon Street, Addis Ababa, Ethiopia',
  phone: '+251 11 600 4820',
  email: 'concierge@habeshacoffeehouse.et',
  whatsappNumber: '251116004820',
  openingHours:
    'Daily 07:00 AM – 09:30 PM (Traditional Ceremony Hours: 10:00 AM, 02:30 PM, 06:00 PM)',
  deliveryFeeEtb: 250,
  freeDeliveryThresholdEtb: 3500,
  codEnabled: true,
};

function defaultCategories(now: string): LocalCategoryRecord[] {
  return [
    { id: 1, slug: 'yirgacheffe', name: 'Yirgacheffe', description: 'Floral, tea-like washed and natural lots from southern Ethiopia.', sortOrder: 1, createdAt: now },
    { id: 2, slug: 'sidama', name: 'Sidama', description: 'Silky stone-fruit and sweet berry profiles from fertile highlands.', sortOrder: 2, createdAt: now },
    { id: 3, slug: 'guji', name: 'Guji', description: 'Complex tropical fruit, honeyed sweetness, and crisp citrus clarity.', sortOrder: 3, createdAt: now },
    { id: 4, slug: 'harar', name: 'Harar', description: 'Sun-dried heirloom lots celebrated for dark cocoa and wild blueberry notes.', sortOrder: 4, createdAt: now },
    { id: 5, slug: 'limu', name: 'Limu', description: 'Balanced winey body with gentle spice and bright sweet citrus.', sortOrder: 5, createdAt: now },
    { id: 6, slug: 'ground-coffee', name: 'Ground Coffee', description: 'Freshly ground to order for jebena, pour-over, or espresso.', sortOrder: 6, createdAt: now },
    { id: 7, slug: 'jebena-finjal', name: 'Jebena & Finjal Sets', description: 'Hand-shaped Ethiopian black clay jebenas, porcelain finjals, and trays.', sortOrder: 7, createdAt: now },
    { id: 8, slug: 'equipment', name: 'Coffee Equipment', description: 'Brass scoops, traditional roasting pans (mitad), and ceremony tools.', sortOrder: 8, createdAt: now },
    { id: 9, slug: 'gift-packages', name: 'Gift Packages', description: 'Curated luxury Ethiopian heritage tasting collections and ceremony hampers.', sortOrder: 9, createdAt: now },
  ];
}

function defaultProducts(now: string): LocalProductRecord[] {
  return [
    {
      id: 1,
      slug: 'yirgacheffe-heirloom-washed',
      name: 'Yirgacheffe Heirloom Washed Reserve',
      categoryId: 1,
      categorySlug: 'yirgacheffe',
      origin: 'Ethiopia',
      region: 'Yirgacheffe',
      supplierInfo: 'Smallholder washing station cooperative lot, Gedeb zone',
      roastLevel: 'Light-Medium',
      processingMethod: 'Washed',
      flavorNotes: 'White Jasmine, Bergamot, White Peach, Honeyed Finish',
      description:
        'Delicate floral aromatics meet bright bergamot clarity in this washed Yirgacheffe heirloom roast. Crafted in small batches to showcase the unmistakable tea-like elegance of southern Ethiopia.',
      basePriceEtb: 1450,
      weightLabel: '250g',
      stockQuantity: 42,
      lowStockThreshold: 10,
      isFeatured: true,
      isPublished: true,
      isDeleted: false,
      images: [IMG.yirgacheffeBag, IMG.highlands, IMG.sidamaBeans],
      variants: [
        { label: '250g Whole Bean', priceEtb: 1450 },
        { label: '500g Whole Bean', priceEtb: 2750 },
        { label: '1kg Roaster Reserve', priceEtb: 5200 },
        { label: '250g Jebena Fine Grind', priceEtb: 1490 },
      ],
      ratingAvg: 4.95,
      ratingCount: 18,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 2,
      slug: 'sidama-highland-natural',
      name: 'Sidama Highland Sun-Dried Natural',
      categoryId: 2,
      categorySlug: 'sidama',
      origin: 'Ethiopia',
      region: 'Sidama',
      supplierInfo: 'Traceable Sidama highland smallholder producers',
      roastLevel: 'Medium',
      processingMethod: 'Natural (Sun-Dried)',
      flavorNotes: 'Ripe Apricot, Red Berry Jam, Dark Chocolate, Velvety Body',
      description:
        'Slow-dried on raised bamboo beds under the Ethiopian highland sun, our Sidama Natural unfolds with syrupy stone fruit sweetness and a rich cocoa linger ideal for both jebena and espresso.',
      basePriceEtb: 1380,
      weightLabel: '250g',
      stockQuantity: 36,
      lowStockThreshold: 10,
      isFeatured: true,
      isPublished: true,
      isDeleted: false,
      images: [IMG.sidamaBeans, IMG.highlands, IMG.yirgacheffeBag],
      variants: [
        { label: '250g Whole Bean', priceEtb: 1380 },
        { label: '500g Whole Bean', priceEtb: 2600 },
        { label: '1kg Whole Bean', priceEtb: 4950 },
      ],
      ratingAvg: 4.9,
      ratingCount: 14,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 3,
      slug: 'guji-highland-honey-reserve',
      name: 'Guji Highland Reserve',
      categoryId: 3,
      categorySlug: 'guji',
      origin: 'Ethiopia',
      region: 'Guji',
      supplierInfo: 'Guji highland producer network, Oromia region',
      roastLevel: 'Light-Medium',
      processingMethod: 'Natural',
      flavorNotes: 'Mandarin Blossom, Tropical Mango, Cane Sugar, Crisp Cocoa',
      description:
        'Grown under native shade canopy in the lush valleys of Guji, this vibrant lot delivers sparkling citrus acidity balanced by lush tropical fruit sweetness.',
      basePriceEtb: 1520,
      weightLabel: '250g',
      stockQuantity: 28,
      lowStockThreshold: 8,
      isFeatured: true,
      isPublished: true,
      isDeleted: false,
      images: [IMG.yirgacheffeBag, IMG.sidamaBeans],
      variants: [
        { label: '250g Whole Bean', priceEtb: 1520 },
        { label: '500g Whole Bean', priceEtb: 2890 },
        { label: '1kg Whole Bean', priceEtb: 5450 },
      ],
      ratingAvg: 4.92,
      ratingCount: 11,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 4,
      slug: 'harar-longberry-heritage',
      name: 'Harar Longberry Sun-Dried Heritage',
      categoryId: 4,
      categorySlug: 'harar',
      origin: 'Ethiopia',
      region: 'Harar',
      supplierInfo: 'Eastern Ethiopian heritage smallholder lots, Harar',
      roastLevel: 'Medium-Dark',
      processingMethod: 'Natural (Dry-Processed)',
      flavorNotes: 'Wild Blueberry, Cardamom Spice, Bittersweet Cacao, Winey Finish',
      description:
        'One of the oldest celebrated coffee styles in the world. Our Harar Longberry offers intense aromatic spice, dark chocolate depth, and wild berry resonance.',
      basePriceEtb: 1490,
      weightLabel: '250g',
      stockQuantity: 19,
      lowStockThreshold: 8,
      isFeatured: true,
      isPublished: true,
      isDeleted: false,
      images: [IMG.sidamaBeans, IMG.yirgacheffeBag],
      variants: [
        { label: '250g Whole Bean', priceEtb: 1490 },
        { label: '500g Whole Bean', priceEtb: 2820 },
        { label: '250g Traditional Jebena Grind', priceEtb: 1520 },
      ],
      ratingAvg: 4.88,
      ratingCount: 9,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 5,
      slug: 'limu-forest-washed',
      name: 'Limu Forest Washed Estate',
      categoryId: 5,
      categorySlug: 'limu',
      origin: 'Ethiopia',
      region: 'Limu',
      supplierInfo: 'Western Ethiopian forest-grown cooperative lots, Limu',
      roastLevel: 'Medium',
      processingMethod: 'Washed',
      flavorNotes: 'Sweet Orange, Warm Clove, Caramelized Sugar, Silky Mouthfeel',
      description:
        'Harvested from western Ethiopia’s verdant highland forests, Limu delivers a rounded, winey sweetness with gentle baking spice and effortless balance.',
      basePriceEtb: 1320,
      weightLabel: '250g',
      stockQuantity: 31,
      lowStockThreshold: 8,
      isFeatured: false,
      isPublished: true,
      isDeleted: false,
      images: [IMG.yirgacheffeBag, IMG.highlands],
      variants: [
        { label: '250g Whole Bean', priceEtb: 1320 },
        { label: '500g Whole Bean', priceEtb: 2490 },
        { label: '1kg Whole Bean', priceEtb: 4700 },
      ],
      ratingAvg: 4.85,
      ratingCount: 7,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 6,
      slug: 'addis-ceremony-ground-blend',
      name: 'Addis Buna Ceremony Ground Coffee',
      categoryId: 6,
      categorySlug: 'ground-coffee',
      origin: 'Ethiopia',
      region: 'Sidama',
      supplierInfo: 'House-roasted blend of Sidama & Harar heirloom lots',
      roastLevel: 'Medium-Dark',
      processingMethod: 'Natural & Washed Blend',
      flavorNotes: 'Toasted Hazelnut, Dark Cocoa, Sweet Spice, Rich Crema',
      description:
        'Precision-ground specifically for traditional black clay jebena brewing, yielding a dense aromatic Abol first round and silky Tona and Baraka pours.',
      basePriceEtb: 1180,
      weightLabel: '250g',
      stockQuantity: 54,
      lowStockThreshold: 12,
      isFeatured: false,
      isPublished: true,
      isDeleted: false,
      images: [IMG.sidamaBeans, IMG.jebenaSet],
      variants: [
        { label: '250g Jebena Grind', priceEtb: 1180 },
        { label: '500g Jebena Grind', priceEtb: 2200 },
        { label: '250g Pour-Over Grind', priceEtb: 1180 },
      ],
      ratingAvg: 4.91,
      ratingCount: 16,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 7,
      slug: 'artisan-black-clay-jebena-set',
      name: 'Artisan Black Clay Jebena & Four Finjal Set',
      categoryId: 7,
      categorySlug: 'jebena-finjal',
      origin: 'Ethiopia',
      region: 'Yirgacheffe',
      supplierInfo: 'Handcrafted by Ethiopian ceramic artisans',
      roastLevel: 'Not Applicable',
      processingMethod: 'Hand-Fired Black Clay',
      flavorNotes: 'Ceremonial Vessel, 4 Gold-Rimmed Finjals, Carved Walnut Tray',
      description:
        'An heirloom centerpiece for authentic Ethiopian hospitality. Includes a traditional burnished black clay jebena with woven collar, four porcelain gold-rimmed finjal cups, and a hand-carved walnut presentation tray.',
      basePriceEtb: 6800,
      weightLabel: 'Complete 6-Piece Set',
      stockQuantity: 12,
      lowStockThreshold: 5,
      isFeatured: true,
      isPublished: true,
      isDeleted: false,
      images: [IMG.jebenaSet, IMG.heroCeremony],
      variants: [
        { label: 'Standard 4-Cup Ceremony Set', priceEtb: 6800 },
        { label: 'Grand 6-Cup Ceremony Set + Incense Burner', priceEtb: 8900 },
      ],
      ratingAvg: 5,
      ratingCount: 12,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 8,
      slug: 'brushed-brass-dosing-scoop',
      name: 'Brushed Brass Coffee Dosing Scoop & Canister',
      categoryId: 8,
      categorySlug: 'equipment',
      origin: 'Ethiopia',
      region: 'Sidama',
      supplierInfo: 'Habesha Coffee House Atelier Tools',
      roastLevel: 'Not Applicable',
      processingMethod: 'Hand-Finished Brass & Walnut',
      flavorNotes: 'Airtight Aroma Seal, Weighted Walnut Handle, 15g Measure',
      description:
        'Precision-balanced solid brass coffee scoop with turned Ethiopian walnut handle paired with our signature matte forest-green airtight bean canister.',
      basePriceEtb: 3400,
      weightLabel: 'Scoop + 500g Canister',
      stockQuantity: 15,
      lowStockThreshold: 5,
      isFeatured: false,
      isPublished: true,
      isDeleted: false,
      images: [IMG.sidamaBeans],
      variants: [
        { label: 'Scoop & Forest-Green Canister', priceEtb: 3400 },
        { label: 'Brass Scoop Only', priceEtb: 1450 },
      ],
      ratingAvg: 4.94,
      ratingCount: 6,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 9,
      slug: 'ethiopian-highlands-tasting-box',
      name: 'Highlands Heritage Tasting Collection',
      categoryId: 9,
      categorySlug: 'gift-packages',
      origin: 'Ethiopia',
      region: 'Yirgacheffe',
      supplierInfo: 'Curated multi-region Ethiopian reserve box',
      roastLevel: 'Assorted (Light to Medium-Dark)',
      processingMethod: 'Washed & Natural',
      flavorNotes: 'Yirgacheffe, Sidama & Guji (3 x 250g) + Tasting Guide',
      description:
        'Presented in a linen-textured gold-embossed keepsake box, featuring three distinct single-origin Ethiopian roasts with origin tasting cards and brewing notes.',
      basePriceEtb: 4950,
      weightLabel: '750g Gift Box',
      stockQuantity: 7,
      lowStockThreshold: 8,
      isFeatured: true,
      isPublished: true,
      isDeleted: false,
      images: [IMG.yirgacheffeBag, IMG.jebenaSet, IMG.highlands],
      variants: [
        { label: '3-Origin Whole Bean Box', priceEtb: 4950 },
        { label: '3-Origin Box + 2 Gold-Rim Finjals', priceEtb: 6400 },
      ],
      ratingAvg: 4.96,
      ratingCount: 10,
      createdAt: now,
      updatedAt: now,
    },
  ];
}

function defaultArticles(now: string): LocalArticleRecord[] {
  return [
    {
      id: 1,
      slug: 'kaffa-and-jimma-origin-of-ethiopian-coffee',
      title: 'Keffa (Kaffa) and Jimma: The Ancient Forest Birthplace of Ethiopian Coffee',
      category: 'Coffee Origins',
      author: 'Dawit Tesfaye',
      excerpt:
        'Journey into the lush cloud forests of Keffa (Kaffa) and neighboring Jimma in southwestern Ethiopia—where wild Coffea arabica first grew and gave coffee its name.',
      content:
        'Every cup of Arabica coffee poured anywhere on Earth traces its lineage back to the misty, emerald cloud forests of southwestern Ethiopia—specifically the ancient kingdom of Keffa (Kaffa) and the fertile highlands of Jimma (Jima).\n\n[IMAGE:/src/assets/images/ethiopian_highlands_origin_1796641371607.jpg|The lush, high-altitude cloud forests of southwestern Ethiopia where wild Coffea arabica still thrives beneath ancient canopy trees.]\n\nKeffa (Kaffa) — The Cradle of Wild Coffee: Long before coffee was ever cultivated on plantations, wild Coffea arabica trees grew naturally in the shaded forest understory of Keffa. Historians and linguists widely connect the name of the region itself—Kaffa—to the global words for coffee (qahwa, kaffee, coffee). Today, the Kaffa Biosphere Reserve preserves thousands of wild genetic heirloom varieties found nowhere else in the world, harvested gently by forest communities who treat the trees as living ancestors.\n\n[IMAGE:/src/assets/images/coffee_sidama_beans_1796641369895.jpg|Forest-grown southwestern Ethiopian heirloom beans prized for sweet spice, floral depth, and velvety cocoa notes.]\n\nJimma (Jima) — The Historic Coffee Heartland: Bordering Keffa to the northeast, Jimma blossomed into the great agricultural, cultural, and trading heartland of southwestern Ethiopian coffee. Blessed with rich volcanic red soils, generous highland rains, and elevations between 1,400 and 2,100 meters, Jimma’s semi-forest and garden farms nurtured coffee traditions for centuries. Caravans carrying fragrant sacks of green beans from Keffa and Jimma traveled north and east across Ethiopia, eventually reaching Red Sea ports and introducing Ethiopian coffee to the wider world.\n\n[IMAGE:/src/assets/images/coffee_house_interior_1796641370561.jpg|Honoring the heritage of Keffa and Jimma in every small-batch roast and ceremonial pour.]\n\nIn the Cup: Coffees from Keffa and Jimma are celebrated for warm complexity—layered notes of wild forest honey, sweet citrus, delicate floral blossom, warm spice, and smooth dark chocolate—carrying the living taste of Ethiopia’s oldest coffee forests.',
      coverImage: IMG.highlands,
      readingMinutes: 7,
      isPublished: true,
      publishedAt: now,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 2,
      slug: 'kaldi-and-the-dancing-goats-how-coffee-was-discovered',
      title: 'Kaldi and the Dancing Goats: How a Young Boy Discovered Coffee in Keffa',
      category: 'Ethiopian Coffee Culture',
      author: 'Selamawit Bekele',
      excerpt:
        'Discover the timeless Ethiopian legend of Kaldi, the young goat herder in the hills of Keffa whose dancing herd revealed the secret of coffee to the world.',
      content:
        'Centuries ago in the green, mist-draped highlands of Keffa (Kaffa), a young Ethiopian goat herder named Kaldi led his flock each morning along quiet forest trails. One afternoon, Kaldi noticed something extraordinary: his usually calm goats had wandered toward a wild evergreen shrub covered in glossy dark leaves and bright crimson berries—and after nibbling the red cherries, the entire herd began leaping, prancing, and dancing across the hillside with joyful energy.\n\n[IMAGE:/src/assets/images/ethiopian_highlands_origin_1796641371607.jpg|Misty hills of Keffa where the young herder Kaldi guided his flock beneath wild forest coffee trees.]\n\nCuriosity Awakens a Discovery: Amazed by his lively goats, Kaldi plucked a handful of the bright red berries and tasted them himself. Almost immediately, weariness lifted from his shoulders and a bright, clear alertness filled his mind. Excited by what he had found, Kaldi gathered a pouch of the red cherries from the forest and hurried down the trail to share them with the elders at a nearby highland monastery.\n\nFrom Fire to Fragrance: At first, the elders were cautious of the unfamiliar forest fruit and tossed the berries into the hearth fire. Moments later, a miracle drifted through the stone hall—an intoxicating, warm, sweet aroma rose from the glowing embers as the hidden seeds inside the cherries roasted. Drawn by the unforgettable scent, they raked the roasted beans from the coals, crushed them carefully, and steeped them in steaming water.\n\n[IMAGE:/src/assets/images/hero_ceremony_scene_1796641345492.jpg|Roasting green beans over glowing embers and steeping them into aromatic buna honors Kaldi’s ancient discovery.]\n\nThe First Cup of Buna: Sipping the dark, fragrant infusion kept the monks awake and serene through long evening prayers. Word of the awakening drink traveled swiftly from the forests of Keffa through neighboring Jimma and across the Ethiopian highlands, blossoming into the sacred Buna ceremony—Abol, Tona, and Baraka—before traveling across the Red Sea to inspire coffee houses in every corner of the world.\n\n[IMAGE:/src/assets/images/coffee_jebena_set_1796641371225.jpg|From a young boy’s curiosity in Keffa to the handcrafted black clay jebena shared around tables today.]',
      coverImage: IMG.heroCeremony,
      readingMinutes: 6,
      isPublished: true,
      publishedAt: now,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 3,
      slug: 'from-highland-cherry-to-real-coffee-complete-journey',
      title: 'From Highland Cherry to Real Coffee: How Ethiopian Coffee Is Made and Prepared',
      category: 'Coffee Education',
      author: 'Selamawit Bekele',
      excerpt:
        'Follow the complete illustrated journey of Ethiopian coffee—from hand-picked red cherries in highland forests to washing, sun-drying, roasting, grinding, jebena brewing, and the final aromatic cup.',
      content:
        'Stage 1 — Highland Cultivation & Selective Hand-Harvesting: Real Ethiopian coffee begins between 1,800 and 2,200 meters above sea level in shade-grown highland gardens. Farmers walk the same trees multiple times during harvest season, picking only deep crimson, peak-ripe coffee cherries by hand so unripe bitterness never enters the lot.\n\n[IMAGE:/src/assets/images/ethiopian_highlands_origin_1796641371607.jpg|Stage 1: Misty Ethiopian highland slopes where heirloom Coffea arabica matures slowly under native shade canopy.]\n\nStage 2 — Processing (Washed vs. Sun-Dried Natural): Within hours of harvest, cherries are either pulped and fermented in clean mountain spring water (washed process) for tea-like jasmine clarity, or spread whole on raised bamboo drying beds under the highland sun (natural process) and turned regularly by hand for two to three weeks to lock in sweet stone-fruit and berry flavors.\n\n[IMAGE:/src/assets/images/coffee_sidama_beans_1796641369895.jpg|Stage 2 & 3: Sorted heirloom beans transformed through careful drying and precision heat.]\n\nStage 3 — Washing Green Beans & Roasting Over Flame: Whether roasted in small artisan batches or pan-roasted over glowing charcoal on a traditional mitad, green coffee transforms from pale herbal seed to glossy mahogany bean. During roasting, Maillard browning and caramelization unlock over 800 aromatic compounds—releasing the unmistakable fragrance wafted to guests before brewing.\n\n[IMAGE:/src/assets/images/coffee_yirgacheffe_bag_1796641367966.jpg|Stage 3: Rested single-origin Ethiopian roasts packed at peak aromatic maturity.]\n\nStage 4 — Grinding & Brewing Inside the Black Clay Jebena: Freshly roasted beans are pounded in a wooden mukecha mortar or precision-ground to a fine, even texture. Pure water simmers inside the hand-fired black clay jebena; the grounds are folded in off the flame, steeped gently, and settled on a woven matot ring so sediment sinks cleanly to the base.\n\n[IMAGE:/src/assets/images/coffee_jebena_set_1796641371225.jpg|Stage 4: Traditional black clay jebena and finjal cups ready for the continuous elevated pour.]\n\nStage 5 — Becoming Real Coffee: The Ceremony & First Sip: Lifted high above porcelain finjals, the jebena pours a steady dark ribbon in one unbroken arc. Accompanied by roasted barley (kolo), frankincense, and warm conversation across Abol, Tona, and Baraka, raw highland seeds complete their transformation into real Ethiopian coffee.\n\n[IMAGE:/src/assets/images/coffee_house_interior_1796641370561.jpg|Stage 5: Enjoying freshly brewed Ethiopian specialty coffee inside our Addis Ababa coffee house.]',
      coverImage: IMG.highlands,
      readingMinutes: 8,
      isPublished: true,
      publishedAt: now,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 4,
      slug: 'how-to-prepare-authentic-ethiopian-coffee-step-by-step',
      title: 'How to Prepare Authentic Ethiopian Coffee: From Raw Green Bean to Finjal',
      category: 'Coffee Preparation',
      author: 'Mekdes Hailu',
      excerpt:
        'A practical illustrated walkthrough of washing raw beans, roasting to the right crack, dialing in your grind, water ratios, and pouring a velvety Abol cup.',
      content:
        'Preparing authentic Ethiopian coffee is a sensory craft where sight, sound, and aroma guide every movement.\n\n1. Inspect and Wash the Green Beans: Rinse raw green highland beans thoroughly in clean water to remove chaff and dust, then drain before placing them onto a pre-warmed roasting pan (mitad).\n\n[IMAGE:/src/assets/images/ethiopian_highlands_origin_1796641371607.jpg|Every exceptional cup starts with clean, traceable highland heirloom beans.]\n\n2. Roast Slowly and Evenly: Stir continuously over steady heat. Listen for the crisp popping sound of first crack as the beans shift from green to golden tan, then warm chestnut brown. Remove from heat the moment a light aromatic sheen appears—never burn the oils.\n\n[IMAGE:/src/assets/images/coffee_sidama_beans_1796641369895.jpg|Even chestnut-to-mahogany roast development preserves natural sweetness and floral lift.]\n\n3. Grind Fresh Immediately Before Brewing: Use a wooden mortar and pestle (mukecha and zenezena) or a burr grinder set to medium-fine. Measure roughly 10–12 grams of coffee per 100 ml of fresh filtered water.\n\n4. Steep in the Jebena Without Boiling Over: Bring water to a gentle simmer in the jebena, pull it briefly from heat, add the grounds, and return until foam rises gently up the neck. Rest on the matot for 2 to 3 minutes so the grounds settle completely.\n\n[IMAGE:/src/assets/images/hero_ceremony_scene_1796641345492.jpg|Pouring smoothly from height aerates the brew and leaves settled grounds undisturbed inside the jebena.]\n\n5. Pour High in One Continuous Sweep: Tilt the jebena steadily about 20–30 cm above the lined finjal cups so each guest receives an equally rich, fragrant first round (Abol), then top up with fresh hot water for Tona and Baraka.',
      coverImage: IMG.heroCeremony,
      readingMinutes: 6,
      isPublished: true,
      publishedAt: now,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 5,
      slug: 'abol-tona-baraka-three-rounds',
      title: 'Abol, Tona, and Baraka: The Sacred Rhythm of the Ethiopian Coffee Ceremony',
      category: 'Ethiopian Coffee Culture',
      author: 'Selamawit Bekele',
      excerpt:
        'Why Ethiopian hospitality unfolds slowly across three distinct pours, woven with frankincense, fresh green grass, and unhurried conversation.',
      content:
        'In Ethiopia, coffee is never a hurried transaction. When guests gather around freshly scattered green grass (ketema) and the gentle curl of frankincense (etan), the host washes green coffee beans by hand before roasting them slowly over glowing embers.\n\n[IMAGE:/src/assets/images/hero_ceremony_scene_1796641345492.jpg|Fresh green ketema grass, smoldering frankincense, and glowing embers open the Ethiopian coffee ceremony.]\n\nOnce the beans crackle and release their deep aromatics, the host carries the smoking pan around the room so every guest shares the first fragrance. After grinding with mortar and pestle, the dark grounds are steeped inside a black clay jebena.\n\n[IMAGE:/src/assets/images/coffee_jebena_set_1796641371225.jpg|Hand-burnished black clay jebena and porcelain finjal cups arranged for Abol, Tona, and Baraka.]\n\nThe ceremony moves through three honored rounds: Abol, the boldest and richest first extraction; Tona, softer and more nuanced as fresh water rejoins the grounds; and Baraka—literally meaning "to be blessed"—which seals the gathering in warmth and goodwill.',
      coverImage: IMG.heroCeremony,
      readingMinutes: 5,
      isPublished: true,
      publishedAt: now,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 6,
      slug: 'yirgacheffe-vs-sidama-terroir-guide',
      title: 'Yirgacheffe, Sidama, and Guji: Reading Ethiopia’s Highland Terroir',
      category: 'Coffee Origins',
      author: 'Dawit Tesfaye',
      excerpt:
        'Explore how elevation, heirloom biodiversity, and washed versus sun-dried processing create radically different aromatics across neighboring Ethiopian regions.',
      content:
        'Ethiopia is the botanical birthplace of Coffea arabica, home to thousands of indigenous heirloom varieties thriving under forest shade and smallholder gardens.\n\n[IMAGE:/src/assets/images/ethiopian_highlands_origin_1796641371607.jpg|High-altitude Ethiopian forests where heirloom Coffea arabica cherries ripen slowly in cool mountain air.]\n\nYirgacheffe coffees—particularly washed lots—are prized worldwide for crystalline florals, jasmine blossom, and Meyer lemon clarity. Just north and east, Sidama lots frequently display velvety body and juicy stone fruit, especially when sun-dried naturally on raised beds.\n\n[IMAGE:/src/assets/images/coffee_sidama_beans_1796641369895.jpg|Sun-dried Sidama beans retaining rich stone-fruit and dark cocoa sweetness.]\n\nNeighboring Guji bridges both worlds with vibrant tropical fruit and honeyed sweetness, while Harar in the east preserves centuries-old dry-processed traditions rich with dark cocoa and wild blueberry spice.',
      coverImage: IMG.highlands,
      readingMinutes: 6,
      isPublished: true,
      publishedAt: now,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 7,
      slug: 'brewing-with-a-clay-jebena-at-home',
      title: 'Seasoning and Brewing with a Handcrafted Black Clay Jebena',
      category: 'Coffee Preparation',
      author: 'Mekdes Hailu',
      excerpt:
        'A step-by-step care guide for seasoning your traditional clay jebena, dialing in grind size, and achieving a crystal-clean pour into your finjal.',
      content:
        'A traditional Ethiopian jebena is made from porous hand-burnished black clay that retains gentle radiant heat long after leaving the flame.\n\n[IMAGE:/src/assets/images/coffee_jebena_set_1796641371225.jpg|A seasoned black clay jebena resting beside gold-rimmed finjal cups on a carved walnut tray.]\n\nBefore your first ceremony, rinse the vessel with warm water—never soap, as clay absorbs detergents—and brew a seasoning pot using a handful of coffee grounds.\n\nFor the cleanest cup, use a medium-fine grind, bring fresh spring water to a quiet simmer in the jebena, remove from heat briefly to fold in the coffee, and allow the grounds to settle calmly on a woven matot ring before tilting high to pour smoothly into each finjal.',
      coverImage: IMG.jebenaSet,
      readingMinutes: 4,
      isPublished: true,
      publishedAt: now,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 8,
      slug: 'art-of-small-batch-highland-roasting',
      title: 'Roasting Ethiopian Heirlooms: Preserving Floral Aromatics Without Scorching',
      category: 'Coffee Roasting',
      author: 'Yohannes Girma',
      excerpt:
        'Inside our roasting room approach to balancing delicate jasmine aromatics in washed lots with caramelized sweetness in natural-process coffees.',
      content:
        'High-elevation Ethiopian beans are remarkably dense. Roasting them well requires patient heat transfer through the drying phase so internal sugars develop evenly before first crack.\n\n[IMAGE:/src/assets/images/coffee_sidama_beans_1796641369895.jpg|Freshly roasted Ethiopian heirloom beans developing an even sheen and aromatic complexity.]\n\nFor washed Yirgacheffe and Limu lots, we favor gentle airflow and a clean light-medium drop that keeps bergamot and jasmine aromatics sparkling in the cup. For sun-dried Harar and Sidama lots, slightly extended caramelization unlocks deep cocoa and jammy berry resonance.\n\n[IMAGE:/src/assets/images/coffee_yirgacheffe_bag_1796641367966.jpg|Small-batch Yirgacheffe lots rested and sealed immediately to lock in highland aromatics.]',
      coverImage: IMG.sidamaBeans,
      readingMinutes: 5,
      isPublished: true,
      publishedAt: now,
      createdAt: now,
      updatedAt: now,
    },
  ];
}

function defaultCoupons(now: string): LocalCouponRecord[] {
  return [
    {
      id: 1,
      code: 'HABESHA10',
      description: '10% welcome privilege on orders over 2,000 ETB',
      discountType: 'percent',
      discountValue: 10,
      minOrderEtb: 2000,
      maxUses: 500,
      usedCount: 0,
      isActive: true,
      createdAt: now,
    },
    {
      id: 2,
      code: 'BARAKA500',
      description: '500 ETB off gift packages and ceremony sets over 4,500 ETB',
      discountType: 'fixed',
      discountValue: 500,
      minOrderEtb: 4500,
      maxUses: 200,
      usedCount: 0,
      isActive: true,
      createdAt: now,
    },
  ];
}

function defaultData(): LocalDbData {
  const now = new Date().toISOString();
  return {
    counters: {
      user: 2,
      address: 1,
      cartItem: 1,
      product: 10,
      article: 9,
      coupon: 3,
      order: 1,
      orderItem: 1,
      reservation: 1,
      review: 1,
      subscription: 1,
      newsletter: 1,
      message: 1,
      transaction: 1,
      stockMovement: 1,
      auditLog: 1,
    },
    users: [],
    addresses: [],
    favorites: [],
    carts: {},
    categories: defaultCategories(now),
    products: defaultProducts(now),
    articles: defaultArticles(now),
    coupons: defaultCoupons(now),
    orders: [],
    reservations: [],
    reviews: [],
    subscriptions: [],
    newsletterSubscribers: [],
    messages: [],
    transactions: [],
    stockMovements: [],
    auditLogs: [],
    siteContent: { ...DEFAULT_LOCAL_SITE_CONTENT },
  };
}

function nextId(data: LocalDbData, key: string): number {
  const val = data.counters[key] || 1;
  data.counters[key] = val + 1;
  return val;
}

function readDb(): LocalDbData {
  const base = defaultData();
  try {
    if (!fs.existsSync(DATA_FILE)) {
      writeDb(base);
      return base;
    }
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<LocalDbData>;
    return {
      counters: { ...base.counters, ...(parsed.counters || {}) },
      users: Array.isArray(parsed.users) ? parsed.users : base.users,
      addresses: Array.isArray(parsed.addresses) ? parsed.addresses : [],
      favorites: Array.isArray(parsed.favorites) ? parsed.favorites : [],
      carts: parsed.carts && typeof parsed.carts === 'object' ? parsed.carts : {},
      categories: Array.isArray(parsed.categories) && parsed.categories.length > 0 ? parsed.categories : base.categories,
      products: Array.isArray(parsed.products) && parsed.products.length > 0 ? parsed.products : base.products,
      articles: Array.isArray(parsed.articles) && parsed.articles.length > 0 ? parsed.articles : base.articles,
      coupons: Array.isArray(parsed.coupons) && parsed.coupons.length > 0 ? parsed.coupons : base.coupons,
      orders: Array.isArray(parsed.orders) ? parsed.orders : [],
      reservations: Array.isArray(parsed.reservations) ? parsed.reservations : [],
      reviews: Array.isArray(parsed.reviews) ? parsed.reviews : [],
      subscriptions: Array.isArray(parsed.subscriptions) ? parsed.subscriptions : [],
      newsletterSubscribers: Array.isArray(parsed.newsletterSubscribers) ? parsed.newsletterSubscribers : [],
      messages: Array.isArray(parsed.messages) ? parsed.messages : [],
      transactions: Array.isArray(parsed.transactions) ? parsed.transactions : [],
      stockMovements: Array.isArray(parsed.stockMovements) ? parsed.stockMovements : [],
      auditLogs: Array.isArray(parsed.auditLogs) ? parsed.auditLogs : [],
      siteContent: { ...base.siteContent, ...(parsed.siteContent || {}) },
    };
  } catch {
    return base;
  }
}

function writeDb(data: LocalDbData): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
}

export function localEnsureDefaultAdmin(adminEmail: string, passwordHash: string): LocalUserRecord {
  const normEmail = adminEmail.trim().toLowerCase();
  const data = readDb();
  const existing = data.users.find((u) => u.email.toLowerCase() === normEmail);
  if (existing) {
    let changed = false;
    if (existing.role !== 'owner') {
      existing.role = 'owner';
      changed = true;
    }
    if (!existing.passwordHash) {
      existing.passwordHash = passwordHash;
      changed = true;
    }
    if (changed) {
      existing.updatedAt = new Date().toISOString();
      writeDb(data);
    }
    return existing;
  }

  const now = new Date().toISOString();
  const admin: LocalUserRecord = {
    id: nextId(data, 'user'),
    uid: `admin_owner_${crypto.createHash('sha256').update(normEmail).digest('hex').slice(0, 12)}`,
    email: normEmail,
    fullName: 'Habesha Coffee House Owner',
    phone: '+251 11 600 4820',
    role: 'owner',
    passwordHash,
    newsletterOptIn: false,
    createdAt: now,
    updatedAt: now,
  };
  data.users.push(admin);
  writeDb(data);
  return admin;
}

export function localFindUserByEmail(email: string): LocalUserRecord | null {
  const norm = email.trim().toLowerCase();
  return readDb().users.find((u) => u.email.toLowerCase() === norm) || null;
}

export function localFindUserByUid(uid: string): LocalUserRecord | null {
  return readDb().users.find((u) => u.uid === uid) || null;
}

export function localCreateOrUpdateUser(params: {
  uid: string;
  email: string;
  fullName: string;
  phone: string;
  role: 'owner' | 'manager' | 'staff' | 'customer';
  passwordHash: string;
}): LocalUserRecord {
  const normEmail = params.email.trim().toLowerCase();
  const data = readDb();
  const now = new Date().toISOString();
  const idx = data.users.findIndex((u) => u.email.toLowerCase() === normEmail);
  if (idx >= 0) {
    data.users[idx] = {
      ...data.users[idx],
      fullName: params.fullName || data.users[idx].fullName,
      phone: params.phone || data.users[idx].phone,
      passwordHash: params.passwordHash,
      role: params.role,
      updatedAt: now,
    };
    writeDb(data);
    return data.users[idx];
  }

  const created: LocalUserRecord = {
    id: nextId(data, 'user'),
    uid: params.uid,
    email: normEmail,
    fullName: params.fullName,
    phone: params.phone,
    role: params.role,
    passwordHash: params.passwordHash,
    newsletterOptIn: false,
    createdAt: now,
    updatedAt: now,
  };
  data.users.push(created);
  writeDb(data);
  return created;
}

export function localUpdateProfile(
  uid: string,
  updates: { fullName: string; phone: string; newsletterOptIn?: boolean }
): LocalUserRecord | null {
  const data = readDb();
  const idx = data.users.findIndex((u) => u.uid === uid);
  if (idx === -1) return null;
  data.users[idx] = {
    ...data.users[idx],
    fullName: updates.fullName,
    phone: updates.phone,
    newsletterOptIn:
      updates.newsletterOptIn !== undefined
        ? updates.newsletterOptIn
        : data.users[idx].newsletterOptIn,
    updatedAt: new Date().toISOString(),
  };
  writeDb(data);
  return data.users[idx];
}

export function localUpdateUserRole(
  userId: number,
  role: 'owner' | 'manager' | 'staff' | 'customer'
): LocalUserRecord | null {
  const data = readDb();
  const idx = data.users.findIndex((u) => u.id === userId);
  if (idx === -1) return null;
  data.users[idx].role = role;
  data.users[idx].updatedAt = new Date().toISOString();
  writeDb(data);
  return data.users[idx];
}

export function localGetAddresses(userId: number): LocalAddressRecord[] {
  return readDb()
    .addresses.filter((a) => a.userId === userId)
    .sort((a, b) => Number(b.isDefault) - Number(a.isDefault));
}

export function localAddAddress(
  userId: number,
  addr: Omit<LocalAddressRecord, 'id' | 'userId' | 'createdAt'>
): LocalAddressRecord {
  const data = readDb();
  if (addr.isDefault) {
    data.addresses = data.addresses.map((a) =>
      a.userId === userId ? { ...a, isDefault: false } : a
    );
  }
  const created: LocalAddressRecord = {
    ...addr,
    id: nextId(data, 'address'),
    userId,
    createdAt: new Date().toISOString(),
  };
  data.addresses.push(created);
  writeDb(data);
  return created;
}

export function localDeleteAddress(userId: number, addressId: number): void {
  const data = readDb();
  data.addresses = data.addresses.filter((a) => !(a.userId === userId && a.id === addressId));
  writeDb(data);
}

export function localGetFavoriteProducts(userId: number): LocalProductRecord[] {
  const data = readDb();
  const favIds = new Set(data.favorites.filter((f) => f.userId === userId).map((f) => f.productId));
  return data.products.filter((p) => !p.isDeleted && favIds.has(p.id));
}

export function localToggleFavorite(userId: number, productId: number): boolean {
  const data = readDb();
  const idx = data.favorites.findIndex((f) => f.userId === userId && f.productId === productId);
  if (idx >= 0) {
    data.favorites.splice(idx, 1);
    writeDb(data);
    return false;
  }
  data.favorites.push({ userId, productId });
  writeDb(data);
  return true;
}

export function localGetCart(uid: string): LocalCartItemRecord[] {
  return readDb().carts[uid] || [];
}

export function localSaveCart(
  uid: string,
  items: Array<Omit<LocalCartItemRecord, 'id'>>
): LocalCartItemRecord[] {
  const data = readDb();
  const saved: LocalCartItemRecord[] = items.map((item) => ({
    ...item,
    id: nextId(data, 'cartItem'),
  }));
  data.carts[uid] = saved;
  writeDb(data);
  return saved;
}

export function localGetSiteContent(): LocalSiteContent {
  return readDb().siteContent;
}

export function localSaveSiteContent(content: Partial<LocalSiteContent>): LocalSiteContent {
  const data = readDb();
  data.siteContent = { ...data.siteContent, ...content };
  writeDb(data);
  return data.siteContent;
}

export function localGetCategories(): LocalCategoryRecord[] {
  return readDb().categories.sort((a, b) => a.sortOrder - b.sortOrder);
}

export function localGetProducts(includeUnpublished = false): LocalProductRecord[] {
  return readDb().products.filter((p) => !p.isDeleted && (includeUnpublished || p.isPublished));
}

export function localGetProductById(id: number): LocalProductRecord | null {
  return readDb().products.find((p) => p.id === id && !p.isDeleted) || null;
}

export function localGetProductBySlug(slug: string): LocalProductRecord | null {
  return readDb().products.find((p) => p.slug === slug && !p.isDeleted) || null;
}

export function localCreateProduct(
  prod: Omit<LocalProductRecord, 'id' | 'createdAt' | 'updatedAt' | 'ratingAvg' | 'ratingCount' | 'isDeleted'>
): LocalProductRecord {
  const data = readDb();
  const now = new Date().toISOString();
  const created: LocalProductRecord = {
    ...prod,
    id: nextId(data, 'product'),
    isDeleted: false,
    ratingAvg: 4.9,
    ratingCount: 0,
    createdAt: now,
    updatedAt: now,
  };
  data.products.unshift(created);
  writeDb(data);
  return created;
}

export function localUpdateProduct(
  id: number,
  updates: Partial<LocalProductRecord>,
  stockReason?: string,
  actorUid = 'admin'
): LocalProductRecord | null {
  const data = readDb();
  const idx = data.products.findIndex((p) => p.id === id && !p.isDeleted);
  if (idx === -1) return null;
  const existing = data.products[idx];
  if (typeof updates.stockQuantity === 'number' && updates.stockQuantity !== existing.stockQuantity) {
    data.stockMovements.unshift({
      id: nextId(data, 'stockMovement'),
      productId: id,
      delta: updates.stockQuantity - existing.stockQuantity,
      reason: stockReason || 'Manual inventory adjustment',
      actorUid,
      createdAt: new Date().toISOString(),
    });
  }
  data.products[idx] = { ...existing, ...updates, updatedAt: new Date().toISOString() };
  writeDb(data);
  return data.products[idx];
}

export function localDeleteProduct(id: number): void {
  const data = readDb();
  const idx = data.products.findIndex((p) => p.id === id);
  if (idx >= 0) {
    data.products[idx].isDeleted = true;
    data.products[idx].isPublished = false;
    data.products[idx].updatedAt = new Date().toISOString();
    writeDb(data);
  }
}

export function localGetArticles(includeUnpublished = false): LocalArticleRecord[] {
  return readDb().articles.filter((a) => includeUnpublished || a.isPublished);
}

export function localGetArticleBySlug(slug: string): LocalArticleRecord | null {
  return readDb().articles.find((a) => a.slug === slug && a.isPublished) || null;
}

export function localCreateArticle(
  art: Omit<LocalArticleRecord, 'id' | 'publishedAt' | 'createdAt' | 'updatedAt'>
): LocalArticleRecord {
  const data = readDb();
  const now = new Date().toISOString();
  const created: LocalArticleRecord = {
    ...art,
    id: nextId(data, 'article'),
    publishedAt: now,
    createdAt: now,
    updatedAt: now,
  };
  data.articles.unshift(created);
  writeDb(data);
  return created;
}

export function localUpdateArticle(
  id: number,
  updates: Partial<LocalArticleRecord>
): LocalArticleRecord | null {
  const data = readDb();
  const idx = data.articles.findIndex((a) => a.id === id);
  if (idx === -1) return null;
  data.articles[idx] = { ...data.articles[idx], ...updates, updatedAt: new Date().toISOString() };
  writeDb(data);
  return data.articles[idx];
}

export function localDeleteArticle(id: number): void {
  const data = readDb();
  data.articles = data.articles.filter((a) => a.id !== id);
  writeDb(data);
}

export function localFindCoupon(code: string): LocalCouponRecord | null {
  const norm = code.trim().toUpperCase();
  return readDb().coupons.find((c) => c.code.toUpperCase() === norm) || null;
}

export function localCreateCoupon(
  coupon: Omit<LocalCouponRecord, 'id' | 'usedCount' | 'isActive' | 'createdAt'>
): LocalCouponRecord {
  const data = readDb();
  if (data.coupons.some((c) => c.code.toUpperCase() === coupon.code.toUpperCase())) {
    throw new Error('Coupon code already exists.');
  }
  const created: LocalCouponRecord = {
    ...coupon,
    code: coupon.code.toUpperCase(),
    id: nextId(data, 'coupon'),
    usedCount: 0,
    isActive: true,
    createdAt: new Date().toISOString(),
  };
  data.coupons.unshift(created);
  writeDb(data);
  return created;
}

export function localToggleCoupon(id: number, isActive: boolean): LocalCouponRecord | null {
  const data = readDb();
  const idx = data.coupons.findIndex((c) => c.id === id);
  if (idx === -1) return null;
  data.coupons[idx].isActive = isActive;
  writeDb(data);
  return data.coupons[idx];
}

export function localGetSubscriptionsByUser(userId: number): LocalSubscriptionRecord[] {
  return readDb().subscriptions.filter((s) => s.userId === userId);
}

export function localCreateSubscription(
  sub: Omit<LocalSubscriptionRecord, 'id' | 'createdAt' | 'updatedAt'>
): LocalSubscriptionRecord {
  const data = readDb();
  const now = new Date().toISOString();
  const created: LocalSubscriptionRecord = {
    ...sub,
    id: nextId(data, 'subscription'),
    createdAt: now,
    updatedAt: now,
  };
  data.subscriptions.unshift(created);
  writeDb(data);
  return created;
}

export function localUpdateSubscription(
  id: number,
  userId: number,
  updates: Partial<Pick<LocalSubscriptionRecord, 'status' | 'cadence' | 'deliveryAddress'>>
): LocalSubscriptionRecord | null {
  const data = readDb();
  const idx = data.subscriptions.findIndex((s) => s.id === id && s.userId === userId);
  if (idx === -1) return null;
  data.subscriptions[idx] = {
    ...data.subscriptions[idx],
    ...updates,
    updatedAt: new Date().toISOString(),
  };
  writeDb(data);
  return data.subscriptions[idx];
}

export function localSubscribeNewsletter(email: string): LocalNewsletterRecord {
  const norm = email.trim().toLowerCase();
  const data = readDb();
  const now = new Date().toISOString();
  const idx = data.newsletterSubscribers.findIndex((n) => n.email.toLowerCase() === norm);
  if (idx >= 0) {
    data.newsletterSubscribers[idx].isActive = true;
    data.newsletterSubscribers[idx].unsubscribedAt = null;
    writeDb(data);
    return data.newsletterSubscribers[idx];
  }
  const created: LocalNewsletterRecord = {
    id: nextId(data, 'newsletter'),
    email: norm,
    isActive: true,
    subscribedAt: now,
    unsubscribedAt: null,
  };
  data.newsletterSubscribers.unshift(created);
  writeDb(data);
  return created;
}

export function localUnsubscribeNewsletter(email: string): void {
  const norm = email.trim().toLowerCase();
  const data = readDb();
  const idx = data.newsletterSubscribers.findIndex((n) => n.email.toLowerCase() === norm);
  if (idx >= 0) {
    data.newsletterSubscribers[idx].isActive = false;
    data.newsletterSubscribers[idx].unsubscribedAt = new Date().toISOString();
    writeDb(data);
  }
}

export function localCreateMessage(
  msg: Omit<LocalMessageRecord, 'id' | 'status' | 'createdAt'>
): LocalMessageRecord {
  const data = readDb();
  const created: LocalMessageRecord = {
    ...msg,
    id: nextId(data, 'message'),
    status: 'new',
    createdAt: new Date().toISOString(),
  };
  data.messages.unshift(created);
  writeDb(data);
  return created;
}

export function localUpdateMessageStatus(
  id: number,
  status: 'new' | 'replied' | 'resolved'
): LocalMessageRecord | null {
  const data = readDb();
  const idx = data.messages.findIndex((m) => m.id === id);
  if (idx === -1) return null;
  data.messages[idx].status = status;
  writeDb(data);
  return data.messages[idx];
}

export function localGetOrdersByUser(userId: number): LocalOrderRecord[] {
  return readDb().orders.filter((o) => o.userId === userId);
}

export function localGetOrderByRef(ref: string): LocalOrderRecord | null {
  const norm = ref.trim().toUpperCase();
  return readDb().orders.find((o) => o.referenceNumber.toUpperCase() === norm) || null;
}

export function localCreateOrder(
  orderData: Omit<LocalOrderRecord, 'id' | 'items' | 'createdAt' | 'updatedAt'>,
  items: Array<Omit<LocalOrderItemRecord, 'id' | 'orderId'>>
): LocalOrderRecord {
  const data = readDb();
  const now = new Date().toISOString();
  const orderId = nextId(data, 'order');
  const fullItems: LocalOrderItemRecord[] = items.map((item) => ({
    ...item,
    id: nextId(data, 'orderItem'),
    orderId,
  }));

  for (const item of fullItems) {
    if (item.productId) {
      const pIdx = data.products.findIndex((p) => p.id === item.productId);
      if (pIdx >= 0) {
        data.products[pIdx].stockQuantity = Math.max(0, data.products[pIdx].stockQuantity - item.quantity);
      }
    }
  }

  if (orderData.couponCode) {
    const cIdx = data.coupons.findIndex(
      (c) => c.code.toUpperCase() === orderData.couponCode.toUpperCase()
    );
    if (cIdx >= 0) data.coupons[cIdx].usedCount += 1;
  }

  const created: LocalOrderRecord = {
    ...orderData,
    id: orderId,
    items: fullItems,
    createdAt: now,
    updatedAt: now,
  };
  data.orders.unshift(created);
  data.transactions.unshift({
    id: nextId(data, 'transaction'),
    orderId,
    provider: orderData.paymentMethod,
    providerRef: orderData.referenceNumber,
    amountEtb: orderData.totalEtb,
    status: orderData.paymentStatus,
    createdAt: now,
  });
  writeDb(data);
  return created;
}

export function localUpdateOrder(
  id: number,
  updates: {
    orderStatus?: string;
    paymentStatus?: string;
    assignedDriver?: string;
    note?: string;
  }
): LocalOrderRecord | null {
  const data = readDb();
  const idx = data.orders.findIndex((o) => o.id === id);
  if (idx === -1) return null;
  const existing = data.orders[idx];
  const now = new Date().toISOString();
  if (updates.orderStatus) {
    existing.orderStatus = updates.orderStatus;
    existing.statusHistory.push({
      status: updates.orderStatus,
      timestamp: now,
      note: updates.note || '',
    });
  }
  if (updates.paymentStatus) existing.paymentStatus = updates.paymentStatus;
  if (typeof updates.assignedDriver === 'string') existing.assignedDriver = updates.assignedDriver;
  existing.updatedAt = now;
  writeDb(data);
  return existing;
}

export function localGetReservationsByUser(userId: number): LocalReservationRecord[] {
  return readDb().reservations.filter((r) => r.userId === userId);
}

export function localGetReservationsForDate(dateStr: string): LocalReservationRecord[] {
  return readDb().reservations.filter(
    (r) => r.reservationDate === dateStr && ['pending', 'approved'].includes(r.status)
  );
}

export function localCreateReservation(
  resv: Omit<LocalReservationRecord, 'id' | 'createdAt'>
): LocalReservationRecord {
  const data = readDb();
  const created: LocalReservationRecord = {
    ...resv,
    id: nextId(data, 'reservation'),
    createdAt: new Date().toISOString(),
  };
  data.reservations.unshift(created);
  writeDb(data);
  return created;
}

export function localUpdateReservationStatus(
  id: number,
  status: 'pending' | 'approved' | 'rejected' | 'cancelled'
): LocalReservationRecord | null {
  const data = readDb();
  const idx = data.reservations.findIndex((r) => r.id === id);
  if (idx === -1) return null;
  data.reservations[idx].status = status;
  writeDb(data);
  return data.reservations[idx];
}

export function localGetReviewsByProduct(productId: number): LocalReviewRecord[] {
  return readDb().reviews.filter((r) => r.productId === productId && r.isApproved);
}

export function localGetTestimonials(): Array<LocalReviewRecord & { productName: string }> {
  const data = readDb();
  const prodById = new Map(data.products.map((p) => [p.id, p.name]));
  return data.reviews
    .filter((r) => r.isApproved)
    .slice(0, 6)
    .map((r) => ({ ...r, productName: prodById.get(r.productId) || 'Ethiopian Reserve' }));
}

export function localCreateReview(
  rev: Omit<LocalReviewRecord, 'id' | 'createdAt'>
): LocalReviewRecord {
  const data = readDb();
  const created: LocalReviewRecord = {
    ...rev,
    id: nextId(data, 'review'),
    createdAt: new Date().toISOString(),
  };
  data.reviews.unshift(created);
  writeDb(data);
  return created;
}

export function localUpdateReviewApproval(id: number, isApproved: boolean): LocalReviewRecord | null {
  const data = readDb();
  const idx = data.reviews.findIndex((r) => r.id === id);
  if (idx === -1) return null;
  data.reviews[idx].isApproved = isApproved;
  writeDb(data);
  return data.reviews[idx];
}

export function localLogAudit(
  actorUid: string,
  actorEmail: string,
  action: string,
  entityType: string,
  entityId: string,
  details: Record<string, unknown> = {}
): void {
  const data = readDb();
  data.auditLogs.unshift({
    id: nextId(data, 'auditLog'),
    actorUid,
    actorEmail,
    action,
    entityType,
    entityId,
    detailsJson: JSON.stringify(details),
    createdAt: new Date().toISOString(),
  });
  data.auditLogs = data.auditLogs.slice(0, 200);
  writeDb(data);
}

export function localGetAdminOverview() {
  const data = readDb();
  const allProducts = data.products.filter((p) => !p.isDeleted);
  const allOrders = data.orders;
  const allUsers = data.users.map(({ passwordHash: _pw, ...safe }) => safe);
  const todayStr = new Date().toISOString().slice(0, 10);
  const monthPrefix = todayStr.slice(0, 7);

  const activeOrders = allOrders.filter((o) => o.orderStatus !== 'cancelled');
  const totalSalesEtb = activeOrders.reduce((s, o) => s + o.totalEtb, 0);
  const todayRevenueEtb = activeOrders
    .filter((o) => new Date(o.createdAt).toISOString().slice(0, 10) === todayStr)
    .reduce((s, o) => s + o.totalEtb, 0);
  const monthlyRevenueEtb = activeOrders
    .filter((o) => new Date(o.createdAt).toISOString().slice(0, 7) === monthPrefix)
    .reduce((s, o) => s + o.totalEtb, 0);

  const pendingOrders = allOrders.filter(
    (o) => !['delivered', 'cancelled'].includes(o.orderStatus)
  ).length;
  const completedOrders = allOrders.filter((o) => o.orderStatus === 'delivered').length;
  const lowStockProducts = allProducts.filter((p) => p.stockQuantity <= p.lowStockThreshold);

  const trendMap = new Map<string, { date: string; revenue: number; orders: number }>();
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    trendMap.set(key, { date: key.slice(5), revenue: 0, orders: 0 });
  }
  for (const o of activeOrders) {
    const key = new Date(o.createdAt).toISOString().slice(0, 10);
    const bucket = trendMap.get(key);
    if (bucket) {
      bucket.revenue += o.totalEtb;
      bucket.orders += 1;
    }
  }

  return {
    metrics: {
      totalSalesEtb,
      todayRevenueEtb,
      monthlyRevenueEtb,
      totalOrders: allOrders.length,
      pendingOrders,
      completedOrders,
      totalCustomers: allUsers.filter((u) => u.role === 'customer').length,
      pendingBookings: data.reservations.filter((b) => b.status === 'pending').length,
      approvedBookings: data.reservations.filter((b) => b.status === 'approved').length,
      lowStockCount: lowStockProducts.length,
      activeSubscriptions: data.subscriptions.filter((s) => s.status === 'active').length,
      unreadMessages: data.messages.filter((m) => m.status === 'new').length,
    },
    revenueTrend: Array.from(trendMap.values()),
    lowStockProducts,
    products: allProducts,
    orders: allOrders,
    bookings: data.reservations,
    customers: allUsers,
    reviews: data.reviews,
    articles: data.articles,
    coupons: data.coupons,
    subscriptions: data.subscriptions,
    messages: data.messages,
    transactions: data.transactions.slice(0, 50),
    stockMovements: data.stockMovements.slice(0, 50),
    auditLogs: data.auditLogs.slice(0, 50),
    siteContent: data.siteContent,
  };
}
