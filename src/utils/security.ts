// Security utilities for SwipeEdit

import crypto from 'crypto-js';

// Constants
const TOKEN_EXPIRY_TIME = 24 * 60 * 60 * 1000; // 24 hours
const REFRESH_TOKEN_EXPIRY = 7 * 24 * 60 * 60 * 1000; // 7 days
const MAX_LOGIN_ATTEMPTS = 5;
const LOGIN_COOLDOWN_TIME = 15 * 60 * 1000; // 15 minutes

// Secure token generation
export function generateSecureToken(length: number = 32): string {
  const array = new Uint8Array(length);
  crypto.lib.WordArray.random(length);
  return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
}

// Password hashing (for demo - in production use bcrypt on server)
export function hashPassword(password: string, salt?: string): { hash: string; salt: string } {
  const actualSalt = salt || crypto.lib.WordArray.random(128 / 8).toString();
  const hash = crypto.PBKDF2(password, actualSalt, {
    keySize: 256 / 32,
    iterations: 10000
  }).toString();

  return { hash, salt: actualSalt };
}

// Verify password
export function verifyPassword(password: string, hash: string, salt: string): boolean {
  const { hash: computedHash } = hashPassword(password, salt);
  return computedHash === hash;
}

// JWT-like token handling (simplified for demo)
export interface TokenPayload {
  userId: string;
  email: string;
  role: string;
  exp: number;
  iat: number;
  jti: string;
}

export function createToken(payload: Omit<TokenPayload, 'exp' | 'iat' | 'jti'>): string {
  const fullPayload: TokenPayload = {
    ...payload,
    exp: Date.now() + TOKEN_EXPIRY_TIME,
    iat: Date.now(),
    jti: generateSecureToken(16)
  };

  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = btoa(JSON.stringify(fullPayload));
  const signature = crypto.HmacSHA256(
    `${header}.${body}`,
    process.env.JWT_SECRET || 'demo-secret-key'
  ).toString();

  return `${header}.${body}.${signature}`;
}

export function verifyToken(token: string): TokenPayload | null {
  try {
    const [header, body, signature] = token.split('.');

    const expectedSignature = crypto.HmacSHA256(
      `${header}.${body}`,
      process.env.JWT_SECRET || 'demo-secret-key'
    ).toString();

    if (signature !== expectedSignature) {
      return null;
    }

    const payload: TokenPayload = JSON.parse(atob(body));

    // Check expiration
    if (payload.exp < Date.now()) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}

// XSS Prevention
export function sanitizeHtml(input: string): string {
  const div = document.createElement('div');
  div.textContent = input;
  return div.innerHTML;
}

export function escapeHtml(input: string): string {
  const map: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#x27;',
    '/': '&#x2F;',
  };
  return input.replace(/[&<>"'/]/g, char => map[char]);
}

// CSRF Protection
export class CSRFProtection {
  private static tokens: Map<string, { token: string; expires: number }> = new Map();

  static generateToken(sessionId: string): string {
    const token = generateSecureToken();
    const expires = Date.now() + 60 * 60 * 1000; // 1 hour

    this.tokens.set(sessionId, { token, expires });
    this.cleanup();

    return token;
  }

  static validateToken(sessionId: string, token: string): boolean {
    const stored = this.tokens.get(sessionId);
    if (!stored) return false;

    if (stored.expires < Date.now()) {
      this.tokens.delete(sessionId);
      return false;
    }

    return stored.token === token;
  }

  private static cleanup(): void {
    const now = Date.now();
    for (const [key, value] of this.tokens.entries()) {
      if (value.expires < now) {
        this.tokens.delete(key);
      }
    }
  }
}

// Content Security Policy
export function generateCSP(): string {
  return [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://cdn.jsdelivr.net",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com",
    "img-src 'self' data: https: blob:",
    "connect-src 'self' https://api.swipeedit.com",
    "frame-ancestors 'none'",
    "base-uri 'self'",
    "form-action 'self'"
  ].join('; ');
}

// Rate limiting
export class RateLimiter {
  private attempts: Map<string, { count: number; firstAttempt: number; blocked: boolean }> = new Map();

  constructor(
    private maxAttempts: number = MAX_LOGIN_ATTEMPTS,
    private windowMs: number = LOGIN_COOLDOWN_TIME
  ) {}

  isBlocked(identifier: string): boolean {
    const record = this.attempts.get(identifier);
    if (!record) return false;

    if (record.blocked) {
      // Check if cooldown period has passed
      if (Date.now() - record.firstAttempt > this.windowMs) {
        this.attempts.delete(identifier);
        return false;
      }
      return true;
    }

    return false;
  }

  recordAttempt(identifier: string): boolean {
    const now = Date.now();
    let record = this.attempts.get(identifier);

    if (!record) {
      record = { count: 1, firstAttempt: now, blocked: false };
      this.attempts.set(identifier, record);
      return true;
    }

    // Reset if window has passed
    if (now - record.firstAttempt > this.windowMs) {
      record = { count: 1, firstAttempt: now, blocked: false };
      this.attempts.set(identifier, record);
      return true;
    }

    record.count++;

    if (record.count >= this.maxAttempts) {
      record.blocked = true;
      this.attempts.set(identifier, record);
      return false;
    }

    this.attempts.set(identifier, record);
    return true;
  }

  reset(identifier: string): void {
    this.attempts.delete(identifier);
  }

  getRemainingAttempts(identifier: string): number {
    const record = this.attempts.get(identifier);
    if (!record) return this.maxAttempts;
    return Math.max(0, this.maxAttempts - record.count);
  }

  getTimeUntilReset(identifier: string): number {
    const record = this.attempts.get(identifier);
    if (!record) return 0;

    const elapsed = Date.now() - record.firstAttempt;
    return Math.max(0, this.windowMs - elapsed);
  }
}

// Input validation
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

export function isStrongPassword(password: string): {
  isStrong: boolean;
  issues: string[];
} {
  const issues: string[] = [];

  if (password.length < 8) {
    issues.push('Lösenordet måste vara minst 8 tecken');
  }
  if (!/[A-Z]/.test(password)) {
    issues.push('Lösenordet måste innehålla minst en stor bokstav');
  }
  if (!/[a-z]/.test(password)) {
    issues.push('Lösenordet måste innehålla minst en liten bokstav');
  }
  if (!/[0-9]/.test(password)) {
    issues.push('Lösenordet måste innehålla minst en siffra');
  }
  if (!/[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(password)) {
    issues.push('Lösenordet måste innehålla minst ett specialtecken');
  }

  return {
    isStrong: issues.length === 0,
    issues
  };
}

// SQL Injection prevention (for demonstration - use parameterized queries in production)
export function escapeSql(input: string): string {
  return input
    .replace(/'/g, "''")
    .replace(/"/g, '""')
    .replace(/\\/g, '\\\\')
    .replace(/\0/g, '\\0')
    .replace(/\n/g, '\\n')
    .replace(/\r/g, '\\r')
    .replace(/\x1a/g, '\\Z');
}

// File upload security
export function validateFileUpload(
  file: File,
  options: {
    maxSize?: number;
    allowedTypes?: string[];
    allowedExtensions?: string[];
  } = {}
): { valid: boolean; error?: string } {
  const maxSize = options.maxSize || 10 * 1024 * 1024; // 10MB default
  const allowedTypes = options.allowedTypes || ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
  const allowedExtensions = options.allowedExtensions || ['.jpg', '.jpeg', '.png', '.gif', '.webp'];

  // Check file size
  if (file.size > maxSize) {
    return {
      valid: false,
      error: `Filen är för stor. Max storlek: ${(maxSize / 1024 / 1024).toFixed(2)}MB`
    };
  }

  // Check MIME type
  if (!allowedTypes.includes(file.type)) {
    return {
      valid: false,
      error: `Ogiltig filtyp. Tillåtna typer: ${allowedTypes.join(', ')}`
    };
  }

  // Check file extension
  const extension = file.name.substring(file.name.lastIndexOf('.')).toLowerCase();
  if (!allowedExtensions.includes(extension)) {
    return {
      valid: false,
      error: `Ogiltig filändelse. Tillåtna ändelser: ${allowedExtensions.join(', ')}`
    };
  }

  // Check for double extensions (e.g., file.php.jpg)
  const parts = file.name.split('.');
  if (parts.length > 2) {
    for (let i = 0; i < parts.length - 1; i++) {
      if (['php', 'exe', 'sh', 'bat', 'cmd', 'com', 'pif', 'scr'].includes(parts[i].toLowerCase())) {
        return {
          valid: false,
          error: 'Filen innehåller en potentiellt farlig ändelse'
        };
      }
    }
  }

  return { valid: true };
}

// Session management
export class SessionManager {
  private static readonly SESSION_KEY = 'swipeedit_session';
  private static readonly SESSION_TIMEOUT = 30 * 60 * 1000; // 30 minutes

  static createSession(userId: string, token: string): void {
    const session = {
      userId,
      token,
      createdAt: Date.now(),
      lastActivity: Date.now()
    };

    // Store encrypted session
    const encrypted = crypto.AES.encrypt(
      JSON.stringify(session),
      process.env.SESSION_SECRET || 'demo-session-key'
    ).toString();

    sessionStorage.setItem(this.SESSION_KEY, encrypted);
  }

  static getSession(): { userId: string; token: string } | null {
    const encrypted = sessionStorage.getItem(this.SESSION_KEY);
    if (!encrypted) return null;

    try {
      const decrypted = crypto.AES.decrypt(
        encrypted,
        process.env.SESSION_SECRET || 'demo-session-key'
      ).toString(crypto.enc.Utf8);

      const session = JSON.parse(decrypted);

      // Check if session has expired
      if (Date.now() - session.lastActivity > this.SESSION_TIMEOUT) {
        this.clearSession();
        return null;
      }

      // Update last activity
      session.lastActivity = Date.now();
      const updatedEncrypted = crypto.AES.encrypt(
        JSON.stringify(session),
        process.env.SESSION_SECRET || 'demo-session-key'
      ).toString();
      sessionStorage.setItem(this.SESSION_KEY, updatedEncrypted);

      return { userId: session.userId, token: session.token };
    } catch {
      this.clearSession();
      return null;
    }
  }

  static clearSession(): void {
    sessionStorage.removeItem(this.SESSION_KEY);
  }

  static extendSession(): void {
    const session = this.getSession();
    if (session) {
      this.createSession(session.userId, session.token);
    }
  }
}

// Encryption utilities
export class Encryption {
  static encrypt(text: string, key: string): string {
    return crypto.AES.encrypt(text, key).toString();
  }

  static decrypt(ciphertext: string, key: string): string {
    const bytes = crypto.AES.decrypt(ciphertext, key);
    return bytes.toString(crypto.enc.Utf8);
  }

  static generateKey(): string {
    return crypto.lib.WordArray.random(256 / 8).toString();
  }
}

// Security headers
export function getSecurityHeaders(): Record<string, string> {
  return {
    'X-Frame-Options': 'DENY',
    'X-Content-Type-Options': 'nosniff',
    'X-XSS-Protection': '1; mode=block',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Content-Security-Policy': generateCSP(),
    'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
    'Permissions-Policy': 'geolocation=(), microphone=(), camera=()'
  };
}

export default {
  generateSecureToken,
  hashPassword,
  verifyPassword,
  createToken,
  verifyToken,
  sanitizeHtml,
  escapeHtml,
  CSRFProtection,
  RateLimiter,
  isValidEmail,
  isStrongPassword,
  escapeSql,
  validateFileUpload,
  SessionManager,
  Encryption,
  getSecurityHeaders
};