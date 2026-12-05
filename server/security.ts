import crypto from 'crypto';
import path from 'path';
import QRCode from 'qrcode';
import type { AdminRole, Order, SecuritySettings } from '../src/types/index.ts';

export const VALID_ADMIN_ROLES: readonly AdminRole[] = [
  'super_admin',
  'product_manager',
  'order_manager',
  'viewer',
] as const;

export const DEFAULT_SECURITY_SETTINGS: SecuritySettings = {
  idleTimeoutMinutes: 30,
  sessionMaxHours: 12,
  require2FAForAdmins: false,
  maxFailedAttempts: 5,
  lockoutMinutes: 15,
};

export interface PasswordVerificationResult {
  valid: boolean;
  needsRehash: boolean;
}

export function hashPasswordScrypt(password: string): {
  passwordHash: string;
  salt: string;
  algorithm: 'scrypt';
} {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64, { N: 16384, r: 8, p: 1 });
  return {
    passwordHash: derived.toString('hex'),
    salt,
    algorithm: 'scrypt',
  };
}

export function verifyPasswordRecord(
  password: string,
  salt: string,
  storedHash: string,
  algorithm: 'scrypt' | 'pbkdf2-sha512' = 'pbkdf2-sha512'
): PasswordVerificationResult {
  if (!password || !salt || !storedHash) {
    return { valid: false, needsRehash: false };
  }
  try {
    const storedBuf = Buffer.from(storedHash, 'hex');
    if (storedBuf.length !== 64) {
      return { valid: false, needsRehash: false };
    }

    if (algorithm === 'scrypt') {
      const computedBuf = crypto.scryptSync(password, salt, 64, { N: 16384, r: 8, p: 1 });
      const valid = crypto.timingSafeEqual(computedBuf, storedBuf);
      return { valid, needsRehash: false };
    }

    // Legacy PBKDF2-SHA512 backward compatibility with automatic upgrade flag
    const computedBuf = crypto.pbkdf2Sync(password, salt, 100000, 64, 'sha512');
    const valid = crypto.timingSafeEqual(computedBuf, storedBuf);
    return { valid, needsRehash: valid };
  } catch {
    return { valid: false, needsRehash: false };
  }
}

export function validatePasswordStrength(password: string): string | null {
  if (typeof password !== 'string' || password.length < 8) {
    return 'Password must be at least 8 characters long.';
  }
  if (password.length > 128) {
    return 'Password must not exceed 128 characters.';
  }
  return null;
}

export function hashSecretToken(token: string): string {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function timingSafeEqualStrings(a: string, b: string): boolean {
  if (!a || !b) return false;
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

// ============================================================================
// RFC 6238 TOTP TWO-FACTOR AUTHENTICATION
// ============================================================================

const BASE32_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';

export function generateBase32Secret(numBytes = 20): string {
  const bytes = crypto.randomBytes(numBytes);
  let bits = 0;
  let value = 0;
  let output = '';

  for (let i = 0; i < bytes.length; i++) {
    value = (value << 8) | bytes[i];
    bits += 8;
    while (bits >= 5) {
      output += BASE32_ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) {
    output += BASE32_ALPHABET[(value << (5 - bits)) & 31];
  }
  return output;
}

function decodeBase32(base32: string): Buffer {
  const cleaned = base32.toUpperCase().replace(/[^A-Z2-7]/g, '');
  let bits = 0;
  let value = 0;
  const bytes: number[] = [];

  for (let i = 0; i < cleaned.length; i++) {
    const idx = BASE32_ALPHABET.indexOf(cleaned[i]);
    if (idx === -1) continue;
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }
  return Buffer.from(bytes);
}

export function generateTotpForStep(secretBase32: string, step: number): string {
  const key = decodeBase32(secretBase32);
  const counterBuf = Buffer.alloc(8);
  const high = Math.floor(step / 0x100000000);
  const low = step >>> 0;
  counterBuf.writeUInt32BE(high, 0);
  counterBuf.writeUInt32BE(low, 4);

  const hmac = crypto.createHmac('sha1', key).update(counterBuf).digest();
  const offset = hmac[hmac.length - 1] & 0x0f;
  const binary =
    ((hmac[offset] & 0x7f) << 24) |
    ((hmac[offset + 1] & 0xff) << 16) |
    ((hmac[offset + 2] & 0xff) << 8) |
    (hmac[offset + 3] & 0xff);

  return String(binary % 1_000_000).padStart(6, '0');
}

export function verifyTotpCode(
  secretBase32: string,
  rawCode: string,
  lastUsedStep?: number
): { valid: boolean; matchedStep?: number } {
  if (!secretBase32 || !rawCode) return { valid: false };
  const normalized = String(rawCode).replace(/\s+/g, '').trim();
  if (!/^\d{6}$/.test(normalized)) {
    return { valid: false };
  }

  const currentStep = Math.floor(Date.now() / 30000);
  for (const offset of [-1, 0, 1]) {
    const step = currentStep + offset;
    if (typeof lastUsedStep === 'number' && step <= lastUsedStep) {
      continue;
    }
    const expected = generateTotpForStep(secretBase32, step);
    if (timingSafeEqualStrings(normalized, expected)) {
      return { valid: true, matchedStep: step };
    }
  }
  return { valid: false };
}

export function buildOtpAuthUri(email: string, secretBase32: string, issuer = 'KARAKAROM MART'): string {
  const label = `${encodeURIComponent(issuer)}:${encodeURIComponent(email)}`;
  return `otpauth://totp/${label}?secret=${encodeURIComponent(secretBase32)}&issuer=${encodeURIComponent(issuer)}&algorithm=SHA1&digits=6&period=30`;
}

export async function generateQrDataUrl(otpAuthUri: string): Promise<string> {
  return QRCode.toDataURL(otpAuthUri, {
    width: 220,
    margin: 2,
    color: {
      dark: '#0D3022',
      light: '#FFFFFF',
    },
  });
}

export function generateRecoveryCodes(count = 8): {
  plainCodes: string[];
  hashedCodes: string[];
} {
  const plainCodes: string[] = [];
  const hashedCodes: string[] = [];

  for (let i = 0; i < count; i++) {
    const partA = crypto.randomBytes(2).toString('hex').toUpperCase();
    const partB = crypto.randomBytes(2).toString('hex').toUpperCase();
    const code = `KM-${partA}-${partB}`;
    plainCodes.push(code);
    hashedCodes.push(hashSecretToken(code));
  }

  return { plainCodes, hashedCodes };
}

// ============================================================================
// PROTOTYPE POLLUTION & INPUT VALIDATION
// ============================================================================

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);

export function hasPrototypePollution(value: unknown, depth = 0): boolean {
  if (depth > 20 || value === null || typeof value !== 'object') {
    return false;
  }
  if (Array.isArray(value)) {
    return value.some((item) => hasPrototypePollution(item, depth + 1));
  }
  const obj = value as Record<string, unknown>;
  for (const key of Object.getOwnPropertyNames(obj)) {
    if (DANGEROUS_KEYS.has(key)) {
      return true;
    }
    if (hasPrototypePollution(obj[key], depth + 1)) {
      return true;
    }
  }
  return false;
}

export function isValidSafeImagePath(url: string): boolean {
  if (!url || typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed || trimmed.length > 500) return false;
  if (trimmed.startsWith('/images/')) {
    return !trimmed.includes('..') && !/[<>'"`]/.test(trimmed);
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

// ============================================================================
// SECURE IMAGE UPLOAD VALIDATION (MAGIC BYTES + EXTENSION + CONFINEMENT)
// ============================================================================

export interface ValidatedUploadResult {
  ok: true;
  buffer: Buffer;
  extension: '.jpg' | '.png' | '.webp';
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
  filename: string;
  absolutePath: string;
  publicUrl: string;
}

export interface RejectedUploadResult {
  ok: false;
  message: string;
}

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

export function validateAndPrepareImageUpload(
  rawDataUrlOrBase64: string,
  declaredMime: string | undefined,
  uploadDir: string
): ValidatedUploadResult | RejectedUploadResult {
  if (!rawDataUrlOrBase64 || typeof rawDataUrlOrBase64 !== 'string') {
    return { ok: false, message: 'No image payload received.' };
  }

  let base64Str = rawDataUrlOrBase64.trim();
  let effectiveMime = (declaredMime || '').toLowerCase().trim();

  const dataUrlMatch = base64Str.match(/^data:([^;]+);base64,([A-Za-z0-9+/=\s]+)$/);
  if (base64Str.startsWith('data:')) {
    if (!dataUrlMatch) {
      return { ok: false, message: 'Malformed image data payload.' };
    }
    effectiveMime = dataUrlMatch[1].toLowerCase().trim();
    base64Str = dataUrlMatch[2];
  }

  const allowedMimes = new Set(['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);
  if (effectiveMime && !allowedMimes.has(effectiveMime)) {
    return { ok: false, message: 'Only JPEG, PNG, and WebP photographs are allowed.' };
  }

  const cleanBase64 = base64Str.replace(/\s+/g, '');
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(cleanBase64)) {
    return { ok: false, message: 'Invalid base64 encoding in image upload.' };
  }

  const buffer = Buffer.from(cleanBase64, 'base64');
  if (buffer.length < 16) {
    return { ok: false, message: 'Uploaded file is empty or corrupted.' };
  }
  if (buffer.length > MAX_UPLOAD_BYTES) {
    return { ok: false, message: 'Image exceeds the maximum allowed size of 5 MB.' };
  }

  // Verify binary magic bytes regardless of declared extension or MIME type
  let detectedExt: '.jpg' | '.png' | '.webp' | null = null;
  let detectedMime: 'image/jpeg' | 'image/png' | 'image/webp' | null = null;

  const isJpeg = buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  const isPng =
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a;
  const isWebp =
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP';

  if (isJpeg) {
    detectedExt = '.jpg';
    detectedMime = 'image/jpeg';
  } else if (isPng) {
    detectedExt = '.png';
    detectedMime = 'image/png';
  } else if (isWebp) {
    detectedExt = '.webp';
    detectedMime = 'image/webp';
  }

  if (!detectedExt || !detectedMime) {
    return {
      ok: false,
      message: 'File signature verification failed. Only genuine JPEG, PNG, or WebP images are permitted.',
    };
  }

  // Generate unpredictable filename and enforce path confinement
  const filename = `prod_${Date.now()}_${crypto.randomBytes(10).toString('hex')}${detectedExt}`;
  const resolvedBase = path.resolve(uploadDir);
  const resolvedTarget = path.resolve(resolvedBase, filename);

  if (!resolvedTarget.startsWith(resolvedBase + path.sep)) {
    return { ok: false, message: 'Invalid storage path.' };
  }

  return {
    ok: true,
    buffer,
    extension: detectedExt,
    mimeType: detectedMime,
    filename,
    absolutePath: resolvedTarget,
    publicUrl: `/images/uploads/${filename}`,
  };
}

// ============================================================================
// SLIDING-WINDOW RATE LIMITER
// ============================================================================

export class SlidingWindowRateLimiter {
  private buckets = new Map<string, number[]>();

  checkAndRecord(
    key: string,
    maxRequests: number,
    windowMs: number
  ): { allowed: boolean; retryAfterSeconds: number; remaining: number } {
    const now = Date.now();
    const windowStart = now - windowMs;
    const existing = this.buckets.get(key) || [];
    const recent = existing.filter((ts) => ts > windowStart);

    if (recent.length >= maxRequests) {
      const oldest = recent[0] || now;
      const retryAfterSeconds = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
      this.buckets.set(key, recent);
      return { allowed: false, retryAfterSeconds, remaining: 0 };
    }

    recent.push(now);
    this.buckets.set(key, recent);
    return {
      allowed: true,
      retryAfterSeconds: 0,
      remaining: Math.max(0, maxRequests - recent.length),
    };
  }

  clear(key: string) {
    this.buckets.delete(key);
  }
}

// ============================================================================
// CUSTOMER ORDER PRIVACY HELPERS
// ============================================================================

export function normalizePhoneDigits(phone: string): string {
  return String(phone || '').replace(/\D/g, '');
}

export function phonesMatchForOrderVerification(providedPhone: string, storedPhone: string): boolean {
  const a = normalizePhoneDigits(providedPhone);
  const b = normalizePhoneDigits(storedPhone);
  if (a.length < 7 || b.length < 7) return false;
  if (a === b) return true;
  // Match Pakistan mobile last 10 digits (handles 0300... vs 92300...)
  return a.slice(-10) === b.slice(-10);
}

export function redactOrderPii(order: Order): Order & { piiRedacted: boolean } {
  return {
    ...order,
    customer: {
      fullName: 'Verified Customer',
      phone: '',
      email: undefined,
      address: '',
      city: order.customer.city,
      notes: undefined,
      paymentMethod: order.customer.paymentMethod,
    },
    piiRedacted: true,
  };
}

// ============================================================================
// STATELESS HMAC-SHA256 TOKEN SIGNING (SERVERLESS-COMPATIBLE SESSIONS & 2FA)
// ============================================================================

export function signStatelessToken(
  payload: Record<string, unknown>,
  signingKey: Buffer,
  prefix = 'km_tok_'
): string {
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', signingKey).update(encodedPayload).digest('base64url');
  return `${prefix}${encodedPayload}.${sig}`;
}

export function verifyStatelessToken<T extends { exp?: number }>(
  token: string,
  signingKey: Buffer,
  prefix = 'km_tok_'
): T | null {
  if (!token || typeof token !== 'string' || !token.startsWith(prefix)) {
    return null;
  }
  const body = token.slice(prefix.length);
  const dotIdx = body.indexOf('.');
  if (dotIdx <= 0 || dotIdx === body.length - 1) {
    return null;
  }
  const encodedPayload = body.slice(0, dotIdx);
  const providedSig = body.slice(dotIdx + 1);
  const expectedSig = crypto.createHmac('sha256', signingKey).update(encodedPayload).digest('base64url');

  if (!timingSafeEqualStrings(providedSig, expectedSig)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf8')) as T;
    if (!parsed || typeof parsed !== 'object') return null;
    if (typeof parsed.exp === 'number' && parsed.exp < Date.now()) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

