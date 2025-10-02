// Validation utilities with TypeScript type guards and error handling

import { z } from 'zod';

// Email validation
export const emailSchema = z.string().email('Ogiltig e-postadress');

// Password validation
export const passwordSchema = z
  .string()
  .min(8, 'Lösenordet måste vara minst 8 tecken')
  .regex(/[A-Z]/, 'Lösenordet måste innehålla minst en stor bokstav')
  .regex(/[a-z]/, 'Lösenordet måste innehålla minst en liten bokstav')
  .regex(/[0-9]/, 'Lösenordet måste innehålla minst en siffra')
  .regex(/[^A-Za-z0-9]/, 'Lösenordet måste innehålla minst ett specialtecken');

// Username validation
export const usernameSchema = z
  .string()
  .min(3, 'Användarnamnet måste vara minst 3 tecken')
  .max(30, 'Användarnamnet får inte vara längre än 30 tecken')
  .regex(/^[a-zA-Z0-9_-]+$/, 'Användarnamnet får endast innehålla bokstäver, siffror, - och _');

// URL validation
export const urlSchema = z.string().url('Ogiltig URL');

// Date validation
export const dateSchema = z.string().datetime('Ogiltigt datumformat');

// Hex color validation
export const hexColorSchema = z
  .string()
  .regex(/^#[0-9A-Fa-f]{6}$/, 'Ogiltig hexfärg');

// File validation
export const imageFileSchema = z.object({
  name: z.string(),
  size: z.number().max(10 * 1024 * 1024, 'Bilden får inte vara större än 10MB'),
  type: z.string().regex(/^image\/(jpeg|jpg|png|gif|webp|svg\+xml)$/i, 'Ogiltig bildformat')
});

export const videoFileSchema = z.object({
  name: z.string(),
  size: z.number().max(100 * 1024 * 1024, 'Videon får inte vara större än 100MB'),
  type: z.string().regex(/^video\/(mp4|webm|ogg|quicktime)$/i, 'Ogiltig videoformat')
});

// Social media content validation
export const socialMediaPostSchema = z.object({
  title: z.string().min(1, 'Titel krävs').max(100, 'Titeln får inte vara längre än 100 tecken'),
  content: z.string().min(1, 'Innehåll krävs'),
  platforms: z.array(z.string()).min(1, 'Välj minst en plattform'),
  scheduledDate: z.string().datetime().optional(),
  hashtags: z.array(z.string()).max(30, 'Max 30 hashtags tillåtna').optional(),
  mentions: z.array(z.string()).optional()
});

// Platform-specific validation
export const platformValidation = {
  instagram: {
    maxCharacters: 2200,
    maxHashtags: 30,
    maxMentions: 20,
    aspectRatios: ['1:1', '4:5', '16:9'],
    maxImageSize: 30 * 1024 * 1024, // 30MB
    maxVideoSize: 100 * 1024 * 1024, // 100MB
    maxVideoDuration: 60 // seconds for posts, 90 for reels
  },
  facebook: {
    maxCharacters: 63206,
    maxHashtags: 0, // No hashtag limit but not commonly used
    maxMentions: 50,
    aspectRatios: ['1:1', '16:9', '9:16'],
    maxImageSize: 10 * 1024 * 1024, // 10MB
    maxVideoSize: 4 * 1024 * 1024 * 1024, // 4GB
    maxVideoDuration: 240 * 60 // 240 minutes
  },
  twitter: {
    maxCharacters: 280,
    maxHashtags: 10, // Recommended limit
    maxMentions: 10,
    aspectRatios: ['16:9', '1:1'],
    maxImageSize: 5 * 1024 * 1024, // 5MB
    maxVideoSize: 512 * 1024 * 1024, // 512MB
    maxVideoDuration: 140 // 2 minutes 20 seconds
  },
  linkedin: {
    maxCharacters: 3000,
    maxHashtags: 5, // Recommended limit
    maxMentions: 20,
    aspectRatios: ['1.91:1', '1:1'],
    maxImageSize: 10 * 1024 * 1024, // 10MB
    maxVideoSize: 5 * 1024 * 1024 * 1024, // 5GB
    maxVideoDuration: 10 * 60 // 10 minutes
  },
  tiktok: {
    maxCharacters: 2200,
    maxHashtags: 100,
    maxMentions: 10,
    aspectRatios: ['9:16'],
    maxVideoSize: 287 * 1024 * 1024, // 287MB
    maxVideoDuration: 10 * 60 // 10 minutes
  }
};

// Validation functions
export function validateEmail(email: string): boolean {
  try {
    emailSchema.parse(email);
    return true;
  } catch {
    return false;
  }
}

export function validatePassword(password: string): { valid: boolean; errors?: string[] } {
  try {
    passwordSchema.parse(password);
    return { valid: true };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        valid: false,
        errors: error.errors.map(e => e.message)
      };
    }
    return { valid: false, errors: ['Okänt fel'] };
  }
}

export function validateSocialPost(post: any, platform: keyof typeof platformValidation): {
  valid: boolean;
  errors?: string[]
} {
  const errors: string[] = [];
  const limits = platformValidation[platform];

  // Check character limit
  if (post.content && post.content.length > limits.maxCharacters) {
    errors.push(`Innehållet överskrider maxgränsen på ${limits.maxCharacters} tecken för ${platform}`);
  }

  // Check hashtag limit
  if (post.hashtags && limits.maxHashtags > 0 && post.hashtags.length > limits.maxHashtags) {
    errors.push(`För många hashtags. Max ${limits.maxHashtags} tillåtna för ${platform}`);
  }

  // Check mention limit
  if (post.mentions && post.mentions.length > limits.maxMentions) {
    errors.push(`För många mentions. Max ${limits.maxMentions} tillåtna för ${platform}`);
  }

  return {
    valid: errors.length === 0,
    errors: errors.length > 0 ? errors : undefined
  };
}

// File validation
export function validateImageFile(file: File): { valid: boolean; error?: string } {
  try {
    imageFileSchema.parse({
      name: file.name,
      size: file.size,
      type: file.type
    });
    return { valid: true };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        valid: false,
        error: error.errors[0].message
      };
    }
    return { valid: false, error: 'Okänt fel vid filvalidering' };
  }
}

export function validateVideoFile(file: File): { valid: boolean; error?: string } {
  try {
    videoFileSchema.parse({
      name: file.name,
      size: file.size,
      type: file.type
    });
    return { valid: true };
  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        valid: false,
        error: error.errors[0].message
      };
    }
    return { valid: false, error: 'Okänt fel vid filvalidering' };
  }
}

// Sanitization functions
export function sanitizeHtml(html: string): string {
  // Basic HTML sanitization - in production use a library like DOMPurify
  return html
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '')
    .replace(/on\w+="[^"]*"/gi, '')
    .replace(/javascript:/gi, '');
}

export function sanitizeFilename(filename: string): string {
  return filename
    .replace(/[^a-z0-9.\-_]/gi, '_')
    .replace(/\.+/g, '.')
    .replace(/^\.+|\.+$/g, '');
}

// Type guards
export function isValidDate(date: any): date is Date {
  return date instanceof Date && !isNaN(date.getTime());
}

export function isValidUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

export function isValidHexColor(color: string): boolean {
  return /^#[0-9A-Fa-f]{6}$/.test(color);
}

// Form validation helper
export class FormValidator {
  private errors: Map<string, string[]> = new Map();

  addError(field: string, message: string): void {
    const existing = this.errors.get(field) || [];
    existing.push(message);
    this.errors.set(field, existing);
  }

  clearErrors(field?: string): void {
    if (field) {
      this.errors.delete(field);
    } else {
      this.errors.clear();
    }
  }

  getErrors(field?: string): string[] {
    if (field) {
      return this.errors.get(field) || [];
    }
    return Array.from(this.errors.values()).flat();
  }

  hasErrors(field?: string): boolean {
    if (field) {
      return this.errors.has(field);
    }
    return this.errors.size > 0;
  }

  validate(field: string, value: any, schema: z.ZodSchema): boolean {
    this.clearErrors(field);
    try {
      schema.parse(value);
      return true;
    } catch (error) {
      if (error instanceof z.ZodError) {
        error.errors.forEach(e => {
          this.addError(field, e.message);
        });
      }
      return false;
    }
  }
}

// Rate limiting
export class RateLimiter {
  private attempts: Map<string, number[]> = new Map();

  constructor(
    private maxAttempts: number = 5,
    private windowMs: number = 60000 // 1 minute
  ) {}

  isAllowed(key: string): boolean {
    const now = Date.now();
    const attempts = this.attempts.get(key) || [];

    // Remove old attempts outside the window
    const validAttempts = attempts.filter(time => now - time < this.windowMs);

    if (validAttempts.length >= this.maxAttempts) {
      return false;
    }

    validAttempts.push(now);
    this.attempts.set(key, validAttempts);
    return true;
  }

  reset(key: string): void {
    this.attempts.delete(key);
  }

  getRemaining(key: string): number {
    const attempts = this.attempts.get(key) || [];
    const now = Date.now();
    const validAttempts = attempts.filter(time => now - time < this.windowMs);
    return Math.max(0, this.maxAttempts - validAttempts.length);
  }
}

// Input sanitization
export function sanitizeInput(input: string, options?: {
  maxLength?: number;
  allowedChars?: RegExp;
  trim?: boolean;
}): string {
  let sanitized = input;

  // Remove null bytes
  sanitized = sanitized.replace(/\0/g, '');

  // Trim if requested
  if (options?.trim !== false) {
    sanitized = sanitized.trim();
  }

  // Apply character filter
  if (options?.allowedChars) {
    sanitized = sanitized.split('').filter(char =>
      options.allowedChars!.test(char)
    ).join('');
  }

  // Apply max length
  if (options?.maxLength) {
    sanitized = sanitized.slice(0, options.maxLength);
  }

  return sanitized;
}

export default {
  email: emailSchema,
  password: passwordSchema,
  username: usernameSchema,
  url: urlSchema,
  date: dateSchema,
  hexColor: hexColorSchema,
  socialMediaPost: socialMediaPostSchema,
  imageFile: imageFileSchema,
  videoFile: videoFileSchema
};