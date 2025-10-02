import { Router } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';
import { db } from '../db/init';
import { AppError } from '../middleware/errorHandler';

const router = Router();

// Get analytics overview
router.get('/overview', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { period = '30d' } = req.query;

    // Calculate period timestamps
    const now = Date.now();
    const periodMs = period === '7d' ? 7 * 24 * 60 * 60 * 1000 :
                     period === '30d' ? 30 * 24 * 60 * 60 * 1000 :
                     period === '90d' ? 90 * 24 * 60 * 60 * 1000 :
                     365 * 24 * 60 * 60 * 1000;
    const periodStart = now - periodMs;

    // Get social accounts
    const accounts: any[] = db
      .prepare(`
        SELECT platform, account_name, followers
        FROM social_accounts
        WHERE user_id = ? AND is_active = 1
      `)
      .all(req.userId);

    // Get posts stats
    const postsStats: any = db
      .prepare(`
        SELECT
          COUNT(*) as total_posts,
          SUM(CASE WHEN status = 'published' THEN 1 ELSE 0 END) as published_posts,
          SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) as pending_posts,
          SUM(CASE WHEN status = 'failed' THEN 1 ELSE 0 END) as failed_posts
        FROM posts
        WHERE user_id = ? AND created_at >= ?
      `)
      .get(req.userId, periodStart);

    // Calculate totals
    const totalFollowers = accounts.reduce((sum, acc) => sum + (acc.followers || 0), 0);

    // Mock engagement data (in production, fetch from social APIs)
    const platformData = accounts.map(account => ({
      platform: account.platform,
      followers: account.followers || 0,
      engagement: Math.random() * 5 + 1, // Mock engagement rate
      growthRate: Math.random() * 20 - 5, // Mock growth rate
    }));

    res.json({
      status: 'success',
      data: {
        period,
        overview: {
          totalFollowers,
          totalPosts: postsStats.total_posts || 0,
          publishedPosts: postsStats.published_posts || 0,
          pendingPosts: postsStats.pending_posts || 0,
          failedPosts: postsStats.failed_posts || 0,
        },
        platforms: platformData,
      },
    });
  } catch (error) {
    next(error);
  }
});

// Get platform-specific analytics
router.get('/platform/:platform', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { platform } = req.params;
    const { period = '30d' } = req.query;

    const account: any = db
      .prepare(`
        SELECT * FROM social_accounts
        WHERE user_id = ? AND platform = ? AND is_active = 1
      `)
      .get(req.userId, platform);

    if (!account) {
      throw new AppError('Platform not connected', 404);
    }

    // In production, fetch real analytics from social media APIs
    // For now, return mock data
    const mockAnalytics = {
      followers: account.followers || 0,
      engagement: Math.random() * 5 + 1,
      reach: Math.floor(Math.random() * 10000) + 1000,
      impressions: Math.floor(Math.random() * 20000) + 5000,
      likes: Math.floor(Math.random() * 1000) + 100,
      comments: Math.floor(Math.random() * 100) + 10,
      shares: Math.floor(Math.random() * 50) + 5,
      clickThroughRate: Math.random() * 4 + 1,
      growthRate: Math.random() * 20 - 5,
    };

    res.json({
      status: 'success',
      data: {
        platform,
        period,
        analytics: mockAnalytics,
      },
    });
  } catch (error) {
    next(error);
  }
});

// Get top performing posts
router.get('/top-posts', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { limit = 10 } = req.query;

    const posts = db
      .prepare(`
        SELECT id, title, content, platforms, published_date
        FROM posts
        WHERE user_id = ? AND status = 'published'
        ORDER BY published_date DESC
        LIMIT ?
      `)
      .all(req.userId, Number(limit));

    // In production, fetch engagement metrics from social APIs
    // For now, add mock engagement data
    const enrichedPosts = posts.map((post: any) => ({
      ...post,
      platforms: JSON.parse(post.platforms),
      engagement: Math.random() * 10 + 1,
      reach: Math.floor(Math.random() * 10000) + 1000,
      likes: Math.floor(Math.random() * 1000) + 100,
      comments: Math.floor(Math.random() * 100) + 10,
    }));

    res.json({
      status: 'success',
      data: { posts: enrichedPosts },
    });
  } catch (error) {
    next(error);
  }
});

export default router;