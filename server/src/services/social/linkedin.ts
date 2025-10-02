import axios from 'axios';
import { AppError } from '../../middleware/errorHandler';

const CLIENT_ID = process.env.LINKEDIN_CLIENT_ID;
const CLIENT_SECRET = process.env.LINKEDIN_CLIENT_SECRET;
const REDIRECT_URI = process.env.LINKEDIN_REDIRECT_URI;

const authStates = new Map<string, string>();

export const initiateLinkedInAuth = (userId: string): string => {
  if (!CLIENT_ID || !REDIRECT_URI) {
    throw new AppError('LinkedIn OAuth not configured', 500);
  }

  const state = `${userId}_${Date.now()}_${Math.random().toString(36).substring(7)}`;
  authStates.set(state, userId);
  setTimeout(() => authStates.delete(state), 600000);

  const params = new URLSearchParams({
    response_type: 'code',
    client_id: CLIENT_ID,
    redirect_uri: REDIRECT_URI,
    scope: 'w_member_social r_liteprofile',
    state,
  });

  return `https://www.linkedin.com/oauth/v2/authorization?${params.toString()}`;
};

export const handleLinkedInCallback = async (code: string, state: string) => {
  const userId = authStates.get(state);
  if (!userId) throw new AppError('Invalid state parameter', 400);
  authStates.delete(state);

  try {
    const tokenResponse = await axios.post(
      'https://www.linkedin.com/oauth/v2/accessToken',
      new URLSearchParams({
        grant_type: 'authorization_code',
        code,
        redirect_uri: REDIRECT_URI!,
        client_id: CLIENT_ID!,
        client_secret: CLIENT_SECRET!,
      }),
      { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
    );

    return {
      userId,
      tokens: {
        access_token: tokenResponse.data.access_token,
        expires_at: Date.now() + tokenResponse.data.expires_in * 1000,
      },
    };
  } catch (error: any) {
    console.error('LinkedIn OAuth error:', error.response?.data || error.message);
    throw new AppError('Failed to authenticate with LinkedIn', 500);
  }
};

export const getLinkedInProfile = async (accessToken: string) => {
  const response = await axios.get('https://api.linkedin.com/v2/me', {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  return response.data;
};

export const publishLinkedInPost = async (accessToken: string, personId: string, text: string) => {
  try {
    const response = await axios.post(
      'https://api.linkedin.com/v2/ugcPosts',
      {
        author: `urn:li:person:${personId}`,
        lifecycleState: 'PUBLISHED',
        specificContent: {
          'com.linkedin.ugc.ShareContent': {
            shareCommentary: { text },
            shareMediaCategory: 'NONE',
          },
        },
        visibility: {
          'com.linkedin.ugc.MemberNetworkVisibility': 'PUBLIC',
        },
      },
      { headers: { Authorization: `Bearer ${accessToken}` } }
    );

    return { id: response.data.id, success: true };
  } catch (error: any) {
    console.error('Failed to publish LinkedIn post:', error.response?.data || error.message);
    throw new AppError('Failed to publish LinkedIn post', 500);
  }
};