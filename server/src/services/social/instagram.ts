import axios from 'axios';
import { AppError } from '../../middleware/errorHandler';

const CLIENT_ID = process.env.INSTAGRAM_APP_ID;
const CLIENT_SECRET = process.env.INSTAGRAM_APP_SECRET;
const REDIRECT_URI = process.env.INSTAGRAM_REDIRECT_URI;

// State storage for OAuth (in production, use Redis or database)
const authStates = new Map<string, string>();

export const initiateInstagramAuth = (userId: string): string => {
  if (!CLIENT_ID || !REDIRECT_URI) {
    throw new AppError('Instagram OAuth not configured', 500);
  }

  const state = `${userId}_${Date.now()}_${Math.random().toString(36).substring(7)}`;
  authStates.set(state, userId);

  // Clean up old states after 10 minutes
  setTimeout(() => authStates.delete(state), 600000);

  const params = new URLSearchParams({
    client_id: CLIENT_ID,
    redirect_uri: REDIRECT_URI,
    scope: 'instagram_basic,instagram_content_publish,pages_read_engagement',
    response_type: 'code',
    state,
  });

  return `https://api.instagram.com/oauth/authorize?${params.toString()}`;
};

export const handleInstagramCallback = async (
  code: string,
  state: string
): Promise<{ userId: string; tokens: any }> => {
  const userId = authStates.get(state);
  if (!userId) {
    throw new AppError('Invalid state parameter', 400);
  }

  authStates.delete(state);

  try {
    // Exchange code for access token
    const tokenResponse = await axios.post(
      'https://api.instagram.com/oauth/access_token',
      new URLSearchParams({
        client_id: CLIENT_ID!,
        client_secret: CLIENT_SECRET!,
        grant_type: 'authorization_code',
        redirect_uri: REDIRECT_URI!,
        code,
      }),
      {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      }
    );

    const { access_token, user_id } = tokenResponse.data;

    // Exchange short-lived token for long-lived token
    const longLivedTokenResponse = await axios.get(
      `https://graph.instagram.com/access_token`,
      {
        params: {
          grant_type: 'ig_exchange_token',
          client_secret: CLIENT_SECRET,
          access_token,
        },
      }
    );

    const longLivedToken = longLivedTokenResponse.data.access_token;
    const expiresIn = longLivedTokenResponse.data.expires_in;

    return {
      userId,
      tokens: {
        access_token: longLivedToken,
        expires_at: Date.now() + expiresIn * 1000,
        user_id,
      },
    };
  } catch (error: any) {
    console.error('Instagram OAuth error:', error.response?.data || error.message);
    throw new AppError('Failed to authenticate with Instagram', 500);
  }
};

export const getInstagramProfile = async (accessToken: string) => {
  try {
    const response = await axios.get(
      `https://graph.instagram.com/me`,
      {
        params: {
          fields: 'id,username,account_type,media_count,followers_count,follows_count',
          access_token: accessToken,
        },
      }
    );

    return {
      id: response.data.id,
      username: response.data.username,
      name: response.data.username,
      account_type: response.data.account_type,
      followers_count: response.data.followers_count,
      media_count: response.data.media_count,
      profile_picture_url: null, // Not available in basic API
    };
  } catch (error: any) {
    console.error('Failed to get Instagram profile:', error.response?.data || error.message);
    throw new AppError('Failed to fetch Instagram profile', 500);
  }
};

export const publishInstagramPost = async (
  accessToken: string,
  userId: string,
  mediaUrl: string,
  caption: string
) => {
  try {
    // Create media container
    const containerResponse = await axios.post(
      `https://graph.instagram.com/${userId}/media`,
      {
        image_url: mediaUrl,
        caption,
        access_token: accessToken,
      }
    );

    const creationId = containerResponse.data.id;

    // Publish media
    const publishResponse = await axios.post(
      `https://graph.instagram.com/${userId}/media_publish`,
      {
        creation_id: creationId,
        access_token: accessToken,
      }
    );

    return {
      id: publishResponse.data.id,
      success: true,
    };
  } catch (error: any) {
    console.error('Failed to publish Instagram post:', error.response?.data || error.message);
    throw new AppError('Failed to publish Instagram post', 500);
  }
};

export const refreshInstagramToken = async (accessToken: string) => {
  try {
    const response = await axios.get(
      'https://graph.instagram.com/refresh_access_token',
      {
        params: {
          grant_type: 'ig_refresh_token',
          access_token: accessToken,
        },
      }
    );

    return {
      access_token: response.data.access_token,
      expires_at: Date.now() + response.data.expires_in * 1000,
    };
  } catch (error: any) {
    console.error('Failed to refresh Instagram token:', error.response?.data || error.message);
    throw new AppError('Failed to refresh Instagram token', 500);
  }
};