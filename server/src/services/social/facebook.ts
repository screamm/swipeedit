import axios from 'axios';
import { AppError } from '../../middleware/errorHandler';

const CLIENT_ID = process.env.FACEBOOK_APP_ID;
const CLIENT_SECRET = process.env.FACEBOOK_APP_SECRET;
const REDIRECT_URI = process.env.FACEBOOK_REDIRECT_URI;

const authStates = new Map<string, string>();

export const initiateFacebookAuth = (userId: string): string => {
  if (!CLIENT_ID || !REDIRECT_URI) {
    throw new AppError('Facebook OAuth not configured', 500);
  }

  const state = `${userId}_${Date.now()}_${Math.random().toString(36).substring(7)}`;
  authStates.set(state, userId);
  setTimeout(() => authStates.delete(state), 600000);

  const params = new URLSearchParams({
    client_id: CLIENT_ID,
    redirect_uri: REDIRECT_URI,
    scope: 'pages_manage_posts,pages_read_engagement,public_profile',
    response_type: 'code',
    state,
  });

  return `https://www.facebook.com/v18.0/dialog/oauth?${params.toString()}`;
};

export const handleFacebookCallback = async (code: string, state: string) => {
  const userId = authStates.get(state);
  if (!userId) throw new AppError('Invalid state parameter', 400);
  authStates.delete(state);

  try {
    const tokenResponse = await axios.get('https://graph.facebook.com/v18.0/oauth/access_token', {
      params: {
        client_id: CLIENT_ID,
        client_secret: CLIENT_SECRET,
        redirect_uri: REDIRECT_URI,
        code,
      },
    });

    return {
      userId,
      tokens: {
        access_token: tokenResponse.data.access_token,
        expires_at: Date.now() + (tokenResponse.data.expires_in || 5184000) * 1000,
      },
    };
  } catch (error: any) {
    console.error('Facebook OAuth error:', error.response?.data || error.message);
    throw new AppError('Failed to authenticate with Facebook', 500);
  }
};

export const getFacebookProfile = async (accessToken: string) => {
  const response = await axios.get('https://graph.facebook.com/me', {
    params: {
      fields: 'id,name,picture',
      access_token: accessToken,
    },
  });

  return response.data;
};

export const publishFacebookPost = async (accessToken: string, pageId: string, message: string, imageUrl?: string) => {
  try {
    const params: any = {
      message,
      access_token: accessToken,
    };

    if (imageUrl) {
      params.url = imageUrl;
    }

    const response = await axios.post(
      `https://graph.facebook.com/${pageId}/${imageUrl ? 'photos' : 'feed'}`,
      params
    );

    return { id: response.data.id, success: true };
  } catch (error: any) {
    console.error('Failed to publish Facebook post:', error.response?.data || error.message);
    throw new AppError('Failed to publish Facebook post', 500);
  }
};