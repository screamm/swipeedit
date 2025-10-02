export interface SocialMediaPost {
  id: string;
  projectId?: string;
  title: string;
  content: string;
  media?: string[];
  platforms: SocialPlatform[];
  scheduledDate?: Date;
  publishedDate?: Date;
  status: 'draft' | 'scheduled' | 'published' | 'failed';
  hashtags?: string[];
  mentions?: string[];
  canvasData?: any;
}

export interface SocialPlatform {
  type: 'instagram' | 'facebook' | 'twitter' | 'linkedin' | 'tiktok' | 'youtube';
  accountName?: string;
  accountId?: string;
  selected: boolean;
  specifications?: {
    maxCharacters?: number;
    dimensions?: { width: number; height: number };
    aspectRatio?: string;
    duration?: number; // for video platforms
  };
}

export interface Project {
  id: string;
  title: string;
  thumbnail: string;
  createdAt: Date;
  updatedAt: Date;
  type: 'instagram-post' | 'instagram-story' | 'instagram-reel' | 'facebook-post' | 'twitter-post' | 'linkedin-post' | 'tiktok-video' | 'youtube-short' | 'youtube-thumbnail' | 'multi-platform';
  category?: string;
  tags?: string[];
  isFavorite?: boolean;
  data?: any;
  socialPost?: SocialMediaPost;
}

export interface Template {
  id: string;
  title: string;
  description?: string;
  thumbnail: string;
  category: TemplateCategory;
  tags: string[];
  isPremium?: boolean;
  dimensions?: {
    width: number;
    height: number;
  };
  previewImages?: string[];
}

export interface TemplateCategory {
  id: string;
  name: string;
  icon?: string;
  count?: number;
}

export interface CalendarEvent {
  id: string;
  title: string;
  date: Date;
  type: 'task' | 'deadline' | 'launch' | 'meeting' | 'reminder';
  color?: string;
  description?: string;
  allDay?: boolean;
  startTime?: string;
  endTime?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  subscription?: 'free' | 'pro' | 'enterprise';
  storage?: {
    used: number;
    total: number;
  };
}

export interface EditorState {
  canvas: any;
  selectedElement: any;
  history: any[];
  historyStep: number;
  zoom: number;
  isDirty: boolean;
}