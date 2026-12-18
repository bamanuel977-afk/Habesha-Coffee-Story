import crypto from 'crypto';
import express, { Request, Response } from 'express';
import { and, desc, eq, ilike, or, sql } from 'drizzle-orm';
import { z } from 'zod';
import { db, markPgUnavailable, shouldTryPg } from '../db/index.ts';
import {
  localAddAddress,
  localCreateArticle,
  localCreateCoupon,
  localCreateMessage,
  localCreateOrder,
  localCreateOrUpdateUser,
  localCreateProduct,
  localCreateReservation,
  localCreateReview,
  localCreateSubscription,
  localDeleteAddress,
  localDeleteArticle,
  localDeleteProduct,
  localFindCoupon,
  localFindUserByEmail,
  localGetAddresses,
  localGetAdminOverview,
  localGetArticleBySlug,
  localGetArticles,
  localGetCart,
  localGetCategories,
  localGetFavoriteProducts,
  localGetOrderByRef,
  localGetOrdersByUser,
  localGetProductById,
  localGetProductBySlug,
  localGetProducts,
  localGetReservationsByUser,
  localGetReservationsForDate,
  localGetReviewsByProduct,
  localGetSiteContent,
  localGetSubscriptionsByUser,
  localGetTestimonials,
  localLogAudit,
  localSaveCart,
  localSaveSiteContent,
  localSubscribeNewsletter,
  localToggleCoupon,
  localToggleFavorite,
  localUnsubscribeNewsletter,
  localUpdateArticle,
  localUpdateMessageStatus,
  localUpdateOrder,
  localUpdateProduct,
  localUpdateProfile,
  localUpdateReservationStatus,
  localUpdateReviewApproval,
  localUpdateSubscription,
  localUpdateUserRole,
} from '../db/localStore.ts';
import {
  addresses,
  articles,
  auditLogs,
  cartItems,
  carts,
  categories,
  contactMessages,
  coupons,
  favorites,
  newsletterSubscribers,
  orderItems,
  orders,
  paymentTransactions,
  products,
  reservations,
  reviews,
  stockMovements,
  subscriptions,
  users,
  websiteSettings,
} from '../db/schema.ts';
import { ensureSeeded } from '../db/seed.ts';
import {
  AuthRequest,
  DEFAULT_ADMIN_EMAIL,
  ensureDefaultAdminAccount,
  getPgPasswordHash,
  hashPassword,
  isAdminRole,
  optionalAuth,
  requireAdminAuth,
  requireAuth,
  requireRole,
  savePgPasswordHash,
  signAppToken,
  verifyPassword,
} from '../middleware/auth.ts';

export const apiRouter = express.Router();

function safeJsonParse<T>(raw: string, fallback: T): T {
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function isSafeImageUrl(url: string): boolean {
  if (!url) return false;
  if (url.startsWith('/src/assets/')) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function formatProduct(row: typeof products.$inferSelect) {
  return {
    ...row,
    images: safeJsonParse<string[]>(row.imagesJson, []),
    variants: safeJsonParse<Array<{ label: string; priceEtb: number }>>(
      row.variantsJson,
      [{ label: row.weightLabel, priceEtb: row.basePriceEtb }]
    ),
    ratingAvg: Number(row.ratingAvg || 0),
  };
}

function generateReference(prefix: string): string {
  const rand = crypto.randomBytes(3).toString('hex').toUpperCase();
  const stamp = new Date().toISOString().slice(2, 10).replace(/-/g, '');
  return `${prefix}-${stamp}-${rand}`;
}

async function logAudit(
  actorUid: string,
  actorEmail: string,
  action: string,
  entityType: string,
  entityId: string,
  details: Record<string, unknown> = {}
) {
  if (!shouldTryPg()) {
    localLogAudit(actorUid, actorEmail, action, entityType, entityId, details);
    return;
  }
  try {
    await db.insert(auditLogs).values({
      actorUid,
      actorEmail,
      action,
      entityType,
      entityId,
      detailsJson: JSON.stringify(details),
    });
  } catch {
    localLogAudit(actorUid, actorEmail, action, entityType, entityId, details);
  }
}

async function getSiteSettings() {
  if (!shouldTryPg()) {
    return localGetSiteContent();
  }
  try {
    await ensureSeeded();
    const rows = await db
      .select()
      .from(websiteSettings)
      .where(eq(websiteSettings.key, 'site_content'))
      .limit(1);
    if (rows.length === 0) {
      return localGetSiteContent();
    }
    return safeJsonParse(rows[0].valueJson, localGetSiteContent());
  } catch {
    markPgUnavailable();
    return localGetSiteContent();
  }
}

// ---------- HEALTH & SITE CONTENT ----------

apiRouter.get('/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok', service: 'habesha-coffee-house' });
});

// ---------- CUSTOMER AUTHENTICATION (CUSTOMER ACCOUNTS ONLY) ----------

const registerSchema = z.object({
  fullName: z.string().trim().min(2, 'Please enter your full name.').max(120),
  email: z.string().trim().email('Please enter a valid email address.'),
  password: z.string().min(6, 'Password must be at least 6 characters.').max(128),
  phone: z.string().trim().max(40).optional().default(''),
});

const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.'),
  password: z.string().min(1, 'Please enter your password.').max(128),
});

function isLocalFileUser(uid: string): boolean {
  return uid.startsWith('localfile_') || !shouldTryPg();
}

function toSafeUser(row: {
  id: number;
  uid: string;
  email: string;
  fullName: string;
  phone: string;
  role: string;
  newsletterOptIn: boolean;
}) {
  return {
    id: row.id,
    uid: row.uid,
    email: row.email,
    fullName: row.fullName,
    phone: row.phone,
    role: row.role,
    newsletterOptIn: row.newsletterOptIn,
  };
}

apiRouter.post('/auth/register', async (req: Request, res: Response) => {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: parsed.error.issues[0]?.message || 'Invalid registration data.',
    });
  }

  const email = parsed.data.email.toLowerCase();
  if (email === DEFAULT_ADMIN_EMAIL) {
    return res.status(409).json({
      error: 'This email is reserved for the Admin Portal. Please register with your personal customer email.',
    });
  }

  const passwordHash = hashPassword(parsed.data.password);

  if (shouldTryPg()) {
    try {
      const existing = await db.select().from(users).where(eq(users.email, email)).limit(1);
      if (existing.length > 0) {
        if (isAdminRole(existing[0].role)) {
          return res.status(409).json({
            error: 'This email belongs to an Admin account. Customer accounts must use a separate email.',
          });
        }
        const existingPw = await getPgPasswordHash(existing[0].uid);
        if (existingPw) {
          return res.status(409).json({
            error: 'A customer account with this email already exists. Please sign in.',
          });
        }
        const [updated] = await db
          .update(users)
          .set({
            fullName: parsed.data.fullName || existing[0].fullName,
            phone: parsed.data.phone || existing[0].phone,
            role: 'customer',
            updatedAt: new Date(),
          })
          .where(eq(users.id, existing[0].id))
          .returning();

        await savePgPasswordHash(updated.uid, updated.email, passwordHash);
        const token = signAppToken({ uid: updated.uid, email: updated.email, scope: 'customer' });
        return res.status(201).json({ token, user: toSafeUser(updated) });
      }

      const uid = `cust_${crypto.randomUUID()}`;
      const [inserted] = await db
        .insert(users)
        .values({
          uid,
          email,
          fullName: parsed.data.fullName,
          phone: parsed.data.phone,
          role: 'customer',
        })
        .returning();

      await savePgPasswordHash(inserted.uid, inserted.email, passwordHash);
      const token = signAppToken({ uid: inserted.uid, email: inserted.email, scope: 'customer' });
      return res.status(201).json({ token, user: toSafeUser(inserted) });
    } catch (pgErr: unknown) {
      markPgUnavailable();
      console.warn('POST /api/auth/register fallback to local DB:', (pgErr as Error)?.message);
    }
  }

  try {
    const existingLocal = localFindUserByEmail(email);
    if (existingLocal) {
      if (isAdminRole(existingLocal.role)) {
        return res.status(409).json({
          error: 'This email belongs to an Admin account. Customer accounts must use a separate email.',
        });
      }
      if (existingLocal.passwordHash) {
        return res.status(409).json({
          error: 'A customer account with this email already exists. Please sign in.',
        });
      }
    }

    const uid = existingLocal?.uid || `localfile_${crypto.randomUUID()}`;
    const saved = localCreateOrUpdateUser({
      uid,
      email,
      fullName: parsed.data.fullName,
      phone: parsed.data.phone,
      role: 'customer',
      passwordHash,
    });

    const token = signAppToken({ uid: saved.uid, email: saved.email, scope: 'customer' });
    return res.status(201).json({ token, user: toSafeUser(saved) });
  } catch (error: unknown) {
    console.error('POST /api/auth/register error:', error);
    return res.status(500).json({ error: 'Unable to create customer account right now.' });
  }
});

apiRouter.post('/auth/login', async (req: Request, res: Response) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: parsed.error.issues[0]?.message || 'Invalid credentials.',
    });
  }

  const email = parsed.data.email.toLowerCase();

  if (shouldTryPg()) {
    try {
      const [row] = await db.select().from(users).where(eq(users.email, email)).limit(1);
      if (row) {
        if (isAdminRole(row.role)) {
          return res.status(403).json({
            error: 'Admin accounts cannot sign in on the Customer page. Please use the Admin Portal (/admin/login).',
          });
        }
        const storedHash = await getPgPasswordHash(row.uid);
        if (!storedHash || !verifyPassword(parsed.data.password, storedHash)) {
          return res.status(401).json({ error: 'Invalid email or password.' });
        }
        const token = signAppToken({ uid: row.uid, email: row.email, scope: 'customer' });
        return res.json({ token, user: toSafeUser(row) });
      }
    } catch (pgErr: unknown) {
      markPgUnavailable();
      console.warn('POST /api/auth/login fallback to local DB:', (pgErr as Error)?.message);
    }
  }

  try {
    const localRow = localFindUserByEmail(email);
    if (!localRow || !localRow.passwordHash || !verifyPassword(parsed.data.password, localRow.passwordHash)) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }
    if (isAdminRole(localRow.role)) {
      return res.status(403).json({
        error: 'Admin accounts cannot sign in on the Customer page. Please use the Admin Portal (/admin/login).',
      });
    }
    const token = signAppToken({ uid: localRow.uid, email: localRow.email, scope: 'customer' });
    return res.json({ token, user: toSafeUser(localRow) });
  } catch (error: unknown) {
    console.error('POST /api/auth/login error:', error);
    return res.status(500).json({ error: 'Unable to sign in right now.' });
  }
});

apiRouter.get('/auth/me', requireAuth, async (req: AuthRequest, res: Response) => {
  return res.json({ user: req.dbUser });
});

apiRouter.post('/auth/logout', (_req: Request, res: Response) => {
  return res.json({ ok: true });
});

// ---------- SEPARATE ADMIN PORTAL AUTHENTICATION (ADMIN & STAFF ONLY) ----------

apiRouter.post('/admin/auth/login', async (req: Request, res: Response) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: parsed.error.issues[0]?.message || 'Enter your Admin email and password.',
    });
  }

  await ensureDefaultAdminAccount();
  const email = parsed.data.email.toLowerCase();

  if (shouldTryPg()) {
    try {
      const [row] = await db.select().from(users).where(eq(users.email, email)).limit(1);
      if (row) {
        if (!isAdminRole(row.role)) {
          return res.status(403).json({
            error: 'Customer accounts cannot access the Admin Portal. Please sign in at Customer Sign In (/signin).',
          });
        }
        const storedHash = await getPgPasswordHash(row.uid);
        if (!storedHash || !verifyPassword(parsed.data.password, storedHash)) {
          return res.status(401).json({ error: 'Invalid Admin email or password.' });
        }
        const token = signAppToken({ uid: row.uid, email: row.email, scope: 'admin' });
        return res.json({ token, user: toSafeUser(row) });
      }
    } catch (pgErr: unknown) {
      markPgUnavailable();
      console.warn('POST /api/admin/auth/login fallback to local DB:', (pgErr as Error)?.message);
    }
  }

  try {
    const localRow = localFindUserByEmail(email);
    if (!localRow) {
      return res.status(401).json({ error: 'Invalid Admin email or password.' });
    }
    if (!isAdminRole(localRow.role)) {
      return res.status(403).json({
        error: 'Customer accounts cannot access the Admin Portal. Please sign in at Customer Sign In (/signin).',
      });
    }
    if (!localRow.passwordHash || !verifyPassword(parsed.data.password, localRow.passwordHash)) {
      return res.status(401).json({ error: 'Invalid Admin email or password.' });
    }
    const token = signAppToken({ uid: localRow.uid, email: localRow.email, scope: 'admin' });
    return res.json({ token, user: toSafeUser(localRow) });
  } catch (error: unknown) {
    console.error('POST /api/admin/auth/login error:', error);
    return res.status(500).json({ error: 'Unable to sign in to Admin Portal right now.' });
  }
});

apiRouter.get('/admin/auth/me', requireAdminAuth, async (req: AuthRequest, res: Response) => {
  return res.json({ user: req.dbUser });
});

apiRouter.post('/admin/auth/logout', (_req: Request, res: Response) => {
  return res.json({ ok: true });
});

apiRouter.get('/settings', async (_req: Request, res: Response) => {
  try {
    const content = await getSiteSettings();
    const paymentIntegrations = {
      telebirrConfigured: Boolean(
        process.env.TELEBIRR_MERCHANT_APP_ID && process.env.TELEBIRR_MERCHANT_API_KEY
      ),
      cbebirrConfigured: Boolean(
        process.env.CBEBIRR_MERCHANT_ID && process.env.CBEBIRR_API_SECRET
      ),
    };
    res.json({ content, paymentIntegrations });
  } catch (error: unknown) {
    console.error('GET /api/settings error:', error);
    res.status(500).json({ error: 'Unable to load website settings.' });
  }
});

// ---------- CATEGORIES & PRODUCTS ----------

apiRouter.get('/categories', async (_req: Request, res: Response) => {
  if (!shouldTryPg()) return res.json({ categories: localGetCategories() });
  try {
    await ensureSeeded();
    const rows = await db.select().from(categories).orderBy(categories.sortOrder);
    return res.json({ categories: rows });
  } catch {
    markPgUnavailable();
    return res.json({ categories: localGetCategories() });
  }
});

apiRouter.get('/products', async (req: Request, res: Response) => {
  const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
  const region = typeof req.query.region === 'string' ? req.query.region.trim() : '';
  const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
  const featured = req.query.featured === 'true';
  const minPrice = Number(req.query.minPrice || 0);
  const maxPrice = Number(req.query.maxPrice || 0);
  const sort = typeof req.query.sort === 'string' ? req.query.sort : 'featured';

  const filterAndSortLocal = () => {
    let items = localGetProducts(false);
    if (category && category !== 'all') items = items.filter((p) => p.categorySlug === category);
    if (region && region !== 'all') items = items.filter((p) => p.region.toLowerCase() === region.toLowerCase());
    if (featured) items = items.filter((p) => p.isFeatured);
    if (search) {
      const q = search.toLowerCase();
      items = items.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.flavorNotes.toLowerCase().includes(q) ||
          p.region.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      );
    }
    if (minPrice > 0) items = items.filter((p) => p.basePriceEtb >= minPrice);
    if (maxPrice > 0) items = items.filter((p) => p.basePriceEtb <= maxPrice);
    if (sort === 'price_asc') items.sort((a, b) => a.basePriceEtb - b.basePriceEtb);
    else if (sort === 'price_desc') items.sort((a, b) => b.basePriceEtb - a.basePriceEtb);
    else if (sort === 'rating') items.sort((a, b) => b.ratingAvg - a.ratingAvg);
    return items;
  };

  if (!shouldTryPg()) return res.json({ products: filterAndSortLocal() });

  try {
    await ensureSeeded();
    const conditions = [eq(products.isDeleted, false), eq(products.isPublished, true)];
    if (category && category !== 'all') conditions.push(eq(products.categorySlug, category));
    if (region && region !== 'all') conditions.push(ilike(products.region, region));
    if (featured) conditions.push(eq(products.isFeatured, true));
    if (search) {
      const pattern = `%${search}%`;
      conditions.push(
        or(
          ilike(products.name, pattern),
          ilike(products.flavorNotes, pattern),
          ilike(products.region, pattern),
          ilike(products.description, pattern)
        )!
      );
    }
    const rows = await db
      .select()
      .from(products)
      .where(and(...conditions))
      .orderBy(desc(products.isFeatured), desc(products.createdAt));

    let items = rows.map(formatProduct);
    if (minPrice > 0) items = items.filter((p) => p.basePriceEtb >= minPrice);
    if (maxPrice > 0) items = items.filter((p) => p.basePriceEtb <= maxPrice);
    if (sort === 'price_asc') items.sort((a, b) => a.basePriceEtb - b.basePriceEtb);
    else if (sort === 'price_desc') items.sort((a, b) => b.basePriceEtb - a.basePriceEtb);
    else if (sort === 'rating') items.sort((a, b) => b.ratingAvg - a.ratingAvg);
    return res.json({ products: items });
  } catch {
    markPgUnavailable();
    return res.json({ products: filterAndSortLocal() });
  }
});

apiRouter.get('/products/:slug', async (req: Request, res: Response) => {
  const slug = String(req.params.slug || '').trim();
  const serveLocal = () => {
    const product = localGetProductBySlug(slug);
    if (!product) return res.status(404).json({ error: 'Product not found.' });
    const approvedReviews = localGetReviewsByProduct(product.id);
    const related = localGetProducts(false)
      .filter((p) => p.id !== product.id)
      .slice(0, 4);
    return res.json({ product, reviews: approvedReviews, related });
  };

  if (!shouldTryPg()) return serveLocal();

  try {
    await ensureSeeded();
    const found = await db
      .select()
      .from(products)
      .where(and(eq(products.slug, slug), eq(products.isDeleted, false)))
      .limit(1);

    if (found.length === 0) return res.status(404).json({ error: 'Product not found.' });

    const product = formatProduct(found[0]);
    const approvedReviews = await db
      .select()
      .from(reviews)
      .where(and(eq(reviews.productId, product.id), eq(reviews.isApproved, true)))
      .orderBy(desc(reviews.createdAt));

    const relatedRows = await db
      .select()
      .from(products)
      .where(
        and(
          eq(products.isDeleted, false),
          eq(products.isPublished, true),
          sql`${products.id} != ${product.id}`
        )
      )
      .limit(4);

    return res.json({
      product,
      reviews: approvedReviews,
      related: relatedRows.map(formatProduct),
    });
  } catch {
    markPgUnavailable();
    return serveLocal();
  }
});

// ---------- REVIEWS ----------

const reviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().min(6).max(1200),
  authorName: z.string().trim().min(2).max(80).optional(),
});

apiRouter.post('/products/:id/reviews', requireAuth, async (req: AuthRequest, res: Response) => {
  const productId = Number(req.params.id);
  if (!Number.isInteger(productId) || productId <= 0) {
    return res.status(400).json({ error: 'Invalid product ID.' });
  }
  const parsed = reviewSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Please provide a rating (1-5) and thoughtful review.' });
  }
  const dbUser = req.dbUser!;

  if (isLocalFileUser(dbUser.uid)) {
    const created = localCreateReview({
      productId,
      userId: dbUser.id,
      authorName: parsed.data.authorName || dbUser.fullName || dbUser.email.split('@')[0],
      rating: parsed.data.rating,
      comment: parsed.data.comment,
      isVerifiedPurchase: false,
      isApproved: false,
    });
    return res.status(201).json({
      review: created,
      message: 'Thank you. Your review has been submitted for moderation.',
    });
  }

  try {
    const purchased = await db
      .select({ id: orderItems.id })
      .from(orderItems)
      .innerJoin(orders, eq(orderItems.orderId, orders.id))
      .where(and(eq(orders.userId, dbUser.id), eq(orderItems.productId, productId)))
      .limit(1);

    const [created] = await db
      .insert(reviews)
      .values({
        productId,
        userId: dbUser.id,
        authorName: parsed.data.authorName || dbUser.fullName || dbUser.email.split('@')[0],
        rating: parsed.data.rating,
        comment: parsed.data.comment,
        isVerifiedPurchase: purchased.length > 0,
        isApproved: false,
      })
      .returning();

    return res.status(201).json({
      review: created,
      message: 'Thank you. Your review has been submitted for moderation.',
    });
  } catch {
    markPgUnavailable();
    const created = localCreateReview({
      productId,
      userId: dbUser.id,
      authorName: parsed.data.authorName || dbUser.fullName || dbUser.email.split('@')[0],
      rating: parsed.data.rating,
      comment: parsed.data.comment,
      isVerifiedPurchase: false,
      isApproved: false,
    });
    return res.status(201).json({
      review: created,
      message: 'Thank you. Your review has been submitted for moderation.',
    });
  }
});

apiRouter.get('/testimonials', async (_req: Request, res: Response) => {
  if (!shouldTryPg()) return res.json({ testimonials: localGetTestimonials() });
  try {
    const rows = await db
      .select({
        id: reviews.id,
        authorName: reviews.authorName,
        rating: reviews.rating,
        comment: reviews.comment,
        isVerifiedPurchase: reviews.isVerifiedPurchase,
        createdAt: reviews.createdAt,
        productName: products.name,
      })
      .from(reviews)
      .innerJoin(products, eq(reviews.productId, products.id))
      .where(eq(reviews.isApproved, true))
      .orderBy(desc(reviews.createdAt))
      .limit(6);

    return res.json({ testimonials: rows });
  } catch {
    markPgUnavailable();
    return res.json({ testimonials: localGetTestimonials() });
  }
});

// ---------- ACCOUNT PROFILE, ADDRESSES, FAVORITES, ORDERS, SUBSCRIPTIONS ----------

apiRouter.get('/account/me', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const dbUser = req.dbUser!;
    if (isLocalFileUser(dbUser.uid)) {
      return res.json({
        user: dbUser,
        addresses: localGetAddresses(dbUser.id),
        orders: localGetOrdersByUser(dbUser.id),
        reservations: localGetReservationsByUser(dbUser.id),
        favorites: localGetFavoriteProducts(dbUser.id),
        subscriptions: localGetSubscriptionsByUser(dbUser.id),
      });
    }
    const [userAddresses, userOrders, userReservations, userFavorites, userSubscriptions] =
      await Promise.all([
        db.select().from(addresses).where(eq(addresses.userId, dbUser.id)).orderBy(desc(addresses.isDefault)),
        db.select().from(orders).where(eq(orders.userId, dbUser.id)).orderBy(desc(orders.createdAt)),
        db
          .select()
          .from(reservations)
          .where(eq(reservations.userId, dbUser.id))
          .orderBy(desc(reservations.createdAt)),
        db
          .select({
            favoriteId: favorites.id,
            product: products,
          })
          .from(favorites)
          .innerJoin(products, eq(favorites.productId, products.id))
          .where(eq(favorites.userId, dbUser.id)),
        db
          .select()
          .from(subscriptions)
          .where(eq(subscriptions.userId, dbUser.id))
          .orderBy(desc(subscriptions.createdAt)),
      ]);

    // Fetch order items for user's orders
    const enrichedOrders = await Promise.all(
      userOrders.map(async (order) => {
        const items = await db
          .select()
          .from(orderItems)
          .where(eq(orderItems.orderId, order.id));
        return {
          ...order,
          statusHistory: safeJsonParse(order.statusHistoryJson, []),
          items,
        };
      })
    );

    res.json({
      user: dbUser,
      addresses: userAddresses,
      orders: enrichedOrders,
      reservations: userReservations,
      favorites: userFavorites.map((f) => formatProduct(f.product)),
      subscriptions: userSubscriptions,
    });
  } catch (error: unknown) {
    console.error('GET /api/account/me error:', error);
    res.status(500).json({ error: 'Unable to load account details.' });
  }
});

const profileUpdateSchema = z.object({
  fullName: z.string().trim().min(1).max(120),
  phone: z.string().trim().max(40).default(''),
  newsletterOptIn: z.boolean().optional(),
});

apiRouter.patch('/account/profile', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const parsed = profileUpdateSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid profile details.' });
    }
    const dbUser = req.dbUser!;
    if (isLocalFileUser(dbUser.uid)) {
      const updatedLocal = localUpdateProfile(dbUser.uid, {
        fullName: parsed.data.fullName,
        phone: parsed.data.phone,
        newsletterOptIn: parsed.data.newsletterOptIn,
      });
      if (!updatedLocal) return res.status(404).json({ error: 'User not found.' });
      return res.json({
        user: {
          id: updatedLocal.id,
          uid: updatedLocal.uid,
          email: updatedLocal.email,
          fullName: updatedLocal.fullName,
          phone: updatedLocal.phone,
          role: updatedLocal.role,
          newsletterOptIn: updatedLocal.newsletterOptIn,
        },
      });
    }
    const [updated] = await db
      .update(users)
      .set({
        fullName: parsed.data.fullName,
        phone: parsed.data.phone,
        newsletterOptIn:
          parsed.data.newsletterOptIn !== undefined
            ? parsed.data.newsletterOptIn
            : dbUser.newsletterOptIn,
        updatedAt: new Date(),
      })
      .where(eq(users.id, dbUser.id))
      .returning();

    res.json({ user: updated });
  } catch (error: unknown) {
    console.error('PATCH /api/account/profile error:', error);
    res.status(500).json({ error: 'Unable to update profile.' });
  }
});

const addressSchema = z.object({
  label: z.string().trim().min(1).max(50).default('Home'),
  fullName: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(7).max(40),
  street: z.string().trim().min(3).max(240),
  city: z.string().trim().min(2).max(80).default('Addis Ababa'),
  notes: z.string().trim().max(300).default(''),
  isDefault: z.boolean().default(false),
});

apiRouter.post('/account/addresses', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const parsed = addressSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Please complete all required address fields.' });
    }
    const dbUser = req.dbUser!;
    if (isLocalFileUser(dbUser.uid)) {
      const created = localAddAddress(dbUser.id, parsed.data);
      return res.status(201).json({ address: created });
    }
    if (parsed.data.isDefault) {
      await db
        .update(addresses)
        .set({ isDefault: false })
        .where(eq(addresses.userId, dbUser.id));
    }
    const [created] = await db
      .insert(addresses)
      .values({ ...parsed.data, userId: dbUser.id })
      .returning();
    res.status(201).json({ address: created });
  } catch (error: unknown) {
    console.error('POST /api/account/addresses error:', error);
    res.status(500).json({ error: 'Unable to save address.' });
  }
});

apiRouter.delete('/account/addresses/:id', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid address ID.' });
    if (isLocalFileUser(req.dbUser!.uid)) {
      localDeleteAddress(req.dbUser!.id, id);
      return res.json({ ok: true });
    }
    await db
      .delete(addresses)
      .where(and(eq(addresses.id, id), eq(addresses.userId, req.dbUser!.id)));
    res.json({ ok: true });
  } catch (error: unknown) {
    console.error('DELETE address error:', error);
    res.status(500).json({ error: 'Unable to delete address.' });
  }
});

apiRouter.post('/account/favorites/:productId', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const productId = Number(req.params.productId);
    if (!Number.isInteger(productId) || productId <= 0) {
      return res.status(400).json({ error: 'Invalid product ID.' });
    }
    const dbUser = req.dbUser!;
    if (isLocalFileUser(dbUser.uid)) {
      const favorited = localToggleFavorite(dbUser.id, productId);
      return res.json({ favorited });
    }
    const existing = await db
      .select()
      .from(favorites)
      .where(and(eq(favorites.userId, dbUser.id), eq(favorites.productId, productId)))
      .limit(1);

    if (existing.length > 0) {
      await db.delete(favorites).where(eq(favorites.id, existing[0].id));
      return res.json({ favorited: false });
    }

    await db.insert(favorites).values({ userId: dbUser.id, productId });
    return res.json({ favorited: true });
  } catch (error: unknown) {
    console.error('Toggle favorite error:', error);
    res.status(500).json({ error: 'Unable to update favorites.' });
  }
});

// ---------- SERVER-SYNCED PERSISTENT CART ----------

async function resolveServerUnitPrice(
  productId: number | null,
  variantLabel: string,
  customMetadata?: Record<string, unknown>
): Promise<{
  title: string;
  image: string;
  unitPriceEtb: number;
  stockQuantity: number;
}> {
  if (customMetadata && customMetadata.isCustomGift === true) {
    // Recompute custom gift package price on server from actual component selections
    const beanProductId = Number(customMetadata.beanProductId || 0);
    const beanWeight = String(customMetadata.beanWeight || '250g');
    const cupOption = String(customMetadata.cupOption || 'none');
    const packagingOption = String(customMetadata.packagingOption || 'linen');

    let beanPrice = 1450;
    let beanImage = '/src/assets/images/coffee_yirgacheffe_bag_1796641367966.jpg';
    let beanName = 'Ethiopian Reserve Coffee';
    if (beanProductId > 0) {
      const [bean] = await db
        .select()
        .from(products)
        .where(eq(products.id, beanProductId))
        .limit(1);
      if (bean) {
        beanName = bean.name;
        const imgs = safeJsonParse<string[]>(bean.imagesJson, []);
        if (imgs[0]) beanImage = imgs[0];
        const multiplier = beanWeight === '1kg' ? 3.5 : beanWeight === '500g' ? 1.85 : 1;
        beanPrice = Math.round(bean.basePriceEtb * multiplier);
      }
    }

    const cupPrice =
      cupOption === 'two_finjals'
        ? 1450
        : cupOption === 'four_finjals'
        ? 2750
        : cupOption === 'jebena_and_finjals'
        ? 6800
        : 0;
    const packagingPrice =
      packagingOption === 'walnut_box' ? 1600 : packagingOption === 'woven_mesob' ? 2200 : 450;

    return {
      title: `Custom Gift: ${beanName}`,
      image: beanImage,
      unitPriceEtb: beanPrice + cupPrice + packagingPrice,
      stockQuantity: 25,
    };
  }

  if (!productId) {
    throw new Error('Product reference is required.');
  }
  const [prod] = await db
    .select()
    .from(products)
    .where(and(eq(products.id, productId), eq(products.isDeleted, false)))
    .limit(1);

  if (!prod) {
    throw new Error('Selected product is no longer available.');
  }

  const variants = safeJsonParse<Array<{ label: string; priceEtb: number }>>(
    prod.variantsJson,
    []
  );
  const matched = variants.find((v) => v.label === variantLabel);
  const imgs = safeJsonParse<string[]>(prod.imagesJson, []);

  return {
    title: prod.name,
    image: imgs[0] || '',
    unitPriceEtb: matched ? matched.priceEtb : prod.basePriceEtb,
    stockQuantity: prod.stockQuantity,
  };
}

apiRouter.get('/cart', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const dbUser = req.dbUser!;
    if (isLocalFileUser(dbUser.uid)) {
      return res.json({ items: localGetCart(dbUser.uid) });
    }
    const [cart] = await db
      .select()
      .from(carts)
      .where(eq(carts.userId, dbUser.id))
      .limit(1);

    if (!cart) {
      return res.json({ items: [] });
    }
    const items = await db
      .select()
      .from(cartItems)
      .where(eq(cartItems.cartId, cart.id))
      .orderBy(cartItems.createdAt);

    res.json({
      items: items.map((i) => ({
        ...i,
        customMetadata: safeJsonParse(i.customMetadataJson, {}),
      })),
    });
  } catch (error: unknown) {
    console.error('GET /api/cart error:', error);
    res.status(500).json({ error: 'Unable to load shopping cart.' });
  }
});

const cartSyncSchema = z.object({
  items: z.array(
    z.object({
      productId: z.number().int().nullable().optional(),
      variantLabel: z.string().trim().min(1).max(120),
      quantity: z.number().int().min(1).max(50),
      customMetadata: z.record(z.string(), z.unknown()).optional(),
    })
  ),
});

apiRouter.put('/cart/sync', requireAuth, async (req: AuthRequest, res: Response) => {
  try {
    const parsed = cartSyncSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Invalid cart payload.' });
    }
    if (isLocalFileUser(req.dbUser!.uid)) {
      const saved = localSaveCart(
        req.dbUser!.uid,
        parsed.data.items.map((item) => ({
          productId: item.productId ?? null,
          itemTitle: String(item.customMetadata?.title || item.variantLabel || 'Coffee Item'),
          itemImage: String(item.customMetadata?.image || '/src/assets/images/coffee_yirgacheffe_bag_1796641367966.jpg'),
          variantLabel: item.variantLabel,
          unitPriceEtb: Number(item.customMetadata?.unitPriceEtb || 1450),
          quantity: item.quantity,
          customMetadata: item.customMetadata || {},
        }))
      );
      return res.json({ items: saved });
    }
    const dbUser = req.dbUser!;

    let [cart] = await db
      .select()
      .from(carts)
      .where(eq(carts.userId, dbUser.id))
      .limit(1);

    if (!cart) {
      [cart] = await db.insert(carts).values({ userId: dbUser.id }).returning();
    }

    await db.delete(cartItems).where(eq(cartItems.cartId, cart.id));

    const insertedItems = [];
    for (const item of parsed.data.items) {
      try {
        const resolved = await resolveServerUnitPrice(
          item.productId ?? null,
          item.variantLabel,
          item.customMetadata
        );
        const [inserted] = await db
          .insert(cartItems)
          .values({
            cartId: cart.id,
            productId: item.productId ?? null,
            itemTitle: resolved.title,
            itemImage: resolved.image,
            variantLabel: item.variantLabel,
            unitPriceEtb: resolved.unitPriceEtb,
            quantity: Math.min(item.quantity, Math.max(1, resolved.stockQuantity)),
            customMetadataJson: JSON.stringify(item.customMetadata || {}),
          })
          .returning();
        insertedItems.push({
          ...inserted,
          customMetadata: safeJsonParse(inserted.customMetadataJson, {}),
        });
      } catch {
        // Skip invalid or unavailable product items
      }
    }

    res.json({ items: insertedItems });
  } catch (error: unknown) {
    console.error('PUT /api/cart/sync error:', error);
    res.status(500).json({ error: 'Unable to synchronize cart.' });
  }
});

// ---------- COUPON VALIDATION ----------

apiRouter.post('/coupons/validate', async (req: Request, res: Response) => {
  const code = String(req.body?.code || '').trim().toUpperCase();
  const subtotalEtb = Number(req.body?.subtotalEtb || 0);
  if (!code) return res.status(400).json({ error: 'Enter a coupon code.' });

  const validateCouponObj = (coupon: {
    code: string;
    description: string;
    discountType: string;
    discountValue: number;
    minOrderEtb: number;
    maxUses: number;
    usedCount: number;
    isActive: boolean;
    expiresAt?: Date | string | null;
  } | null) => {
    if (!coupon || !coupon.isActive) {
      return res.status(404).json({ error: 'Coupon code is invalid or inactive.' });
    }
    if (coupon.expiresAt && new Date(coupon.expiresAt) < new Date()) {
      return res.status(400).json({ error: 'This coupon has expired.' });
    }
    if (coupon.usedCount >= coupon.maxUses) {
      return res.status(400).json({ error: 'This coupon has reached its usage limit.' });
    }
    if (subtotalEtb < coupon.minOrderEtb) {
      return res.status(400).json({
        error: `Minimum order of ${coupon.minOrderEtb.toLocaleString()} ETB required for ${coupon.code}.`,
      });
    }
    const discountEtb =
      coupon.discountType === 'percent'
        ? Math.round((subtotalEtb * coupon.discountValue) / 100)
        : Math.min(subtotalEtb, coupon.discountValue);

    return res.json({
      valid: true,
      code: coupon.code,
      description: coupon.description,
      discountEtb,
    });
  };

  if (!shouldTryPg()) return validateCouponObj(localFindCoupon(code));

  try {
    await ensureSeeded();
    const [coupon] = await db
      .select()
      .from(coupons)
      .where(and(eq(coupons.code, code), eq(coupons.isActive, true)))
      .limit(1);
    return validateCouponObj(coupon || null);
  } catch {
    markPgUnavailable();
    return validateCouponObj(localFindCoupon(code));
  }
});

// ---------- CHECKOUT, ORDERS & PAYMENT INTEGRATION ARCHITECTURE ----------

const checkoutSchema = z.object({
  customerName: z.string().trim().min(2).max(120),
  customerEmail: z.string().trim().email().max(150),
  customerPhone: z.string().trim().min(7).max(40),
  deliveryMethod: z.enum(['delivery', 'pickup']),
  deliveryAddress: z.string().trim().max(300).default(''),
  city: z.string().trim().max(80).default('Addis Ababa'),
  deliveryNotes: z.string().trim().max(400).default(''),
  paymentMethod: z.enum(['telebirr', 'cbebirr', 'bank_transfer', 'cod']),
  couponCode: z.string().trim().max(40).optional(),
  currency: z.enum(['ETB', 'USD', 'EUR']).default('ETB'),
  items: z
    .array(
      z.object({
        productId: z.number().int().nullable().optional(),
        variantLabel: z.string().trim().min(1).max(120),
        quantity: z.number().int().min(1).max(50),
        customMetadata: z.record(z.string(), z.unknown()).optional(),
      })
    )
    .min(1),
});

apiRouter.post('/checkout', optionalAuth, async (req: AuthRequest, res: Response) => {
  const parsedLocalCheck = checkoutSchema.safeParse(req.body);
  if (!parsedLocalCheck.success) {
    return res.status(400).json({ error: 'Please complete all required checkout fields.' });
  }
  if (!shouldTryPg()) {
    const data = parsedLocalCheck.data;
    if (data.deliveryMethod === 'delivery' && data.deliveryAddress.length < 4) {
      return res.status(400).json({ error: 'Delivery address is required for home delivery.' });
    }
    const siteSettings = localGetSiteContent();
    if (data.paymentMethod === 'cod' && siteSettings.codEnabled === false) {
      return res.status(400).json({ error: 'Cash on delivery is currently disabled.' });
    }
    const resolvedItems = data.items.map((item) => {
      const prod = item.productId ? localGetProductById(item.productId) : null;
      const variant = prod?.variants.find((v) => v.label === item.variantLabel);
      const unitPriceEtb =
        variant?.priceEtb ??
        prod?.basePriceEtb ??
        Number(item.customMetadata?.unitPriceEtb || 1450);
      return {
        productId: prod?.id ?? item.productId ?? null,
        productName: prod?.name ?? String(item.customMetadata?.title || 'Ethiopian Coffee Item'),
        variantLabel: item.variantLabel,
        unitPriceEtb,
        quantity: item.quantity,
      };
    });
    const subtotalEtb = resolvedItems.reduce((s, i) => s + i.unitPriceEtb * i.quantity, 0);
    let discountEtb = 0;
    let appliedCoupon = '';
    if (data.couponCode) {
      const c = localFindCoupon(data.couponCode);
      if (c && c.isActive && c.usedCount < c.maxUses && subtotalEtb >= c.minOrderEtb) {
        appliedCoupon = c.code;
        discountEtb =
          c.discountType === 'percent'
            ? Math.round((subtotalEtb * c.discountValue) / 100)
            : Math.min(subtotalEtb, c.discountValue);
      }
    }
    const deliveryFeeEtb =
      data.deliveryMethod === 'pickup'
        ? 0
        : subtotalEtb - discountEtb >= siteSettings.freeDeliveryThresholdEtb
        ? 0
        : siteSettings.deliveryFeeEtb;
    const totalEtb = Math.max(0, subtotalEtb - discountEtb + deliveryFeeEtb);
    const referenceNumber = generateReference('HCH');
    const created = localCreateOrder(
      {
        referenceNumber,
        userId: req.dbUser?.id ?? null,
        customerName: data.customerName,
        customerEmail: data.customerEmail.toLowerCase(),
        customerPhone: data.customerPhone,
        deliveryMethod: data.deliveryMethod,
        deliveryAddress: data.deliveryMethod === 'pickup' ? 'Addis Ababa Flagship Pickup' : data.deliveryAddress,
        city: data.city,
        deliveryNotes: data.deliveryNotes,
        paymentMethod: data.paymentMethod,
        paymentStatus: data.paymentMethod === 'cod' ? 'pending_cod' : 'awaiting_verification',
        orderStatus: 'received',
        subtotalEtb,
        discountEtb,
        deliveryFeeEtb,
        totalEtb,
        couponCode: appliedCoupon,
        currency: data.currency,
        assignedDriver: '',
        statusHistory: [{ status: 'received', timestamp: new Date().toISOString(), note: 'Order placed' }],
      },
      resolvedItems
    );
    if (req.dbUser) localSaveCart(req.dbUser.uid, []);
    return res.status(201).json({
      order: created,
      paymentInstruction:
        data.paymentMethod === 'cod'
          ? 'Pay upon courier delivery or flagship pickup.'
          : `Transfer ${totalEtb.toLocaleString()} ETB via ${data.paymentMethod.toUpperCase()} referencing ${referenceNumber}.`,
    });
  }
  try {
    await ensureSeeded();
    const parsed = checkoutSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Please complete all required checkout fields.' });
    }
    const data = parsed.data;
    if (data.deliveryMethod === 'delivery' && data.deliveryAddress.length < 4) {
      return res.status(400).json({ error: 'Delivery address is required for home delivery.' });
    }

    const siteSettings = (await getSiteSettings()) as {
      deliveryFeeEtb?: number;
      freeDeliveryThresholdEtb?: number;
      codEnabled?: boolean;
    };

    if (data.paymentMethod === 'cod' && siteSettings.codEnabled === false) {
      return res.status(400).json({ error: 'Cash on delivery is currently disabled.' });
    }

    // Recompute all prices & check stock strictly on the server
    const resolvedLines: Array<{
      productId: number | null;
      productName: string;
      variantLabel: string;
      unitPriceEtb: number;
      quantity: number;
      customMetadataJson: string;
    }> = [];

    let subtotalEtb = 0;

    for (const item of data.items) {
      const resolved = await resolveServerUnitPrice(
        item.productId ?? null,
        item.variantLabel,
        item.customMetadata
      );

      if (item.productId && resolved.stockQuantity < item.quantity) {
        return res.status(409).json({
          error: `Insufficient stock for ${resolved.title}. Only ${resolved.stockQuantity} left.`,
        });
      }

      subtotalEtb += resolved.unitPriceEtb * item.quantity;
      resolvedLines.push({
        productId: item.productId ?? null,
        productName: resolved.title,
        variantLabel: item.variantLabel,
        unitPriceEtb: resolved.unitPriceEtb,
        quantity: item.quantity,
        customMetadataJson: JSON.stringify(item.customMetadata || {}),
      });
    }

    // Apply validated coupon on server
    let discountEtb = 0;
    let appliedCouponCode = '';
    if (data.couponCode) {
      const code = data.couponCode.toUpperCase();
      const [coupon] = await db
        .select()
        .from(coupons)
        .where(and(eq(coupons.code, code), eq(coupons.isActive, true)))
        .limit(1);

      if (
        coupon &&
        (!coupon.expiresAt || new Date(coupon.expiresAt) >= new Date()) &&
        coupon.usedCount < coupon.maxUses &&
        subtotalEtb >= coupon.minOrderEtb
      ) {
        discountEtb =
          coupon.discountType === 'percent'
            ? Math.round((subtotalEtb * coupon.discountValue) / 100)
            : Math.min(subtotalEtb, coupon.discountValue);
        appliedCouponCode = coupon.code;
        await db
          .update(coupons)
          .set({ usedCount: coupon.usedCount + 1 })
          .where(eq(coupons.id, coupon.id));
      }
    }

    const baseDeliveryFee = Number(siteSettings.deliveryFeeEtb ?? 250);
    const freeThreshold = Number(siteSettings.freeDeliveryThresholdEtb ?? 3500);
    const deliveryFeeEtb =
      data.deliveryMethod === 'pickup'
        ? 0
        : subtotalEtb - discountEtb >= freeThreshold
        ? 0
        : baseDeliveryFee;

    const totalEtb = Math.max(0, subtotalEtb - discountEtb + deliveryFeeEtb);
    const referenceNumber = generateReference('HCH');

    // Never mark an order paid from frontend alone; record honest payment status
    const paymentStatus =
      data.paymentMethod === 'cod' ? 'pending' : 'awaiting_verification';
    const initialOrderStatus =
      data.paymentMethod === 'cod' ? 'received' : 'payment_pending';

    const statusHistory = [
      {
        status: initialOrderStatus,
        timestamp: new Date().toISOString(),
        note:
          data.paymentMethod === 'cod'
            ? 'Order received (Cash on Delivery).'
            : `Order created; awaiting ${data.paymentMethod.replace('_', ' ')} confirmation.`,
      },
    ];

    const [createdOrder] = await db
      .insert(orders)
      .values({
        referenceNumber,
        userId: req.dbUser?.id ?? null,
        customerName: data.customerName,
        customerEmail: data.customerEmail,
        customerPhone: data.customerPhone,
        deliveryMethod: data.deliveryMethod,
        deliveryAddress:
          data.deliveryMethod === 'pickup'
            ? 'Store Pickup — Bole Medhanialem Flagship'
            : data.deliveryAddress,
        city: data.city,
        deliveryNotes: data.deliveryNotes,
        paymentMethod: data.paymentMethod,
        paymentStatus,
        orderStatus: initialOrderStatus,
        subtotalEtb,
        discountEtb,
        deliveryFeeEtb,
        totalEtb,
        couponCode: appliedCouponCode,
        currency: data.currency,
        statusHistoryJson: JSON.stringify(statusHistory),
      })
      .returning();

    for (const line of resolvedLines) {
      await db.insert(orderItems).values({
        orderId: createdOrder.id,
        productId: line.productId,
        productName: line.productName,
        variantLabel: line.variantLabel,
        unitPriceEtb: line.unitPriceEtb,
        quantity: line.quantity,
        customMetadataJson: line.customMetadataJson,
      });

      if (line.productId) {
        await db
          .update(products)
          .set({
            stockQuantity: sql`GREATEST(0, ${products.stockQuantity} - ${line.quantity})`,
            updatedAt: new Date(),
          })
          .where(eq(products.id, line.productId));

        await db.insert(stockMovements).values({
          productId: line.productId,
          delta: -line.quantity,
          reason: `Order ${referenceNumber}`,
          actorUid: req.dbUser?.uid || 'guest',
        });
      }
    }

    // Record initial payment transaction entry (never faking a paid settlement)
    const providerRef = `${data.paymentMethod.toUpperCase()}-${referenceNumber}`;
    const merchantConfigured =
      data.paymentMethod === 'telebirr'
        ? Boolean(process.env.TELEBIRR_MERCHANT_APP_ID && process.env.TELEBIRR_MERCHANT_API_KEY)
        : data.paymentMethod === 'cbebirr'
        ? Boolean(process.env.CBEBIRR_MERCHANT_ID && process.env.CBEBIRR_API_SECRET)
        : true;

    await db.insert(paymentTransactions).values({
      orderId: createdOrder.id,
      provider: data.paymentMethod,
      providerRef,
      amountEtb: totalEtb,
      status: paymentStatus,
      metadataJson: JSON.stringify({
        merchantApiConfigured: merchantConfigured,
        instructions:
          data.paymentMethod === 'bank_transfer'
            ? 'Transfer total to Commercial Bank of Ethiopia Acct #1000-4820-9910 (Habesha Coffee House PLC) quoting your Order Reference.'
            : data.paymentMethod === 'telebirr'
            ? merchantConfigured
              ? 'Telebirr merchant session initialized; awaiting server webhook confirmation.'
              : 'Telebirr merchant API keys not yet configured on server. Complete transfer to Merchant Shortcode 48201 and submit your transaction reference for verification.'
            : data.paymentMethod === 'cbebirr'
            ? merchantConfigured
              ? 'CBE Birr merchant session initialized; awaiting server webhook confirmation.'
              : 'CBE Birr merchant credentials not yet configured on server. Complete transfer quoting your order reference for admin verification.'
            : 'Pay exact total in ETB upon courier delivery or flagship pickup.',
      }),
    });

    // Clear signed-in user's cart
    if (req.dbUser) {
      const [userCart] = await db
        .select()
        .from(carts)
        .where(eq(carts.userId, req.dbUser.id))
        .limit(1);
      if (userCart) {
        await db.delete(cartItems).where(eq(cartItems.cartId, userCart.id));
      }
    }

    res.status(201).json({
      order: {
        ...createdOrder,
        statusHistory,
        items: resolvedLines,
      },
      paymentGuidance: {
        provider: data.paymentMethod,
        providerRef,
        status: paymentStatus,
        merchantApiConfigured: merchantConfigured,
        bankAccount:
          data.paymentMethod === 'bank_transfer'
            ? 'Commercial Bank of Ethiopia · 1000-4820-9910 · Habesha Coffee House PLC'
            : undefined,
      },
    });
  } catch (error: unknown) {
    console.error('POST /api/checkout error:', error);
    res.status(500).json({ error: 'Unable to process checkout. Please try again.' });
  }
});

// Official payment webhook verification handler (idempotent + signature-checked)
apiRouter.post('/payments/webhook/:provider', async (req: Request, res: Response) => {
  try {
    const provider = String(req.params.provider || '').toLowerCase();
    if (!['telebirr', 'cbebirr'].includes(provider)) {
      return res.status(400).json({ error: 'Unsupported payment provider.' });
    }
    const secret =
      provider === 'telebirr'
        ? process.env.TELEBIRR_WEBHOOK_SECRET
        : process.env.CBEBIRR_WEBHOOK_SECRET;
    if (!secret) {
      return res.status(503).json({
        error: `${provider} webhook secret is not configured on this server.`,
      });
    }
    const sig = String(req.headers['x-webhook-signature'] || '');
    const expected = crypto
      .createHmac('sha256', secret)
      .update(JSON.stringify(req.body || {}))
      .digest('hex');

    if (
      sig.length !== expected.length ||
      !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))
    ) {
      return res.status(401).json({ error: 'Invalid webhook signature.' });
    }

    const orderRef = String(req.body?.orderReference || '');
    const providerRef = String(req.body?.providerRef || '');
    const status = String(req.body?.status || 'failed');

    const [order] = await db
      .select()
      .from(orders)
      .where(eq(orders.referenceNumber, orderRef))
      .limit(1);
    if (!order) return res.status(404).json({ error: 'Order not found.' });

    // Handle duplicate callbacks idempotently
    const existingTx = await db
      .select()
      .from(paymentTransactions)
      .where(
        and(
          eq(paymentTransactions.provider, provider),
          eq(paymentTransactions.providerRef, providerRef)
        )
      )
      .limit(1);
    if (existingTx.length > 0 && existingTx[0].status === 'verified') {
      return res.json({ ok: true, idempotent: true });
    }

    const verified = status === 'verified' || status === 'success';
    await db
      .insert(paymentTransactions)
      .values({
        orderId: order.id,
        provider,
        providerRef,
        amountEtb: order.totalEtb,
        status: verified ? 'verified' : 'failed',
        metadataJson: JSON.stringify({ verifiedAt: new Date().toISOString() }),
      })
      .onConflictDoUpdate({
        target: [paymentTransactions.provider, paymentTransactions.providerRef],
        set: { status: verified ? 'verified' : 'failed' },
      });

    const history = safeJsonParse<Array<Record<string, unknown>>>(order.statusHistoryJson, []);
    history.push({
      status: verified ? 'payment_confirmed' : 'payment_pending',
      timestamp: new Date().toISOString(),
      note: verified
        ? `Server verified ${provider} payment (${providerRef}).`
        : `${provider} payment failed.`,
    });

    await db
      .update(orders)
      .set({
        paymentStatus: verified ? 'verified' : 'failed',
        orderStatus: verified ? 'payment_confirmed' : order.orderStatus,
        statusHistoryJson: JSON.stringify(history),
        updatedAt: new Date(),
      })
      .where(eq(orders.id, order.id));

    res.json({ ok: true });
  } catch (error: unknown) {
    console.error('Payment webhook error:', error);
    res.status(500).json({ error: 'Webhook processing failed.' });
  }
});

// Public order tracking by reference number + email verification
apiRouter.get('/orders/track/:referenceNumber', async (req: Request, res: Response) => {
  const ref = String(req.params.referenceNumber || '').trim().toUpperCase();
  const email = String(req.query.email || '').trim().toLowerCase();
  if (!ref || !email) {
    return res.status(400).json({ error: 'Provide both order reference number and email address.' });
  }
  const serveLocal = () => {
    const order = localGetOrderByRef(ref);
    if (!order || order.customerEmail.toLowerCase() !== email) {
      return res.status(404).json({ error: 'No matching order found for that reference and email.' });
    }
    return res.json({ order });
  };
  if (!shouldTryPg()) return serveLocal();

  try {
    const [order] = await db
      .select()
      .from(orders)
      .where(and(eq(orders.referenceNumber, ref), ilike(orders.customerEmail, email)))
      .limit(1);

    if (!order) return serveLocal();
    const items = await db.select().from(orderItems).where(eq(orderItems.orderId, order.id));
    return res.json({
      order: {
        referenceNumber: order.referenceNumber,
        orderStatus: order.orderStatus,
        paymentMethod: order.paymentMethod,
        paymentStatus: order.paymentStatus,
        deliveryMethod: order.deliveryMethod,
        totalEtb: order.totalEtb,
        currency: order.currency,
        assignedDriver: order.assignedDriver,
        createdAt: order.createdAt,
        statusHistory: safeJsonParse(order.statusHistoryJson, []),
        items,
      },
    });
  } catch {
    markPgUnavailable();
    return serveLocal();
  }
});

// ---------- RESERVATIONS & COFFEE CEREMONY BOOKINGS (WITH CONFLICT CHECKING) ----------

const reservationSchema = z.object({
  customerName: z.string().trim().min(2).max(120),
  customerEmail: z.string().trim().email().max(150),
  customerPhone: z.string().trim().min(7).max(40),
  reservationDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  reservationTime: z.string().regex(/^\d{2}:\d{2}$/),
  guestCount: z.number().int().min(1).max(30),
  reservationType: z.enum(['table', 'private_ceremony', 'special_event']),
  specialRequests: z.string().trim().max(500).default(''),
});

apiRouter.get('/reservations/availability', async (req: Request, res: Response) => {
  const date = String(req.query.date || '').trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return res.status(400).json({ error: 'Valid YYYY-MM-DD date required.' });
  }
  const computeSlots = (rows: Array<{ reservationTime: string; reservationType: string; guestCount: number }>) =>
    ['09:00', '10:30', '12:00', '14:30', '16:00', '18:00', '19:30'].map((time) => {
      const slotRows = rows.filter((r) => r.reservationTime === time);
      const hasPrivateCeremony = slotRows.some(
        (r) => r.reservationType === 'private_ceremony' || r.reservationType === 'special_event'
      );
      const totalGuests = slotRows.reduce((sum, r) => sum + r.guestCount, 0);
      return {
        time,
        availableForTable: totalGuests < 24,
        availableForCeremony: !hasPrivateCeremony,
        remainingSeats: Math.max(0, 24 - totalGuests),
      };
    });

  if (!shouldTryPg()) {
    return res.json({ date, slots: computeSlots(localGetReservationsForDate(date)) });
  }
  try {
    const rows = await db
      .select()
      .from(reservations)
      .where(
        and(
          eq(reservations.reservationDate, date),
          or(eq(reservations.status, 'pending'), eq(reservations.status, 'approved'))!
        )
      );
    return res.json({ date, slots: computeSlots(rows) });
  } catch {
    markPgUnavailable();
    return res.json({ date, slots: computeSlots(localGetReservationsForDate(date)) });
  }
});

apiRouter.post('/reservations', optionalAuth, async (req: AuthRequest, res: Response) => {
  const parsed = reservationSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Please complete all booking details accurately.' });
  }
  const data = parsed.data;
  const createLocal = () => {
    const conflicts = localGetReservationsForDate(data.reservationDate).filter(
      (r) => r.reservationTime === data.reservationTime
    );
    if (
      (data.reservationType === 'private_ceremony' || data.reservationType === 'special_event') &&
      conflicts.some(
        (c) => c.reservationType === 'private_ceremony' || c.reservationType === 'special_event'
      )
    ) {
      return res.status(409).json({
        error: 'This ceremony time slot is already reserved. Please select another time.',
      });
    }
    const totalGuests = conflicts.reduce((sum, c) => sum + c.guestCount, 0);
    if (totalGuests + data.guestCount > 24) {
      return res.status(409).json({
        error: 'Insufficient seating capacity for this time slot. Please choose another hour.',
      });
    }
    const created = localCreateReservation({
      referenceCode: generateReference('BUNA'),
      userId: req.dbUser?.id ?? null,
      customerName: data.customerName,
      customerEmail: data.customerEmail.toLowerCase(),
      customerPhone: data.customerPhone,
      reservationDate: data.reservationDate,
      reservationTime: data.reservationTime,
      guestCount: data.guestCount,
      reservationType: data.reservationType,
      status: 'pending',
      specialRequests: data.specialRequests,
    });
    return res.status(201).json({
      reservation: created,
      message: 'Your reservation request has been recorded. Our Addis Ababa host will confirm shortly.',
    });
  };

  if (!shouldTryPg()) return createLocal();

  try {
    const conflicts = await db
      .select()
      .from(reservations)
      .where(
        and(
          eq(reservations.reservationDate, data.reservationDate),
          eq(reservations.reservationTime, data.reservationTime),
          or(eq(reservations.status, 'pending'), eq(reservations.status, 'approved'))!
        )
      );

    if (
      (data.reservationType === 'private_ceremony' || data.reservationType === 'special_event') &&
      conflicts.some(
        (c) => c.reservationType === 'private_ceremony' || c.reservationType === 'special_event'
      )
    ) {
      return res.status(409).json({
        error: 'This ceremony time slot is already reserved. Please select another time.',
      });
    }
    const totalGuests = conflicts.reduce((sum, c) => sum + c.guestCount, 0);
    if (totalGuests + data.guestCount > 24) {
      return res.status(409).json({
        error: 'Insufficient seating capacity for this time slot. Please choose another hour.',
      });
    }

    const referenceCode = generateReference('BUNA');
    const [created] = await db
      .insert(reservations)
      .values({
        referenceCode,
        userId: req.dbUser?.id ?? null,
        customerName: data.customerName,
        customerEmail: data.customerEmail.toLowerCase(),
        customerPhone: data.customerPhone,
        reservationDate: data.reservationDate,
        reservationTime: data.reservationTime,
        guestCount: data.guestCount,
        reservationType: data.reservationType,
        status: 'pending',
        specialRequests: data.specialRequests,
      })
      .returning();

    return res.status(201).json({
      reservation: created,
      message: 'Your reservation request has been recorded. Our Addis Ababa host will confirm shortly.',
    });
  } catch {
    markPgUnavailable();
    return createLocal();
  }
});

// ---------- SUBSCRIPTIONS ----------

const subscriptionSchema = z.object({
  productId: z.number().int().positive(),
  cadence: z.enum(['weekly', 'monthly']),
  weightLabel: z.enum(['250g', '500g', '1kg']),
  deliveryAddress: z.string().trim().min(5).max(300),
});

apiRouter.post('/subscriptions', requireAuth, async (req: AuthRequest, res: Response) => {
  const parsed = subscriptionSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Invalid subscription configuration.' });
  }
  const dbUser = req.dbUser!;

  const createLocalSub = () => {
    const prod = localGetProductById(parsed.data.productId);
    if (!prod) return res.status(404).json({ error: 'Selected coffee not found.' });
    const multiplier =
      parsed.data.weightLabel === '1kg' ? 3.4 : parsed.data.weightLabel === '500g' ? 1.8 : 0.95;
    const priceEtb = Math.round(prod.basePriceEtb * multiplier * 0.9);
    const nextDate = new Date();
    nextDate.setDate(nextDate.getDate() + (parsed.data.cadence === 'weekly' ? 7 : 30));

    const created = localCreateSubscription({
      userId: dbUser.id,
      productId: prod.id,
      productName: prod.name,
      cadence: parsed.data.cadence,
      weightLabel: parsed.data.weightLabel,
      priceEtb,
      deliveryAddress: parsed.data.deliveryAddress,
      status: 'active',
      nextDeliveryDate: nextDate.toISOString().slice(0, 10),
    });

    return res.status(201).json({
      subscription: created,
      billingNotice:
        'Recurring delivery schedule saved. Each dispatch is invoiced upon confirmation unless merchant auto-debit authorization is configured.',
    });
  };

  if (isLocalFileUser(dbUser.uid)) return createLocalSub();

  try {
    const [prod] = await db
      .select()
      .from(products)
      .where(and(eq(products.id, parsed.data.productId), eq(products.isDeleted, false)))
      .limit(1);

    if (!prod) return res.status(404).json({ error: 'Selected coffee not found.' });

    const multiplier =
      parsed.data.weightLabel === '1kg' ? 3.4 : parsed.data.weightLabel === '500g' ? 1.8 : 0.95;
    const priceEtb = Math.round(prod.basePriceEtb * multiplier * 0.9);
    const nextDate = new Date();
    nextDate.setDate(nextDate.getDate() + (parsed.data.cadence === 'weekly' ? 7 : 30));

    const [created] = await db
      .insert(subscriptions)
      .values({
        userId: dbUser.id,
        productId: prod.id,
        productName: prod.name,
        cadence: parsed.data.cadence,
        weightLabel: parsed.data.weightLabel,
        priceEtb,
        deliveryAddress: parsed.data.deliveryAddress,
        status: 'active',
        nextDeliveryDate: nextDate.toISOString().slice(0, 10),
      })
      .returning();

    return res.status(201).json({
      subscription: created,
      billingNotice:
        'Recurring delivery schedule saved. Each dispatch is invoiced upon confirmation unless merchant auto-debit authorization is configured.',
    });
  } catch {
    markPgUnavailable();
    return createLocalSub();
  }
});

apiRouter.patch('/subscriptions/:id', requireAuth, async (req: AuthRequest, res: Response) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid subscription ID.' });
  const status = String(req.body?.status || '') as 'active' | 'paused' | 'cancelled' | '';
  const cadence = req.body?.cadence ? (String(req.body.cadence) as 'weekly' | 'monthly') : undefined;
  const deliveryAddress = req.body?.deliveryAddress ? String(req.body.deliveryAddress).trim() : undefined;

  if (status && !['active', 'paused', 'cancelled'].includes(status)) {
    return res.status(400).json({ error: 'Invalid subscription status.' });
  }
  if (cadence && !['weekly', 'monthly'].includes(cadence)) {
    return res.status(400).json({ error: 'Invalid cadence.' });
  }

  const updateLocalSub = () => {
    const updated = localUpdateSubscription(id, req.dbUser!.id, {
      ...(status ? { status } : {}),
      ...(cadence ? { cadence } : {}),
      ...(deliveryAddress && deliveryAddress.length >= 5 ? { deliveryAddress } : {}),
    });
    if (!updated) return res.status(404).json({ error: 'Subscription not found.' });
    return res.json({ subscription: updated });
  };

  if (isLocalFileUser(req.dbUser!.uid)) return updateLocalSub();

  try {
    const updates: Record<string, unknown> = { updatedAt: new Date() };
    if (status) updates.status = status;
    if (cadence) updates.cadence = cadence;
    if (deliveryAddress && deliveryAddress.length >= 5) updates.deliveryAddress = deliveryAddress;

    const [updated] = await db
      .update(subscriptions)
      .set(updates)
      .where(and(eq(subscriptions.id, id), eq(subscriptions.userId, req.dbUser!.id)))
      .returning();

    if (!updated) return res.status(404).json({ error: 'Subscription not found.' });
    return res.json({ subscription: updated });
  } catch {
    markPgUnavailable();
    return updateLocalSub();
  }
});

// ---------- JOURNAL / BLOG ----------

apiRouter.get('/articles', async (req: Request, res: Response) => {
  const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
  const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';

  const serveLocal = () => {
    let rows = localGetArticles(false);
    if (category && category !== 'All') rows = rows.filter((a) => a.category === category);
    if (search) {
      const q = search.toLowerCase();
      rows = rows.filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          a.excerpt.toLowerCase().includes(q) ||
          a.content.toLowerCase().includes(q)
      );
    }
    return res.json({ articles: rows });
  };

  if (!shouldTryPg()) return serveLocal();

  try {
    await ensureSeeded();
    const conditions = [eq(articles.isPublished, true)];
    if (category && category !== 'All') conditions.push(eq(articles.category, category));
    if (search) {
      const pattern = `%${search}%`;
      conditions.push(or(ilike(articles.title, pattern), ilike(articles.excerpt, pattern))!);
    }
    const rows = await db
      .select()
      .from(articles)
      .where(and(...conditions))
      .orderBy(desc(articles.publishedAt));

    return res.json({ articles: rows });
  } catch {
    markPgUnavailable();
    return serveLocal();
  }
});

apiRouter.get('/articles/:slug', async (req: Request, res: Response) => {
  const slug = String(req.params.slug || '').trim();
  const serveLocal = () => {
    const article = localGetArticleBySlug(slug);
    if (!article) return res.status(404).json({ error: 'Article not found.' });
    const related = localGetArticles(false)
      .filter((a) => a.id !== article.id)
      .slice(0, 3);
    return res.json({ article, related });
  };

  if (!shouldTryPg()) return serveLocal();

  try {
    await ensureSeeded();
    const [article] = await db
      .select()
      .from(articles)
      .where(and(eq(articles.slug, slug), eq(articles.isPublished, true)))
      .limit(1);

    if (!article) return res.status(404).json({ error: 'Article not found.' });

    const related = await db
      .select()
      .from(articles)
      .where(and(eq(articles.isPublished, true), sql`${articles.id} != ${article.id}`))
      .orderBy(desc(articles.publishedAt))
      .limit(3);

    return res.json({ article, related });
  } catch {
    markPgUnavailable();
    return serveLocal();
  }
});

// ---------- NEWSLETTER & CONTACT ----------

apiRouter.post('/newsletter/subscribe', async (req: Request, res: Response) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  if (!z.string().email().safeParse(email).success) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }

  if (shouldTryPg()) {
    try {
      await db
        .insert(newsletterSubscribers)
        .values({ email, isActive: true })
        .onConflictDoUpdate({
          target: newsletterSubscribers.email,
          set: { isActive: true, unsubscribedAt: null },
        });
      return res
        .status(201)
        .json({ message: 'Welcome to the Habesha Coffee House journal and private releases.' });
    } catch {
      markPgUnavailable();
    }
  }

  try {
    localSubscribeNewsletter(email);
    return res
      .status(201)
      .json({ message: 'Welcome to the Habesha Coffee House journal and private releases.' });
  } catch (error: unknown) {
    console.error('Newsletter subscribe error:', error);
    return res.status(500).json({ error: 'Unable to subscribe right now.' });
  }
});

apiRouter.post('/newsletter/unsubscribe', async (req: Request, res: Response) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  if (!z.string().email().safeParse(email).success) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }

  if (shouldTryPg()) {
    try {
      await db
        .update(newsletterSubscribers)
        .set({ isActive: false, unsubscribedAt: new Date() })
        .where(eq(newsletterSubscribers.email, email));
      return res.json({ message: 'You have been unsubscribed.' });
    } catch {
      markPgUnavailable();
    }
  }

  localUnsubscribeNewsletter(email);
  return res.json({ message: 'You have been unsubscribed.' });
});

const contactSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(150),
  phone: z.string().trim().max(40).default(''),
  subject: z.string().trim().min(2).max(160),
  message: z.string().trim().min(10).max(2500),
});

apiRouter.post('/contact', async (req: Request, res: Response) => {
  const parsed = contactSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: 'Please complete all required message fields.' });
  }

  if (shouldTryPg()) {
    try {
      const [saved] = await db.insert(contactMessages).values(parsed.data).returning();
      return res.status(201).json({
        id: saved.id,
        message: 'Your inquiry has been received by our Addis Ababa concierge team.',
      });
    } catch {
      markPgUnavailable();
    }
  }

  const saved = localCreateMessage(parsed.data);
  return res.status(201).json({
    id: saved.id,
    message: 'Your inquiry has been received by our Addis Ababa concierge team.',
  });
});

// ============================================================================
// PROTECTED ADMIN DASHBOARD API (RBAC: owner, manager, staff)
// ============================================================================

const adminGuard = [requireAdminAuth, requireRole(['owner', 'manager', 'staff'])];
const managerGuard = [requireAdminAuth, requireRole(['owner', 'manager'])];
const ownerGuard = [requireAdminAuth, requireRole(['owner'])];

apiRouter.get('/admin/overview', ...adminGuard, async (_req: AuthRequest, res: Response) => {
  if (!shouldTryPg()) {
    return res.json(localGetAdminOverview());
  }
  try {
    await ensureSeeded();
    const [
      allOrders,
      allProducts,
      allUsers,
      allBookings,
      allReviews,
      allMessages,
      allArticles,
      allCoupons,
      allSubs,
      allTransactions,
      allMovements,
      allLogs,
    ] = await Promise.all([
      db.select().from(orders).orderBy(desc(orders.createdAt)),
      db.select().from(products).where(eq(products.isDeleted, false)).orderBy(desc(products.createdAt)),
      db.select().from(users).orderBy(desc(users.createdAt)),
      db.select().from(reservations).orderBy(desc(reservations.createdAt)),
      db.select().from(reviews).orderBy(desc(reviews.createdAt)),
      db.select().from(contactMessages).orderBy(desc(contactMessages.createdAt)),
      db.select().from(articles).orderBy(desc(articles.createdAt)),
      db.select().from(coupons).orderBy(desc(coupons.createdAt)),
      db.select().from(subscriptions).orderBy(desc(subscriptions.createdAt)),
      db.select().from(paymentTransactions).orderBy(desc(paymentTransactions.createdAt)).limit(50),
      db.select().from(stockMovements).orderBy(desc(stockMovements.createdAt)).limit(50),
      db.select().from(auditLogs).orderBy(desc(auditLogs.createdAt)).limit(50),
    ]);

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
    const lowStockProducts = allProducts
      .filter((p) => p.stockQuantity <= p.lowStockThreshold)
      .map(formatProduct);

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

    return res.json({
      metrics: {
        totalSalesEtb,
        todayRevenueEtb,
        monthlyRevenueEtb,
        totalOrders: allOrders.length,
        pendingOrders,
        completedOrders,
        totalCustomers: allUsers.filter((u) => u.role === 'customer').length,
        pendingBookings: allBookings.filter((b) => b.status === 'pending').length,
        approvedBookings: allBookings.filter((b) => b.status === 'approved').length,
        lowStockCount: lowStockProducts.length,
        activeSubscriptions: allSubs.filter((s) => s.status === 'active').length,
        unreadMessages: allMessages.filter((m) => m.status === 'new').length,
      },
      revenueTrend: Array.from(trendMap.values()),
      lowStockProducts,
      products: allProducts.map(formatProduct),
      orders: allOrders.map((o) => ({
        ...o,
        statusHistory: safeJsonParse(o.statusHistoryJson, []),
      })),
      bookings: allBookings,
      customers: allUsers,
      reviews: allReviews,
      articles: allArticles,
      coupons: allCoupons,
      subscriptions: allSubs,
      messages: allMessages,
      transactions: allTransactions,
      stockMovements: allMovements,
      auditLogs: allLogs,
      siteContent: await getSiteSettings(),
    });
  } catch (error: unknown) {
    markPgUnavailable();
    console.warn('GET /api/admin/overview fallback to local DB:', (error as Error)?.message);
    return res.json(localGetAdminOverview());
  }
});

const adminProductSchema = z.object({
  name: z.string().trim().min(2).max(160),
  slug: z.string().trim().min(2).max(160).optional(),
  categorySlug: z.string().trim().min(2).max(80),
  region: z.string().trim().min(2).max(80),
  origin: z.string().trim().max(80).default('Ethiopia'),
  supplierInfo: z.string().trim().max(200).default('Ethiopian smallholder lot'),
  roastLevel: z.string().trim().max(60).default('Medium'),
  processingMethod: z.string().trim().max(80).default('Washed'),
  flavorNotes: z.string().trim().max(240).default(''),
  description: z.string().trim().max(2500).default(''),
  basePriceEtb: z.number().int().positive(),
  weightLabel: z.string().trim().max(60).default('250g'),
  stockQuantity: z.number().int().min(0).default(20),
  lowStockThreshold: z.number().int().min(1).default(8),
  isFeatured: z.boolean().default(false),
  isPublished: z.boolean().default(true),
  images: z.array(z.string()).optional(),
  variants: z.array(z.object({ label: z.string().min(1), priceEtb: z.number().int().positive() })).optional(),
});

apiRouter.post('/admin/products', ...managerGuard, async (req: AuthRequest, res: Response) => {
  const parsed = adminProductSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid product fields.' });
  const d = parsed.data;
  const slug =
    (d.slug || d.name)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') +
    '-' +
    crypto.randomBytes(2).toString('hex');

  const safeImages = (d.images || []).filter(isSafeImageUrl);
  if (safeImages.length === 0) {
    safeImages.push('/src/assets/images/coffee_yirgacheffe_bag_1796641367966.jpg');
  }
  const variants =
    d.variants && d.variants.length > 0
      ? d.variants
      : [{ label: d.weightLabel, priceEtb: d.basePriceEtb }];

  if (shouldTryPg()) {
    try {
      const [created] = await db
        .insert(products)
        .values({
          slug,
          name: d.name,
          categorySlug: d.categorySlug,
          origin: d.origin,
          region: d.region,
          supplierInfo: d.supplierInfo,
          roastLevel: d.roastLevel,
          processingMethod: d.processingMethod,
          flavorNotes: d.flavorNotes,
          description: d.description,
          basePriceEtb: d.basePriceEtb,
          weightLabel: d.weightLabel,
          stockQuantity: d.stockQuantity,
          lowStockThreshold: d.lowStockThreshold,
          isFeatured: d.isFeatured,
          isPublished: d.isPublished,
          imagesJson: JSON.stringify(safeImages),
          variantsJson: JSON.stringify(variants),
        })
        .returning();
      await logAudit(req.dbUser!.uid, req.dbUser!.email, 'CREATE_PRODUCT', 'product', String(created.id), {
        name: created.name,
      });
      return res.status(201).json({ product: formatProduct(created) });
    } catch {
      markPgUnavailable();
    }
  }

  const created = localCreateProduct({
    slug,
    name: d.name,
    categoryId: null,
    categorySlug: d.categorySlug,
    origin: d.origin,
    region: d.region,
    supplierInfo: d.supplierInfo,
    roastLevel: d.roastLevel,
    processingMethod: d.processingMethod,
    flavorNotes: d.flavorNotes,
    description: d.description,
    basePriceEtb: d.basePriceEtb,
    weightLabel: d.weightLabel,
    stockQuantity: d.stockQuantity,
    lowStockThreshold: d.lowStockThreshold,
    isFeatured: d.isFeatured,
    isPublished: d.isPublished,
    images: safeImages,
    variants,
  });
  localLogAudit(req.dbUser!.uid, req.dbUser!.email, 'CREATE_PRODUCT', 'product', String(created.id), {
    name: created.name,
  });
  return res.status(201).json({ product: created });
});

apiRouter.patch('/admin/products/:id', ...managerGuard, async (req: AuthRequest, res: Response) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid product ID.' });
  const body = req.body || {};

  if (shouldTryPg()) {
    try {
      const [existing] = await db.select().from(products).where(eq(products.id, id)).limit(1);
      if (!existing) return res.status(404).json({ error: 'Product not found.' });

      const updates: Record<string, unknown> = { updatedAt: new Date() };
      if (typeof body.name === 'string' && body.name.trim()) updates.name = body.name.trim();
      if (typeof body.basePriceEtb === 'number' && body.basePriceEtb > 0)
        updates.basePriceEtb = Math.round(body.basePriceEtb);
      if (typeof body.description === 'string') updates.description = body.description.trim();
      if (typeof body.isFeatured === 'boolean') updates.isFeatured = body.isFeatured;
      if (typeof body.isPublished === 'boolean') updates.isPublished = body.isPublished;
      if (typeof body.stockQuantity === 'number' && body.stockQuantity >= 0) {
        const delta = Math.round(body.stockQuantity) - existing.stockQuantity;
        updates.stockQuantity = Math.round(body.stockQuantity);
        if (delta !== 0) {
          await db.insert(stockMovements).values({
            productId: id,
            delta,
            reason:
              typeof body.stockReason === 'string' && body.stockReason.trim()
                ? body.stockReason.trim()
                : 'Manual inventory adjustment',
            actorUid: req.dbUser!.uid,
          });
        }
      }

      const [updated] = await db.update(products).set(updates).where(eq(products.id, id)).returning();
      await logAudit(req.dbUser!.uid, req.dbUser!.email, 'UPDATE_PRODUCT', 'product', String(id), updates);
      return res.json({ product: formatProduct(updated) });
    } catch {
      markPgUnavailable();
    }
  }

  const updated = localUpdateProduct(
    id,
    {
      ...(typeof body.name === 'string' && body.name.trim() ? { name: body.name.trim() } : {}),
      ...(typeof body.basePriceEtb === 'number' && body.basePriceEtb > 0
        ? { basePriceEtb: Math.round(body.basePriceEtb) }
        : {}),
      ...(typeof body.description === 'string' ? { description: body.description.trim() } : {}),
      ...(typeof body.isFeatured === 'boolean' ? { isFeatured: body.isFeatured } : {}),
      ...(typeof body.isPublished === 'boolean' ? { isPublished: body.isPublished } : {}),
      ...(typeof body.stockQuantity === 'number' && body.stockQuantity >= 0
        ? { stockQuantity: Math.round(body.stockQuantity) }
        : {}),
    },
    typeof body.stockReason === 'string' ? body.stockReason.trim() : undefined,
    req.dbUser!.uid
  );
  if (!updated) return res.status(404).json({ error: 'Product not found.' });
  localLogAudit(req.dbUser!.uid, req.dbUser!.email, 'UPDATE_PRODUCT', 'product', String(id));
  return res.json({ product: updated });
});

apiRouter.delete('/admin/products/:id', ...managerGuard, async (req: AuthRequest, res: Response) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid product ID.' });

  if (shouldTryPg()) {
    try {
      await db
        .update(products)
        .set({ isDeleted: true, isPublished: false, updatedAt: new Date() })
        .where(eq(products.id, id));
      await logAudit(req.dbUser!.uid, req.dbUser!.email, 'DELETE_PRODUCT', 'product', String(id));
      return res.json({ ok: true });
    } catch {
      markPgUnavailable();
    }
  }

  localDeleteProduct(id);
  localLogAudit(req.dbUser!.uid, req.dbUser!.email, 'DELETE_PRODUCT', 'product', String(id));
  return res.json({ ok: true });
});

apiRouter.patch('/admin/orders/:id', ...adminGuard, async (req: AuthRequest, res: Response) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'Invalid order ID.' });
  const body = req.body || {};

  if (shouldTryPg()) {
    try {
      const [existing] = await db.select().from(orders).where(eq(orders.id, id)).limit(1);
      if (!existing) return res.status(404).json({ error: 'Order not found.' });

      const history = safeJsonParse<Array<{ status: string; timestamp: string; note?: string }>>(
        existing.statusHistoryJson,
        []
      );
      const updates: Record<string, unknown> = { updatedAt: new Date() };
      if (typeof body.orderStatus === 'string') {
        updates.orderStatus = body.orderStatus;
        history.push({
          status: body.orderStatus,
          timestamp: new Date().toISOString(),
          note: typeof body.note === 'string' ? body.note : '',
        });
        updates.statusHistoryJson = JSON.stringify(history);
      }
      if (typeof body.paymentStatus === 'string') updates.paymentStatus = body.paymentStatus;
      if (typeof body.assignedDriver === 'string') updates.assignedDriver = body.assignedDriver;

      const [updated] = await db.update(orders).set(updates).where(eq(orders.id, id)).returning();
      await logAudit(req.dbUser!.uid, req.dbUser!.email, 'UPDATE_ORDER', 'order', String(id), updates);
      return res.json({
        order: { ...updated, statusHistory: safeJsonParse(updated.statusHistoryJson, []) },
      });
    } catch {
      markPgUnavailable();
    }
  }

  const updated = localUpdateOrder(id, {
    orderStatus: typeof body.orderStatus === 'string' ? body.orderStatus : undefined,
    paymentStatus: typeof body.paymentStatus === 'string' ? body.paymentStatus : undefined,
    assignedDriver: typeof body.assignedDriver === 'string' ? body.assignedDriver : undefined,
    note: typeof body.note === 'string' ? body.note : undefined,
  });
  if (!updated) return res.status(404).json({ error: 'Order not found.' });
  localLogAudit(req.dbUser!.uid, req.dbUser!.email, 'UPDATE_ORDER', 'order', String(id));
  return res.json({ order: updated });
});

apiRouter.patch('/admin/bookings/:id', ...adminGuard, async (req: AuthRequest, res: Response) => {
  const id = Number(req.params.id);
  const status = String(req.body?.status || '') as 'pending' | 'approved' | 'rejected' | 'cancelled';
  if (!['pending', 'approved', 'rejected', 'cancelled'].includes(status)) {
    return res.status(400).json({ error: 'Invalid booking status.' });
  }

  if (shouldTryPg()) {
    try {
      const [updated] = await db
        .update(reservations)
        .set({ status })
        .where(eq(reservations.id, id))
        .returning();
      if (!updated) return res.status(404).json({ error: 'Booking not found.' });
      await logAudit(req.dbUser!.uid, req.dbUser!.email, 'UPDATE_BOOKING', 'reservation', String(id), {
        status,
      });
      return res.json({ booking: updated });
    } catch {
      markPgUnavailable();
    }
  }

  const updated = localUpdateReservationStatus(id, status);
  if (!updated) return res.status(404).json({ error: 'Booking not found.' });
  localLogAudit(req.dbUser!.uid, req.dbUser!.email, 'UPDATE_BOOKING', 'reservation', String(id), {
    status,
  });
  return res.json({ booking: updated });
});

apiRouter.patch('/admin/reviews/:id', ...managerGuard, async (req: AuthRequest, res: Response) => {
  const id = Number(req.params.id);
  const isApproved = Boolean(req.body?.isApproved);

  if (shouldTryPg()) {
    try {
      const [updated] = await db
        .update(reviews)
        .set({ isApproved })
        .where(eq(reviews.id, id))
        .returning();
      if (!updated) return res.status(404).json({ error: 'Review not found.' });
      return res.json({ review: updated });
    } catch {
      markPgUnavailable();
    }
  }

  const updated = localUpdateReviewApproval(id, isApproved);
  if (!updated) return res.status(404).json({ error: 'Review not found.' });
  return res.json({ review: updated });
});

const adminArticleSchema = z.object({
  title: z.string().trim().min(3).max(200),
  category: z.string().trim().min(2).max(80),
  author: z.string().trim().min(2).max(80).default('Habesha Editorial'),
  excerpt: z.string().trim().min(10).max(500),
  content: z.string().trim().min(20),
  coverImage: z.string().trim().optional(),
  readingMinutes: z.number().int().min(1).max(30).default(5),
  isPublished: z.boolean().default(true),
});

apiRouter.post('/admin/articles', ...managerGuard, async (req: AuthRequest, res: Response) => {
  const parsed = adminArticleSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid article fields.' });
  const d = parsed.data;
  const slug =
    d.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') +
    '-' +
    crypto.randomBytes(2).toString('hex');
  const coverImage =
    d.coverImage && isSafeImageUrl(d.coverImage)
      ? d.coverImage
      : '/src/assets/images/ethiopian_highlands_origin_1796641371607.jpg';

  if (shouldTryPg()) {
    try {
      const [created] = await db.insert(articles).values({ ...d, slug, coverImage }).returning();
      return res.status(201).json({ article: created });
    } catch {
      markPgUnavailable();
    }
  }

  const created = localCreateArticle({ ...d, slug, coverImage });
  return res.status(201).json({ article: created });
});

apiRouter.patch('/admin/articles/:id', ...managerGuard, async (req: AuthRequest, res: Response) => {
  const id = Number(req.params.id);
  const updates: Record<string, unknown> = {};
  if (typeof req.body?.isPublished === 'boolean') updates.isPublished = req.body.isPublished;
  if (typeof req.body?.title === 'string' && req.body.title.trim()) updates.title = req.body.title.trim();

  if (shouldTryPg()) {
    try {
      const [updated] = await db
        .update(articles)
        .set({ ...updates, updatedAt: new Date() })
        .where(eq(articles.id, id))
        .returning();
      return res.json({ article: updated });
    } catch {
      markPgUnavailable();
    }
  }

  const updated = localUpdateArticle(id, updates);
  return res.json({ article: updated });
});

apiRouter.delete('/admin/articles/:id', ...managerGuard, async (req: AuthRequest, res: Response) => {
  const id = Number(req.params.id);
  if (shouldTryPg()) {
    try {
      await db.delete(articles).where(eq(articles.id, id));
      return res.json({ ok: true });
    } catch {
      markPgUnavailable();
    }
  }
  localDeleteArticle(id);
  return res.json({ ok: true });
});

const adminCouponSchema = z.object({
  code: z.string().trim().min(3).max(32),
  description: z.string().trim().max(200).default(''),
  discountType: z.enum(['percent', 'fixed']),
  discountValue: z.number().int().positive(),
  minOrderEtb: z.number().int().min(0).default(0),
  maxUses: z.number().int().positive().default(100),
});

apiRouter.post('/admin/coupons', ...managerGuard, async (req: AuthRequest, res: Response) => {
  const parsed = adminCouponSchema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid coupon parameters.' });

  if (shouldTryPg()) {
    try {
      const [created] = await db
        .insert(coupons)
        .values({ ...parsed.data, code: parsed.data.code.toUpperCase() })
        .returning();
      return res.status(201).json({ coupon: created });
    } catch {
      markPgUnavailable();
    }
  }

  try {
    const created = localCreateCoupon(parsed.data);
    return res.status(201).json({ coupon: created });
  } catch (err: unknown) {
    return res.status(409).json({
      error: err instanceof Error ? err.message : 'Unable to create coupon (code may already exist).',
    });
  }
});

apiRouter.patch('/admin/coupons/:id', ...managerGuard, async (req: AuthRequest, res: Response) => {
  const id = Number(req.params.id);
  const isActive = Boolean(req.body?.isActive);
  if (shouldTryPg()) {
    try {
      const [updated] = await db
        .update(coupons)
        .set({ isActive })
        .where(eq(coupons.id, id))
        .returning();
      return res.json({ coupon: updated });
    } catch {
      markPgUnavailable();
    }
  }
  const updated = localToggleCoupon(id, isActive);
  return res.json({ coupon: updated });
});

apiRouter.patch('/admin/messages/:id', ...adminGuard, async (req: AuthRequest, res: Response) => {
  const id = Number(req.params.id);
  const status = String(req.body?.status || 'resolved') as 'new' | 'replied' | 'resolved';
  if (!['new', 'replied', 'resolved'].includes(status)) {
    return res.status(400).json({ error: 'Invalid message status.' });
  }
  if (shouldTryPg()) {
    try {
      const [updated] = await db
        .update(contactMessages)
        .set({ status })
        .where(eq(contactMessages.id, id))
        .returning();
      return res.json({ message: updated });
    } catch {
      markPgUnavailable();
    }
  }
  const updated = localUpdateMessageStatus(id, status);
  return res.json({ message: updated });
});

apiRouter.put('/admin/settings', ...ownerGuard, async (req: AuthRequest, res: Response) => {
  const content = req.body?.content;
  if (!content || typeof content !== 'object') {
    return res.status(400).json({ error: 'Invalid website content payload.' });
  }
  const serialized = JSON.stringify(content);
  if (shouldTryPg()) {
    try {
      await db
        .insert(websiteSettings)
        .values({ key: 'site_content', valueJson: serialized, updatedAt: new Date() })
        .onConflictDoUpdate({
          target: websiteSettings.key,
          set: { valueJson: serialized, updatedAt: new Date() },
        });
      await logAudit(req.dbUser!.uid, req.dbUser!.email, 'UPDATE_SETTINGS', 'website_settings', 'site_content');
      return res.json({ content });
    } catch {
      markPgUnavailable();
    }
  }

  const saved = localSaveSiteContent(content);
  localLogAudit(req.dbUser!.uid, req.dbUser!.email, 'UPDATE_SETTINGS', 'website_settings', 'site_content');
  return res.json({ content: saved });
});

apiRouter.patch('/admin/staff/:userId/role', ...ownerGuard, async (req: AuthRequest, res: Response) => {
  const userId = Number(req.params.userId);
  const role = String(req.body?.role || '') as 'owner' | 'manager' | 'staff' | 'customer';
  if (!['owner', 'manager', 'staff', 'customer'].includes(role)) {
    return res.status(400).json({ error: 'Invalid role.' });
  }
  if (shouldTryPg()) {
    try {
      const [updated] = await db
        .update(users)
        .set({ role, updatedAt: new Date() })
        .where(eq(users.id, userId))
        .returning();
      if (!updated) return res.status(404).json({ error: 'User not found.' });
      await logAudit(req.dbUser!.uid, req.dbUser!.email, 'CHANGE_ROLE', 'user', String(userId), {
        role,
      });
      return res.json({ user: updated });
    } catch {
      markPgUnavailable();
    }
  }
  const updated = localUpdateUserRole(userId, role);
  if (!updated) return res.status(404).json({ error: 'User not found.' });
  localLogAudit(req.dbUser!.uid, req.dbUser!.email, 'CHANGE_ROLE', 'user', String(userId), { role });
  return res.json({ user: toSafeUser(updated) });
});
