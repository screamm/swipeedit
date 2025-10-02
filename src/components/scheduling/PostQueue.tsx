import React, { useState, useEffect } from 'react';
import {
  Clock,
  Play,
  Pause,
  SkipForward,
  AlertCircle,
  CheckCircle,
  XCircle,
  Repeat,
  Edit3,
  Eye,
  MoreVertical,
  Calendar,
  Users,
  TrendingUp,
  Activity,
  Settings,
  RefreshCw,
  Filter,
  Search,
  ChevronDown,
  ChevronRight
} from 'lucide-react';

interface QueuePost {
  id: string;
  title: string;
  content: string;
  platforms: string[];
  scheduledTime: Date;
  status: 'pending' | 'processing' | 'published' | 'failed' | 'paused';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  retryCount?: number;
  lastError?: string;
  estimatedPublishTime?: Date;
  mediaCount: number;
  engagement?: {
    expectedReach: number;
    optimalTime: boolean;
  };
}

interface PostQueueProps {
  onViewPost?: (postId: string) => void;
  onEditPost?: (postId: string) => void;
}

export const PostQueue: React.FC<PostQueueProps> = ({ onViewPost, onEditPost }) => {
  const [posts, setPosts] = useState<QueuePost[]>([
    {
      id: 'queue-1',
      title: 'Morgonuppdatering - Veckans tips',
      content: 'Här är veckans bästa tips för att öka din social media närvaro! 📈',
      platforms: ['instagram', 'facebook', 'twitter'],
      scheduledTime: new Date(Date.now() + 2 * 60 * 60 * 1000), // 2 timmar från nu
      status: 'pending',
      priority: 'high',
      mediaCount: 3,
      engagement: {
        expectedReach: 15000,
        optimalTime: true
      }
    },
    {
      id: 'queue-2',
      title: 'Produktdemo - AI Features',
      content: 'Upptäck hur vår AI kan hjälpa dig skapa engagerande content automatiskt! 🤖',
      platforms: ['linkedin', 'youtube'],
      scheduledTime: new Date(Date.now() + 4 * 60 * 60 * 1000), // 4 timmar från nu
      status: 'processing',
      priority: 'medium',
      mediaCount: 1,
      estimatedPublishTime: new Date(Date.now() + 3 * 60 * 1000), // 3 minuter från nu
      engagement: {
        expectedReach: 8500,
        optimalTime: false
      }
    },
    {
      id: 'queue-3',
      title: 'Kvällsinspiration - Design trends',
      content: 'Se årets hetaste design trends och hur du implementerar dem i dina posts! ✨',
      platforms: ['instagram', 'pinterest', 'tiktok'],
      scheduledTime: new Date(Date.now() + 6 * 60 * 60 * 1000), // 6 timmar från nu
      status: 'paused',
      priority: 'low',
      mediaCount: 5,
      engagement: {
        expectedReach: 22000,
        optimalTime: true
      }
    },
    {
      id: 'queue-4',
      title: 'Kundsupport FAQ',
      content: 'Vanliga frågor och svar om våra tjänster. Hör av dig om du behöver hjälp! 💬',
      platforms: ['twitter', 'facebook'],
      scheduledTime: new Date(Date.now() - 1 * 60 * 60 * 1000), // 1 timme sedan (misslyckad)
      status: 'failed',
      priority: 'urgent',
      retryCount: 2,
      lastError: 'API rate limit exceeded',
      mediaCount: 0,
      engagement: {
        expectedReach: 5500,
        optimalTime: false
      }
    }
  ]);

  const [isQueueRunning, setIsQueueRunning] = useState(true);
  const [filter, setFilter] = useState<'all' | 'pending' | 'failed' | 'processing'>('all');
  const [expandedPost, setExpandedPost] = useState<string | null>(null);
  const [autoRefresh, setAutoRefresh] = useState(true);

  useEffect(() => {
    if (!autoRefresh) return;

    const interval = setInterval(() => {
      setPosts(prevPosts =>
        prevPosts.map(post => {
          if (post.status === 'processing') {
            // Simulera att processing inlägg blir publicerade
            if (Math.random() > 0.7) {
              return { ...post, status: 'published' as const };
            }
          }
          return post;
        })
      );
    }, 3000);

    return () => clearInterval(interval);
  }, [autoRefresh]);

  const getStatusIcon = (status: QueuePost['status']) => {
    switch (status) {
      case 'pending': return <Clock size={16} className="text-yellow-500" />;
      case 'processing': return <RefreshCw size={16} className="text-blue-500 animate-spin" />;
      case 'published': return <CheckCircle size={16} className="text-green-500" />;
      case 'failed': return <XCircle size={16} className="text-red-500" />;
      case 'paused': return <Pause size={16} className="text-gray-500" />;
    }
  };

  const getPriorityColor = (priority: QueuePost['priority']) => {
    switch (priority) {
      case 'urgent': return 'text-red-600 bg-red-50 border-red-200';
      case 'high': return 'text-orange-600 bg-orange-50 border-orange-200';
      case 'medium': return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'low': return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getPlatformEmoji = (platform: string) => {
    const emojiMap: { [key: string]: string } = {
      instagram: '📸',
      facebook: '📘',
      twitter: '🐦',
      linkedin: '💼',
      tiktok: '🎵',
      youtube: '▶️',
      pinterest: '📌'
    };
    return emojiMap[platform] || '📱';
  };

  const filteredPosts = posts.filter(post => filter === 'all' || post.status === filter);
  const pendingCount = posts.filter(p => p.status === 'pending').length;
  const processingCount = posts.filter(p => p.status === 'processing').length;
  const failedCount = posts.filter(p => p.status === 'failed').length;

  const handleRetryPost = (postId: string) => {
    setPosts(prev => prev.map(post =>
      post.id === postId
        ? { ...post, status: 'pending', retryCount: (post.retryCount || 0) + 1 }
        : post
    ));
  };

  const handlePauseResumePost = (postId: string) => {
    setPosts(prev => prev.map(post =>
      post.id === postId
        ? { ...post, status: post.status === 'paused' ? 'pending' : 'paused' }
        : post
    ));
  };

  const formatTimeUntil = (date: Date) => {
    const diff = date.getTime() - Date.now();
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(minutes / 60);

    if (diff < 0) return 'Försenad';
    if (minutes < 60) return `${minutes}min`;
    if (hours < 24) return `${hours}h ${minutes % 60}min`;
    return `${Math.floor(hours / 24)}d ${hours % 24}h`;
  };

  return (
    <div className="h-full bg-gray-50 flex flex-col">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Publiceringsköer</h1>
            <p className="text-gray-600">Hantera och övervaka dina schemalagda inlägg</p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setAutoRefresh(!autoRefresh)}
              className={`p-2 rounded-lg border ${
                autoRefresh
                  ? 'bg-green-50 border-green-200 text-green-700'
                  : 'bg-gray-50 border-gray-300 text-gray-600'
              }`}
              title="Auto-uppdatering"
            >
              <RefreshCw size={18} className={autoRefresh ? 'animate-spin' : ''} />
            </button>

            <button
              onClick={() => setIsQueueRunning(!isQueueRunning)}
              className={`px-4 py-2 rounded-lg flex items-center gap-2 ${
                isQueueRunning
                  ? 'bg-red-600 text-white hover:bg-red-700'
                  : 'bg-green-600 text-white hover:bg-green-700'
              }`}
            >
              {isQueueRunning ? <Pause size={18} /> : <Play size={18} />}
              {isQueueRunning ? 'Pausa kö' : 'Starta kö'}
            </button>
          </div>
        </div>

        {/* Status Cards */}
        <div className="grid grid-cols-4 gap-4">
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-yellow-600 text-sm font-medium">Väntande</p>
                <p className="text-2xl font-bold text-yellow-900">{pendingCount}</p>
              </div>
              <Clock size={32} className="text-yellow-400" />
            </div>
          </div>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-600 text-sm font-medium">Publicerar</p>
                <p className="text-2xl font-bold text-blue-900">{processingCount}</p>
              </div>
              <RefreshCw size={32} className="text-blue-400 animate-spin" />
            </div>
          </div>

          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-red-600 text-sm font-medium">Misslyckade</p>
                <p className="text-2xl font-bold text-red-900">{failedCount}</p>
              </div>
              <AlertCircle size={32} className="text-red-400" />
            </div>
          </div>

          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-600 text-sm font-medium">Kö status</p>
                <p className="text-sm font-medium text-green-900">
                  {isQueueRunning ? 'Aktiv' : 'Pausad'}
                </p>
              </div>
              <Activity size={32} className={isQueueRunning ? 'text-green-400' : 'text-gray-400'} />
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white border-b border-gray-200 p-4">
        <div className="flex items-center gap-4">
          <div className="flex bg-gray-100 rounded-lg p-1">
            {['all', 'pending', 'failed', 'processing'].map(filterType => (
              <button
                key={filterType}
                onClick={() => setFilter(filterType as any)}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
                  filter === filterType
                    ? 'bg-white text-blue-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {filterType === 'all' ? 'Alla' :
                 filterType === 'pending' ? 'Väntande' :
                 filterType === 'failed' ? 'Misslyckade' : 'Publicerar'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Queue List */}
      <div className="flex-1 overflow-auto p-4">
        <div className="space-y-3">
          {filteredPosts.map(post => (
            <div key={post.id} className="bg-white rounded-lg border border-gray-200 overflow-hidden">
              <div className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    {/* Header */}
                    <div className="flex items-center gap-3 mb-2">
                      {getStatusIcon(post.status)}
                      <h3 className="font-semibold text-gray-900">{post.title}</h3>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getPriorityColor(post.priority)}`}>
                        {post.priority === 'urgent' ? 'Brådskande' :
                         post.priority === 'high' ? 'Hög' :
                         post.priority === 'medium' ? 'Medium' : 'Låg'}
                      </span>
                    </div>

                    {/* Content preview */}
                    <p className="text-gray-600 text-sm mb-3 line-clamp-2">{post.content}</p>

                    {/* Meta info */}
                    <div className="flex items-center gap-6 text-sm text-gray-500">
                      <div className="flex items-center gap-1">
                        <Calendar size={14} />
                        <span>{post.scheduledTime.toLocaleDateString('sv-SE')} {post.scheduledTime.toLocaleTimeString('sv-SE', { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>

                      <div className="flex items-center gap-1">
                        <Clock size={14} />
                        <span>{formatTimeUntil(post.scheduledTime)}</span>
                      </div>

                      <div className="flex items-center gap-1">
                        <Users size={14} />
                        <span>{post.engagement?.expectedReach?.toLocaleString()} förväntad räckvidd</span>
                      </div>

                      {post.engagement?.optimalTime && (
                        <div className="flex items-center gap-1 text-green-600">
                          <TrendingUp size={14} />
                          <span>Optimal tid</span>
                        </div>
                      )}
                    </div>

                    {/* Platforms */}
                    <div className="flex items-center gap-2 mt-3">
                      {post.platforms.map(platform => (
                        <span key={platform} className="text-lg" title={platform}>
                          {getPlatformEmoji(platform)}
                        </span>
                      ))}
                      {post.mediaCount > 0 && (
                        <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                          {post.mediaCount} media
                        </span>
                      )}
                    </div>

                    {/* Error message */}
                    {post.status === 'failed' && post.lastError && (
                      <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg">
                        <div className="flex items-center gap-2 text-red-700 text-sm">
                          <AlertCircle size={16} />
                          <span className="font-medium">Fel:</span>
                          <span>{post.lastError}</span>
                          {post.retryCount && <span>(Försök {post.retryCount})</span>}
                        </div>
                      </div>
                    )}

                    {/* Processing status */}
                    {post.status === 'processing' && post.estimatedPublishTime && (
                      <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                        <div className="flex items-center gap-2 text-blue-700 text-sm">
                          <RefreshCw size={16} className="animate-spin" />
                          <span>Publicerar... Klar om ca {formatTimeUntil(post.estimatedPublishTime)}</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 ml-4">
                    {post.status === 'failed' && (
                      <button
                        onClick={() => handleRetryPost(post.id)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg"
                        title="Försök igen"
                      >
                        <Repeat size={18} />
                      </button>
                    )}

                    {(post.status === 'pending' || post.status === 'paused') && (
                      <button
                        onClick={() => handlePauseResumePost(post.id)}
                        className="p-2 text-gray-600 hover:bg-gray-50 rounded-lg"
                        title={post.status === 'paused' ? 'Återuppta' : 'Pausa'}
                      >
                        {post.status === 'paused' ? <Play size={18} /> : <Pause size={18} />}
                      </button>
                    )}

                    <button
                      onClick={() => onViewPost?.(post.id)}
                      className="p-2 text-gray-600 hover:bg-gray-50 rounded-lg"
                      title="Visa"
                    >
                      <Eye size={18} />
                    </button>

                    <button
                      onClick={() => onEditPost?.(post.id)}
                      className="p-2 text-gray-600 hover:bg-gray-50 rounded-lg"
                      title="Redigera"
                    >
                      <Edit3 size={18} />
                    </button>

                    <button className="p-2 text-gray-600 hover:bg-gray-50 rounded-lg">
                      <MoreVertical size={18} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredPosts.length === 0 && (
          <div className="text-center py-12">
            <Activity size={48} className="mx-auto text-gray-300 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Inga inlägg i kön</h3>
            <p className="text-gray-500">
              {filter === 'all' ? 'Schemalägg några inlägg för att komma igång' :
               filter === 'pending' ? 'Inga väntande inlägg just nu' :
               filter === 'failed' ? 'Inga misslyckade inlägg' : 'Inga inlägg publiceras just nu'}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};