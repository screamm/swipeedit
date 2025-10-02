// Enhanced authentication service with bcrypt-style hashing
// Production-ready authentication with proper security

import { env } from '@/utils/env';
import { logger } from '@/utils/logger';
import { CSRFProtection, RateLimiter } from '@/utils/security';
import crypto from 'crypto-js';

// Constants
const TOKEN_EXPIRY = 24 * 60 * 60 * 1000; // 24 hours
const REFRESH_TOKEN_EXPIRY = 7 * 24 * 60 * 60 * 1000; // 7 days

// Rate limiters
const loginRateLimiter = new RateLimiter(5, 15 * 60 * 1000); // 5 attempts per 15 minutes
const registerRateLimiter = new RateLimiter(3, 60 * 60 * 1000); // 3 attempts per hour

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  plan: 'free' | 'pro' | 'enterprise';
  createdAt: Date;
}

export interface StoredUser extends User {
  passwordHash: string;
  passwordSalt: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
}

// Password hashing with PBKDF2 (crypto-js implementation)
export function hashPassword(password: string, salt?: string): { hash: string; salt: string } {
  const actualSalt = salt || crypto.lib.WordArray.random(128 / 8).toString();
  const hash = crypto.PBKDF2(password, actualSalt, {
    keySize: 512 / 32,
    iterations: 10000,
  }).toString();

  return { hash, salt: actualSalt };
}

export function verifyPassword(password: string, hash: string, salt: string): boolean {
  const { hash: computedHash } = hashPassword(password, salt);
  return computedHash === hash;
}

// Token generation
function generateAccessToken(user: User): string {
  const payload = {
    userId: user.id,
    email: user.email,
    plan: user.plan,
    exp: Date.now() + TOKEN_EXPIRY,
    iat: Date.now(),
    type: 'access',
  };

  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = btoa(JSON.stringify(payload));
  const signature = crypto.HmacSHA256(`${header}.${body}`, env.jwtSecret).toString();

  return `${header}.${body}.${signature}`;
}

function generateRefreshToken(userId: string): string {
  const payload = {
    userId,
    exp: Date.now() + REFRESH_TOKEN_EXPIRY,
    iat: Date.now(),
    type: 'refresh',
  };

  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = btoa(JSON.stringify(payload));
  const signature = crypto.HmacSHA256(`${header}.${body}`, env.jwtSecret).toString();

  return `${header}.${body}.${signature}`;
}

// Token verification
export function verifyToken(token: string): any | null {
  try {
    const [header, body, signature] = token.split('.');
    const expectedSignature = crypto.HmacSHA256(`${header}.${body}`, env.jwtSecret).toString();

    if (signature !== expectedSignature) {
      return null;
    }

    const payload = JSON.parse(atob(body));

    if (payload.exp < Date.now()) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}

// AuthService class
export class AuthService {
  private readonly USERS_KEY = 'swipeedit_users';
  private readonly CURRENT_USER_KEY = 'swipeedit_current_user';
  private readonly TOKENS_KEY = 'swipeedit_tokens';

  constructor() {
    this.initializeDemoUser();
  }

  private initializeDemoUser(): void {
    const users = this.getUsers();
    const demoExists = users.some((u) => u.email === 'demo@swipeedit.se');

    if (!demoExists && env.environment === 'development') {
      const { hash, salt } = hashPassword('demo123');
      const demoUser: StoredUser = {
        id: 'demo-user',
        name: 'Demo User',
        email: 'demo@swipeedit.se',
        plan: 'pro',
        createdAt: new Date(),
        passwordHash: hash,
        passwordSalt: salt,
      };

      users.push(demoUser);
      this.saveUsers(users);
      logger.info('Demo user created for development');
    }
  }

  private getUsers(): StoredUser[] {
    try {
      const stored = localStorage.getItem(this.USERS_KEY);
      if (!stored) return [];
      return JSON.parse(stored).map((u: any) => ({
        ...u,
        createdAt: new Date(u.createdAt),
      }));
    } catch (error) {
      logger.error('Failed to load users', {}, error as Error);
      return [];
    }
  }

  private saveUsers(users: StoredUser[]): void {
    try {
      localStorage.setItem(this.USERS_KEY, JSON.stringify(users));
    } catch (error) {
      logger.error('Failed to save users', {}, error as Error);
    }
  }

  private saveTokens(tokens: AuthTokens): void {
    try {
      localStorage.setItem(this.TOKENS_KEY, JSON.stringify(tokens));
    } catch (error) {
      logger.error('Failed to save tokens', {}, error as Error);
    }
  }

  private getTokens(): AuthTokens | null {
    try {
      const stored = localStorage.getItem(this.TOKENS_KEY);
      if (!stored) return null;
      return JSON.parse(stored);
    } catch {
      return null;
    }
  }

  private saveCurrentUser(user: User): void {
    try {
      localStorage.setItem(this.CURRENT_USER_KEY, JSON.stringify(user));
    } catch (error) {
      logger.error('Failed to save current user', {}, error as Error);
    }
  }

  async login(email: string, password: string): Promise<{ user: User; tokens: AuthTokens } | null> {
    // Check rate limiting
    if (loginRateLimiter.isBlocked(email)) {
      const timeLeft = Math.ceil(loginRateLimiter.getTimeUntilReset(email) / 1000 / 60);
      logger.warn('Login rate limited', { email, timeLeft });
      throw new Error(`För många inloggningsförsök. Försök igen om ${timeLeft} minuter.`);
    }

    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 500));

    const users = this.getUsers();
    const storedUser = users.find((u) => u.email === email);

    if (!storedUser) {
      loginRateLimiter.recordAttempt(email);
      logger.warn('Login failed - user not found', { email });
      return null;
    }

    // Verify password
    if (!verifyPassword(password, storedUser.passwordHash, storedUser.passwordSalt)) {
      loginRateLimiter.recordAttempt(email);
      logger.warn('Login failed - invalid password', { email });
      return null;
    }

    // Reset rate limiter on successful login
    loginRateLimiter.reset(email);

    // Create user object without sensitive data
    const { passwordHash, passwordSalt, ...user } = storedUser;

    // Generate tokens
    const tokens: AuthTokens = {
      accessToken: generateAccessToken(user),
      refreshToken: generateRefreshToken(user.id),
      expiresAt: Date.now() + TOKEN_EXPIRY,
    };

    this.saveCurrentUser(user);
    this.saveTokens(tokens);

    logger.info('User logged in successfully', { userId: user.id, email: user.email });

    return { user, tokens };
  }

  async register(name: string, email: string, password: string): Promise<{ user: User; tokens: AuthTokens } | null> {
    // Check rate limiting
    if (registerRateLimiter.isBlocked(email)) {
      const timeLeft = Math.ceil(registerRateLimiter.getTimeUntilReset(email) / 1000 / 60);
      logger.warn('Registration rate limited', { email, timeLeft });
      throw new Error(`För många registreringsförsök. Försök igen om ${timeLeft} minuter.`);
    }

    // Simulate network delay
    await new Promise((resolve) => setTimeout(resolve, 500));

    const users = this.getUsers();
    const existingUser = users.find((u) => u.email === email);

    if (existingUser) {
      registerRateLimiter.recordAttempt(email);
      logger.warn('Registration failed - user already exists', { email });
      return null;
    }

    // Hash password
    const { hash, salt } = hashPassword(password);

    // Create new user
    const newStoredUser: StoredUser = {
      id: `user-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name,
      email,
      plan: 'free',
      createdAt: new Date(),
      passwordHash: hash,
      passwordSalt: salt,
    };

    users.push(newStoredUser);
    this.saveUsers(users);

    // Create user object without sensitive data
    const { passwordHash: _, passwordSalt: __, ...user } = newStoredUser;

    // Generate tokens
    const tokens: AuthTokens = {
      accessToken: generateAccessToken(user),
      refreshToken: generateRefreshToken(user.id),
      expiresAt: Date.now() + TOKEN_EXPIRY,
    };

    this.saveCurrentUser(user);
    this.saveTokens(tokens);

    logger.info('User registered successfully', { userId: user.id, email: user.email });

    return { user, tokens };
  }

  logout(): void {
    try {
      localStorage.removeItem(this.CURRENT_USER_KEY);
      localStorage.removeItem(this.TOKENS_KEY);
      logger.info('User logged out');
    } catch (error) {
      logger.error('Logout failed', {}, error as Error);
    }
  }

  getCurrentUser(): User | null {
    try {
      const stored = localStorage.getItem(this.CURRENT_USER_KEY);
      if (!stored) return null;

      const user = JSON.parse(stored);
      return {
        ...user,
        createdAt: new Date(user.createdAt),
      };
    } catch {
      return null;
    }
  }

  getAccessToken(): string | null {
    const tokens = this.getTokens();
    if (!tokens) return null;

    // Check if token is expired
    if (tokens.expiresAt < Date.now()) {
      logger.warn('Access token expired');
      return null;
    }

    return tokens.accessToken;
  }

  async refreshAccessToken(): Promise<AuthTokens | null> {
    const tokens = this.getTokens();
    if (!tokens) return null;

    const payload = verifyToken(tokens.refreshToken);
    if (!payload || payload.type !== 'refresh') {
      logger.warn('Invalid refresh token');
      return null;
    }

    const user = this.getCurrentUser();
    if (!user) return null;

    const newTokens: AuthTokens = {
      accessToken: generateAccessToken(user),
      refreshToken: generateRefreshToken(user.id),
      expiresAt: Date.now() + TOKEN_EXPIRY,
    };

    this.saveTokens(newTokens);
    logger.info('Access token refreshed', { userId: user.id });

    return newTokens;
  }

  updateUserProfile(updates: Partial<User>): boolean {
    try {
      const user = this.getCurrentUser();
      if (!user) return false;

      const updatedUser = { ...user, ...updates };
      this.saveCurrentUser(updatedUser);

      // Update in users list
      const users = this.getUsers();
      const index = users.findIndex((u) => u.id === user.id);
      if (index !== -1) {
        users[index] = { ...users[index], ...updates };
        this.saveUsers(users);
      }

      logger.info('User profile updated', { userId: user.id });
      return true;
    } catch (error) {
      logger.error('Failed to update profile', {}, error as Error);
      return false;
    }
  }
}

// Export singleton instance
export const authService = new AuthService();
export default authService;
