import React, { useState } from 'react';
import { Image, Plus, Filter, Grid, List, Download, Heart, Star } from 'lucide-react';
import { useAppStore } from '@/store/appStore';

interface PhotoTemplate {
  id: string;
  title: string;
  thumbnail: string;
  platform: 'instagram-post' | 'instagram-story' | 'facebook-post' | 'twitter-header' | 'linkedin-banner';
  description: string;
  aspectRatio: string;
  dimensions: { width: number; height: number };
  category: 'business' | 'personal' | 'marketing' | 'social';
}

const photoTemplates: PhotoTemplate[] = [
  {
    id: 'instagram-1',
    title: 'Instagram Post Modern',
    thumbnail: '/photo-templates/instagram-modern.jpg',
    platform: 'instagram-post',
    description: 'Modern design för Instagram post',
    aspectRatio: '1:1',
    dimensions: { width: 1080, height: 1080 },
    category: 'social'
  },
  {
    id: 'instagram-story-1',
    title: 'Instagram Story Fashion',
    thumbnail: '/photo-templates/instagram-story-fashion.jpg',
    platform: 'instagram-story',
    description: 'Fashion story template',
    aspectRatio: '9:16',
    dimensions: { width: 1080, height: 1920 },
    category: 'personal'
  },
  {
    id: 'facebook-1',
    title: 'Facebook Event Post',
    thumbnail: '/photo-templates/facebook-event.jpg',
    platform: 'facebook-post',
    description: 'Eventinlägg för Facebook',
    aspectRatio: '1.91:1',
    dimensions: { width: 1200, height: 630 },
    category: 'marketing'
  },
  {
    id: 'twitter-header-1',
    title: 'Twitter Header Professional',
    thumbnail: '/photo-templates/twitter-header.jpg',
    platform: 'twitter-header',
    description: 'Professionell Twitter header',
    aspectRatio: '3:1',
    dimensions: { width: 1500, height: 500 },
    category: 'business'
  },
  {
    id: 'linkedin-banner-1',
    title: 'LinkedIn Banner Corporate',
    thumbnail: '/photo-templates/linkedin-banner.jpg',
    platform: 'linkedin-banner',
    description: 'Företagsbanner för LinkedIn',
    aspectRatio: '4:1',
    dimensions: { width: 1584, height: 396 },
    category: 'business'
  },
  {
    id: 'instagram-2',
    title: 'Instagram Post Quote',
    thumbnail: '/photo-templates/instagram-quote.jpg',
    platform: 'instagram-post',
    description: 'Inspirerande citat design',
    aspectRatio: '1:1',
    dimensions: { width: 1080, height: 1080 },
    category: 'personal'
  }
];

const platformInfo = {
  'instagram-post': { name: 'Instagram Post', color: 'bg-purple-500', maxChars: 2200 },
  'instagram-story': { name: 'Instagram Story', color: 'bg-purple-600', maxChars: 2200 },
  'facebook-post': { name: 'Facebook Post', color: 'bg-blue-500', maxChars: 63206 },
  'twitter-header': { name: 'Twitter Header', color: 'bg-sky-500', maxChars: 0 },
  'linkedin-banner': { name: 'LinkedIn Banner', color: 'bg-blue-700', maxChars: 0 }
};

const categories = [
  { id: 'all', name: 'Alla kategorier' },
  { id: 'business', name: 'Företag' },
  { id: 'personal', name: 'Personligt' },
  { id: 'marketing', name: 'Marknadsföring' },
  { id: 'social', name: 'Sociala medier' }
];

export const PhotoView: React.FC = () => {
  const { setActiveView, selectProject, addProject } = useAppStore();
  const [selectedPlatform, setSelectedPlatform] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const filteredTemplates = photoTemplates.filter(template => {
    const platformMatch = selectedPlatform === 'all' || template.platform === selectedPlatform;
    const categoryMatch = selectedCategory === 'all' || template.category === selectedCategory;
    return platformMatch && categoryMatch;
  });

  const handleTemplateClick = (template: PhotoTemplate) => {
    const newProject = {
      id: `project-${Date.now()}`,
      title: `${template.title} - Kopia`,
      thumbnail: template.thumbnail,
      createdAt: new Date(),
      updatedAt: new Date(),
      type: template.platform,
      socialPost: {
        id: `post-${Date.now()}`,
        title: template.title,
        content: '',
        platforms: [{
          type: template.platform.includes('instagram') ? 'instagram' :
                template.platform.includes('facebook') ? 'facebook' :
                template.platform.includes('twitter') ? 'twitter' : 'linkedin',
          selected: true,
          specifications: {
            dimensions: template.dimensions,
            aspectRatio: template.aspectRatio,
            maxCharacters: platformInfo[template.platform].maxChars
          }
        }],
        status: 'draft' as const
      }
    } as any;

    addProject(newProject);
    selectProject(newProject);
    setActiveView('editor');
  };

  const createBlankPhoto = (platform: keyof typeof platformInfo) => {
    const dimensionsMap = {
      'instagram-post': { width: 1080, height: 1080 },
      'instagram-story': { width: 1080, height: 1920 },
      'facebook-post': { width: 1200, height: 630 },
      'twitter-header': { width: 1500, height: 500 },
      'linkedin-banner': { width: 1584, height: 396 }
    };

    const aspectRatioMap = {
      'instagram-post': '1:1',
      'instagram-story': '9:16',
      'facebook-post': '1.91:1',
      'twitter-header': '3:1',
      'linkedin-banner': '4:1'
    };

    const newProject = {
      id: `project-${Date.now()}`,
      title: `Nytt ${platformInfo[platform].name} projekt`,
      thumbnail: '',
      createdAt: new Date(),
      updatedAt: new Date(),
      type: platform,
      socialPost: {
        id: `post-${Date.now()}`,
        title: `Nytt ${platformInfo[platform].name} projekt`,
        content: '',
        platforms: [{
          type: platform.includes('instagram') ? 'instagram' :
                platform.includes('facebook') ? 'facebook' :
                platform.includes('twitter') ? 'twitter' : 'linkedin',
          selected: true,
          specifications: {
            dimensions: dimensionsMap[platform],
            aspectRatio: aspectRatioMap[platform],
            maxCharacters: platformInfo[platform].maxChars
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
        <h1 className="text-2xl font-bold mb-4">Foto</h1>
        <p className="text-muted-foreground mb-4">
          Skapa bildinnehåll för sociala medier med professionella mallar
        </p>

        {/* Quick Create Buttons */}
        <div className="grid grid-cols-5 gap-4 mb-6">
          {Object.entries(platformInfo).map(([platform, info]) => (
            <button
              key={platform}
              onClick={() => createBlankPhoto(platform as keyof typeof platformInfo)}
              className="flex flex-col items-center gap-2 p-4 border rounded-lg hover:border-primary hover:bg-accent transition-all"
            >
              <div className={`w-12 h-12 ${info.color} rounded-lg flex items-center justify-center text-white`}>
                <Image size={24} />
              </div>
              <span className="text-sm font-medium text-center">{info.name}</span>
              <span className="text-xs text-muted-foreground">
                {platform === 'instagram-post' ? '1:1' :
                 platform === 'instagram-story' ? '9:16' :
                 platform === 'facebook-post' ? '1.91:1' :
                 platform === 'twitter-header' ? '3:1' : '4:1'}
              </span>
            </button>
          ))}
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
              <option value="instagram-post">Instagram Post</option>
              <option value="instagram-story">Instagram Story</option>
              <option value="facebook-post">Facebook Post</option>
              <option value="twitter-header">Twitter Header</option>
              <option value="linkedin-banner">LinkedIn Banner</option>
            </select>

            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="p-2 border rounded-lg bg-background"
            >
              {categories.map(category => (
                <option key={category.id} value={category.id}>{category.name}</option>
              ))}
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
        <h3 className="text-lg font-semibold mb-4">Fotormallar</h3>
        {viewMode === 'grid' ? (
          <div className="grid grid-cols-4 gap-4">
            {filteredTemplates.map(template => (
              <PhotoTemplateCard
                key={template.id}
                template={template}
                onClick={() => handleTemplateClick(template)}
              />
            ))}
          </div>
        ) : (
          <div className="space-y-2">
            {filteredTemplates.map(template => (
              <PhotoTemplateListItem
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

const PhotoTemplateCard: React.FC<{
  template: PhotoTemplate;
  onClick: () => void;
}> = ({ template, onClick }) => {
  return (
    <div className="template-card group cursor-pointer" onClick={onClick}>
      <div className="aspect-square bg-muted relative overflow-hidden">
        {template.thumbnail ? (
          <img
            src={template.thumbnail}
            alt={template.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/20 to-primary/10">
            <Image size={48} className="text-primary/40" />
          </div>
        )}

        {/* Platform Badge */}
        <div className={`absolute top-2 left-2 ${platformInfo[template.platform].color} text-white text-xs px-2 py-1 rounded`}>
          {platformInfo[template.platform].name}
        </div>

        {/* Category Badge */}
        <div className="absolute top-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
          {template.category}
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

const PhotoTemplateListItem: React.FC<{
  template: PhotoTemplate;
  onClick: () => void;
}> = ({ template, onClick }) => {
  return (
    <div
      className="flex items-center gap-4 p-3 hover:bg-accent rounded-lg cursor-pointer"
      onClick={onClick}
    >
      <div className="w-16 h-16 bg-muted rounded flex items-center justify-center">
        <Image size={24} className="text-muted-foreground" />
      </div>
      <div className="flex-1">
        <h4 className="font-medium">{template.title}</h4>
        <p className="text-sm text-muted-foreground">{template.description}</p>
        <div className="flex gap-2 mt-1">
          <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded">
            {platformInfo[template.platform].name}
          </span>
          <span className="text-xs bg-secondary text-secondary-foreground px-2 py-0.5 rounded">
            {template.category}
          </span>
        </div>
      </div>
      <div className="text-right text-sm text-muted-foreground">
        <div>{template.aspectRatio}</div>
        <div>{template.dimensions.width} × {template.dimensions.height}</div>
      </div>
    </div>
  );
};