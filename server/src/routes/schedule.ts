import { Router } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';
import { db } from '../db/init';
import { AppError } from '../middleware/errorHandler';
import { v4 as uuidv4 } from 'crypto';

const router = Router();

// Get all scheduled posts
router.get('/posts', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { status } = req.query;

    let query = `
      SELECT id, title, content, platforms, scheduled_date, published_date,
             status, priority, retry_count, last_error, created_at, updated_at
      FROM posts
      WHERE user_id = ?
    `;

    const params: any[] = [req.userId];

    if (status && status !== 'all') {
      query += ' AND status = ?';
      params.push(status);
    }

    query += ' ORDER BY scheduled_date ASC';

    const posts: any[] = db.prepare(query).all(...params);

    // Parse JSON fields
    posts.forEach(post => {
      post.platforms = JSON.parse(post.platforms);
      if (post.media) post.media = JSON.parse(post.media);
      if (post.hashtags) post.hashtags = JSON.parse(post.hashtags);
      if (post.mentions) post.mentions = JSON.parse(post.mentions);
    });

    res.json({
      status: 'success',
      data: { posts },
    });
  } catch (error) {
    next(error);
  }
});

// Create scheduled post
router.post('/posts', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const {
      title,
      content,
      platforms,
      scheduled_date,
      priority,
      hashtags,
      mentions,
      media,
      project_id,
    } = req.body;

    if (!title || !content || !platforms || !scheduled_date) {
      throw new AppError('Missing required fields', 400);
    }

    const postId = uuidv4();
    const now = Date.now();

    db.prepare(`
      INSERT INTO posts (
        id, user_id, project_id, title, content, media, platforms,
        scheduled_date, status, priority, hashtags, mentions, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      postId,
      req.userId,
      project_id || null,
      title,
      content,
      media ? JSON.stringify(media) : null,
      JSON.stringify(platforms),
      scheduled_date,
      'pending',
      priority || 'medium',
      hashtags ? JSON.stringify(hashtags) : null,
      mentions ? JSON.stringify(mentions) : null,
      now,
      now
    );

    // Create platform-specific entries
    platforms.forEach((platform: any) => {
      const platformId = uuidv4();
      db.prepare(`
        INSERT INTO post_platforms (
          id, post_id, platform, status, created_at
        ) VALUES (?, ?, ?, ?, ?)
      `).run(platformId, postId, platform.type, 'pending', now);
    });

    const post = db
      .prepare('SELECT * FROM posts WHERE id = ?')
      .get(postId);

    res.status(201).json({
      status: 'success',
      data: { post },
    });
  } catch (error) {
    next(error);
  }
});

// Update scheduled post
router.patch('/posts/:id', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const allowedFields = [
      'title',
      'content',
      'platforms',
      'scheduled_date',
      'status',
      'priority',
      'hashtags',
      'mentions',
      'media',
    ];

    const updates: string[] = [];
    const values: any[] = [];

    for (const [key, value] of Object.entries(req.body)) {
      if (allowedFields.includes(key)) {
        updates.push(`${key} = ?`);
        if (['platforms', 'hashtags', 'mentions', 'media'].includes(key)) {
          values.push(typeof value === 'string' ? value : JSON.stringify(value));
        } else {
          values.push(value);
        }
      }
    }

    if (updates.length === 0) {
      throw new AppError('No valid updates provided', 400);
    }

    updates.push('updated_at = ?');
    values.push(Date.now());
    values.push(req.params.id);
    values.push(req.userId);

    const result = db.prepare(`
      UPDATE posts
      SET ${updates.join(', ')}
      WHERE id = ? AND user_id = ?
    `).run(...values);

    if (result.changes === 0) {
      throw new AppError('Post not found', 404);
    }

    const post = db
      .prepare('SELECT * FROM posts WHERE id = ?')
      .get(req.params.id);

    res.json({
      status: 'success',
      data: { post },
    });
  } catch (error) {
    next(error);
  }
});

// Delete scheduled post
router.delete('/posts/:id', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const result = db
      .prepare('DELETE FROM posts WHERE id = ? AND user_id = ?')
      .run(req.params.id, req.userId);

    if (result.changes === 0) {
      throw new AppError('Post not found', 404);
    }

    res.json({
      status: 'success',
      message: 'Post deleted successfully',
    });
  } catch (error) {
    next(error);
  }
});

// Retry failed post
router.post('/posts/:id/retry', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const post: any = db
      .prepare('SELECT * FROM posts WHERE id = ? AND user_id = ?')
      .get(req.params.id, req.userId);

    if (!post) {
      throw new AppError('Post not found', 404);
    }

    if (post.status !== 'failed') {
      throw new AppError('Only failed posts can be retried', 400);
    }

    db.prepare(`
      UPDATE posts
      SET status = 'pending', retry_count = retry_count + 1, updated_at = ?
      WHERE id = ?
    `).run(Date.now(), req.params.id);

    db.prepare(`
      UPDATE post_platforms
      SET status = 'pending', error_message = NULL
      WHERE post_id = ?
    `).run(req.params.id);

    res.json({
      status: 'success',
      message: 'Post queued for retry',
    });
  } catch (error) {
    next(error);
  }
});

export default router;