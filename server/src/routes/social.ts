import { Router } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';
import { AppError } from '../middleware/errorHandler';
import { db } from '../db/init';
import { v4 as uuidv4 } from 'crypto';
import {
  initiateInstagramAuth,
  handleInstagramCallback,
  getInstagramProfile,
} from '../services/social/instagram';
import {
  initiateFacebookAuth,
  handleFacebookCallback,
  getFacebookProfile,
} from '../services/social/facebook';
import {
  initiateTwitterAuth,
  handleTwitterCallback,
  getTwitterProfile,
} from '../services/social/twitter';
import {
  initiateLinkedInAuth,
  handleLinkedInCallback,
  getLinkedInProfile,
} from '../services/social/linkedin';
import {
  initiateYouTubeAuth,
  handleYouTubeCallback,
  getYouTubeProfile,
} from '../services/social/youtube';

const router = Router();

// Get all connected social accounts
router.get('/accounts', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const accounts = db
      .prepare(`
        SELECT id, platform, account_name, username, account_type, account_id,
               followers, profile_picture, last_sync, is_active, created_at
        FROM social_accounts
        WHERE user_id = ? AND is_active = 1
        ORDER BY created_at DESC
      `)
      .all(req.userId);

    res.json({
      status: 'success',
      data: { accounts },
    });
  } catch (error) {
    next(error);
  }
});

// Instagram OAuth flow
router.get('/instagram/auth', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const authUrl = initiateInstagramAuth(req.userId!);
    res.json({
      status: 'success',
      data: { authUrl },
    });
  } catch (error) {
    next(error);
  }
});

router.get('/instagram/callback', async (req, res, next) => {
  try {
    const { code, state } = req.query;

    if (!code || !state) {
      throw new AppError('Missing authorization code or state', 400);
    }

    const { userId, tokens } = await handleInstagramCallback(
      code as string,
      state as string
    );

    // Get Instagram profile
    const profile = await getInstagramProfile(tokens.access_token);

    // Save account to database
    const accountId = uuidv4();
    const now = Date.now();

    db.prepare(`
      INSERT OR REPLACE INTO social_accounts (
        id, user_id, platform, account_name, username, account_type,
        access_token, refresh_token, token_expires_at, account_id,
        followers, profile_picture, last_sync, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      accountId,
      userId,
      'instagram',
      profile.name,
      profile.username,
      profile.account_type || 'business',
      tokens.access_token,
      tokens.refresh_token || null,
      tokens.expires_at || null,
      profile.id,
      profile.followers_count || 0,
      profile.profile_picture_url || null,
      now,
      now
    );

    // Redirect to frontend with success
    const redirectUrl = `${process.env.CLIENT_URL}/settings?social=connected&platform=instagram`;
    res.redirect(redirectUrl);
  } catch (error) {
    const redirectUrl = `${process.env.CLIENT_URL}/settings?social=error&platform=instagram`;
    res.redirect(redirectUrl);
  }
});

// Facebook OAuth flow
router.get('/facebook/auth', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const authUrl = initiateFacebookAuth(req.userId!);
    res.json({
      status: 'success',
      data: { authUrl },
    });
  } catch (error) {
    next(error);
  }
});

router.get('/facebook/callback', async (req, res, next) => {
  try {
    const { code, state } = req.query;

    if (!code || !state) {
      throw new AppError('Missing authorization code or state', 400);
    }

    const { userId, tokens } = await handleFacebookCallback(
      code as string,
      state as string
    );

    const profile = await getFacebookProfile(tokens.access_token);

    const accountId = uuidv4();
    const now = Date.now();

    db.prepare(`
      INSERT OR REPLACE INTO social_accounts (
        id, user_id, platform, account_name, username, account_type,
        access_token, refresh_token, token_expires_at, account_id,
        followers, profile_picture, last_sync, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      accountId,
      userId,
      'facebook',
      profile.name,
      profile.username || profile.name,
      'personal',
      tokens.access_token,
      null,
      tokens.expires_at || null,
      profile.id,
      0,
      profile.picture?.data?.url || null,
      now,
      now
    );

    const redirectUrl = `${process.env.CLIENT_URL}/settings?social=connected&platform=facebook`;
    res.redirect(redirectUrl);
  } catch (error) {
    const redirectUrl = `${process.env.CLIENT_URL}/settings?social=error&platform=facebook`;
    res.redirect(redirectUrl);
  }
});

// Twitter OAuth flow
router.get('/twitter/auth', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const authUrl = initiateTwitterAuth(req.userId!);
    res.json({
      status: 'success',
      data: { authUrl },
    });
  } catch (error) {
    next(error);
  }
});

router.get('/twitter/callback', async (req, res, next) => {
  try {
    const { code, state } = req.query;

    if (!code || !state) {
      throw new AppError('Missing authorization code or state', 400);
    }

    const { userId, tokens } = await handleTwitterCallback(
      code as string,
      state as string
    );

    const profile = await getTwitterProfile(tokens.access_token);

    const accountId = uuidv4();
    const now = Date.now();

    db.prepare(`
      INSERT OR REPLACE INTO social_accounts (
        id, user_id, platform, account_name, username, account_type,
        access_token, refresh_token, token_expires_at, account_id,
        followers, profile_picture, last_sync, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      accountId,
      userId,
      'twitter',
      profile.name,
      profile.username,
      'personal',
      tokens.access_token,
      tokens.refresh_token || null,
      tokens.expires_at || null,
      profile.id,
      profile.public_metrics?.followers_count || 0,
      profile.profile_image_url || null,
      now,
      now
    );

    const redirectUrl = `${process.env.CLIENT_URL}/settings?social=connected&platform=twitter`;
    res.redirect(redirectUrl);
  } catch (error) {
    const redirectUrl = `${process.env.CLIENT_URL}/settings?social=error&platform=twitter`;
    res.redirect(redirectUrl);
  }
});

// LinkedIn OAuth flow
router.get('/linkedin/auth', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const authUrl = initiateLinkedInAuth(req.userId!);
    res.json({
      status: 'success',
      data: { authUrl },
    });
  } catch (error) {
    next(error);
  }
});

router.get('/linkedin/callback', async (req, res, next) => {
  try {
    const { code, state } = req.query;

    if (!code || !state) {
      throw new AppError('Missing authorization code or state', 400);
    }

    const { userId, tokens } = await handleLinkedInCallback(
      code as string,
      state as string
    );

    const profile = await getLinkedInProfile(tokens.access_token);

    const accountId = uuidv4();
    const now = Date.now();

    db.prepare(`
      INSERT OR REPLACE INTO social_accounts (
        id, user_id, platform, account_name, username, account_type,
        access_token, refresh_token, token_expires_at, account_id,
        followers, profile_picture, last_sync, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      accountId,
      userId,
      'linkedin',
      `${profile.localizedFirstName} ${profile.localizedLastName}`,
      profile.vanityName || profile.id,
      'personal',
      tokens.access_token,
      tokens.refresh_token || null,
      tokens.expires_at || null,
      profile.id,
      0,
      profile.profilePicture || null,
      now,
      now
    );

    const redirectUrl = `${process.env.CLIENT_URL}/settings?social=connected&platform=linkedin`;
    res.redirect(redirectUrl);
  } catch (error) {
    const redirectUrl = `${process.env.CLIENT_URL}/settings?social=error&platform=linkedin`;
    res.redirect(redirectUrl);
  }
});

// YouTube OAuth flow
router.get('/youtube/auth', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const authUrl = initiateYouTubeAuth(req.userId!);
    res.json({
      status: 'success',
      data: { authUrl },
    });
  } catch (error) {
    next(error);
  }
});

router.get('/youtube/callback', async (req, res, next) => {
  try {
    const { code, state } = req.query;

    if (!code || !state) {
      throw new AppError('Missing authorization code or state', 400);
    }

    const { userId, tokens } = await handleYouTubeCallback(
      code as string,
      state as string
    );

    const profile = await getYouTubeProfile(tokens.access_token);

    const accountId = uuidv4();
    const now = Date.now();

    db.prepare(`
      INSERT OR REPLACE INTO social_accounts (
        id, user_id, platform, account_name, username, account_type,
        access_token, refresh_token, token_expires_at, account_id,
        followers, profile_picture, last_sync, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      accountId,
      userId,
      'youtube',
      profile.snippet.title,
      profile.snippet.customUrl || profile.id,
      'creator',
      tokens.access_token,
      tokens.refresh_token || null,
      tokens.expires_at || null,
      profile.id,
      profile.statistics?.subscriberCount || 0,
      profile.snippet.thumbnails?.default?.url || null,
      now,
      now
    );

    const redirectUrl = `${process.env.CLIENT_URL}/settings?social=connected&platform=youtube`;
    res.redirect(redirectUrl);
  } catch (error) {
    const redirectUrl = `${process.env.CLIENT_URL}/settings?social=error&platform=youtube`;
    res.redirect(redirectUrl);
  }
});

// Disconnect account
router.delete('/accounts/:accountId', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { accountId } = req.params;

    const result = db
      .prepare('DELETE FROM social_accounts WHERE id = ? AND user_id = ?')
      .run(accountId, req.userId);

    if (result.changes === 0) {
      throw new AppError('Account not found', 404);
    }

    res.json({
      status: 'success',
      message: 'Account disconnected successfully',
    });
  } catch (error) {
    next(error);
  }
});

// Refresh account data
router.post('/accounts/:accountId/refresh', authenticate, async (req: AuthRequest, res, next) => {
  try {
    const { accountId } = req.params;

    const account: any = db
      .prepare('SELECT * FROM social_accounts WHERE id = ? AND user_id = ?')
      .get(accountId, req.userId);

    if (!account) {
      throw new AppError('Account not found', 404);
    }

    let profile: any;
    switch (account.platform) {
      case 'instagram':
        profile = await getInstagramProfile(account.access_token);
        break;
      case 'facebook':
        profile = await getFacebookProfile(account.access_token);
        break;
      case 'twitter':
        profile = await getTwitterProfile(account.access_token);
        break;
      case 'linkedin':
        profile = await getLinkedInProfile(account.access_token);
        break;
      case 'youtube':
        profile = await getYouTubeProfile(account.access_token);
        break;
      default:
        throw new AppError('Unsupported platform', 400);
    }

    // Update account data
    const now = Date.now();
    db.prepare(`
      UPDATE social_accounts
      SET followers = ?, profile_picture = ?, last_sync = ?
      WHERE id = ?
    `).run(
      profile.followers_count || profile.statistics?.subscriberCount || 0,
      profile.profile_picture_url || profile.profilePicture || profile.snippet?.thumbnails?.default?.url || null,
      now,
      accountId
    );

    res.json({
      status: 'success',
      message: 'Account refreshed successfully',
    });
  } catch (error) {
    next(error);
  }
});

export default router;