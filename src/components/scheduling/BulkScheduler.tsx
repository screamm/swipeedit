import React, { useState } from 'react';
import {
  Calendar,
  Clock,
  Upload,
  FileText,
  Image,
  Video,
  Users,
  CheckSquare,
  Plus,
  X,
  Play,
  Pause,
  Settings,
  Download,
  Eye,
  Edit3,
  Copy,
  Trash2,
  Filter,
  Search,
  SortAsc,
  MoreHorizontal
} from 'lucide-react';

interface ScheduledPost {
  id: string;
  title: string;
  content: string;
  media: {
    type: 'image' | 'video' | 'carousel';
    url: string;
    thumbnail?: string;
  }[];
  platforms: ('instagram' | 'facebook' | 'twitter' | 'linkedin' | 'tiktok' | 'youtube')[];
  scheduledTime: Date;
  status: 'draft' | 'scheduled' | 'published' | 'failed';
  engagement?: {
    likes: number;
    comments: number;
    shares: number;
    reach: number;
  };
}

interface BulkSchedulerProps {
  onClose?: () => void;
}

export const BulkScheduler: React.FC<BulkSchedulerProps> = ({ onClose }) => {
  const [posts, setPosts] = useState<ScheduledPost[]>([
    {
      id: 'post-1',
      title: 'Sommarkampanj 2024',
      content: 'Upptäck våra senaste sommarerbjudanden! 🌞 Upp till 50% rabatt på utvalda produkter.',
      media: [{ type: 'image', url: '/sample-image.jpg' }],
      platforms: ['instagram', 'facebook', 'twitter'],
      scheduledTime: new Date(2024, 5, 15, 14, 30),
      status: 'scheduled'
    },
    {
      id: 'post-2',
      title: 'Produktlansering - AI Editor',
      content: 'Vi lanserar vår nya AI-driven editor! Skapa professionella designs på sekunder.',
      media: [{ type: 'video', url: '/demo-video.mp4', thumbnail: '/video-thumb.jpg' }],
      platforms: ['linkedin', 'twitter', 'youtube'],
      scheduledTime: new Date(2024, 5, 20, 10, 0),
      status: 'draft'
    },
    {
      id: 'post-3',
      title: 'Kundberättelse - Maria',
      content: 'Läs hur Maria ökade sin engagement med 300% med hjälp av SwipeEdit! 📈',
      media: [{ type: 'carousel', url: '/carousel-1.jpg' }, { type: 'image', url: '/carousel-2.jpg' }],
      platforms: ['instagram', 'facebook'],
      scheduledTime: new Date(2024, 5, 18, 16, 0),
      status: 'published',
      engagement: { likes: 234, comments: 45, shares: 67, reach: 12500 }
    }
  ]);

  const [selectedPosts, setSelectedPosts] = useState<string[]>([]);
  const [view, setView] = useState<'calendar' | 'list' | 'grid'>('calendar');
  const [filterPlatform, setFilterPlatform] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredPosts = posts.filter(post => {
    const matchesSearch = post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         post.content.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesPlatform = filterPlatform === 'all' || post.platforms.includes(filterPlatform as any);
    const matchesStatus = filterStatus === 'all' || post.status === filterStatus;

    return matchesSearch && matchesPlatform && matchesStatus;
  });

  const handleSelectPost = (postId: string) => {
    setSelectedPosts(prev =>
      prev.includes(postId)
        ? prev.filter(id => id !== postId)
        : [...prev, postId]
    );
  };

  const handleBulkAction = (action: 'schedule' | 'duplicate' | 'delete' | 'pause') => {
    switch (action) {
      case 'schedule':
        setPosts(prev => prev.map(post =>
          selectedPosts.includes(post.id)
            ? { ...post, status: 'scheduled' as const }
            : post
        ));
        break;
      case 'duplicate':
        const duplicates = posts.filter(post => selectedPosts.includes(post.id))
          .map(post => ({
            ...post,
            id: `${post.id}-copy-${Date.now()}`,
            title: `${post.title} (Kopia)`,
            status: 'draft' as const,
            scheduledTime: new Date(post.scheduledTime.getTime() + 24 * 60 * 60 * 1000)
          }));
        setPosts(prev => [...prev, ...duplicates]);
        break;
      case 'delete':
        setPosts(prev => prev.filter(post => !selectedPosts.includes(post.id)));
        break;
      case 'pause':
        setPosts(prev => prev.map(post =>
          selectedPosts.includes(post.id)
            ? { ...post, status: 'draft' as const }
            : post
        ));
        break;
    }
    setSelectedPosts([]);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'draft': return <Edit3 size={16} className="text-gray-500" />;
      case 'scheduled': return <Clock size={16} className="text-blue-500" />;
      case 'published': return <CheckSquare size={16} className="text-green-500" />;
      case 'failed': return <X size={16} className="text-red-500" />;
      default: return null;
    }
  };

  const getPlatformIcon = (platform: string) => {
    const iconMap = {
      instagram: '📸',
      facebook: '📘',
      twitter: '🐦',
      linkedin: '💼',
      tiktok: '🎵',
      youtube: '▶️'
    };
    return iconMap[platform as keyof typeof iconMap] || '📱';
  };

  return (
    <div className="h-full bg-white flex flex-col">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold mb-2">Bulk Scheduler</h1>
            <p className="text-blue-100">Hantera flera inlägg samtidigt och schemalägg strategiskt</p>
          </div>
          {onClose && (
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/10 rounded-lg transition-colors"
            >
              <X size={24} />
            </button>
          )}
        </div>
      </div>

      {/* Toolbar */}
      <div className="bg-gray-50 p-4 border-b border-gray-200">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-4">
            {/* Search */}
            <div className="relative">
              <Search size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Sök inlägg..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Filters */}
            <select
              value={filterPlatform}
              onChange={(e) => setFilterPlatform(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg"
            >
              <option value="all">Alla plattformar</option>
              <option value="instagram">Instagram</option>
              <option value="facebook">Facebook</option>
              <option value="twitter">Twitter</option>
              <option value="linkedin">LinkedIn</option>
              <option value="tiktok">TikTok</option>
              <option value="youtube">YouTube</option>
            </select>

            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg"
            >
              <option value="all">Alla status</option>
              <option value="draft">Utkast</option>
              <option value="scheduled">Schemalagd</option>
              <option value="published">Publicerad</option>
              <option value="failed">Misslyckad</option>
            </select>
          </div>

          {/* View Toggle */}
          <div className="flex items-center gap-2 bg-white rounded-lg p-1 border">
            <button
              onClick={() => setView('calendar')}
              className={`p-2 rounded ${view === 'calendar' ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-100'}`}
            >
              <Calendar size={20} />
            </button>
            <button
              onClick={() => setView('list')}
              className={`p-2 rounded ${view === 'list' ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-100'}`}
            >
              <FileText size={20} />
            </button>
            <button
              onClick={() => setView('grid')}
              className={`p-2 rounded ${view === 'grid' ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-100'}`}
            >
              <Users size={20} />
            </button>
          </div>
        </div>

        {/* Bulk Actions */}
        {selectedPosts.length > 0 && (
          <div className="flex items-center justify-between bg-blue-50 border border-blue-200 rounded-lg p-3">
            <span className="text-blue-700 font-medium">
              {selectedPosts.length} inlägg valda
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleBulkAction('schedule')}
                className="px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700 text-sm"
              >
                <Play size={14} className="inline mr-1" />
                Schemalägg
              </button>
              <button
                onClick={() => handleBulkAction('duplicate')}
                className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm"
              >
                <Copy size={14} className="inline mr-1" />
                Duplicera
              </button>
              <button
                onClick={() => handleBulkAction('pause')}
                className="px-3 py-1 bg-yellow-600 text-white rounded hover:bg-yellow-700 text-sm"
              >
                <Pause size={14} className="inline mr-1" />
                Pausa
              </button>
              <button
                onClick={() => handleBulkAction('delete')}
                className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700 text-sm"
              >
                <Trash2 size={14} className="inline mr-1" />
                Ta bort
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto">
        {view === 'list' && (
          <div className="p-4">
            <div className="space-y-3">
              {filteredPosts.map(post => (
                <div
                  key={post.id}
                  className={`bg-white border rounded-lg p-4 hover:shadow-md transition-shadow ${
                    selectedPosts.includes(post.id) ? 'ring-2 ring-blue-500 border-blue-500' : 'border-gray-200'
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <input
                      type="checkbox"
                      checked={selectedPosts.includes(post.id)}
                      onChange={() => handleSelectPost(post.id)}
                      className="mt-1"
                    />

                    {/* Media Preview */}
                    <div className="w-16 h-16 bg-gray-100 rounded-lg flex items-center justify-center">
                      {post.media[0]?.type === 'image' && <Image size={24} className="text-gray-400" />}
                      {post.media[0]?.type === 'video' && <Video size={24} className="text-gray-400" />}
                      {post.media[0]?.type === 'carousel' && <Users size={24} className="text-gray-400" />}
                    </div>

                    {/* Content */}
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-semibold text-gray-900">{post.title}</h3>
                        <div className="flex items-center gap-2">
                          {getStatusIcon(post.status)}
                          <span className="text-sm text-gray-500 capitalize">{post.status}</span>
                        </div>
                      </div>

                      <p className="text-gray-600 text-sm mb-3 line-clamp-2">{post.content}</p>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Clock size={16} className="text-gray-400" />
                          <span className="text-sm text-gray-500">
                            {post.scheduledTime.toLocaleDateString('sv-SE')} {post.scheduledTime.toLocaleTimeString('sv-SE', { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>

                        <div className="flex items-center gap-1">
                          {post.platforms.map(platform => (
                            <span key={platform} className="text-lg" title={platform}>
                              {getPlatformIcon(platform)}
                            </span>
                          ))}
                        </div>
                      </div>

                      {post.engagement && (
                        <div className="flex items-center gap-4 mt-3 pt-3 border-t border-gray-100">
                          <span className="text-xs text-gray-500">❤️ {post.engagement.likes}</span>
                          <span className="text-xs text-gray-500">💬 {post.engagement.comments}</span>
                          <span className="text-xs text-gray-500">🔄 {post.engagement.shares}</span>
                          <span className="text-xs text-gray-500">👁️ {post.engagement.reach.toLocaleString()}</span>
                        </div>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2">
                      <button className="p-2 hover:bg-gray-100 rounded-lg" title="Visa">
                        <Eye size={16} className="text-gray-600" />
                      </button>
                      <button className="p-2 hover:bg-gray-100 rounded-lg" title="Redigera">
                        <Edit3 size={16} className="text-gray-600" />
                      </button>
                      <button className="p-2 hover:bg-gray-100 rounded-lg" title="Mer">
                        <MoreHorizontal size={16} className="text-gray-600" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {view === 'calendar' && (
          <div className="p-4">
            <div className="text-center py-12 text-gray-500">
              <Calendar size={48} className="mx-auto mb-4 opacity-50" />
              <p>Kalendervy kommer snart</p>
              <p className="text-sm">Visualisera dina inlägg i en kalender för bättre översikt</p>
            </div>
          </div>
        )}

        {view === 'grid' && (
          <div className="p-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredPosts.map(post => (
                <div
                  key={post.id}
                  className={`bg-white border rounded-lg overflow-hidden hover:shadow-md transition-shadow ${
                    selectedPosts.includes(post.id) ? 'ring-2 ring-blue-500 border-blue-500' : 'border-gray-200'
                  }`}
                >
                  <div className="aspect-video bg-gray-100 flex items-center justify-center">
                    {post.media[0]?.type === 'image' && <Image size={32} className="text-gray-400" />}
                    {post.media[0]?.type === 'video' && <Video size={32} className="text-gray-400" />}
                    {post.media[0]?.type === 'carousel' && <Users size={32} className="text-gray-400" />}
                  </div>

                  <div className="p-3">
                    <div className="flex items-center justify-between mb-2">
                      <input
                        type="checkbox"
                        checked={selectedPosts.includes(post.id)}
                        onChange={() => handleSelectPost(post.id)}
                      />
                      {getStatusIcon(post.status)}
                    </div>

                    <h3 className="font-semibold text-sm mb-1 line-clamp-1">{post.title}</h3>
                    <p className="text-gray-600 text-xs mb-2 line-clamp-2">{post.content}</p>

                    <div className="text-xs text-gray-500 mb-2">
                      {post.scheduledTime.toLocaleDateString('sv-SE')}
                    </div>

                    <div className="flex justify-between items-center">
                      <div className="flex gap-1">
                        {post.platforms.slice(0, 3).map(platform => (
                          <span key={platform} className="text-sm">
                            {getPlatformIcon(platform)}
                          </span>
                        ))}
                        {post.platforms.length > 3 && (
                          <span className="text-xs text-gray-500">+{post.platforms.length - 3}</span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="bg-gray-50 px-4 py-3 border-t border-gray-200 flex items-center justify-between">
        <div className="text-sm text-gray-500">
          Visar {filteredPosts.length} av {posts.length} inlägg
        </div>
        <div className="flex items-center gap-2">
          <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2">
            <Plus size={16} />
            Nytt inlägg
          </button>
          <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 flex items-center gap-2">
            <Download size={16} />
            Exportera
          </button>
        </div>
      </div>
    </div>
  );
};