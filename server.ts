import express, { Request, Response, NextFunction } from 'express';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import { INITIAL_CATEGORIES, INITIAL_PRODUCTS, INITIAL_REVIEWS, INITIAL_SETTINGS } from './src/data/mockData.ts';
import {
  AdminRole,
  AdminSessionInfo,
  AdminUserSummary,
  AuditLogEntry,
  Order,
  OrderStatus,
  Product,
  SecuritySettings,
  StoreSettings,
} from './src/types/index.ts';
import {
  buildOtpAuthUri,
  DEFAULT_SECURITY_SETTINGS,
  generateBase32Secret,
  generateQrDataUrl,
  generateRecoveryCodes,
  hasPrototypePollution,
  hashPasswordScrypt,
  hashSecretToken,
  isValidSafeImagePath,
  phonesMatchForOrderVerification,
  redactOrderPii,
  signStatelessToken,
  SlidingWindowRateLimiter,
  timingSafeEqualStrings,
  VALID_ADMIN_ROLES,
  validateAndPrepareImageUpload,
  validatePasswordStrength,
  verifyPasswordRecord,
  verifyStatelessToken,
  verifyTotpCode,
} from './server/security.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function resolveBundledDir(subpath: string): string {
  const candidates = [
    path.join(process.cwd(), subpath),
    path.join(__dirname, subpath),
    path.join(__dirname, '..', subpath),
  ];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }
  return path.join(process.cwd(), subpath);
}

function isDirWritable(dir: string): boolean {
  try {
    fs.mkdirSync(dir, { recursive: true });
    const probe = path.join(dir, `.probe_${process.pid}_${Date.now()}`);
    fs.writeFileSync(probe, 'ok');
    fs.unlinkSync(probe);
    return true;
  } catch {
    return false;
  }
}

const isVercelRuntime = Boolean(process.env.VERCEL || process.env.VERCEL_ENV);
const BUNDLED_DATA_DIR = resolveBundledDir('data');
const DATA_DIR = !isVercelRuntime && isDirWritable(BUNDLED_DATA_DIR) ? BUNDLED_DATA_DIR : '/tmp/karakoram-data';

try {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  if (DATA_DIR !== BUNDLED_DATA_DIR) {
    for (const filename of ['store_db.json', 'admin_auth.json', 'audit_logs.json']) {
      const src = path.join(BUNDLED_DATA_DIR, filename);
      const dst = path.join(DATA_DIR, filename);
      if (fs.existsSync(src) && !fs.existsSync(dst)) {
        fs.copyFileSync(src, dst);
      }
    }
  }
} catch (err) {
  console.error('Warning initializing DATA_DIR:', err);
}

const BUNDLED_UPLOAD_DIR = path.join(resolveBundledDir('public'), 'images', 'uploads');
const UPLOAD_DIR = !isVercelRuntime && isDirWritable(BUNDLED_UPLOAD_DIR) ? BUNDLED_UPLOAD_DIR : '/tmp/karakoram-uploads';

try {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
} catch {
  // Handled gracefully when running in restricted environments
}

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);

const PORT = Number(process.env.PORT) || 3000;
const DB_FILE = path.join(DATA_DIR, 'store_db.json');
const AUTH_FILE = path.join(DATA_DIR, 'admin_auth.json');
const AUDIT_FILE = path.join(DATA_DIR, 'audit_logs.json');
const SESSION_COOKIE_NAME = 'km_admin_session';
const SESSION_ACT_COOKIE_NAME = 'km_admin_act';

if (UPLOAD_DIR !== BUNDLED_UPLOAD_DIR) {
  app.use('/images/uploads', express.static(UPLOAD_DIR));
}

// ============================================================================
// DATABASE INITIALIZATION
// ============================================================================

interface DatabaseSchema {
  products: Product[];
  categories: typeof INITIAL_CATEGORIES;
  orders: Order[];
  reviews: typeof INITIAL_REVIEWS;
  settings: StoreSettings;
  newsletter: Array<{ email: string; createdAt: string }>;
  contactMessages: Array<{ name: string; phone: string; email?: string; message: string; createdAt: string }>;
}

function loadDatabase(): DatabaseSchema {
  try {
    if (fs.existsSync(DB_FILE)) {
      const data = fs.readFileSync(DB_FILE, 'utf-8');
      return JSON.parse(data);
    }
  } catch (err) {
    console.error('Error reading DB file, reinitializing:', err);
  }

  const initialData: DatabaseSchema = {
    products: INITIAL_PRODUCTS,
    categories: INITIAL_CATEGORIES,
    orders: [
      {
        id: 'ord-seed-1',
        orderNumber: 'KM-2026-10492',
        items: [
          {
            id: 'prod-apricot-double-half',
            productId: 'prod-apricot-double',
            name: 'Apricot Double',
            image: '/images/products/apricot_double.jpg',
            weight: 'Half kg',
            weightLabel: 'Half kg (500 g)',
            unitPrice: 800,
            quantity: 1,
          },
        ],
        customer: {
          fullName: 'Muhammad Usman Tariq',
          phone: '0300-9876543',
          email: 'usman.tariq@gmail.com',
          address: 'House 42, Street 18, Sector F-8/2',
          city: 'Islamabad',
          notes: 'Please ring bell upon arrival.',
          paymentMethod: 'Cash on Delivery',
        },
        subtotal: 800,
        deliveryFee: 250,
        discount: 0,
        total: 1050,
        status: 'Processing',
        createdAt: new Date(Date.now() - 36 * 3600 * 1000).toISOString(),
        courier: 'TCS Pakistan',
        trackingNumber: 'TCS-928174628',
      },
    ],
    reviews: INITIAL_REVIEWS,
    settings: INITIAL_SETTINGS,
    newsletter: [],
    contactMessages: [],
  };

  saveDatabase(initialData);
  return initialData;
}

function saveDatabase(database: DatabaseSchema) {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(DB_FILE, JSON.stringify(database, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error writing to DB file:', err);
  }
}

const db = loadDatabase();

// ============================================================================
// ADMIN AUTH, RBAC, 2FA & AUDIT LOG STORES
// ============================================================================

const DEFAULT_ADMIN_EMAIL = (process.env.ADMIN_EMAIL || 'maisambaig37@gmail.com').toLowerCase().trim();

interface AdminAccountRecord {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
  passwordHash: string;
  salt: string;
  hashAlgorithm: 'scrypt' | 'pbkdf2-sha512';
  isActive: boolean;
  isSetupComplete: boolean;
  twoFactorEnabled: boolean;
  twoFactorSecret?: string;
  pendingTwoFactorSecret?: string;
  lastTotpStep?: number;
  recoveryCodeHashes?: string[];
  failedLoginCount: number;
  lockedUntil?: string;
  resetTokenHash?: string;
  resetTokenExpiresAt?: string;
  lastLoginAt?: string;
  lastLoginIp?: string;
  createdAt: string;
  updatedAt: string;
}

interface AdminAuthStore {
  version: 2;
  admins: AdminAccountRecord[];
  securitySettings: SecuritySettings;
}

interface AuditStore {
  logs: AuditLogEntry[];
}

interface ActiveSessionRecord {
  id: string;
  token: string;
  csrfToken: string;
  adminId: string;
  email: string;
  role: AdminRole;
  ip: string;
  userAgent: string;
  createdAt: number;
  lastActivityAt: number;
  expiresAt: number;
}

interface Pending2FAChallenge {
  challengeToken: string;
  adminId: string;
  email: string;
  ip: string;
  userAgent: string;
  attempts: number;
  expiresAt: number;
}

function loadAdminAuthStore(): AdminAuthStore {
  try {
    if (fs.existsSync(AUTH_FILE)) {
      const raw = JSON.parse(fs.readFileSync(AUTH_FILE, 'utf-8'));

      // Migrate v1 single-owner record to v2 RBAC store smoothly
      if (!raw.version || !Array.isArray(raw.admins)) {
        const ownerHash = String(raw.passwordHash || '');
        const ownerSalt = String(raw.salt || '');
        const ownerEmail = String(raw.email || DEFAULT_ADMIN_EMAIL).toLowerCase().trim();
        const ownerRecord: AdminAccountRecord = {
          id: 'adm-owner-1',
          email: ownerEmail,
          name: 'Store Owner',
          role: 'super_admin',
          passwordHash: ownerHash,
          salt: ownerSalt,
          hashAlgorithm: 'pbkdf2-sha512',
          isActive: true,
          isSetupComplete: Boolean(raw.isSetupComplete && ownerHash && ownerSalt),
          twoFactorEnabled: false,
          failedLoginCount: 0,
          createdAt: raw.createdAt || new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        const migrated: AdminAuthStore = {
          version: 2,
          admins: [ownerRecord],
          securitySettings: { ...DEFAULT_SECURITY_SETTINGS },
        };
        saveAdminAuthStore(migrated);
        syncEnvAdminConfig(migrated);
        return migrated;
      }

      const store: AdminAuthStore = {
        version: 2,
        admins: raw.admins,
        securitySettings: {
          ...DEFAULT_SECURITY_SETTINGS,
          ...(raw.securitySettings || {}),
        },
      };
      syncEnvAdminConfig(store);
      return store;
    }
  } catch (err) {
    console.error('Error loading admin auth store:', err);
  }

  const envPassword = process.env.ADMIN_PASSWORD?.trim();
  const hasEnvPass = Boolean(envPassword && envPassword.length >= 8);
  const hashed = hasEnvPass ? hashPasswordScrypt(envPassword!) : { passwordHash: '', salt: '', algorithm: 'scrypt' as const };

  const initialStore: AdminAuthStore = {
    version: 2,
    admins: [
      {
        id: 'adm-owner-1',
        email: DEFAULT_ADMIN_EMAIL,
        name: 'Store Owner',
        role: 'super_admin',
        passwordHash: hashed.passwordHash,
        salt: hashed.salt,
        hashAlgorithm: 'scrypt',
        isActive: true,
        isSetupComplete: hasEnvPass,
        twoFactorEnabled: false,
        failedLoginCount: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ],
    securitySettings: { ...DEFAULT_SECURITY_SETTINGS },
  };
  return initialStore;
}

function syncEnvAdminConfig(store: AdminAuthStore): boolean {
  let changed = false;
  const hasExplicitEnvEmail = Boolean(process.env.ADMIN_EMAIL?.trim());
  const envPassword = process.env.ADMIN_PASSWORD?.trim();

  let targetAdmin =
    store.admins.find((a) => a.email === DEFAULT_ADMIN_EMAIL) ||
    (!hasExplicitEnvEmail ? store.admins.find((a) => a.id === 'adm-owner-1') : undefined);

  if (!targetAdmin && hasExplicitEnvEmail) {
    targetAdmin = {
      id: 'adm-env-owner',
      email: DEFAULT_ADMIN_EMAIL,
      name: 'Store Owner (Env)',
      role: 'super_admin',
      passwordHash: '',
      salt: '',
      hashAlgorithm: 'scrypt',
      isActive: true,
      isSetupComplete: false,
      twoFactorEnabled: false,
      failedLoginCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    store.admins.push(targetAdmin);
    changed = true;
  }

  if (!targetAdmin) return changed;

  if (envPassword) {
    if (envPassword.length < 8) {
      console.warn('ADMIN_PASSWORD environment variable is shorter than 8 characters and was ignored.');
    } else {
      const check = verifyPasswordRecord(envPassword, targetAdmin.salt, targetAdmin.passwordHash, targetAdmin.hashAlgorithm);
      if (!targetAdmin.isSetupComplete || !check.valid || check.needsRehash) {
        const scryptHash = hashPasswordScrypt(envPassword);
        targetAdmin.passwordHash = scryptHash.passwordHash;
        targetAdmin.salt = scryptHash.salt;
        targetAdmin.hashAlgorithm = 'scrypt';
        targetAdmin.isSetupComplete = true;
        targetAdmin.isActive = true;
        targetAdmin.failedLoginCount = 0;
        targetAdmin.lockedUntil = undefined;
        targetAdmin.updatedAt = new Date().toISOString();
        changed = true;
      }
    }
  }

  return changed;
}

function saveAdminAuthStore(store: AdminAuthStore) {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    const persistStore: AdminAuthStore = {
      ...store,
      admins: store.admins.filter((a) => a.id !== 'adm-env-owner'),
    };
    fs.writeFileSync(AUTH_FILE, JSON.stringify(persistStore, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error saving admin auth store:', err);
  }
}

function loadAuditStore(): AuditStore {
  try {
    if (fs.existsSync(AUDIT_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(AUDIT_FILE, 'utf-8'));
      if (Array.isArray(parsed.logs)) {
        return { logs: parsed.logs.slice(0, 1000) };
      }
    }
  } catch (err) {
    console.error('Error loading audit store:', err);
  }
  return { logs: [] };
}

function saveAuditStore(store: AuditStore) {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(AUDIT_FILE, JSON.stringify({ logs: store.logs.slice(0, 1000) }, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error saving audit store:', err);
  }
}

const adminAuthStore = loadAdminAuthStore();
const auditStore = loadAuditStore();
const activeSessions = new Map<string, ActiveSessionRecord>();
const revokedSessionIds = new Set<string>();
const pendingChallenges = new Map<string, Pending2FAChallenge>();
const consumedChallengeIds = new Set<string>();
const rateLimiter = new SlidingWindowRateLimiter();

interface SignedSessionPayload {
  sid: string;
  aid: string;
  em: string;
  rl: AdminRole;
  cs: string;
  pe: string;
  iat: number;
  exp: number;
}

interface SignedActivityPayload {
  sid: string;
  ts: number;
  exp: number;
}

interface SignedChallengePayload {
  cid: string;
  aid: string;
  em: string;
  exp: number;
}

const runtimeEphemeralSigningKey = crypto.randomBytes(32);

function getSessionSigningKey(): Buffer {
  const envSecret = process.env.SESSION_SECRET?.trim();
  if (envSecret && envSecret.length >= 16) {
    return crypto.createHash('sha256').update(`km-session-secret:${envSecret}`).digest();
  }
  const envPassword = process.env.ADMIN_PASSWORD?.trim();
  if (envPassword && envPassword.length >= 8) {
    return crypto
      .createHmac('sha256', 'km-env-session-fallback-v3')
      .update(`${DEFAULT_ADMIN_EMAIL}:${envPassword}`)
      .digest();
  }
  const owner = adminAuthStore.admins.find((a) => a.id === 'adm-owner-1') || adminAuthStore.admins[0];
  if (owner?.salt && owner?.passwordHash) {
    return crypto
      .createHmac('sha256', 'km-server-signing-context-v2')
      .update(`${owner.id}:${owner.salt}:${owner.passwordHash}`)
      .digest();
  }
  return runtimeEphemeralSigningKey;
}

function getAdminPasswordEpoch(admin: AdminAccountRecord): string {
  const envPassword = process.env.ADMIN_PASSWORD?.trim();
  if (
    envPassword &&
    envPassword.length >= 8 &&
    (admin.id === 'adm-env-owner' || (admin.id === 'adm-owner-1' && admin.email === DEFAULT_ADMIN_EMAIL))
  ) {
    return hashSecretToken(`env:${admin.email}:${envPassword}`).slice(0, 12);
  }
  return hashSecretToken(`${admin.salt}:${admin.passwordHash || 'pending'}`).slice(0, 12);
}

function getClientIp(req: Request): string {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.trim()) {
    return fwd.split(',')[0].trim();
  }
  return req.ip || req.socket?.remoteAddress || 'unknown';
}

function recordAudit(entry: Omit<AuditLogEntry, 'id' | 'timestamp'>) {
  const full: AuditLogEntry = {
    id: `aud-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
    timestamp: new Date().toISOString(),
    ...entry,
  };
  auditStore.logs.unshift(full);
  if (auditStore.logs.length > 1000) {
    auditStore.logs = auditStore.logs.slice(0, 1000);
  }
  saveAuditStore(auditStore);
}

function sanitizeAdminSummary(admin: AdminAccountRecord): AdminUserSummary {
  const locked = Boolean(admin.lockedUntil && new Date(admin.lockedUntil).getTime() > Date.now());
  return {
    id: admin.id,
    email: admin.email,
    name: admin.name,
    role: admin.role,
    isActive: admin.isActive,
    isSetupComplete: admin.isSetupComplete,
    twoFactorEnabled: admin.twoFactorEnabled,
    failedLoginCount: admin.failedLoginCount || 0,
    isLocked: locked,
    lockedUntil: locked ? admin.lockedUntil : undefined,
    lastLoginAt: admin.lastLoginAt,
    lastLoginIp: admin.lastLoginIp,
    createdAt: admin.createdAt,
  };
}

function parseCookies(req: Request): Record<string, string> {
  const header = req.headers.cookie;
  const out: Record<string, string> = {};
  if (!header) return out;
  const pairs = header.split(';');
  for (const part of pairs) {
    const eqIdx = part.indexOf('=');
    if (eqIdx === -1) continue;
    const key = part.slice(0, eqIdx).trim();
    const val = part.slice(eqIdx + 1).trim();
    if (key) {
      try {
        out[key] = decodeURIComponent(val);
      } catch {
        out[key] = val;
      }
    }
  }
  return out;
}

function setSessionCookie(res: Response, token: string, sid: string, maxAgeSeconds: number) {
  const actToken = signStatelessToken(
    { sid, ts: Date.now(), exp: Date.now() + maxAgeSeconds * 1000 },
    getSessionSigningKey(),
    'km_act_'
  );
  res.setHeader('Set-Cookie', [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}; HttpOnly; Secure; SameSite=None; Partitioned; Path=/; Max-Age=${maxAgeSeconds}`,
    `${SESSION_ACT_COOKIE_NAME}=${encodeURIComponent(actToken)}; HttpOnly; Secure; SameSite=None; Partitioned; Path=/; Max-Age=${maxAgeSeconds}`,
  ]);
}

function refreshActivityCookie(res: Response, sid: string, maxAgeSeconds: number) {
  const actToken = signStatelessToken(
    { sid, ts: Date.now(), exp: Date.now() + maxAgeSeconds * 1000 },
    getSessionSigningKey(),
    'km_act_'
  );
  res.setHeader(
    'Set-Cookie',
    `${SESSION_ACT_COOKIE_NAME}=${encodeURIComponent(actToken)}; HttpOnly; Secure; SameSite=None; Partitioned; Path=/; Max-Age=${maxAgeSeconds}`
  );
}

function clearSessionCookie(res: Response) {
  res.setHeader('Set-Cookie', [
    `${SESSION_COOKIE_NAME}=; HttpOnly; Secure; SameSite=None; Partitioned; Path=/; Max-Age=0`,
    `${SESSION_ACT_COOKIE_NAME}=; HttpOnly; Secure; SameSite=None; Partitioned; Path=/; Max-Age=0`,
  ]);
}

function createAdminSession(admin: AdminAccountRecord, req: Request, res: Response): ActiveSessionRecord {
  const now = Date.now();
  const maxHours = Math.max(1, Number(adminAuthStore.securitySettings.sessionMaxHours) || 12);
  const expiresAt = now + maxHours * 3600 * 1000;
  const sid = `sess_${crypto.randomBytes(10).toString('hex')}`;
  const csrfToken = crypto.randomBytes(24).toString('hex');

  const token = signStatelessToken(
    {
      sid,
      aid: admin.id,
      em: admin.email,
      rl: admin.role,
      cs: csrfToken,
      pe: getAdminPasswordEpoch(admin),
      iat: now,
      exp: expiresAt,
    },
    getSessionSigningKey(),
    'km_tok_'
  );

  const session: ActiveSessionRecord = {
    id: sid,
    token,
    csrfToken,
    adminId: admin.id,
    email: admin.email,
    role: admin.role,
    ip: getClientIp(req),
    userAgent: String(req.headers['user-agent'] || 'Unknown').slice(0, 140),
    createdAt: now,
    lastActivityAt: now,
    expiresAt,
  };
  activeSessions.set(token, session);
  setSessionCookie(res, token, sid, maxHours * 3600);
  return session;
}

function revokeSessionsForAdmin(adminId: string, exceptToken?: string) {
  for (const [tok, sess] of activeSessions.entries()) {
    if (sess.adminId === adminId && tok !== exceptToken) {
      revokedSessionIds.add(sess.id);
      activeSessions.delete(tok);
    }
  }
}

function resolveSessionFromRequest(
  req: Request,
  res?: Response
): {
  session: ActiveSessionRecord | null;
  authSource: 'bearer' | 'cookie' | null;
  expiredReason?: string;
} {
  const authHeader = req.headers.authorization;
  const bearerToken = authHeader?.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const cookies = parseCookies(req);
  const cookieToken = cookies[SESSION_COOKIE_NAME] || '';

  let token = '';
  let authSource: 'bearer' | 'cookie' | null = null;
  if (bearerToken) {
    token = bearerToken;
    authSource = 'bearer';
  } else if (cookieToken) {
    token = cookieToken;
    authSource = 'cookie';
  }

  if (!token) {
    return { session: null, authSource: null };
  }

  const signingKey = getSessionSigningKey();
  const payload = verifyStatelessToken<SignedSessionPayload>(token, signingKey, 'km_tok_');
  if (!payload || !payload.sid || !payload.aid || !payload.cs) {
    activeSessions.delete(token);
    return { session: null, authSource };
  }

  if (revokedSessionIds.has(payload.sid) || revokedSessionIds.has(token)) {
    activeSessions.delete(token);
    return { session: null, authSource, expiredReason: 'Session has been revoked.' };
  }

  const now = Date.now();
  const maxHours = Math.max(1, Number(adminAuthStore.securitySettings.sessionMaxHours) || 12);
  const idleTimeoutMs = Math.max(1, Number(adminAuthStore.securitySettings.idleTimeoutMinutes) || 30) * 60 * 1000;

  if (now > payload.exp) {
    activeSessions.delete(token);
    return { session: null, authSource, expiredReason: 'Maximum session duration exceeded.' };
  }

  const admin = adminAuthStore.admins.find((a) => a.id === payload.aid);
  if (!admin || !admin.isActive) {
    activeSessions.delete(token);
    return { session: null, authSource, expiredReason: 'Admin account is disabled.' };
  }

  if (payload.pe !== getAdminPasswordEpoch(admin)) {
    activeSessions.delete(token);
    return { session: null, authSource, expiredReason: 'Session invalidated by password change. Please log in again.' };
  }

  let session = activeSessions.get(token);
  if (session) {
    if (now - session.lastActivityAt > idleTimeoutMs) {
      activeSessions.delete(token);
      revokedSessionIds.add(session.id);
      recordAudit({
        actorEmail: session.email,
        actorRole: session.role,
        action: 'Session Expired (Inactivity)',
        category: 'auth',
        details: `Session automatically expired after ${adminAuthStore.securitySettings.idleTimeoutMinutes} minutes of inactivity.`,
        ip: session.ip,
        severity: 'info',
      });
      return { session: null, authSource, expiredReason: 'Session expired due to inactivity. Please log in again.' };
    }
    session.lastActivityAt = now;
    session.role = admin.role;
    session.email = admin.email;
  } else {
    // Reconstruct verified session on cold serverless container
    const actCookie = cookies[SESSION_ACT_COOKIE_NAME];
    if (actCookie) {
      const actPayload = verifyStatelessToken<SignedActivityPayload>(actCookie, signingKey, 'km_act_');
      if (actPayload && actPayload.sid === payload.sid && now - actPayload.ts > idleTimeoutMs) {
        return { session: null, authSource, expiredReason: 'Session expired due to inactivity. Please log in again.' };
      }
    }

    session = {
      id: payload.sid,
      token,
      csrfToken: payload.cs,
      adminId: admin.id,
      email: admin.email,
      role: admin.role,
      ip: getClientIp(req),
      userAgent: String(req.headers['user-agent'] || 'Unknown').slice(0, 140),
      createdAt: payload.iat || now,
      lastActivityAt: now,
      expiresAt: payload.exp,
    };
    activeSessions.set(token, session);
  }

  if (res && authSource === 'cookie') {
    const remainingSec = Math.max(60, Math.floor((payload.exp - now) / 1000));
    refreshActivityCookie(res, session.id, Math.min(maxHours * 3600, remainingSec));
  }

  return { session, authSource };
}

interface AuthenticatedRequest extends Request {
  adminSession?: ActiveSessionRecord;
  adminUser?: AdminAccountRecord;
}

function isOriginAllowedForRequest(req: Request): boolean {
  const origin = req.headers.origin;
  if (!origin) return true;
  try {
    const parsedOrigin = new URL(origin);
    const expectedHost = String(req.headers['x-forwarded-host'] || req.headers.host || '').split(',')[0].trim();
    return parsedOrigin.host === expectedHost;
  } catch {
    return false;
  }
}

function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const { session, authSource, expiredReason } = resolveSessionFromRequest(req, res);
  if (!session) {
    if (authSource === 'cookie') {
      clearSessionCookie(res);
    }
    return res.status(401).json({
      success: false,
      message: expiredReason || 'Unauthorized. Valid admin session required.',
    });
  }

  // Enforce CSRF check for state-changing requests authenticated via cookies
  const method = req.method.toUpperCase();
  const isMutation = !['GET', 'HEAD', 'OPTIONS'].includes(method);
  if (isMutation && authSource === 'cookie') {
    if (!isOriginAllowedForRequest(req)) {
      return res.status(403).json({ success: false, message: 'Forbidden: Cross-origin request rejected.' });
    }
    const csrfHeader = String(req.headers['x-csrf-token'] || '');
    if (!csrfHeader || !timingSafeEqualStrings(csrfHeader, session.csrfToken)) {
      return res.status(403).json({ success: false, message: 'Forbidden: Invalid or missing CSRF token.' });
    }
  }

  const admin = adminAuthStore.admins.find((a) => a.id === session.adminId);
  if (!admin) {
    activeSessions.delete(session.token);
    return res.status(401).json({ success: false, message: 'Unauthorized.' });
  }

  req.adminSession = session;
  req.adminUser = admin;
  return next();
}

function requireRoles(...allowedRoles: AdminRole[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const role = req.adminUser?.role;
    if (!role || !allowedRoles.includes(role)) {
      recordAudit({
        actorEmail: req.adminUser?.email || 'unknown',
        actorRole: role || 'anonymous',
        action: 'Unauthorized Role Access Attempt',
        category: 'security',
        target: req.originalUrl,
        details: `Role "${role}" attempted restricted action ${req.method} ${req.originalUrl}`,
        ip: getClientIp(req),
        severity: 'warning',
      });
      return res.status(403).json({
        success: false,
        message: 'Forbidden: Your admin role does not have permission for this action.',
      });
    }
    return next();
  };
}

// ============================================================================
// GLOBAL SECURITY HEADERS & PAYLOAD GUARDS
// ============================================================================

app.use((_req: Request, res: Response, next: NextFunction) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; img-src 'self' data: https: http:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; script-src 'self' 'unsafe-inline' 'unsafe-eval'; connect-src 'self' https: wss: ws:; frame-ancestors *;"
  );
  next();
});

app.use(express.json({ limit: '8mb' }));

// Block JSON prototype pollution payloads globally
app.use((req: Request, res: Response, next: NextFunction) => {
  if (hasPrototypePollution(req.body) || hasPrototypePollution(req.query)) {
    recordAudit({
      actorEmail: 'anonymous',
      actorRole: 'anonymous',
      action: 'Blocked Malicious Payload',
      category: 'security',
      target: req.originalUrl,
      details: 'Rejected request containing dangerous prototype keys.',
      ip: getClientIp(req),
      severity: 'critical',
    });
    return res.status(400).json({ success: false, message: 'Invalid request payload structure.' });
  }
  return next();
});

// ============================================================================
// PUBLIC STOREFRONT ENDPOINTS
// ============================================================================

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ ok: true, service: 'karakarom-mart-api' });
});

app.get('/api/products', (_req: Request, res: Response) => {
  res.json({ success: true, products: db.products });
});

app.get('/api/categories', (_req: Request, res: Response) => {
  res.json({ success: true, categories: db.categories });
});

app.get('/api/settings', (_req: Request, res: Response) => {
  res.json({ success: true, settings: db.settings });
});

// Customer order submission
app.post('/api/orders', (req: Request, res: Response) => {
  try {
    const ip = getClientIp(req);
    const rate = rateLimiter.checkAndRecord(`order:${ip}`, 20, 10 * 60 * 1000);
    if (!rate.allowed) {
      res.setHeader('Retry-After', String(rate.retryAfterSeconds));
      return res.status(429).json({ success: false, message: 'Too many order submissions. Please wait a moment.' });
    }

    const { items, customer, subtotal, deliveryFee, discount, couponCode, total } = req.body;

    if (!Array.isArray(items) || items.length === 0 || items.length > 50) {
      return res.status(400).json({ success: false, message: 'Cart items cannot be empty.' });
    }
    if (!customer?.fullName?.trim() || !customer?.phone?.trim() || !customer?.address?.trim() || !customer?.city?.trim()) {
      return res.status(400).json({ success: false, message: 'Please provide full name, phone number, address, and city.' });
    }

    for (const item of items) {
      if (!item?.productId || typeof item.quantity !== 'number' || item.quantity < 1 || item.quantity > 100) {
        return res.status(400).json({ success: false, message: 'Invalid order item quantity.' });
      }
    }

    const randomDigits = Math.floor(10000 + Math.random() * 90000);
    const orderNumber = `KM-2026-${randomDigits}`;

    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      orderNumber,
      items: items.map((it) => ({
        id: String(it.id || `${it.productId}-${it.weight}`),
        productId: String(it.productId),
        name: String(it.name || '').slice(0, 160),
        image: isValidSafeImagePath(String(it.image || '')) ? String(it.image) : '/images/products/photo_pending.svg',
        weight: String(it.weight || 'Standard').slice(0, 40),
        weightLabel: String(it.weightLabel || it.weight || 'Standard').slice(0, 60),
        unitPrice: Math.max(0, Number(it.unitPrice) || 0),
        quantity: Math.floor(Number(it.quantity) || 1),
      })),
      customer: {
        fullName: String(customer.fullName).trim().slice(0, 120),
        phone: String(customer.phone).trim().slice(0, 30),
        email: customer.email ? String(customer.email).trim().slice(0, 120) : undefined,
        address: String(customer.address).trim().slice(0, 300),
        city: String(customer.city).trim().slice(0, 80),
        notes: customer.notes ? String(customer.notes).trim().slice(0, 300) : undefined,
        paymentMethod:
          customer.paymentMethod === 'Direct Bank Transfer (Manual)'
            ? 'Direct Bank Transfer (Manual)'
            : 'Cash on Delivery',
      },
      subtotal: Math.max(0, Number(subtotal) || 0),
      deliveryFee: Math.max(0, Number(deliveryFee) || 0),
      discount: Math.max(0, Number(discount) || 0),
      couponCode: couponCode ? String(couponCode).slice(0, 40) : undefined,
      total: Math.max(0, Number(total) || 0),
      status: 'Pending',
      createdAt: new Date().toISOString(),
      courier: 'TCS / Leopards Courier',
    };

    // Update product stock
    for (const item of newOrder.items) {
      const prod = db.products.find((p) => p.id === item.productId);
      if (prod) {
        const variant = prod.variants.find((v) => v.weight === item.weight);
        if (variant) {
          variant.stock = Math.max(0, variant.stock - item.quantity);
          variant.inStock = variant.stock > 0;
        }
      }
    }

    db.orders.unshift(newOrder);
    saveDatabase(db);

    return res.status(201).json({
      success: true,
      message: 'Order placed successfully! We will prepare your fresh dry fruits package immediately.',
      order: newOrder,
    });
  } catch (error) {
    console.error('Order creation failed:', error);
    return res.status(500).json({ success: false, message: 'Internal server error processing order.' });
  }
});

// Customer track order (redacts PII unless phone verification matches or caller is admin)
app.get('/api/orders/:orderNumber', (req: Request, res: Response) => {
  const { orderNumber } = req.params;
  const phoneParam = typeof req.query.phone === 'string' ? req.query.phone.trim() : '';

  const order = db.orders.find((o) => o.orderNumber.toUpperCase() === orderNumber.toUpperCase());
  if (!order) {
    return res.status(404).json({ success: false, message: 'Order not found with provided reference.' });
  }

  const { session } = resolveSessionFromRequest(req);
  const phoneVerified = phoneParam ? phonesMatchForOrderVerification(phoneParam, order.customer.phone) : false;

  if (session || phoneVerified) {
    return res.json({ success: true, order: { ...order, piiRedacted: false } });
  }

  return res.json({ success: true, order: redactOrderPii(order) });
});

// Newsletter subscription
app.post('/api/newsletter', (req: Request, res: Response) => {
  const { email } = req.body;
  if (!email || typeof email !== 'string' || !email.includes('@')) {
    return res.status(400).json({ success: false, message: 'Please enter a valid email address.' });
  }

  const normalized = email.toLowerCase().trim().slice(0, 140);
  const existing = db.newsletter.find((n) => n.email.toLowerCase() === normalized);
  if (existing) {
    return res.json({ success: true, message: 'You are already subscribed to mountain harvest updates!' });
  }

  db.newsletter.push({ email: normalized, createdAt: new Date().toISOString() });
  saveDatabase(db);
  return res.json({ success: true, message: 'Thank you for subscribing! Check your inbox for exclusive mountain deals.' });
});

// Contact form submission
app.post('/api/contact', (req: Request, res: Response) => {
  const { name, phone, email, message } = req.body;
  if (!name?.trim() || !phone?.trim() || !message?.trim()) {
    return res.status(400).json({ success: false, message: 'Please provide your name, phone, and message.' });
  }

  db.contactMessages.push({
    name: String(name).trim().slice(0, 100),
    phone: String(phone).trim().slice(0, 30),
    email: email ? String(email).trim().slice(0, 120) : '',
    message: String(message).trim().slice(0, 1000),
    createdAt: new Date().toISOString(),
  });
  saveDatabase(db);
  return res.json({
    success: true,
    message: 'Thank you for contacting KARAKAROM MART. Our support team will call or message you shortly.',
  });
});

// ============================================================================
// SECURE ADMIN AUTHENTICATION & PASSWORD / 2FA ENDPOINTS
// ============================================================================

// 1. Check auth initialization status without exposing secrets or emails after setup
app.get('/api/admin/auth-status', (_req: Request, res: Response) => {
  const isSetupComplete = adminAuthStore.admins.some((a) => a.isSetupComplete);
  const pendingOwner = !isSetupComplete ? adminAuthStore.admins[0] : undefined;
  return res.json({
    success: true,
    isSetupComplete,
    setupEmail: pendingOwner ? pendingOwner.email : undefined,
    require2FAForAdmins: adminAuthStore.securitySettings.require2FAForAdmins,
  });
});

// 2. Initial security setup (only available when zero accounts have completed setup)
app.post('/api/admin/setup', (req: Request, res: Response) => {
  const alreadyInitialized = adminAuthStore.admins.some((a) => a.isSetupComplete);
  if (alreadyInitialized) {
    return res.status(400).json({
      success: false,
      message: 'Admin account has already been initialized. Please use the login form.',
    });
  }

  const owner = adminAuthStore.admins[0];
  const { email, password, confirmPassword } = req.body;
  if (!owner || !email || String(email).toLowerCase().trim() !== owner.email) {
    return res.status(403).json({
      success: false,
      message: 'Setup is restricted to the configured store owner email.',
    });
  }

  const pwdErr = validatePasswordStrength(password);
  if (pwdErr) {
    return res.status(400).json({ success: false, message: pwdErr });
  }
  if (password !== confirmPassword) {
    return res.status(400).json({ success: false, message: 'Passwords do not match.' });
  }

  const scrypt = hashPasswordScrypt(password);
  owner.passwordHash = scrypt.passwordHash;
  owner.salt = scrypt.salt;
  owner.hashAlgorithm = 'scrypt';
  owner.isSetupComplete = true;
  owner.isActive = true;
  owner.updatedAt = new Date().toISOString();
  owner.lastLoginAt = new Date().toISOString();
  owner.lastLoginIp = getClientIp(req);
  saveAdminAuthStore(adminAuthStore);

  const session = createAdminSession(owner, req, res);
  recordAudit({
    actorEmail: owner.email,
    actorRole: owner.role,
    action: 'Initial Admin Setup Completed',
    category: 'auth',
    details: 'Owner password initialized with scrypt encryption.',
    ip: session.ip,
    severity: 'info',
  });

  return res.json({
    success: true,
    token: session.token,
    csrfToken: session.csrfToken,
    email: owner.email,
    role: owner.role,
    twoFactorEnabled: owner.twoFactorEnabled,
    message: 'Admin account setup completed and secured successfully!',
  });
});

// 3. Admin login with rate limiting, temporary lockout, scrypt upgrade, and optional/mandatory 2FA
app.post('/api/admin/login', (req: Request, res: Response) => {
  const ip = getClientIp(req);
  const ipRate = rateLimiter.checkAndRecord(`login-ip:${ip}`, 15, 15 * 60 * 1000);
  if (!ipRate.allowed) {
    res.setHeader('Retry-After', String(ipRate.retryAfterSeconds));
    recordAudit({
      actorEmail: String(req.body?.email || 'unknown'),
      actorRole: 'anonymous',
      action: 'Login Rate Limited',
      category: 'security',
      details: `IP rate limit exceeded (${ip}). Retry after ${ipRate.retryAfterSeconds}s.`,
      ip,
      severity: 'warning',
    });
    return res.status(429).json({
      success: false,
      message: `Too many login attempts. Please wait ${ipRate.retryAfterSeconds} seconds before trying again.`,
    });
  }

  const anySetup = adminAuthStore.admins.some((a) => a.isSetupComplete);
  if (!anySetup) {
    return res.status(400).json({
      success: false,
      requiresSetup: true,
      message: 'Admin account requires initial password setup.',
    });
  }

  const { email, password } = req.body || {};
  if (!email || !password || typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ success: false, message: 'Please provide both email and password.' });
  }

  const normalizedEmail = email.toLowerCase().trim();
  const admin = adminAuthStore.admins.find((a) => a.email === normalizedEmail);

  if (!admin || !admin.isSetupComplete) {
    recordAudit({
      actorEmail: normalizedEmail,
      actorRole: 'anonymous',
      action: 'Failed Login Attempt',
      category: 'auth',
      details: 'Login failed (unknown or uninitialized admin email).',
      ip,
      severity: 'warning',
    });
    return res.status(401).json({ success: false, message: 'Invalid admin credentials.' });
  }

  if (!admin.isActive) {
    recordAudit({
      actorEmail: admin.email,
      actorRole: admin.role,
      action: 'Disabled Account Login Blocked',
      category: 'security',
      details: 'Disabled admin account attempted login.',
      ip,
      severity: 'warning',
    });
    return res.status(403).json({ success: false, message: 'This administrator account has been disabled.' });
  }

  // Check temporary account lockout
  if (admin.lockedUntil) {
    const unlockAt = new Date(admin.lockedUntil).getTime();
    if (unlockAt > Date.now()) {
      const waitSeconds = Math.ceil((unlockAt - Date.now()) / 1000);
      const waitMinutes = Math.max(1, Math.ceil(waitSeconds / 60));
      res.setHeader('Retry-After', String(waitSeconds));
      return res.status(429).json({
        success: false,
        locked: true,
        message: `Account temporarily locked due to repeated failed attempts. Try again in ${waitMinutes} minute(s) or contact a Super Admin.`,
      });
    } else {
      admin.lockedUntil = undefined;
      admin.failedLoginCount = 0;
    }
  }

  const check = verifyPasswordRecord(password, admin.salt, admin.passwordHash, admin.hashAlgorithm);
  if (!check.valid) {
    admin.failedLoginCount = (admin.failedLoginCount || 0) + 1;
    const maxAttempts = Math.max(3, Number(adminAuthStore.securitySettings.maxFailedAttempts) || 5);
    const lockoutMinutes = Math.max(1, Number(adminAuthStore.securitySettings.lockoutMinutes) || 15);

    if (admin.failedLoginCount >= maxAttempts) {
      admin.lockedUntil = new Date(Date.now() + lockoutMinutes * 60 * 1000).toISOString();
      saveAdminAuthStore(adminAuthStore);
      recordAudit({
        actorEmail: admin.email,
        actorRole: admin.role,
        action: 'Account Locked Out',
        category: 'security',
        target: admin.email,
        details: `Locked for ${lockoutMinutes} minutes after ${admin.failedLoginCount} failed login attempts.`,
        ip,
        severity: 'critical',
      });
      res.setHeader('Retry-After', String(lockoutMinutes * 60));
      return res.status(429).json({
        success: false,
        locked: true,
        message: `Too many failed attempts. Account temporarily locked for ${lockoutMinutes} minutes.`,
      });
    }

    saveAdminAuthStore(adminAuthStore);
    recordAudit({
      actorEmail: admin.email,
      actorRole: admin.role,
      action: 'Failed Login Attempt',
      category: 'auth',
      details: `Incorrect password (attempt ${admin.failedLoginCount} of ${maxAttempts}).`,
      ip,
      severity: 'warning',
    });
    return res.status(401).json({ success: false, message: 'Invalid admin credentials.' });
  }

  // Password verified! Clear failed attempts & auto-upgrade legacy PBKDF2 hash to scrypt
  admin.failedLoginCount = 0;
  admin.lockedUntil = undefined;
  if (check.needsRehash) {
    const upgraded = hashPasswordScrypt(password);
    admin.passwordHash = upgraded.passwordHash;
    admin.salt = upgraded.salt;
    admin.hashAlgorithm = 'scrypt';
  }
  admin.updatedAt = new Date().toISOString();

  // If 2FA is enabled on this admin, require TOTP / recovery code step before issuing session
  if (admin.twoFactorEnabled && admin.twoFactorSecret) {
    saveAdminAuthStore(adminAuthStore);
    const cid = `c2fa_${crypto.randomBytes(10).toString('hex')}`;
    const exp = Date.now() + 5 * 60 * 1000;
    const challengeToken = signStatelessToken(
      { cid, aid: admin.id, em: admin.email, exp },
      getSessionSigningKey(),
      'km_2fa_'
    );
    pendingChallenges.set(cid, {
      challengeToken: cid,
      adminId: admin.id,
      email: admin.email,
      ip,
      userAgent: String(req.headers['user-agent'] || 'Unknown').slice(0, 140),
      attempts: 0,
      expiresAt: exp,
    });
    return res.json({
      success: true,
      requiresTwoFactor: true,
      challengeToken,
      email: admin.email,
      message: 'Enter the 6-digit verification code from your authenticator app.',
    });
  }

  admin.lastLoginAt = new Date().toISOString();
  admin.lastLoginIp = ip;
  saveAdminAuthStore(adminAuthStore);

  const session = createAdminSession(admin, req, res);
  recordAudit({
    actorEmail: admin.email,
    actorRole: admin.role,
    action: 'Admin Login',
    category: 'auth',
    details: 'Authenticated via password.',
    ip,
    severity: 'info',
  });

  return res.json({
    success: true,
    token: session.token,
    csrfToken: session.csrfToken,
    email: admin.email,
    role: admin.role,
    twoFactorEnabled: admin.twoFactorEnabled,
    mustConfigure2FA: adminAuthStore.securitySettings.require2FAForAdmins && !admin.twoFactorEnabled,
    message: 'Authenticated successfully.',
  });
});

// 3b. Complete Step 2 TOTP / Recovery Code verification
app.post('/api/admin/login/verify-2fa', (req: Request, res: Response) => {
  const ip = getClientIp(req);
  const ipRate = rateLimiter.checkAndRecord(`2fa-ip:${ip}`, 15, 10 * 60 * 1000);
  if (!ipRate.allowed) {
    res.setHeader('Retry-After', String(ipRate.retryAfterSeconds));
    return res.status(429).json({ success: false, message: 'Too many verification attempts. Please try again later.' });
  }

  const { challengeToken, code } = req.body || {};
  if (!challengeToken || !code || typeof challengeToken !== 'string' || typeof code !== 'string') {
    return res.status(400).json({ success: false, message: 'Verification challenge token and code are required.' });
  }

  const challengePayload = verifyStatelessToken<SignedChallengePayload>(
    challengeToken,
    getSessionSigningKey(),
    'km_2fa_'
  );
  if (!challengePayload || !challengePayload.cid || consumedChallengeIds.has(challengePayload.cid)) {
    return res.status(401).json({ success: false, message: '2FA challenge expired. Please log in again.' });
  }

  let challenge = pendingChallenges.get(challengePayload.cid);
  if (!challenge) {
    challenge = {
      challengeToken: challengePayload.cid,
      adminId: challengePayload.aid,
      email: challengePayload.em,
      ip,
      userAgent: String(req.headers['user-agent'] || 'Unknown').slice(0, 140),
      attempts: 0,
      expiresAt: challengePayload.exp,
    };
    pendingChallenges.set(challengePayload.cid, challenge);
  } else if (challenge.expiresAt < Date.now()) {
    pendingChallenges.delete(challengePayload.cid);
    return res.status(401).json({ success: false, message: '2FA challenge expired. Please log in again.' });
  }

  const admin = adminAuthStore.admins.find((a) => a.id === challengePayload.aid);
  if (!admin || !admin.isActive || !admin.twoFactorSecret) {
    pendingChallenges.delete(challengePayload.cid);
    return res.status(401).json({ success: false, message: '2FA verification unavailable.' });
  }

  const cleanedCode = code.trim().toUpperCase();
  const totpCheck = verifyTotpCode(admin.twoFactorSecret, cleanedCode, admin.lastTotpStep);

  let usedRecoveryCode = false;
  if (!totpCheck.valid && Array.isArray(admin.recoveryCodeHashes) && admin.recoveryCodeHashes.length > 0) {
    const candidateHash = hashSecretToken(cleanedCode);
    const matchIdx = admin.recoveryCodeHashes.findIndex((h) => timingSafeEqualStrings(h, candidateHash));
    if (matchIdx !== -1) {
      usedRecoveryCode = true;
      admin.recoveryCodeHashes.splice(matchIdx, 1);
    }
  }

  if (!totpCheck.valid && !usedRecoveryCode) {
    challenge.attempts += 1;
    if (challenge.attempts >= 5) {
      pendingChallenges.delete(challengePayload.cid);
      consumedChallengeIds.add(challengePayload.cid);
      recordAudit({
        actorEmail: admin.email,
        actorRole: admin.role,
        action: '2FA Challenge Exhausted',
        category: 'security',
        details: '5 consecutive invalid 2FA codes entered during login.',
        ip,
        severity: 'critical',
      });
      return res.status(429).json({ success: false, message: 'Too many invalid 2FA codes. Please log in again.' });
    }
    recordAudit({
      actorEmail: admin.email,
      actorRole: admin.role,
      action: 'Invalid 2FA Code',
      category: 'auth',
      details: `Invalid 2FA code attempt (${challenge.attempts}/5).`,
      ip,
      severity: 'warning',
    });
    return res.status(401).json({ success: false, message: 'Invalid authenticator or recovery code.' });
  }

  pendingChallenges.delete(challengePayload.cid);
  consumedChallengeIds.add(challengePayload.cid);
  if (totpCheck.matchedStep !== undefined) {
    admin.lastTotpStep = totpCheck.matchedStep;
  }
  admin.lastLoginAt = new Date().toISOString();
  admin.lastLoginIp = ip;
  admin.updatedAt = new Date().toISOString();
  saveAdminAuthStore(adminAuthStore);

  const session = createAdminSession(admin, req, res);
  recordAudit({
    actorEmail: admin.email,
    actorRole: admin.role,
    action: usedRecoveryCode ? 'Admin Login (2FA Recovery Code)' : 'Admin Login (2FA Verified)',
    category: 'auth',
    details: usedRecoveryCode
      ? 'Authenticated using a one-time recovery code.'
      : 'Authenticated via password and TOTP authenticator app.',
    ip,
    severity: usedRecoveryCode ? 'warning' : 'info',
  });

  return res.json({
    success: true,
    token: session.token,
    csrfToken: session.csrfToken,
    email: admin.email,
    role: admin.role,
    twoFactorEnabled: admin.twoFactorEnabled,
    message: 'Two-factor authentication verified.',
  });
});

// 4. Verify active session (supports HttpOnly cookie or Bearer token)
app.get('/api/admin/verify', (req: Request, res: Response) => {
  const { session, authSource, expiredReason } = resolveSessionFromRequest(req, res);
  if (!session) {
    if (authSource === 'cookie') clearSessionCookie(res);
    return res.status(401).json({
      success: false,
      authenticated: false,
      message: expiredReason || 'Not authenticated.',
    });
  }

  const admin = adminAuthStore.admins.find((a) => a.id === session.adminId);
  return res.json({
    success: true,
    authenticated: true,
    sessionId: session.id,
    email: session.email,
    role: session.role,
    csrfToken: session.csrfToken,
    twoFactorEnabled: Boolean(admin?.twoFactorEnabled),
    mustConfigure2FA: Boolean(adminAuthStore.securitySettings.require2FAForAdmins && !admin?.twoFactorEnabled),
    idleTimeoutMinutes: adminAuthStore.securitySettings.idleTimeoutMinutes,
  });
});

// 5. Logout and invalidate server session + cookie
app.post('/api/admin/logout', (req: Request, res: Response) => {
  const { session } = resolveSessionFromRequest(req);
  if (session) {
    revokedSessionIds.add(session.id);
    activeSessions.delete(session.token);
    recordAudit({
      actorEmail: session.email,
      actorRole: session.role,
      action: 'Admin Logout',
      category: 'auth',
      details: 'Administrator signed out and session was terminated.',
      ip: getClientIp(req),
      severity: 'info',
    });
  }
  clearSessionCookie(res);
  return res.json({ success: true, message: 'Logged out successfully.' });
});

// 6. Change own password (requires current password + TOTP step-up if 2FA enabled)
app.post('/api/admin/change-password', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
  const admin = req.adminUser!;
  const session = req.adminSession!;
  const { currentPassword, newPassword, totpCode } = req.body || {};

  if (!currentPassword || typeof currentPassword !== 'string') {
    return res.status(400).json({ success: false, message: 'Current password is required.' });
  }
  const pwdErr = validatePasswordStrength(newPassword);
  if (pwdErr) {
    return res.status(400).json({ success: false, message: pwdErr });
  }

  const check = verifyPasswordRecord(currentPassword, admin.salt, admin.passwordHash, admin.hashAlgorithm);
  if (!check.valid) {
    return res.status(401).json({ success: false, message: 'Current password does not match.' });
  }

  if (admin.twoFactorEnabled && admin.twoFactorSecret) {
    const totpCheck = verifyTotpCode(admin.twoFactorSecret, String(totpCode || ''), admin.lastTotpStep);
    if (!totpCheck.valid) {
      return res.status(401).json({
        success: false,
        requiresTwoFactor: true,
        message: 'Please enter a valid 6-digit authenticator code to authorize password change.',
      });
    }
    if (totpCheck.matchedStep !== undefined) {
      admin.lastTotpStep = totpCheck.matchedStep;
    }
  }

  const scrypt = hashPasswordScrypt(newPassword);
  admin.passwordHash = scrypt.passwordHash;
  admin.salt = scrypt.salt;
  admin.hashAlgorithm = 'scrypt';
  admin.updatedAt = new Date().toISOString();
  saveAdminAuthStore(adminAuthStore);

  // Revoke other sessions for this admin
  revokeSessionsForAdmin(admin.id, session.token);

  recordAudit({
    actorEmail: admin.email,
    actorRole: admin.role,
    action: 'Password Changed',
    category: 'auth',
    details: 'Administrator password updated and encrypted with scrypt; other sessions revoked.',
    ip: getClientIp(req),
    severity: 'warning',
  });

  return res.json({ success: true, message: 'Admin password updated securely.' });
});

// 7. Password Recovery Guidance (non-enumerating, rate-limited)
app.post('/api/admin/forgot-password', (req: Request, res: Response) => {
  const ip = getClientIp(req);
  const rate = rateLimiter.checkAndRecord(`forgot:${ip}`, 8, 15 * 60 * 1000);
  if (!rate.allowed) {
    res.setHeader('Retry-After', String(rate.retryAfterSeconds));
    return res.status(429).json({ success: false, message: 'Too many recovery requests. Please wait before trying again.' });
  }

  const email = typeof req.body?.email === 'string' ? req.body.email.toLowerCase().trim() : '';
  recordAudit({
    actorEmail: email || 'anonymous',
    actorRole: 'anonymous',
    action: 'Password Recovery Requested',
    category: 'auth',
    details: 'Password recovery instructions requested on login screen.',
    ip,
    severity: 'info',
  });

  return res.json({
    success: true,
    message:
      'If your administrator account has Authenticator 2FA enabled, reset your password below using a live 6-digit authenticator code. Otherwise, request a 15-minute one-time reset token from a Super Admin.',
  });
});

// 8. Self-service password reset using live 2FA Authenticator code
app.post('/api/admin/reset-password-with-2fa', (req: Request, res: Response) => {
  const ip = getClientIp(req);
  const rate = rateLimiter.checkAndRecord(`reset2fa:${ip}`, 8, 15 * 60 * 1000);
  if (!rate.allowed) {
    res.setHeader('Retry-After', String(rate.retryAfterSeconds));
    return res.status(429).json({ success: false, message: 'Too many reset attempts. Please try again later.' });
  }

  const { email, totpCode, newPassword } = req.body || {};
  const pwdErr = validatePasswordStrength(newPassword);
  if (pwdErr) return res.status(400).json({ success: false, message: pwdErr });
  if (!email || !totpCode || typeof email !== 'string' || typeof totpCode !== 'string') {
    return res.status(400).json({ success: false, message: 'Email and 6-digit authenticator code are required.' });
  }

  const admin = adminAuthStore.admins.find((a) => a.email === email.toLowerCase().trim());
  if (!admin || !admin.isActive || !admin.twoFactorEnabled || !admin.twoFactorSecret) {
    return res.status(401).json({ success: false, message: '2FA reset is not available for these credentials.' });
  }

  const totpCheck = verifyTotpCode(admin.twoFactorSecret, totpCode, admin.lastTotpStep);
  if (!totpCheck.valid) {
    recordAudit({
      actorEmail: admin.email,
      actorRole: admin.role,
      action: 'Failed 2FA Password Reset',
      category: 'security',
      details: 'Invalid authenticator code submitted for password reset.',
      ip,
      severity: 'warning',
    });
    return res.status(401).json({ success: false, message: 'Invalid authenticator code.' });
  }

  const scrypt = hashPasswordScrypt(newPassword);
  admin.passwordHash = scrypt.passwordHash;
  admin.salt = scrypt.salt;
  admin.hashAlgorithm = 'scrypt';
  admin.lastTotpStep = totpCheck.matchedStep;
  admin.failedLoginCount = 0;
  admin.lockedUntil = undefined;
  admin.updatedAt = new Date().toISOString();
  saveAdminAuthStore(adminAuthStore);
  revokeSessionsForAdmin(admin.id);

  recordAudit({
    actorEmail: admin.email,
    actorRole: admin.role,
    action: 'Password Reset via 2FA',
    category: 'auth',
    details: 'Password reset verified by TOTP authenticator app; all active sessions revoked.',
    ip,
    severity: 'warning',
  });

  return res.json({ success: true, message: 'Password reset successfully! You can now log in with your new password.' });
});

// 9. Redeem one-time Super Admin reset token
app.post('/api/admin/reset-password', (req: Request, res: Response) => {
  const ip = getClientIp(req);
  const rate = rateLimiter.checkAndRecord(`resettok:${ip}`, 8, 15 * 60 * 1000);
  if (!rate.allowed) {
    res.setHeader('Retry-After', String(rate.retryAfterSeconds));
    return res.status(429).json({ success: false, message: 'Too many reset attempts. Please try again later.' });
  }

  const { email, resetToken, newPassword } = req.body || {};
  const pwdErr = validatePasswordStrength(newPassword);
  if (pwdErr) return res.status(400).json({ success: false, message: pwdErr });
  if (!email || !resetToken || typeof email !== 'string' || typeof resetToken !== 'string') {
    return res.status(400).json({ success: false, message: 'Email and reset token are required.' });
  }

  const admin = adminAuthStore.admins.find((a) => a.email === email.toLowerCase().trim());
  if (
    !admin ||
    !admin.isActive ||
    !admin.resetTokenHash ||
    !admin.resetTokenExpiresAt ||
    new Date(admin.resetTokenExpiresAt).getTime() < Date.now()
  ) {
    return res.status(401).json({ success: false, message: 'Invalid or expired password reset token.' });
  }

  const providedHash = hashSecretToken(resetToken.trim());
  if (!timingSafeEqualStrings(providedHash, admin.resetTokenHash)) {
    recordAudit({
      actorEmail: admin.email,
      actorRole: admin.role,
      action: 'Invalid Reset Token Attempt',
      category: 'security',
      details: 'Invalid one-time reset token submitted.',
      ip,
      severity: 'warning',
    });
    return res.status(401).json({ success: false, message: 'Invalid or expired password reset token.' });
  }

  const scrypt = hashPasswordScrypt(newPassword);
  admin.passwordHash = scrypt.passwordHash;
  admin.salt = scrypt.salt;
  admin.hashAlgorithm = 'scrypt';
  admin.isSetupComplete = true;
  admin.resetTokenHash = undefined;
  admin.resetTokenExpiresAt = undefined;
  admin.failedLoginCount = 0;
  admin.lockedUntil = undefined;
  admin.updatedAt = new Date().toISOString();
  saveAdminAuthStore(adminAuthStore);
  revokeSessionsForAdmin(admin.id);

  recordAudit({
    actorEmail: admin.email,
    actorRole: admin.role,
    action: 'Password Reset via One-Time Token',
    category: 'auth',
    details: 'Password reset completed using Super Admin one-time recovery token.',
    ip,
    severity: 'warning',
  });

  return res.json({ success: true, message: 'Password updated successfully! Please log in with your new password.' });
});

// 10. Personal 2FA Setup, Enable & Disable (Step-up verified)
app.post('/api/admin/2fa/setup', requireAdmin, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const admin = req.adminUser!;
    const secret = generateBase32Secret(20);
    admin.pendingTwoFactorSecret = secret;
    admin.updatedAt = new Date().toISOString();
    saveAdminAuthStore(adminAuthStore);

    const otpAuthUri = buildOtpAuthUri(admin.email, secret, 'KARAKAROM MART');
    const qrDataUrl = await generateQrDataUrl(otpAuthUri);

    return res.json({
      success: true,
      secret,
      otpAuthUri,
      qrDataUrl,
    });
  } catch (err) {
    console.error('2FA setup error:', err);
    return res.status(500).json({ success: false, message: 'Failed to generate authenticator QR code.' });
  }
});

app.post('/api/admin/2fa/enable', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
  const admin = req.adminUser!;
  const { code } = req.body || {};
  if (!admin.pendingTwoFactorSecret) {
    return res.status(400).json({ success: false, message: 'Please start 2FA setup first to generate a secret.' });
  }

  const check = verifyTotpCode(admin.pendingTwoFactorSecret, String(code || ''));
  if (!check.valid) {
    return res.status(401).json({ success: false, message: 'Invalid 6-digit code. Ensure your device clock is accurate.' });
  }

  const { plainCodes, hashedCodes } = generateRecoveryCodes(8);
  admin.twoFactorSecret = admin.pendingTwoFactorSecret;
  admin.pendingTwoFactorSecret = undefined;
  admin.twoFactorEnabled = true;
  admin.lastTotpStep = check.matchedStep;
  admin.recoveryCodeHashes = hashedCodes;
  admin.updatedAt = new Date().toISOString();
  saveAdminAuthStore(adminAuthStore);

  recordAudit({
    actorEmail: admin.email,
    actorRole: admin.role,
    action: '2FA Enabled',
    category: 'security',
    details: 'Authenticator-app two-factor authentication enabled with 8 recovery codes.',
    ip: getClientIp(req),
    severity: 'info',
  });

  return res.json({
    success: true,
    recoveryCodes: plainCodes,
    message: 'Two-factor authentication is now enabled. Store your recovery codes safely.',
  });
});

app.post('/api/admin/2fa/disable', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
  const admin = req.adminUser!;
  if (adminAuthStore.securitySettings.require2FAForAdmins) {
    return res.status(403).json({
      success: false,
      message: 'Mandatory 2FA policy is active. A Super Admin must disable the mandatory policy before removing 2FA.',
    });
  }

  const { currentPassword, totpCode } = req.body || {};
  const pwdCheck = verifyPasswordRecord(String(currentPassword || ''), admin.salt, admin.passwordHash, admin.hashAlgorithm);
  if (!pwdCheck.valid) {
    return res.status(401).json({ success: false, message: 'Current password is required to disable 2FA.' });
  }

  if (admin.twoFactorEnabled && admin.twoFactorSecret) {
    const check = verifyTotpCode(admin.twoFactorSecret, String(totpCode || ''), admin.lastTotpStep);
    if (!check.valid) {
      return res.status(401).json({ success: false, message: 'Valid 6-digit authenticator code required to disable 2FA.' });
    }
  }

  admin.twoFactorEnabled = false;
  admin.twoFactorSecret = undefined;
  admin.pendingTwoFactorSecret = undefined;
  admin.recoveryCodeHashes = undefined;
  admin.updatedAt = new Date().toISOString();
  saveAdminAuthStore(adminAuthStore);

  recordAudit({
    actorEmail: admin.email,
    actorRole: admin.role,
    action: '2FA Disabled',
    category: 'security',
    details: 'Authenticator-app two-factor authentication was disabled after step-up verification.',
    ip: getClientIp(req),
    severity: 'warning',
  });

  return res.json({ success: true, message: 'Two-factor authentication has been disabled.' });
});

// ============================================================================
// PROTECTED ADMIN RESOURCES (STRICT RBAC PER ENDPOINT)
// ============================================================================

// Orders Management (Read: super_admin, order_manager, viewer | Mutate: super_admin, order_manager)
app.get('/api/admin/orders', requireAdmin, requireRoles('super_admin', 'order_manager', 'viewer'), (_req: Request, res: Response) => {
  res.json({ success: true, orders: db.orders });
});

const VALID_ORDER_STATUSES: readonly OrderStatus[] = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

app.patch('/api/admin/orders/:id/status', requireAdmin, requireRoles('super_admin', 'order_manager'), (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const { status, trackingNumber, courier } = req.body || {};
  if (!VALID_ORDER_STATUSES.includes(status)) {
    return res.status(400).json({ success: false, message: 'Invalid order status value.' });
  }

  const order = db.orders.find((o) => o.id === id || o.orderNumber === id);
  if (!order) {
    return res.status(404).json({ success: false, message: 'Order not found.' });
  }

  const prevStatus = order.status;
  order.status = status;
  if (trackingNumber !== undefined) order.trackingNumber = String(trackingNumber).slice(0, 80);
  if (courier !== undefined) order.courier = String(courier).slice(0, 80);
  order.updatedAt = new Date().toISOString();
  saveDatabase(db);

  recordAudit({
    actorEmail: req.adminUser!.email,
    actorRole: req.adminUser!.role,
    action: 'Order Status Updated',
    category: 'order',
    target: order.orderNumber,
    details: `Changed order ${order.orderNumber} from "${prevStatus}" to "${status}".`,
    ip: getClientIp(req),
    severity: 'info',
  });

  return res.json({ success: true, message: 'Order status updated successfully.', order });
});

app.delete('/api/admin/orders/:id', requireAdmin, requireRoles('super_admin', 'order_manager'), (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const targetOrder = db.orders.find((o) => o.id === id || o.orderNumber === id);
  if (!targetOrder) {
    return res.status(404).json({ success: false, message: 'Order not found.' });
  }

  db.orders = db.orders.filter((o) => o.id !== targetOrder.id);
  saveDatabase(db);

  recordAudit({
    actorEmail: req.adminUser!.email,
    actorRole: req.adminUser!.role,
    action: 'Order Deleted',
    category: 'order',
    target: targetOrder.orderNumber,
    details: `Removed order ${targetOrder.orderNumber} (Total Rs. ${targetOrder.total}).`,
    ip: getClientIp(req),
    severity: 'warning',
  });

  return res.json({ success: true, message: 'Order removed successfully.' });
});

// Secure Product Image Upload (super_admin, product_manager)
app.post('/api/admin/upload-image', requireAdmin, requireRoles('super_admin', 'product_manager'), (req: AuthenticatedRequest, res: Response) => {
  const { imageData, mimeType } = req.body || {};
  const result = validateAndPrepareImageUpload(imageData, mimeType, UPLOAD_DIR);
  if (!result.ok) {
    recordAudit({
      actorEmail: req.adminUser!.email,
      actorRole: req.adminUser!.role,
      action: 'Image Upload Rejected',
      category: 'security',
      details: result.message,
      ip: getClientIp(req),
      severity: 'warning',
    });
    return res.status(400).json({ success: false, message: result.message });
  }

  try {
    fs.writeFileSync(result.absolutePath, result.buffer);
    recordAudit({
      actorEmail: req.adminUser!.email,
      actorRole: req.adminUser!.role,
      action: 'Product Photo Uploaded',
      category: 'product',
      target: result.publicUrl,
      details: `Uploaded verified ${result.mimeType} image (${Math.round(result.buffer.length / 1024)} KB).`,
      ip: getClientIp(req),
      severity: 'info',
    });
    return res.status(201).json({
      success: true,
      url: result.publicUrl,
      mimeType: result.mimeType,
      bytes: result.buffer.length,
    });
  } catch (err) {
    console.error('Failed writing uploaded image:', err);
    return res.status(500).json({ success: false, message: 'Failed to store uploaded image.' });
  }
});

// Product Management (super_admin, product_manager)
app.post('/api/admin/products', requireAdmin, requireRoles('super_admin', 'product_manager'), (req: AuthenticatedRequest, res: Response) => {
  const productData = req.body || {};
  if (!productData.name?.trim() || !Array.isArray(productData.categories) || !productData.categories.length || !Array.isArray(productData.variants) || !productData.variants.length) {
    return res.status(400).json({ success: false, message: 'Missing product name, category, or variants.' });
  }

  const safeImages = (Array.isArray(productData.images) ? productData.images : [])
    .filter((u: unknown) => typeof u === 'string' && isValidSafeImagePath(u))
    .map((u: string) => u.trim());

  const newProduct: Product = {
    id: `prod-${Date.now()}`,
    name: String(productData.name).trim().slice(0, 140),
    urduName: productData.urduName ? String(productData.urduName).trim().slice(0, 140) : undefined,
    slug: (productData.slug || productData.name).toLowerCase().replace(/[^a-z0-9]+/g, '-'),
    categories: productData.categories.map((c: unknown) => String(c)),
    description: String(productData.description || '').trim().slice(0, 2000),
    origin: String(productData.origin || 'Gilgit-Baltistan').trim().slice(0, 120),
    harvestSeason: productData.harvestSeason ? String(productData.harvestSeason).slice(0, 80) : undefined,
    shelfLife: String(productData.shelfLife || '12 Months').slice(0, 80),
    storageInfo: String(productData.storageInfo || 'Store in an airtight container.').slice(0, 300),
    tasteProfile: productData.tasteProfile ? String(productData.tasteProfile).slice(0, 160) : undefined,
    adminNote: productData.adminNote ? String(productData.adminNote).slice(0, 300) : undefined,
    images: safeImages.length > 0 ? safeImages : ['/images/products/photo_pending.svg'],
    variants: productData.variants.map((v: any) => ({
      weight: String(v.weight || 'Standard').trim().slice(0, 40),
      label: String(v.label || v.weight || 'Standard').trim().slice(0, 60),
      price: Math.max(0, Number(v.price) || 0),
      stock: Math.max(0, Math.floor(Number(v.stock) || 0)),
      inStock: Math.max(0, Math.floor(Number(v.stock) || 0)) > 0,
    })),
    rating: Number(productData.rating) || 5.0,
    reviewCount: Number(productData.reviewCount) || 1,
    isBestSeller: Boolean(productData.isBestSeller),
    isFeatured: Boolean(productData.isFeatured),
    isOrganic: Boolean(productData.isOrganic),
    createdAt: new Date().toISOString(),
  };

  db.products.unshift(newProduct);
  saveDatabase(db);

  recordAudit({
    actorEmail: req.adminUser!.email,
    actorRole: req.adminUser!.role,
    action: 'Product Created',
    category: 'product',
    target: newProduct.name,
    details: `Created product "${newProduct.name}" with ${newProduct.variants.length} variant(s).`,
    ip: getClientIp(req),
    severity: 'info',
  });

  return res.status(201).json({ success: true, product: newProduct });
});

app.put('/api/admin/products/:id', requireAdmin, requireRoles('super_admin', 'product_manager'), (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const index = db.products.findIndex((p) => p.id === id);
  if (index === -1) {
    return res.status(404).json({ success: false, message: 'Product not found.' });
  }

  const incoming = req.body || {};
  const current = db.products[index];
  const safeImages = Array.isArray(incoming.images)
    ? incoming.images.filter((u: unknown) => typeof u === 'string' && isValidSafeImagePath(u)).map((u: string) => u.trim())
    : current.images;

  const updated: Product = {
    ...current,
    name: incoming.name !== undefined ? String(incoming.name).trim().slice(0, 140) : current.name,
    urduName: incoming.urduName !== undefined ? (incoming.urduName ? String(incoming.urduName).trim().slice(0, 140) : undefined) : current.urduName,
    origin: incoming.origin !== undefined ? String(incoming.origin).trim().slice(0, 120) : current.origin,
    categories: Array.isArray(incoming.categories) ? incoming.categories.map((c: unknown) => String(c)) : current.categories,
    description: incoming.description !== undefined ? String(incoming.description).trim().slice(0, 2000) : current.description,
    tasteProfile: incoming.tasteProfile !== undefined ? String(incoming.tasteProfile).slice(0, 160) : current.tasteProfile,
    shelfLife: incoming.shelfLife !== undefined ? String(incoming.shelfLife).slice(0, 80) : current.shelfLife,
    storageInfo: incoming.storageInfo !== undefined ? String(incoming.storageInfo).slice(0, 300) : current.storageInfo,
    adminNote: incoming.adminNote !== undefined ? (incoming.adminNote ? String(incoming.adminNote).slice(0, 300) : undefined) : current.adminNote,
    images: safeImages.length > 0 ? safeImages : current.images,
    variants: Array.isArray(incoming.variants)
      ? incoming.variants.map((v: any) => ({
          weight: String(v.weight || 'Standard').trim().slice(0, 40),
          label: String(v.label || v.weight || 'Standard').trim().slice(0, 60),
          price: Math.max(0, Number(v.price) || 0),
          stock: Math.max(0, Math.floor(Number(v.stock) || 0)),
          inStock: Math.max(0, Math.floor(Number(v.stock) || 0)) > 0,
        }))
      : current.variants,
    isBestSeller: incoming.isBestSeller !== undefined ? Boolean(incoming.isBestSeller) : current.isBestSeller,
    isFeatured: incoming.isFeatured !== undefined ? Boolean(incoming.isFeatured) : current.isFeatured,
    isOrganic: incoming.isOrganic !== undefined ? Boolean(incoming.isOrganic) : current.isOrganic,
    id,
  };

  db.products[index] = updated;
  saveDatabase(db);

  recordAudit({
    actorEmail: req.adminUser!.email,
    actorRole: req.adminUser!.role,
    action: 'Product Updated',
    category: 'product',
    target: updated.name,
    details: `Updated product "${updated.name}".`,
    ip: getClientIp(req),
    severity: 'info',
  });

  return res.json({ success: true, product: updated });
});

app.delete('/api/admin/products/:id', requireAdmin, requireRoles('super_admin', 'product_manager'), (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const { permanent } = req.query;
  const prod = db.products.find((p) => p.id === id);

  if (!prod) {
    return res.status(404).json({ success: false, message: 'Product not found.' });
  }

  if (permanent === 'true') {
    db.products = db.products.filter((p) => p.id !== id);
    saveDatabase(db);
    recordAudit({
      actorEmail: req.adminUser!.email,
      actorRole: req.adminUser!.role,
      action: 'Product Permanently Deleted',
      category: 'product',
      target: prod.name,
      details: `Permanently removed product "${prod.name}" (${prod.id}).`,
      ip: getClientIp(req),
      severity: 'warning',
    });
    return res.json({ success: true, message: 'Product permanently removed from store.' });
  }

  prod.archived = !prod.archived;
  saveDatabase(db);
  recordAudit({
    actorEmail: req.adminUser!.email,
    actorRole: req.adminUser!.role,
    action: prod.archived ? 'Product Archived' : 'Product Restored',
    category: 'product',
    target: prod.name,
    details: `${prod.archived ? 'Archived' : 'Restored'} product "${prod.name}".`,
    ip: getClientIp(req),
    severity: 'info',
  });
  return res.json({
    success: true,
    message: prod.archived ? 'Product archived from active storefront.' : 'Product unarchived.',
    archived: prod.archived,
  });
});

// Category Management (super_admin, product_manager)
app.post('/api/admin/categories', requireAdmin, requireRoles('super_admin', 'product_manager'), (req: AuthenticatedRequest, res: Response) => {
  const { name, urduName, image, description } = req.body || {};
  if (!name || !String(name).trim()) {
    return res.status(400).json({ success: false, message: 'Category name is required.' });
  }
  const slug = String(name).toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const safeImage = image && isValidSafeImagePath(String(image)) ? String(image).trim() : '/images/products/apricot_double.jpg';
  const newCat = {
    id: slug,
    name: String(name).trim().slice(0, 80),
    urduName: urduName ? String(urduName).trim().slice(0, 80) : undefined,
    slug,
    image: safeImage,
    description: description ? String(description).trim().slice(0, 300) : '',
  };
  db.categories.push(newCat);
  saveDatabase(db);

  recordAudit({
    actorEmail: req.adminUser!.email,
    actorRole: req.adminUser!.role,
    action: 'Category Created',
    category: 'product',
    target: newCat.name,
    details: `Created category "${newCat.name}".`,
    ip: getClientIp(req),
    severity: 'info',
  });

  return res.status(201).json({ success: true, category: newCat });
});

app.delete('/api/admin/categories/:id', requireAdmin, requireRoles('super_admin', 'product_manager'), (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const cat = db.categories.find((c) => c.id === id);
  if (!cat) {
    return res.status(404).json({ success: false, message: 'Category not found.' });
  }
  db.categories = db.categories.filter((c) => c.id !== id);
  saveDatabase(db);

  recordAudit({
    actorEmail: req.adminUser!.email,
    actorRole: req.adminUser!.role,
    action: 'Category Deleted',
    category: 'product',
    target: cat.name,
    details: `Deleted category "${cat.name}".`,
    ip: getClientIp(req),
    severity: 'warning',
  });

  return res.json({ success: true, message: 'Category deleted successfully.' });
});

// Store Settings Management (super_admin only)
app.put('/api/admin/settings', requireAdmin, requireRoles('super_admin'), (req: AuthenticatedRequest, res: Response) => {
  const incoming = req.body || {};
  db.settings = {
    ...db.settings,
    announcementText: incoming.announcementText !== undefined ? String(incoming.announcementText).slice(0, 300) : db.settings.announcementText,
    announcementActive: incoming.announcementActive !== undefined ? Boolean(incoming.announcementActive) : db.settings.announcementActive,
    standardDeliveryFee: incoming.standardDeliveryFee !== undefined ? Math.max(0, Number(incoming.standardDeliveryFee) || 0) : db.settings.standardDeliveryFee,
    freeDeliveryThreshold: incoming.freeDeliveryThreshold !== undefined ? Math.max(0, Number(incoming.freeDeliveryThreshold) || 0) : db.settings.freeDeliveryThreshold,
    specialOffer: incoming.specialOffer ? { ...db.settings.specialOffer, ...incoming.specialOffer } : db.settings.specialOffer,
    contact: incoming.contact ? { ...db.settings.contact, ...incoming.contact } : db.settings.contact,
  };
  saveDatabase(db);

  recordAudit({
    actorEmail: req.adminUser!.email,
    actorRole: req.adminUser!.role,
    action: 'Store Settings Updated',
    category: 'admin',
    details: 'Updated storefront delivery, promotional, or contact settings.',
    ip: getClientIp(req),
    severity: 'info',
  });

  return res.json({ success: true, settings: db.settings });
});

// ============================================================================
// SUPER ADMIN SECURITY CENTER ENDPOINTS (super_admin ONLY)
// ============================================================================

app.get('/api/admin/security-overview', requireAdmin, requireRoles('super_admin'), (req: AuthenticatedRequest, res: Response) => {
  const currentSessionId = req.adminSession!.id;
  const now = Date.now();
  const idleTimeoutMs = Math.max(1, Number(adminAuthStore.securitySettings.idleTimeoutMinutes) || 30) * 60 * 1000;

  const sessions: AdminSessionInfo[] = [];
  for (const [tok, sess] of activeSessions.entries()) {
    if (now > sess.expiresAt || now - sess.lastActivityAt > idleTimeoutMs) {
      activeSessions.delete(tok);
      continue;
    }
    sessions.push({
      id: sess.id,
      adminId: sess.adminId,
      email: sess.email,
      role: sess.role,
      ip: sess.ip,
      userAgent: sess.userAgent,
      createdAt: new Date(sess.createdAt).toISOString(),
      lastActivityAt: new Date(sess.lastActivityAt).toISOString(),
      expiresAt: new Date(sess.expiresAt).toISOString(),
      isCurrent: sess.id === currentSessionId,
    });
  }

  const logs = auditStore.logs.slice(0, 250);
  const failedAttempts = logs.filter((l) => l.action.toLowerCase().includes('failed') || l.action.toLowerCase().includes('locked')).slice(0, 25);
  const recentLogins = logs.filter((l) => l.action.startsWith('Admin Login') || l.action.includes('Setup')).slice(0, 20);

  return res.json({
    success: true,
    admins: adminAuthStore.admins.map(sanitizeAdminSummary),
    sessions,
    securitySettings: adminAuthStore.securitySettings,
    auditLogs: logs,
    failedAttempts,
    recentLogins,
  });
});

app.post('/api/admin/users', requireAdmin, requireRoles('super_admin'), (req: AuthenticatedRequest, res: Response) => {
  const { email, name, role, password } = req.body || {};
  if (!email || typeof email !== 'string' || !email.includes('@')) {
    return res.status(400).json({ success: false, message: 'Valid email address is required.' });
  }
  if (!name || typeof name !== 'string' || !name.trim()) {
    return res.status(400).json({ success: false, message: 'Administrator name is required.' });
  }
  if (!VALID_ADMIN_ROLES.includes(role)) {
    return res.status(400).json({ success: false, message: 'Invalid admin role.' });
  }
  const pwdErr = validatePasswordStrength(password);
  if (pwdErr) {
    return res.status(400).json({ success: false, message: pwdErr });
  }

  const normalizedEmail = email.toLowerCase().trim();
  if (adminAuthStore.admins.some((a) => a.email === normalizedEmail)) {
    return res.status(409).json({ success: false, message: 'An administrator with this email already exists.' });
  }

  const scrypt = hashPasswordScrypt(password);
  const newAdmin: AdminAccountRecord = {
    id: `adm-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`,
    email: normalizedEmail,
    name: name.trim().slice(0, 80),
    role,
    passwordHash: scrypt.passwordHash,
    salt: scrypt.salt,
    hashAlgorithm: 'scrypt',
    isActive: true,
    isSetupComplete: true,
    twoFactorEnabled: false,
    failedLoginCount: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  adminAuthStore.admins.push(newAdmin);
  saveAdminAuthStore(adminAuthStore);

  recordAudit({
    actorEmail: req.adminUser!.email,
    actorRole: req.adminUser!.role,
    action: 'Admin User Created',
    category: 'admin',
    target: newAdmin.email,
    details: `Created admin ${newAdmin.email} with role "${newAdmin.role}".`,
    ip: getClientIp(req),
    severity: 'warning',
  });

  return res.status(201).json({ success: true, admin: sanitizeAdminSummary(newAdmin) });
});

app.patch('/api/admin/users/:id', requireAdmin, requireRoles('super_admin'), (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const target = adminAuthStore.admins.find((a) => a.id === id);
  if (!target) {
    return res.status(404).json({ success: false, message: 'Admin user not found.' });
  }

  const { role, isActive, unlock, name } = req.body || {};

  // Guard against demoting or disabling the last active Super Admin
  const activeSuperAdmins = adminAuthStore.admins.filter((a) => a.role === 'super_admin' && a.isActive);
  const isLastActiveSuper = target.role === 'super_admin' && target.isActive && activeSuperAdmins.length <= 1;

  if (role !== undefined) {
    if (!VALID_ADMIN_ROLES.includes(role)) {
      return res.status(400).json({ success: false, message: 'Invalid role specified.' });
    }
    if (isLastActiveSuper && role !== 'super_admin') {
      return res.status(400).json({ success: false, message: 'Cannot demote the last active Super Admin.' });
    }
    target.role = role;
  }

  if (isActive !== undefined) {
    if (isLastActiveSuper && isActive === false) {
      return res.status(400).json({ success: false, message: 'Cannot disable the last active Super Admin.' });
    }
    target.isActive = Boolean(isActive);
    if (!target.isActive) {
      revokeSessionsForAdmin(target.id);
    }
  }

  if (name !== undefined && String(name).trim()) {
    target.name = String(name).trim().slice(0, 80);
  }

  if (unlock === true) {
    target.failedLoginCount = 0;
    target.lockedUntil = undefined;
  }

  target.updatedAt = new Date().toISOString();
  saveAdminAuthStore(adminAuthStore);

  recordAudit({
    actorEmail: req.adminUser!.email,
    actorRole: req.adminUser!.role,
    action: unlock ? 'Admin Account Unlocked' : 'Admin Account Updated',
    category: 'admin',
    target: target.email,
    details: `Updated ${target.email} (role=${target.role}, active=${target.isActive}${unlock ? ', unlocked' : ''}).`,
    ip: getClientIp(req),
    severity: 'warning',
  });

  return res.json({ success: true, admin: sanitizeAdminSummary(target) });
});

app.delete('/api/admin/users/:id', requireAdmin, requireRoles('super_admin'), (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const target = adminAuthStore.admins.find((a) => a.id === id);
  if (!target) {
    return res.status(404).json({ success: false, message: 'Admin user not found.' });
  }
  if (target.id === req.adminUser!.id) {
    return res.status(400).json({ success: false, message: 'You cannot delete your own active account.' });
  }
  const activeSuperAdmins = adminAuthStore.admins.filter((a) => a.role === 'super_admin' && a.isActive);
  if (target.role === 'super_admin' && target.isActive && activeSuperAdmins.length <= 1) {
    return res.status(400).json({ success: false, message: 'Cannot delete the last active Super Admin.' });
  }

  adminAuthStore.admins = adminAuthStore.admins.filter((a) => a.id !== id);
  saveAdminAuthStore(adminAuthStore);
  revokeSessionsForAdmin(id);

  recordAudit({
    actorEmail: req.adminUser!.email,
    actorRole: req.adminUser!.role,
    action: 'Admin User Deleted',
    category: 'admin',
    target: target.email,
    details: `Removed admin user ${target.email} (${target.role}).`,
    ip: getClientIp(req),
    severity: 'critical',
  });

  return res.json({ success: true, message: 'Admin user deleted.' });
});

app.post('/api/admin/users/:id/reset-token', requireAdmin, requireRoles('super_admin'), (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const target = adminAuthStore.admins.find((a) => a.id === id);
  if (!target) {
    return res.status(404).json({ success: false, message: 'Admin user not found.' });
  }

  const rawResetToken = `KMR-${crypto.randomBytes(12).toString('hex').toUpperCase()}`;
  target.resetTokenHash = hashSecretToken(rawResetToken);
  target.resetTokenExpiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();
  target.updatedAt = new Date().toISOString();
  saveAdminAuthStore(adminAuthStore);

  recordAudit({
    actorEmail: req.adminUser!.email,
    actorRole: req.adminUser!.role,
    action: 'One-Time Reset Token Issued',
    category: 'security',
    target: target.email,
    details: `Issued 15-minute one-time password reset token for ${target.email}.`,
    ip: getClientIp(req),
    severity: 'warning',
  });

  return res.json({
    success: true,
    resetToken: rawResetToken,
    expiresAt: target.resetTokenExpiresAt,
    message: 'One-time reset token generated (valid for 15 minutes). Share securely with the admin.',
  });
});

app.post('/api/admin/sessions/:sessionId/revoke', requireAdmin, requireRoles('super_admin'), (req: AuthenticatedRequest, res: Response) => {
  const { sessionId } = req.params;
  let revokedEmail = '';
  let revokedToken = '';
  for (const [tok, sess] of activeSessions.entries()) {
    if (sess.id === sessionId) {
      revokedToken = tok;
      revokedEmail = sess.email;
      break;
    }
  }
  if (!revokedToken) {
    return res.status(404).json({ success: false, message: 'Active session not found.' });
  }
  revokedSessionIds.add(sessionId);
  activeSessions.delete(revokedToken);

  recordAudit({
    actorEmail: req.adminUser!.email,
    actorRole: req.adminUser!.role,
    action: 'Admin Session Revoked',
    category: 'security',
    target: revokedEmail,
    details: `Revoked session ${sessionId} belonging to ${revokedEmail}.`,
    ip: getClientIp(req),
    severity: 'warning',
  });

  return res.json({ success: true, message: 'Session revoked immediately.' });
});

app.put('/api/admin/security-settings', requireAdmin, requireRoles('super_admin'), (req: AuthenticatedRequest, res: Response) => {
  const incoming = req.body || {};
  const next: SecuritySettings = {
    idleTimeoutMinutes: Math.min(240, Math.max(1, Number(incoming.idleTimeoutMinutes) || adminAuthStore.securitySettings.idleTimeoutMinutes)),
    sessionMaxHours: Math.min(72, Math.max(1, Number(incoming.sessionMaxHours) || adminAuthStore.securitySettings.sessionMaxHours)),
    require2FAForAdmins:
      incoming.require2FAForAdmins !== undefined
        ? Boolean(incoming.require2FAForAdmins)
        : adminAuthStore.securitySettings.require2FAForAdmins,
    maxFailedAttempts: Math.min(20, Math.max(3, Number(incoming.maxFailedAttempts) || adminAuthStore.securitySettings.maxFailedAttempts)),
    lockoutMinutes: Math.min(120, Math.max(1, Number(incoming.lockoutMinutes) || adminAuthStore.securitySettings.lockoutMinutes)),
  };

  adminAuthStore.securitySettings = next;
  saveAdminAuthStore(adminAuthStore);

  recordAudit({
    actorEmail: req.adminUser!.email,
    actorRole: req.adminUser!.role,
    action: 'Security Policy Updated',
    category: 'security',
    details: `Updated policy: idle=${next.idleTimeoutMinutes}m, max=${next.sessionMaxHours}h, mandatory2FA=${next.require2FAForAdmins}, maxFailed=${next.maxFailedAttempts}, lockout=${next.lockoutMinutes}m.`,
    ip: getClientIp(req),
    severity: 'warning',
  });

  return res.json({ success: true, securitySettings: next });
});

// Block any unknown /api/admin/* paths cleanly
app.all('/api/admin/*', (_req: Request, res: Response) => {
  return res.status(404).json({ success: false, message: 'Admin API endpoint not found.' });
});

// ============================================================================
// START SERVER (DEV VITE MIDDLEWARE OR PROD STATIC)
// ============================================================================

async function startServer() {
  const isDev = process.env.NODE_ENV !== 'production';

  if (isDev && !isVercelRuntime) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = resolveBundledDir('dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`KARAKAROM MART server listening on port ${PORT}`);
  });
}

if (!isVercelRuntime) {
  startServer();
}

export default app;

