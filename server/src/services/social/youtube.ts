import axios from 'axios';
import { AppError } from '../../middleware/errorHandler';

const CLIENT_ID = process.env.YOUTUBE_CLIENT_ID;
const CLIENT_SECRET = process.env.YOUTUBE_CLIENT_SECRET;
const REDIRECT_URI = process.env.YOUTUBE_REDIRECT_URI;

const authStates = new Map<string, string>();

export const initiateYouTubeAuth = (userId: string): string => {
  if (!CLIENT_ID || !REDIRECT_URI) {
    throw new AppError('YouTube OAuth not configured', 500);
  }

  const state = `${userId}_${Date.now()}_${Math.random().toString(36).substring(7)}`;
  authStates.set(state, userId);
  setTimeout(() => authStates.delete(state), 600000);

  const params = new URLSearchParams({
    client_id: CLIENT_ID,
    redirect_uri: REDIRECT_URI,
    response_type: 'code',
    scope: 'https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube.readonly',
    access_type: 'offline',
    state,
  });

  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
};

export const handleYouTubeCallback = async (code: string, state: string) => {
  const userId = authStates.get(state);
  if (!userId) throw new AppError('Invalid state parameter', 400);
  authStates.delete(state);

  try {
    const tokenResponse = await axios.post(
      'https://oauth2.googleapis.com/token',
      {
        code,
        client_id: CLIENT_ID,
        client_secret: CLIENT_SECRET,
        redirect_uri: REDIRECT_URI,
        grant_type: 'authorization_code',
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
    console.error('YouTube OAuth error:', error.response?.data || error.message);
    throw new AppError('Failed to authenticate with YouTube', 500);
  }
};

export const getYouTubeProfile = async (accessToken: string) => {
  const response = await axios.get(
    'https://www.googleapis.com/youtube/v3/channels',
    {
      params: {
        part: 'snippet,statistics',
        mine: true,
      },
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );

  return response.data.items[0];
};

export const uploadYouTubeVideo = async (
  accessToken: string,
  videoBuffer: Buffer,
  title: string,
  description: string
) => {
  try {
    // This is a simplified version. Full implementation requires multipart upload
    const response = await axios.post(
      'https://www.googleapis.com/upload/youtube/v3/videos',
      videoBuffer,
      {
        params: {
          part: 'snippet,status',
          uploadType: 'media',
        },
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'video/*',
        },
      }
    );

    return { id: response.data.id, success: true };
  } catch (error: any) {
    console.error('Failed to upload YouTube video:', error.response?.data || error.message);
    throw new AppError('Failed to upload YouTube video', 500);
  }
};