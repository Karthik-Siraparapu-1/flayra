const crypto = require('crypto');

const STRONG_PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,128}$/;

/**
 * Validates that a password is strong (8+ chars, upper, lower, digit, symbol).
 * Returns { valid: boolean, error?: string }.
 */
const validateStrongPassword = (password) => {
  const value = String(password || '');
  if (value.length < 8) {
    return { valid: false, error: 'Password must be at least 8 characters long.' };
  }
  if (value.length > 128) {
    return { valid: false, error: 'Password must be 128 characters or fewer.' };
  }
  if (!/[A-Z]/.test(value)) {
    return { valid: false, error: 'Password must include at least one uppercase letter (A-Z).' };
  }
  if (!/[a-z]/.test(value)) {
    return { valid: false, error: 'Password must include at least one lowercase letter (a-z).' };
  }
  if (!/\d/.test(value)) {
    return { valid: false, error: 'Password must include at least one number (0-9).' };
  }
  if (!/[^A-Za-z0-9]/.test(value)) {
    return { valid: false, error: 'Password must include at least one special character (e.g. ! @ # $ %).' };
  }
  if (!STRONG_PASSWORD_REGEX.test(value)) {
    return { valid: false, error: 'Please choose a stronger password.' };
  }
  return { valid: true };
};

/**
 * Constant-time string comparison to prevent timing attacks on OTPs and tokens.
 */
const safeEqual = (a, b) => {
  const bufA = Buffer.from(String(a || ''), 'utf8');
  const bufB = Buffer.from(String(b || ''), 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
};

/**
 * Authenticated AES-256-GCM encryption/decryption helpers for sensitive fields.
 */
const deriveKey = (secret) => crypto.createHash('sha256').update(String(secret)).digest();

const encryptGCM = (plaintext, secret) => {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', deriveKey(secret), iv);
  const encrypted = Buffer.concat([cipher.update(String(plaintext), 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${iv.toString('base64')}.${tag.toString('base64')}.${encrypted.toString('base64')}`;
};

const decryptGCM = (payload, secret) => {
  const parts = String(payload || '').split('.');
  if (parts.length !== 3) throw new Error('Invalid encrypted payload');
  const [ivB64, tagB64, dataB64] = parts;
  const decipher = crypto.createDecipheriv(
    'aes-256-gcm',
    deriveKey(secret),
    Buffer.from(ivB64, 'base64')
  );
  decipher.setAuthTag(Buffer.from(tagB64, 'base64'));
  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(dataB64, 'base64')),
    decipher.final(),
  ]);
  return decrypted.toString('utf8');
};

module.exports = {
  validateStrongPassword,
  safeEqual,
  encryptGCM,
  decryptGCM,
};
