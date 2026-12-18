import { relations } from 'drizzle-orm';
import {
  boolean,
  index,
  integer,
  numeric,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from 'drizzle-orm/pg-core';

export const users = pgTable(
  'users',
  {
    id: serial('id').primaryKey(),
    uid: text('uid').notNull().unique(),
    email: text('email').notNull(),
    fullName: text('full_name').notNull().default(''),
    phone: text('phone').notNull().default(''),
    role: text('role').notNull().default('customer'), // owner | manager | staff | customer
    newsletterOptIn: boolean('newsletter_opt_in').notNull().default(false),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [uniqueIndex('users_uid_idx').on(table.uid), index('users_email_idx').on(table.email)]
);

export const addresses = pgTable(
  'addresses',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    label: text('label').notNull().default('Home'),
    fullName: text('full_name').notNull(),
    phone: text('phone').notNull(),
    street: text('street').notNull(),
    city: text('city').notNull().default('Addis Ababa'),
    notes: text('notes').notNull().default(''),
    isDefault: boolean('is_default').notNull().default(false),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('addresses_user_idx').on(table.userId)]
);

export const categories = pgTable('categories', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  name: text('name').notNull(),
  description: text('description').notNull().default(''),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const products = pgTable(
  'products',
  {
    id: serial('id').primaryKey(),
    slug: text('slug').notNull().unique(),
    name: text('name').notNull(),
    categoryId: integer('category_id')
      .references(() => categories.id, { onDelete: 'set null' }),
    categorySlug: text('category_slug').notNull().default('yirgacheffe'),
    origin: text('origin').notNull().default('Ethiopia'),
    region: text('region').notNull().default('Yirgacheffe'),
    supplierInfo: text('supplier_info').notNull().default('Direct Ethiopian smallholder lot'),
    roastLevel: text('roast_level').notNull().default('Medium'),
    processingMethod: text('processing_method').notNull().default('Washed'),
    flavorNotes: text('flavor_notes').notNull().default('Jasmine, Bergamot, Honey'),
    description: text('description').notNull().default(''),
    basePriceEtb: integer('base_price_etb').notNull(),
    weightLabel: text('weight_label').notNull().default('250g'),
    stockQuantity: integer('stock_quantity').notNull().default(25),
    lowStockThreshold: integer('low_stock_threshold').notNull().default(8),
    isFeatured: boolean('is_featured').notNull().default(false),
    isPublished: boolean('is_published').notNull().default(true),
    isDeleted: boolean('is_deleted').notNull().default(false),
    imagesJson: text('images_json').notNull().default('[]'),
    variantsJson: text('variants_json').notNull().default('[]'),
    ratingAvg: numeric('rating_avg', { precision: 3, scale: 2 }).notNull().default('4.90'),
    ratingCount: integer('rating_count').notNull().default(0),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    index('products_category_idx').on(table.categorySlug),
    index('products_region_idx').on(table.region),
  ]
);

export const stockMovements = pgTable(
  'stock_movements',
  {
    id: serial('id').primaryKey(),
    productId: integer('product_id')
      .references(() => products.id, { onDelete: 'cascade' })
      .notNull(),
    delta: integer('delta').notNull(),
    reason: text('reason').notNull(),
    actorUid: text('actor_uid').notNull().default('system'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('stock_movements_product_idx').on(table.productId)]
);

export const carts = pgTable('carts', {
  id: serial('id').primaryKey(),
  userId: integer('user_id')
    .references(() => users.id, { onDelete: 'cascade' })
    .notNull()
    .unique(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const cartItems = pgTable(
  'cart_items',
  {
    id: serial('id').primaryKey(),
    cartId: integer('cart_id')
      .references(() => carts.id, { onDelete: 'cascade' })
      .notNull(),
    productId: integer('product_id')
      .references(() => products.id, { onDelete: 'cascade' }),
    itemTitle: text('item_title').notNull().default(''),
    itemImage: text('item_image').notNull().default(''),
    variantLabel: text('variant_label').notNull().default('250g'),
    unitPriceEtb: integer('unit_price_etb').notNull(),
    quantity: integer('quantity').notNull().default(1),
    customMetadataJson: text('custom_metadata_json').notNull().default('{}'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('cart_items_cart_idx').on(table.cartId)]
);

export const coupons = pgTable('coupons', {
  id: serial('id').primaryKey(),
  code: text('code').notNull().unique(),
  description: text('description').notNull().default(''),
  discountType: text('discount_type').notNull().default('percent'), // percent | fixed
  discountValue: integer('discount_value').notNull(),
  minOrderEtb: integer('min_order_etb').notNull().default(0),
  maxUses: integer('max_uses').notNull().default(100),
  usedCount: integer('used_count').notNull().default(0),
  expiresAt: timestamp('expires_at'),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const orders = pgTable(
  'orders',
  {
    id: serial('id').primaryKey(),
    referenceNumber: text('reference_number').notNull().unique(),
    userId: integer('user_id').references(() => users.id, { onDelete: 'set null' }),
    customerName: text('customer_name').notNull(),
    customerEmail: text('customer_email').notNull(),
    customerPhone: text('customer_phone').notNull(),
    deliveryMethod: text('delivery_method').notNull().default('delivery'), // delivery | pickup
    deliveryAddress: text('delivery_address').notNull().default(''),
    city: text('city').notNull().default('Addis Ababa'),
    deliveryNotes: text('delivery_notes').notNull().default(''),
    paymentMethod: text('payment_method').notNull().default('bank_transfer'), // telebirr | cbebirr | bank_transfer | cod
    paymentStatus: text('payment_status').notNull().default('pending'), // pending | awaiting_verification | verified | failed | refunded
    orderStatus: text('order_status').notNull().default('received'), // received | payment_pending | payment_confirmed | preparing | ready_for_delivery | out_for_delivery | delivered | cancelled
    subtotalEtb: integer('subtotal_etb').notNull(),
    discountEtb: integer('discount_etb').notNull().default(0),
    deliveryFeeEtb: integer('delivery_fee_etb').notNull().default(0),
    totalEtb: integer('total_etb').notNull(),
    couponCode: text('coupon_code').notNull().default(''),
    currency: text('currency').notNull().default('ETB'),
    assignedDriver: text('assigned_driver').notNull().default(''),
    statusHistoryJson: text('status_history_json').notNull().default('[]'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    index('orders_user_idx').on(table.userId),
    index('orders_status_idx').on(table.orderStatus),
  ]
);

export const orderItems = pgTable(
  'order_items',
  {
    id: serial('id').primaryKey(),
    orderId: integer('order_id')
      .references(() => orders.id, { onDelete: 'cascade' })
      .notNull(),
    productId: integer('product_id').references(() => products.id, { onDelete: 'set null' }),
    productName: text('product_name').notNull(),
    variantLabel: text('variant_label').notNull().default('250g'),
    unitPriceEtb: integer('unit_price_etb').notNull(),
    quantity: integer('quantity').notNull(),
    customMetadataJson: text('custom_metadata_json').notNull().default('{}'),
  },
  (table) => [index('order_items_order_idx').on(table.orderId)]
);

export const paymentTransactions = pgTable(
  'payment_transactions',
  {
    id: serial('id').primaryKey(),
    orderId: integer('order_id')
      .references(() => orders.id, { onDelete: 'cascade' })
      .notNull(),
    provider: text('provider').notNull(),
    providerRef: text('provider_ref').notNull(),
    amountEtb: integer('amount_etb').notNull(),
    status: text('status').notNull().default('initiated'), // initiated | awaiting_verification | verified | failed | refunded
    metadataJson: text('metadata_json').notNull().default('{}'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [
    index('payment_tx_order_idx').on(table.orderId),
    uniqueIndex('payment_tx_provider_ref_idx').on(table.provider, table.providerRef),
  ]
);

export const reservations = pgTable(
  'reservations',
  {
    id: serial('id').primaryKey(),
    referenceCode: text('reference_code').notNull().unique(),
    userId: integer('user_id').references(() => users.id, { onDelete: 'set null' }),
    customerName: text('customer_name').notNull(),
    customerEmail: text('customer_email').notNull(),
    customerPhone: text('customer_phone').notNull(),
    reservationDate: text('reservation_date').notNull(), // YYYY-MM-DD
    reservationTime: text('reservation_time').notNull(), // HH:MM
    guestCount: integer('guest_count').notNull().default(2),
    reservationType: text('reservation_type').notNull().default('table'), // table | private_ceremony | special_event
    status: text('status').notNull().default('pending'), // pending | approved | rejected | cancelled
    specialRequests: text('special_requests').notNull().default(''),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    index('reservations_date_time_idx').on(table.reservationDate, table.reservationTime),
    index('reservations_user_idx').on(table.userId),
  ]
);

export const reviews = pgTable(
  'reviews',
  {
    id: serial('id').primaryKey(),
    productId: integer('product_id')
      .references(() => products.id, { onDelete: 'cascade' })
      .notNull(),
    userId: integer('user_id').references(() => users.id, { onDelete: 'set null' }),
    authorName: text('author_name').notNull(),
    rating: integer('rating').notNull(),
    comment: text('comment').notNull(),
    isVerifiedPurchase: boolean('is_verified_purchase').notNull().default(false),
    isApproved: boolean('is_approved').notNull().default(false),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('reviews_product_idx').on(table.productId)]
);

export const favorites = pgTable(
  'favorites',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    productId: integer('product_id')
      .references(() => products.id, { onDelete: 'cascade' })
      .notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [uniqueIndex('favorites_user_product_idx').on(table.userId, table.productId)]
);

export const articles = pgTable(
  'articles',
  {
    id: serial('id').primaryKey(),
    slug: text('slug').notNull().unique(),
    title: text('title').notNull(),
    category: text('category').notNull().default('Ethiopian Coffee Culture'),
    author: text('author').notNull().default('Habesha Editorial'),
    excerpt: text('excerpt').notNull(),
    content: text('content').notNull(),
    coverImage: text('cover_image').notNull(),
    readingMinutes: integer('reading_minutes').notNull().default(4),
    isPublished: boolean('is_published').notNull().default(true),
    publishedAt: timestamp('published_at').defaultNow().notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [index('articles_category_idx').on(table.category)]
);

export const subscriptions = pgTable(
  'subscriptions',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .references(() => users.id, { onDelete: 'cascade' })
      .notNull(),
    productId: integer('product_id').references(() => products.id, { onDelete: 'set null' }),
    productName: text('product_name').notNull(),
    cadence: text('cadence').notNull().default('monthly'), // weekly | monthly
    weightLabel: text('weight_label').notNull().default('500g'),
    priceEtb: integer('price_etb').notNull(),
    deliveryAddress: text('delivery_address').notNull(),
    status: text('status').notNull().default('active'), // active | paused | cancelled
    nextDeliveryDate: text('next_delivery_date').notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [index('subscriptions_user_idx').on(table.userId)]
);

export const newsletterSubscribers = pgTable('newsletter_subscribers', {
  id: serial('id').primaryKey(),
  email: text('email').notNull().unique(),
  isActive: boolean('is_active').notNull().default(true),
  subscribedAt: timestamp('subscribed_at').defaultNow().notNull(),
  unsubscribedAt: timestamp('unsubscribed_at'),
});

export const contactMessages = pgTable('contact_messages', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull(),
  phone: text('phone').notNull().default(''),
  subject: text('subject').notNull(),
  message: text('message').notNull(),
  status: text('status').notNull().default('new'), // new | replied | resolved
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const websiteSettings = pgTable('website_settings', {
  id: serial('id').primaryKey(),
  key: text('key').notNull().unique(),
  valueJson: text('value_json').notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const auditLogs = pgTable(
  'audit_logs',
  {
    id: serial('id').primaryKey(),
    actorUid: text('actor_uid').notNull(),
    actorEmail: text('actor_email').notNull().default(''),
    action: text('action').notNull(),
    entityType: text('entity_type').notNull(),
    entityId: text('entity_id').notNull().default(''),
    detailsJson: text('details_json').notNull().default('{}'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
  },
  (table) => [index('audit_logs_created_idx').on(table.createdAt)]
);

export const usersRelations = relations(users, ({ many, one }) => ({
  addresses: many(addresses),
  orders: many(orders),
  reservations: many(reservations),
  reviews: many(reviews),
  favorites: many(favorites),
  subscriptions: many(subscriptions),
  cart: one(carts, { fields: [users.id], references: [carts.userId] }),
}));

export const productsRelations = relations(products, ({ one, many }) => ({
  category: one(categories, { fields: [products.categoryId], references: [categories.id] }),
  reviews: many(reviews),
  stockMovements: many(stockMovements),
}));

export const ordersRelations = relations(orders, ({ one, many }) => ({
  user: one(users, { fields: [orders.userId], references: [users.id] }),
  items: many(orderItems),
  transactions: many(paymentTransactions),
}));
