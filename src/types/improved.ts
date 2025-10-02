// Improved TypeScript type definitions with strict typing and better organization

// Base types
export type UUID = string;
export type ISODateString = string;
export type HexColor = `#${string}`;
export type Percentage = number; // 0-100
export type Pixels = number;

// Enums for better type safety
export enum SocialPlatformType {
  Instagram = 'instagram',
  Facebook = 'facebook',
  Twitter = 'twitter',
  LinkedIn = 'linkedin',
  TikTok = 'tiktok',
  YouTube = 'youtube',
  Pinterest = 'pinterest'
}

export enum ProjectType {
  InstagramPost = 'instagram-post',
  InstagramStory = 'instagram-story',
  InstagramReel = 'instagram-reel',
  FacebookPost = 'facebook-post',
  TwitterPost = 'twitter-post',
  LinkedInPost = 'linkedin-post',
  TikTokVideo = 'tiktok-video',
  YouTubeShort = 'youtube-short',
  YouTubeThumbnail = 'youtube-thumbnail',
  MultiPlatform = 'multi-platform'
}

export enum PostStatus {
  Draft = 'draft',
  Scheduled = 'scheduled',
  Publishing = 'publishing',
  Published = 'published',
  Failed = 'failed',
  Paused = 'paused'
}

export enum SubscriptionPlan {
  Free = 'free',
  Pro = 'pro',
  Enterprise = 'enterprise',
  Custom = 'custom'
}

export enum TaskPriority {
  Low = 'low',
  Medium = 'medium',
  High = 'high',
  Urgent = 'urgent'
}

// Utility types
export interface Timestamped {
  createdAt: ISODateString;
  updatedAt: ISODateString;
}

export interface Identifiable {
  id: UUID;
}

// Media types
export interface MediaDimensions {
  width: Pixels;
  height: Pixels;
  aspectRatio?: string;
}

export interface MediaFile {
  id: UUID;
  url: string;
  type: 'image' | 'video' | 'gif' | 'carousel';
  thumbnail?: string;
  dimensions?: MediaDimensions;
  size?: number; // bytes
  duration?: number; // seconds for video
  mimeType?: string;
  alt?: string;
}

// Platform specifications
export interface PlatformSpecifications {
  maxCharacters?: number;
  maxHashtags?: number;
  maxMentions?: number;
  dimensions?: MediaDimensions;
  maxFileSize?: number; // bytes
  videoMaxDuration?: number; // seconds
  supportedFormats?: string[];
}

// Improved Social Media types
export interface SocialPlatform {
  type: SocialPlatformType;
  accountName: string;
  accountId: string;
  selected: boolean;
  isConnected: boolean;
  profileUrl?: string;
  profileImage?: string;
  specifications: PlatformSpecifications;
  metrics?: {
    followers: number;
    engagement: Percentage;
    lastPosted?: ISODateString;
  };
}

export interface SocialMediaPost extends Identifiable, Timestamped {
  projectId?: UUID;
  title: string;
  content: string;
  media: MediaFile[];
  platforms: SocialPlatform[];
  scheduledDate?: ISODateString;
  publishedDate?: ISODateString;
  status: PostStatus;
  hashtags: string[];
  mentions: string[];
  location?: {
    name: string;
    coordinates?: [number, number];
  };
  canvasData?: Record<string, unknown>;
  engagement?: PostEngagement;
  metadata?: PostMetadata;
}

export interface PostEngagement {
  likes: number;
  comments: number;
  shares: number;
  saves: number;
  clicks: number;
  impressions: number;
  reach: number;
  engagementRate: Percentage;
}

export interface PostMetadata {
  version: number;
  editHistory?: EditHistoryItem[];
  tags?: string[];
  campaign?: string;
  brandGuidelines?: Record<string, unknown>;
  aiGenerated?: boolean;
  lastEditedBy?: UUID;
}

export interface EditHistoryItem extends Timestamped {
  userId: UUID;
  changes: string;
  version: number;
}

// Project types
export interface Project extends Identifiable, Timestamped {
  title: string;
  description?: string;
  thumbnail: string;
  type: ProjectType;
  category?: string;
  tags: string[];
  isFavorite: boolean;
  isArchived: boolean;
  data: ProjectData;
  socialPost?: SocialMediaPost;
  collaborators?: UUID[];
  permissions?: ProjectPermissions;
  version: number;
}

export interface ProjectData {
  canvas?: CanvasData;
  assets?: MediaFile[];
  fonts?: FontData[];
  colors?: ColorPalette;
  brandKit?: BrandKit;
}

export interface CanvasData {
  objects: CanvasObject[];
  background?: string | HexColor;
  width: Pixels;
  height: Pixels;
  zoom: number;
}

export interface CanvasObject {
  id: UUID;
  type: 'text' | 'image' | 'shape' | 'icon' | 'video';
  position: { x: number; y: number };
  size: { width: number; height: number };
  rotation: number;
  opacity: Percentage;
  layer: number;
  locked: boolean;
  visible: boolean;
  properties: Record<string, unknown>;
}

export interface FontData {
  family: string;
  url?: string;
  weights: number[];
  styles: string[];
}

export interface ColorPalette {
  primary: HexColor;
  secondary: HexColor;
  accent: HexColor;
  background: HexColor;
  text: HexColor;
  custom: HexColor[];
}

export interface BrandKit {
  name: string;
  logo?: MediaFile;
  colors: ColorPalette;
  fonts: FontData[];
  guidelines?: string;
}

export interface ProjectPermissions {
  canEdit: boolean;
  canDelete: boolean;
  canShare: boolean;
  canExport: boolean;
  canDuplicate: boolean;
}

// User and authentication
export interface User extends Identifiable, Timestamped {
  name: string;
  email: string;
  emailVerified: boolean;
  avatar?: string;
  plan: SubscriptionPlan;
  planExpiry?: ISODateString;
  storage: StorageInfo;
  preferences: UserPreferences;
  socialAccounts: SocialAccount[];
  teams?: Team[];
  notifications: NotificationSettings;
}

export interface StorageInfo {
  used: number; // bytes
  total: number; // bytes
  percentage: Percentage;
}

export interface UserPreferences {
  language: string;
  timezone: string;
  theme: 'light' | 'dark' | 'system';
  autoSave: boolean;
  emailDigest: 'daily' | 'weekly' | 'never';
  defaultProjectType?: ProjectType;
}

export interface SocialAccount {
  platform: SocialPlatformType;
  accountId: string;
  accountName: string;
  isConnected: boolean;
  connectedAt?: ISODateString;
  expiresAt?: ISODateString;
  permissions: string[];
}

export interface Team extends Identifiable, Timestamped {
  name: string;
  description?: string;
  owner: UUID;
  members: TeamMember[];
  projects: UUID[];
  plan: SubscriptionPlan;
}

export interface TeamMember {
  userId: UUID;
  role: 'owner' | 'admin' | 'editor' | 'viewer';
  joinedAt: ISODateString;
  permissions: string[];
}

export interface NotificationSettings {
  email: boolean;
  push: boolean;
  sms: boolean;
  publishSuccess: boolean;
  publishFailure: boolean;
  approvalRequired: boolean;
  weeklyReport: boolean;
  maintenanceAlerts: boolean;
}

// Analytics types
export interface AnalyticsData {
  period: 'day' | 'week' | 'month' | 'year' | 'custom';
  startDate: ISODateString;
  endDate: ISODateString;
  metrics: AnalyticsMetrics;
  platforms: PlatformAnalytics[];
  topPosts: PostAnalytics[];
}

export interface AnalyticsMetrics {
  totalPosts: number;
  totalEngagement: number;
  totalReach: number;
  totalImpressions: number;
  avgEngagementRate: Percentage;
  followerGrowth: number;
  followerGrowthRate: Percentage;
}

export interface PlatformAnalytics {
  platform: SocialPlatformType;
  metrics: AnalyticsMetrics;
  demographics?: Demographics;
  peakTimes?: PeakTime[];
}

export interface Demographics {
  age: Record<string, Percentage>;
  gender: Record<string, Percentage>;
  location: Record<string, Percentage>;
  interests: string[];
}

export interface PeakTime {
  day: number; // 0-6
  hour: number; // 0-23
  engagement: number;
}

export interface PostAnalytics extends SocialMediaPost {
  performanceScore: number;
  viralityScore: number;
  sentimentAnalysis?: SentimentData;
}

export interface SentimentData {
  positive: Percentage;
  neutral: Percentage;
  negative: Percentage;
  keywords: string[];
}

// Scheduling types
export interface ScheduledPost extends SocialMediaPost {
  priority: TaskPriority;
  retryCount: number;
  maxRetries: number;
  retryDelay: number; // minutes
  lastError?: string;
  estimatedPublishTime?: ISODateString;
  queuePosition?: number;
  automationRuleId?: UUID;
}

export interface QueueSettings {
  timezone: string;
  autoPublish: boolean;
  requireApproval: boolean;
  batchSize: number;
  retryAttempts: number;
  retryDelay: number;
  respectRateLimits: boolean;
  pauseOnWeekends: boolean;
  optimalTimeSlots: TimeSlot[];
}

export interface TimeSlot {
  id: UUID;
  hour: number;
  minute: number;
  enabled: boolean;
  platforms: SocialPlatformType[];
  maxPosts: number;
}

export interface AutomationRule extends Identifiable {
  name: string;
  description: string;
  enabled: boolean;
  conditions: RuleCondition[];
  actions: RuleAction[];
  priority: number;
  lastTriggered?: ISODateString;
  triggerCount: number;
}

export interface RuleCondition {
  type: 'time' | 'engagement' | 'platform' | 'content' | 'custom';
  operator: 'equals' | 'contains' | 'greater' | 'less' | 'between';
  value: unknown;
}

export interface RuleAction {
  type: 'schedule' | 'pause' | 'modify' | 'notify' | 'custom';
  parameters: Record<string, unknown>;
}

// Template types
export interface Template extends Identifiable, Timestamped {
  title: string;
  description: string;
  thumbnail: string;
  category: TemplateCategory;
  tags: string[];
  isPremium: boolean;
  isOfficial: boolean;
  dimensions: MediaDimensions;
  previewImages: string[];
  usageCount: number;
  rating?: number;
  author?: UUID;
  data: TemplateData;
}

export interface TemplateCategory extends Identifiable {
  name: string;
  slug: string;
  icon: string;
  color: HexColor;
  count: number;
  order: number;
  parentId?: UUID;
}

export interface TemplateData {
  canvas: CanvasData;
  placeholders?: Placeholder[];
  animations?: Animation[];
  variants?: TemplateVariant[];
}

export interface Placeholder {
  id: UUID;
  type: 'text' | 'image' | 'color';
  label: string;
  defaultValue: unknown;
  constraints?: Record<string, unknown>;
}

export interface Animation {
  id: UUID;
  type: 'entrance' | 'exit' | 'emphasis';
  duration: number; // ms
  delay: number; // ms
  easing: string;
  properties: Record<string, unknown>;
}

export interface TemplateVariant {
  id: UUID;
  name: string;
  platform: SocialPlatformType;
  dimensions: MediaDimensions;
  data: CanvasData;
}

// Error handling
export interface ApiError {
  code: string;
  message: string;
  details?: Record<string, unknown>;
  timestamp: ISODateString;
  traceId?: string;
}

export interface ValidationError {
  field: string;
  message: string;
  value?: unknown;
}

// API Response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: ApiError;
  metadata?: ResponseMetadata;
}

export interface ResponseMetadata {
  timestamp: ISODateString;
  version: string;
  requestId: string;
  pagination?: PaginationInfo;
}

export interface PaginationInfo {
  page: number;
  pageSize: number;
  totalPages: number;
  totalItems: number;
  hasNext: boolean;
  hasPrevious: boolean;
}

// Export type guards
export const isValidHexColor = (color: string): color is HexColor => {
  return /^#[0-9A-Fa-f]{6}$/.test(color);
};

export const isValidUUID = (id: string): id is UUID => {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id);
};

export const isValidPercentage = (value: number): value is Percentage => {
  return value >= 0 && value <= 100;
};