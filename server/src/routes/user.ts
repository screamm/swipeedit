import { Router } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';
import { db } from '../db/init';
import { AppError } from '../middleware/errorHandler';

const router = Router();

// Get current user profile
router.get('/profile', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const user = db
      .prepare('SELECT id, email, name, avatar, subscription, storage_used, storage_total, created_at FROM users WHERE id = ?')
      .get(req.userId);

    if (!user) {
      throw new AppError('User not found', 404);
    }

    res.json({
      status: 'success',
      data: { user },
    });
  } catch (error) {
    next(error);
  }
});

// Update user profile
router.patch('/profile', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { name, avatar } = req.body;
    const updates: string[] = [];
    const values: any[] = [];

    if (name !== undefined) {
      updates.push('name = ?');
      values.push(name);
    }

    if (avatar !== undefined) {
      updates.push('avatar = ?');
      values.push(avatar);
    }

    if (updates.length === 0) {
      throw new AppError('No updates provided', 400);
    }

    updates.push('updated_at = ?');
    values.push(Date.now());
    values.push(req.userId);

    db.prepare(`
      UPDATE users
      SET ${updates.join(', ')}
      WHERE id = ?
    `).run(...values);

    const user = db
      .prepare('SELECT id, email, name, avatar, subscription, storage_used, storage_total FROM users WHERE id = ?')
      .get(req.userId);

    res.json({
      status: 'success',
      data: { user },
    });
  } catch (error) {
    next(error);
  }
});

// Get user settings
router.get('/settings', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const settings = db
      .prepare('SELECT * FROM user_settings WHERE user_id = ?')
      .get(req.userId);

    if (!settings) {
      // Create default settings if they don't exist
      const now = Date.now();
      db.prepare(`
        INSERT INTO user_settings (user_id, created_at, updated_at)
        VALUES (?, ?, ?)
      `).run(req.userId, now, now);

      const newSettings = db
        .prepare('SELECT * FROM user_settings WHERE user_id = ?')
        .get(req.userId);

      return res.json({
        status: 'success',
        data: { settings: newSettings },
      });
    }

    res.json({
      status: 'success',
      data: { settings },
    });
  } catch (error) {
    next(error);
  }
});

// Update user settings
router.patch('/settings', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const allowedFields = [
      'sidebar_open',
      'theme',
      'notifications_enabled',
      'auto_save',
      'default_privacy',
      'timezone',
      'language',
    ];

    const updates: string[] = [];
    const values: any[] = [];

    for (const [key, value] of Object.entries(req.body)) {
      if (allowedFields.includes(key)) {
        updates.push(`${key} = ?`);
        values.push(value);
      }
    }

    if (updates.length === 0) {
      throw new AppError('No valid updates provided', 400);
    }

    updates.push('updated_at = ?');
    values.push(Date.now());
    values.push(req.userId);

    db.prepare(`
      UPDATE user_settings
      SET ${updates.join(', ')}
      WHERE user_id = ?
    `).run(...values);

    const settings = db
      .prepare('SELECT * FROM user_settings WHERE user_id = ?')
      .get(req.userId);

    res.json({
      status: 'success',
      data: { settings },
    });
  } catch (error) {
    next(error);
  }
});

export default router;