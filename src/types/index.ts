export type CurrencyCode = 'ETB' | 'USD' | 'EUR';

export interface ProductVariant {
  label: string;
  priceEtb: number;
}

export interface Product {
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
  images: string[];
  variants: ProductVariant[];
  ratingAvg: number;
  ratingCount: number;
}

export interface Category {
  id: number;
  slug: string;
  name: string;
  description: string;
  sortOrder: number;
}

export interface CartItem {
  id?: number;
  localKey: string;
  productId: number | null;
  itemTitle: string;
  itemImage: string;
  variantLabel: string;
  unitPriceEtb: number;
  quantity: number;
  customMetadata?: Record<string, unknown>;
}

export interface SiteContent {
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

export interface UserProfile {
  id: number;
  uid: string;
  email: string;
  fullName: string;
  phone: string;
  role: 'owner' | 'manager' | 'staff' | 'customer';
  newsletterOptIn: boolean;
}

export interface Address {
  id: number;
  label: string;
  fullName: string;
  phone: string;
  street: string;
  city: string;
  notes: string;
  isDefault: boolean;
}

export interface OrderItem {
  id?: number;
  productId: number | null;
  productName: string;
  variantLabel: string;
  unitPriceEtb: number;
  quantity: number;
}

export interface OrderRecord {
  id: number;
  referenceNumber: string;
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
  items?: OrderItem[];
  createdAt: string;
}

export interface ReservationRecord {
  id: number;
  referenceCode: string;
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

export interface Article {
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
}

export interface SubscriptionRecord {
  id: number;
  productId: number | null;
  productName: string;
  cadence: 'weekly' | 'monthly';
  weightLabel: string;
  priceEtb: number;
  deliveryAddress: string;
  status: 'active' | 'paused' | 'cancelled';
  nextDeliveryDate: string;
  createdAt: string;
}

export interface ReviewRecord {
  id: number;
  productId: number;
  authorName: string;
  rating: number;
  comment: string;
  isVerifiedPurchase: boolean;
  isApproved: boolean;
  createdAt: string;
}
