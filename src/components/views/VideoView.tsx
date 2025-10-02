import React, { useState } from 'react';
import { Play, Plus, Filter, Grid, List, Clock, Eye, Download, Video, Share2, Camera, Monitor, Smartphone } from 'lucide-react';
import { useAppStore } from '@/store/appStore';

interface VideoTemplate {
  id: string;
  title: string;
  thumbnail: string;
  platform: 'tiktok' | 'youtube-short' | 'instagram-reel' | 'facebook-video' | 'youtube-thumbnail';
  duration?: string;
  description: string;
  aspectRatio: string;
  dimensions: { width: number; height: number };
}

const videoTemplates: VideoTemplate[] = [
  {
    id: 'tiktok-1',
    title: 'TikTok Dance Trend',
    thumbnail: '',
    platform: 'tiktok',
    duration: '15s',
    description: 'Trendig dansvideo för TikTok',
    aspectRatio: '9:16',
    dimensions: { width: 1080, height: 1920 }
  },
  {
    id: 'youtube-short-1',
    title: 'YouTube Short Tutorial',
    thumbnail: '',
    platform: 'youtube-short',
    duration: '60s',
    description: 'Snabb tutorial för YouTube Shorts',
    aspectRatio: '9:16',
    dimensions: { width: 1080, height: 1920 }
  },
  {
    id: 'instagram-reel-1',
    title: 'Instagram Reel Product',
    thumbnail: '',
    platform: 'instagram-reel',
    duration: '30s',
    description: 'Produktvisning för Instagram Reels',
    aspectRatio: '9:16',
    dimensions: { width: 1080, height: 1920 }
  },
  {
    id: 'youtube-thumb-1',
    title: 'YouTube Thumbnail Gaming',
    thumbnail: '',
    platform: 'youtube-thumbnail',
    description: 'Clickbait gaming thumbnail',
    aspectRatio: '16:9',
    dimensions: { width: 1280, height: 720 }
  },
  {
    id: 'youtube-thumb-2',
    title: 'YouTube Thumbnail Vlog',
    thumbnail: '',
    platform: 'youtube-thumbnail',
    description: 'Vlog thumbnail design',
    aspectRatio: '16:9',
    dimensions: { width: 1280, height: 720 }
  },
  {
    id: 'tiktok-2',
    title: 'TikTok Comedy Skit',
    thumbnail: '',
    platform: 'tiktok',
    duration: '30s',
    description: 'Komedi för TikTok',
    aspectRatio: '9:16',
    dimensions: { width: 1080, height: 1920 }
  }
];

const platformInfo = {
  'tiktok': { name: 'TikTok', color: 'bg-pink-500', maxDuration: 180, icon: Smartphone },
  'youtube-short': { name: 'YouTube Shorts', color: 'bg-red-500', maxDuration: 60, icon: Video },
  'instagram-reel': { name: 'Instagram Reels', color: 'bg-purple-500', maxDuration: 90, icon: Camera },
  'facebook-video': { name: 'Facebook Video', color: 'bg-blue-500', maxDuration: 240, icon: Share2 },
  'youtube-thumbnail': { name: 'YouTube Thumbnail', color: 'bg-red-600', maxDuration: 0, icon: Monitor }
};

export const VideoView: React.FC = () => {
  const { setActiveView, selectProject, addProject } = useAppStore();
  const [selectedPlatform, setSelectedPlatform] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const filteredTemplates = selectedPlatform === 'all'
    ? videoTemplates
    : videoTemplates.filter(template => template.platform === selectedPlatform);

  const handleTemplateClick = (template: VideoTemplate) => {
    // Skapa nytt projekt baserat på mallen
    const newProject = {
      id: `project-${Date.now()}`,
      title: `${template.title} - Kopia`,
      thumbnail: template.thumbnail,
      createdAt: new Date(),
      updatedAt: new Date(),
      type: template.platform === 'youtube-thumbnail' ? 'youtube-thumbnail' :
            template.platform === 'tiktok' ? 'tiktok-video' :
            template.platform === 'youtube-short' ? 'youtube-short' : 'instagram-reel',
      socialPost: {
        id: `post-${Date.now()}`,
        title: template.title,
        content: '',
        platforms: [{
          type: template.platform === 'youtube-short' || template.platform === 'youtube-thumbnail' ? 'youtube' :
                template.platform === 'instagram-reel' ? 'instagram' : template.platform,
          selected: true,
          specifications: {
            dimensions: template.dimensions,
            aspectRatio: template.aspectRatio,
            duration: template.duration ? parseInt(template.duration) : undefined
          }
        }],
        status: 'draft' as const
      }
    } as any;

    addProject(newProject);
    selectProject(newProject);
    setActiveView('editor');
  };

  const createBlankVideo = (platform: keyof typeof platformInfo) => {
    const dimensions = platform === 'youtube-thumbnail'
      ? { width: 1280, height: 720 }
      : { width: 1080, height: 1920 };

    const aspectRatio = platform === 'youtube-thumbnail' ? '16:9' : '9:16';

    const newProject = {
      id: `project-${Date.now()}`,
      title: `Nytt ${platformInfo[platform].name} projekt`,
      thumbnail: '',
      createdAt: new Date(),
      updatedAt: new Date(),
      type: platform === 'youtube-thumbnail' ? 'youtube-thumbnail' :
            platform === 'tiktok' ? 'tiktok-video' :
            platform === 'youtube-short' ? 'youtube-short' : 'instagram-reel',
      socialPost: {
        id: `post-${Date.now()}`,
        title: `Nytt ${platformInfo[platform].name} projekt`,
        content: '',
        platforms: [{
          type: platform === 'youtube-short' || platform === 'youtube-thumbnail' ? 'youtube' :
                platform === 'instagram-reel' ? 'instagram' : platform,
          selected: true,
          specifications: {
            dimensions,
            aspectRatio,
            duration: platformInfo[platform].maxDuration || undefined
          }
        }],
        status: 'draft' as const
      }
    } as any;

    addProject(newProject);
    selectProject(newProject);
    setActiveView('editor');
  };

  return (
    <div className="flex-1 overflow-y-auto">
      {/* Header */}
      <div className="border-b border-border p-6">
        <h1 className="text-2xl font-bold mb-4">Video</h1>
        <p className="text-muted-foreground mb-4">
          Skapa videoinneråll för TikTok, YouTube Shorts, Instagram Reels och mer
        </p>

        {/* Quick Create Buttons */}
        <div className="grid grid-cols-5 gap-4 mb-6">
          {Object.entries(platformInfo).map(([platform, info]) => {
            const IconComponent = info.icon;
            return (
              <button
                key={platform}
                onClick={() => createBlankVideo(platform as keyof typeof platformInfo)}
                className="flex flex-col items-center gap-2 p-4 border rounded-lg hover:border-primary hover:bg-accent transition-all"
              >
                <div className={`w-12 h-12 ${info.color} rounded-lg flex items-center justify-center text-white`}>
                  <IconComponent size={24} />
                </div>
                <span className="text-sm font-medium">{info.name}</span>
                <span className="text-xs text-muted-foreground">
                  {platform === 'youtube-thumbnail' ? '16:9' : '9:16'}
                </span>
              </button>
            );
          })}
        </div>

        {/* Filters */}
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Filter size={16} />
              <span className="text-sm">Plattform:</span>
            </div>
            <select
              value={selectedPlatform}
              onChange={(e) => setSelectedPlatform(e.target.value)}
              className="p-2 border rounded-lg bg-background"
            >
              <option value="all">Alla plattformar</option>
              <option value="tiktok">TikTok</option>
              <option value="youtube-short">YouTube Shorts</option>
              <option value="instagram-reel">Instagram Reels</option>
              <option value="youtube-thumbnail">YouTube Thumbnails</option>
            </select>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-lg ${viewMode === 'grid' ? 'bg-accent' : 'hover:bg-accent'}`}
            >
              <Grid size={18} />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-lg ${viewMode === 'list' ? 'bg-accent' : 'hover:bg-accent'}`}
            >
              <List size={18} />
            </button>
          </div>
        </div>
      </div>

      {/* Templates Grid */}
      <div className="p-6">
        <h3 className="text-lg font-semibold mb-4">Videormallar</h3>
        {viewMode === 'grid' ? (
          <div className="grid grid-cols-4 gap-4">
            {filteredTemplates.map(template => (
              <VideoTemplateCard
                key={template.id}
                template={template}
                onClick={() => handleTemplateClick(template)}
              />
            ))}
          </div>
        ) : (
          <div className="space-y-2">
            {filteredTemplates.map(template => (
              <VideoTemplateListItem
                key={template.id}
                template={template}
                onClick={() => handleTemplateClick(template)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

const VideoTemplateCard: React.FC<{
  template: VideoTemplate;
  onClick: () => void;
}> = ({ template, onClick }) => {
  const platformInfo = {
    'tiktok': { name: 'TikTok', color: 'bg-pink-500', bgGradient: 'from-pink-400 to-pink-600' },
    'youtube-short': { name: 'YouTube Shorts', color: 'bg-red-500', bgGradient: 'from-red-400 to-red-600' },
    'instagram-reel': { name: 'Instagram Reels', color: 'bg-purple-500', bgGradient: 'from-purple-400 to-purple-600' },
    'facebook-video': { name: 'Facebook Video', color: 'bg-blue-500', bgGradient: 'from-blue-400 to-blue-600' },
    'youtube-thumbnail': { name: 'YouTube Thumbnail', color: 'bg-red-600', bgGradient: 'from-red-500 to-red-700' }
  };

  const getTemplateIllustration = () => {
    switch (template.platform) {
      case 'tiktok':
        return (
          <div className="w-full h-full relative bg-gradient-to-br from-pink-100 to-pink-200 flex items-center justify-center">
            <div className="absolute inset-4 bg-gradient-to-b from-pink-400 to-pink-600 rounded-lg flex items-center justify-center">
              <Smartphone size={32} className="text-white" />
            </div>
            <div className="absolute bottom-2 left-2 text-xs font-bold text-pink-700">9:16</div>
          </div>
        );
      case 'youtube-short':
        return (
          <div className="w-full h-full relative bg-gradient-to-br from-red-100 to-red-200 flex items-center justify-center">
            <div className="absolute inset-4 bg-gradient-to-b from-red-400 to-red-600 rounded-lg flex items-center justify-center">
              <Video size={32} className="text-white" />
            </div>
            <div className="absolute bottom-2 left-2 text-xs font-bold text-red-700">SHORT</div>
          </div>
        );
      case 'instagram-reel':
        return (
          <div className="w-full h-full relative bg-gradient-to-br from-purple-100 to-purple-200 flex items-center justify-center">
            <div className="absolute inset-4 bg-gradient-to-b from-purple-400 to-purple-600 rounded-lg flex items-center justify-center">
              <Camera size={32} className="text-white" />
            </div>
            <div className="absolute bottom-2 left-2 text-xs font-bold text-purple-700">REEL</div>
          </div>
        );
      case 'youtube-thumbnail':
        return (
          <div className="w-full h-full relative bg-gradient-to-br from-red-100 to-orange-200 flex items-center justify-center">
            <div className="absolute inset-4 bg-gradient-to-b from-red-500 to-red-700 rounded flex items-center justify-center">
              <Monitor size={32} className="text-white" />
            </div>
            <div className="absolute bottom-2 left-2 text-xs font-bold text-red-700">16:9</div>
          </div>
        );
      default:
        return (
          <div className="w-full h-full relative bg-gradient-to-br from-blue-100 to-blue-200 flex items-center justify-center">
            <div className="absolute inset-4 bg-gradient-to-b from-blue-400 to-blue-600 rounded-lg flex items-center justify-center">
              <Share2 size={32} className="text-white" />
            </div>
          </div>
        );
    }
  };

  return (
    <div className="template-card group cursor-pointer" onClick={onClick}>
      <div className="aspect-video bg-muted relative overflow-hidden rounded-t-lg">
        {template.thumbnail && template.thumbnail.startsWith('http') ? (
          <img
            src={template.thumbnail}
            alt={template.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          getTemplateIllustration()
        )}

        {/* Platform Badge */}
        <div className={`absolute top-2 left-2 ${platformInfo[template.platform].color} text-white text-xs px-2 py-1 rounded`}>
          {platformInfo[template.platform].name}
        </div>

        {/* Duration Badge */}
        {template.duration && (
          <div className="absolute bottom-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded flex items-center gap-1">
            <Clock size={12} />
            {template.duration}
          </div>
        )}

        {/* Play Overlay */}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center">
          <Play size={32} className="text-white opacity-0 group-hover:opacity-100 transition-opacity" />
        </div>
      </div>

      <div className="p-3">
        <h4 className="font-medium truncate">{template.title}</h4>
        <p className="text-sm text-muted-foreground truncate">{template.description}</p>
        <div className="flex justify-between items-center mt-2">
          <span className="text-xs text-muted-foreground">{template.aspectRatio}</span>
          <span className="text-xs text-muted-foreground">
            {template.dimensions.width} × {template.dimensions.height}
          </span>
        </div>
      </div>
    </div>
  );
};

const VideoTemplateListItem: React.FC<{
  template: VideoTemplate;
  onClick: () => void;
}> = ({ template, onClick }) => {
  return (
    <div
      className="flex items-center gap-4 p-3 hover:bg-accent rounded-lg cursor-pointer"
      onClick={onClick}
    >
      <div className="w-20 h-12 bg-muted rounded flex items-center justify-center">
        <Play size={24} className="text-muted-foreground" />
      </div>
      <div className="flex-1">
        <h4 className="font-medium">{template.title}</h4>
        <p className="text-sm text-muted-foreground">{template.description}</p>
      </div>
      <div className="text-right text-sm text-muted-foreground">
        <div>{template.aspectRatio}</div>
        {template.duration && <div>{template.duration}</div>}
      </div>
      <button className="p-2 hover:bg-background rounded-lg">
        <Eye size={18} />
      </button>
    </div>
  );
};