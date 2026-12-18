import crypto from 'crypto';
import { NextFunction, Request, Response } from 'express';
import { eq } from 'drizzle-orm';
import { db, markPgUnavailable, shouldTryPg } from '../db/index.ts';
import { users, websiteSettings } from '../db/schema.ts';
import { localEnsureDefaultAdmin, localFindUserByUid } from '../db/localStore.ts';

export type UserRole = 'owner' | 'manager' | 'staff' | 'customer';
export type AuthScope = 'customer' | 'admin';

export const ADMIN_ROLES: UserRole[] = ['owner', 'manager', 'staff'];

export interface DbUser {
  id: number;
  uid: string;
  email: string;
  fullName: string;
  phone: string;
  role: string;
  newsletterOptIn: boolean;
}

export interface AuthRequest extends Request {
  dbUser?: DbUser;
  authScope?: AuthScope;
}

export const DEFAULT_ADMIN_EMAIL = (
  process.env.ADMIN_EMAIL ||
  process.env.ADMIN_OWNER_EMAIL ||
  'admin@habeshacoffeehouse.et'
).toLowerCase();

export const DEFAULT_ADMIN_PASSWORD =
  process.env.ADMIN_PASSWORD || 'HabeshaAdmin@2026';

const TOKEN_SECRET =
  process.env.AUTH_TOKEN_SECRET ||
  process.env.GEMINI_API_KEY ||
  'habesha-coffee-house-session-secret-v2';

const TOKEN_TTL_MS = 1000 * 60 * 60 * 24 * 14; // 14 days
const AUTH_CRED_PREFIX = 'auth_cred:';

export function isAdminRole(role?: string): boolean {
  return Boolean(role && ADMIN_ROLES.includes(role as UserRole));
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

export function signAppToken(payload: {
  uid: string;
  email: string;
  scope: AuthScope;
}): string {
  const body = Buffer.from(
    JSON.stringify({
      uid: payload.uid,
      email: payload.email,
      scope: payload.scope,
      exp: Date.now() + TOKEN_TTL_MS,
    })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', TOKEN_SECRET).update(body).digest('base64url');
  return `hch.${body}.${sig}`;
}

export function verifyAppToken(
  token: string
): { uid: string; email: string; scope: AuthScope } | null {
  if (!token.startsWith('hch.')) return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [, body, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', TOKEN_SECRET).update(body).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as {
      uid: string;
      email: string;
      scope?: AuthScope;
      exp: number;
    };
    if (!parsed.uid || !parsed.exp || Date.now() > parsed.exp) return null;
    if (parsed.scope !== 'customer' && parsed.scope !== 'admin') return null;
    return { uid: parsed.uid, email: parsed.email, scope: parsed.scope };
  } catch {
    return null;
  }
}

export async function savePgPasswordHash(
  uid: string,
  email: string,
  passwordHash: string
): Promise<void> {
  const key = `${AUTH_CRED_PREFIX}${uid}`;
  const valueJson = JSON.stringify({
    uid,
    email: email.toLowerCase(),
    passwordHash,
    updatedAt: new Date().toISOString(),
  });
  await db
    .insert(websiteSettings)
    .values({ key, valueJson, updatedAt: new Date() })
    .onConflictDoUpdate({
      target: websiteSettings.key,
      set: { valueJson, updatedAt: new Date() },
    });
}

export async function getPgPasswordHash(uid: string): Promise<string | null> {
  const key = `${AUTH_CRED_PREFIX}${uid}`;
  const rows = await db
    .select({ valueJson: websiteSettings.valueJson })
    .from(websiteSettings)
    .where(eq(websiteSettings.key, key))
    .limit(1);
  if (rows.length === 0) return null;
  try {
    const parsed = JSON.parse(rows[0].valueJson) as { passwordHash?: string };
    return typeof parsed.passwordHash === 'string' && parsed.passwordHash.length > 0
      ? parsed.passwordHash
      : null;
  } catch {
    return null;
  }
}

export async function ensureDefaultAdminAccount(): Promise<void> {
  localEnsureDefaultAdmin(DEFAULT_ADMIN_EMAIL, hashPassword(DEFAULT_ADMIN_PASSWORD));

  if (!shouldTryPg()) return;
  try {
    const existing = await db
      .select()
      .from(users)
      .where(eq(users.email, DEFAULT_ADMIN_EMAIL))
      .limit(1);

    if (existing.length === 0) {
      const uid = `admin_owner_${crypto
        .createHash('sha256')
        .update(DEFAULT_ADMIN_EMAIL)
        .digest('hex')
        .slice(0, 12)}`;
      const [inserted] = await db
        .insert(users)
        .values({
          uid,
          email: DEFAULT_ADMIN_EMAIL,
          fullName: 'Habesha Coffee House Owner',
          phone: '+251 11 600 4820',
          role: 'owner',
        })
        .returning();
      await savePgPasswordHash(
        inserted.uid,
        inserted.email,
        hashPassword(DEFAULT_ADMIN_PASSWORD)
      );
    } else {
      const row = existing[0];
      if (row.role !== 'owner') {
        await db
          .update(users)
          .set({ role: 'owner', updatedAt: new Date() })
          .where(eq(users.id, row.id));
      }
      const existingHash = await getPgPasswordHash(row.uid);
      if (!existingHash) {
        await savePgPasswordHash(row.uid, row.email, hashPassword(DEFAULT_ADMIN_PASSWORD));
      }
    }
  } catch (err) {
    markPgUnavailable();
    console.warn('Could not sync default admin in Postgres (using local DB):', (err as Error)?.message);
  }
}

async function resolveDbUserFromToken(
  token: string
): Promise<{ dbUser: DbUser; scope: AuthScope } | null> {
  const payload = verifyAppToken(token);
  if (!payload) return null;

  if (payload.uid.startsWith('localfile_') || !shouldTryPg()) {
    const localUser = localFindUserByUid(payload.uid);
    if (!localUser) return null;
    return {
      scope: payload.scope,
      dbUser: {
        id: localUser.id,
        uid: localUser.uid,
        email: localUser.email,
        fullName: localUser.fullName,
        phone: localUser.phone,
        role: localUser.role,
        newsletterOptIn: localUser.newsletterOptIn,
      },
    };
  }

  try {
    const [row] = await db
      .select({
        id: users.id,
        uid: users.uid,
        email: users.email,
        fullName: users.fullName,
        phone: users.phone,
        role: users.role,
        newsletterOptIn: users.newsletterOptIn,
      })
      .from(users)
      .where(eq(users.uid, payload.uid))
      .limit(1);

    if (row) {
      return { scope: payload.scope, dbUser: row };
    }
  } catch (err) {
    markPgUnavailable();
    console.warn('Postgres session lookup failed, falling back to local DB:', (err as Error)?.message);
  }

  const fallback = localFindUserByUid(payload.uid);
  if (!fallback) return null;
  return {
    scope: payload.scope,
    dbUser: {
      id: fallback.id,
      uid: fallback.uid,
      email: fallback.email,
      fullName: fallback.fullName,
      phone: fallback.phone,
      role: fallback.role,
      newsletterOptIn: fallback.newsletterOptIn,
    },
  };
}

export const requireCustomerAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Please sign in with your Customer account.' });
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    return res.status(401).json({ error: 'Authentication token is missing.' });
  }

  try {
    const resolved = await resolveDbUserFromToken(token);
    if (!resolved) {
      return res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
    }
    if (resolved.scope !== 'customer' || resolved.dbUser.role !== 'customer') {
      return res.status(403).json({
        error: 'This area is for Customer accounts only. Please sign in with a Customer account.',
      });
    }
    req.dbUser = resolved.dbUser;
    req.authScope = 'customer';
    return next();
  } catch (error) {
    console.error('Customer session verification failed:', error);
    return res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
  }
};

export const requireAuth = requireCustomerAuth;

export const requireAdminAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Admin authentication required. Please sign in at /admin/login.' });
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    return res.status(401).json({ error: 'Admin token is missing.' });
  }

  try {
    const resolved = await resolveDbUserFromToken(token);
    if (!resolved) {
      return res.status(401).json({ error: 'Admin session expired. Please sign in again.' });
    }
    if (resolved.scope !== 'admin' || !isAdminRole(resolved.dbUser.role)) {
      return res.status(403).json({
        error: 'Customer accounts cannot access the Admin Portal. Authorized Admin credentials required.',
      });
    }
    req.dbUser = resolved.dbUser;
    req.authScope = 'admin';
    return next();
  } catch (error) {
    console.error('Admin session verification failed:', error);
    return res.status(401).json({ error: 'Admin session expired. Please sign in again.' });
  }
};

export const optionalAuth = async (
  req: AuthRequest,
  _res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next();
  }

  const token = authHeader.slice('Bearer '.length).trim();
  if (!token) {
    return next();
  }

  try {
    const resolved = await resolveDbUserFromToken(token);
    if (resolved && resolved.scope === 'customer' && resolved.dbUser.role === 'customer') {
      req.dbUser = resolved.dbUser;
      req.authScope = 'customer';
    }
  } catch {
    // Guest fallback
  }
  return next();
};

export const requireRole = (allowedRoles: UserRole[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    const role = req.dbUser?.role as UserRole | undefined;
    if (!role || !allowedRoles.includes(role)) {
      return res.status(403).json({
        error: 'Insufficient permissions for this administrative action.',
      });
    }
    return next();
  };
};
