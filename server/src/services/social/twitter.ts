import axios from 'axios';
import { AppError } from '../../middleware/errorHandler';

const CLIENT_ID = process.env.TWITTER_CLIENT_ID;
const CLIENT_SECRET = process.env.TWITTER_CLIENT_SECRET;
const REDIRECT_URI = process.env.TWITTER_REDIRECT_URI;

const authStates = new Map<string, string>();

export const initiateTwitterAuth = (userId: string): string => {
  if (!CLIENT_ID || !REDIRECT_URI) {
    throw new AppError('Twitter OAuth not configured', 500);
  }

  const state = `${userId}_${Date.now()}_${Math.random().toString(36).substring(7)}`;
  authStates.set(state, userId);
  setTimeout(() => authStates.delete(state), 600000);

  const codeChallenge = Buffer.from(Math.random().toString()).toString('base64url');

  const params = new URLSearchParams({
    response_type: 'code',
    client_id: CLIENT_ID,
    redirect_uri: REDIRECT_URI,
    scope: 'tweet.read tweet.write users.read offline.access',
    state,
    code_challenge: codeChallenge,
    code_challenge_method: 'plain',
  });

  return `https://twitter.com/i/oauth2/authorize?${params.toString()}`;
};

export const handleTwitterCallback = async (code: string, state: string) => {
  const userId = authStates.get(state);
  if (!userId) throw new AppError('Invalid state parameter', 400);
  authStates.delete(state);

  try {
    const tokenResponse = await axios.post(
      'https://api.twitter.com/2/oauth2/token',
      new URLSearchParams({
        code,
        grant_type: 'authorization_code',
        client_id: CLIENT_ID!,
        redirect_uri: REDIRECT_URI!,
        code_verifier: 'challenge',
      }),
      {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          Authorization: `Basic ${Buffer.from(`${CLIENT_ID}:${CLIENT_SECRET}`).toString('base64')}`,
        },
      }
    );

    return {
      userId,
      tokens: {
        access_token: tokenResponse.data.access_token,
        refresh_token: tokenResponse.data.refresh_token,
        expires_at: Date.now() + tokenResponse.data.expires_in * 1000,
      },
    };
  } catch (error: any) {
    console.error('Twitter OAuth error:', error.response?.data || error.message);
    throw new AppError('Failed to authenticate with Twitter', 500);
  }
};

export const getTwitterProfile = async (accessToken: string) => {
  const response = await axios.get('https://api.twitter.com/2/users/me', {
    params: {
      'user.fields': 'profile_image_url,public_metrics',
    },
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  return response.data.data;
};

export const publishTwitterPost = async (accessToken: string, text: string) => {
  try {
    const response = await axios.post(
      'https://api.twitter.com/2/tweets',
      { text },
      { headers: { Authorization: `Bearer ${accessToken}` } }
    );

    return { id: response.data.data.id, success: true };
  } catch (error: any) {
    console.error('Failed to publish Twitter post:', error.response?.data || error.message);
    throw new AppError('Failed to publish Twitter post', 500);
  }
};