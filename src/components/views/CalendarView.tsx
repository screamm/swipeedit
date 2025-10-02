import React, { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Instagram,
  Facebook,
  Twitter,
  Linkedin,
  Settings,
  Clock,
  CheckCircle,
  AlertCircle,
  Calendar as CalendarIcon,
  List,
  Grid,
  Filter,
  BarChart3,
  Zap,
  Users
} from 'lucide-react';
import { BulkScheduler } from '../scheduling/BulkScheduler';
import { PostQueue } from '../scheduling/PostQueue';
import { ScheduleSettings } from '../scheduling/ScheduleSettings';
import { format, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths, startOfWeek, endOfWeek } from 'date-fns';
import { sv } from 'date-fns/locale';
import { useAppStore } from '@/store/appStore';
import { SocialMediaPost } from '@/types';

export const CalendarView: React.FC = () => {
  const { projects, setActiveView, selectProject } = useAppStore();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<'calendar' | 'bulk' | 'queue' | 'settings'>('calendar');
  const [calendarView, setCalendarView] = useState<'month' | 'week' | 'day'>('month');
  const [selectedPlatform, setSelectedPlatform] = useState<'all' | 'instagram' | 'facebook' | 'twitter' | 'linkedin'>('all');

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const calendarStart = startOfWeek(monthStart, { weekStartsOn: 1 });
  const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });
  const calendarDays = eachDayOfInterval({ start: calendarStart, end: calendarEnd });

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentDate(direction === 'prev' ? subMonths(currentDate, 1) : addMonths(currentDate, 1));
  };

  const getScheduledPostsForDay = (day: Date): SocialMediaPost[] => {
    return projects
      .filter(p => p.socialPost && p.socialPost.scheduledDate)
      .map(p => p.socialPost!)
      .filter(post => {
        const scheduledDate = new Date(post.scheduledDate!);
        return isSameDay(scheduledDate, day);
      })
      .filter(post => {
        if (selectedPlatform === 'all') return true;
        return post.platforms.some(p => p.type === selectedPlatform && p.selected);
      });
  };

  const getPlatformIcon = (type: string) => {
    switch (type) {
      case 'instagram': return <Instagram size={14} />;
      case 'facebook': return <Facebook size={14} />;
      case 'twitter': return <Twitter size={14} />;
      case 'linkedin': return <Linkedin size={14} />;
      default: return null;
    }
  };

  const getStatusColor = (status: SocialMediaPost['status']) => {
    switch (status) {
      case 'scheduled': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'published': return 'bg-green-100 text-green-700 border-green-200';
      case 'draft': return 'bg-gray-100 text-gray-700 border-gray-200';
      case 'failed': return 'bg-red-100 text-red-700 border-red-200';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getStatusIcon = (status: SocialMediaPost['status']) => {
    switch (status) {
      case 'scheduled': return <Clock size={12} />;
      case 'published': return <CheckCircle size={12} />;
      case 'failed': return <AlertCircle size={12} />;
      default: return null;
    }
  };

  const handleCreatePost = () => {
    setActiveView('editor');
  };

  return (
    <div className="flex h-full">
      {/* Sidebar with stats */}
      <div className="w-64 border-r border-border p-4">
        <h3 className="font-semibold mb-4">Schemaöversikt</h3>

        {/* Platform filter */}
        <div className="space-y-2 mb-6">
          <label className="text-sm text-muted-foreground">Plattform</label>
          <select
            value={selectedPlatform}
            onChange={(e) => setSelectedPlatform(e.target.value as any)}
            className="w-full p-2 border rounded-lg bg-background"
          >
            <option value="all">Alla plattformar</option>
            <option value="instagram">Instagram</option>
            <option value="facebook">Facebook</option>
            <option value="twitter">Twitter</option>
            <option value="linkedin">LinkedIn</option>
          </select>
        </div>

        {/* Quick stats */}
        <div className="space-y-4">
          <div className="p-3 bg-blue-50 rounded-lg">
            <div className="flex items-center gap-2 mb-1">
              <Clock size={16} className="text-blue-600" />
              <span className="text-sm font-medium">Schemalagda</span>
            </div>
            <p className="text-2xl font-bold text-blue-600">
              {projects.filter(p => p.socialPost?.status === 'scheduled').length}
            </p>
          </div>

          <div className="p-3 bg-green-50 rounded-lg">
            <div className="flex items-center gap-2 mb-1">
              <CheckCircle size={16} className="text-green-600" />
              <span className="text-sm font-medium">Publicerade</span>
            </div>
            <p className="text-2xl font-bold text-green-600">
              {projects.filter(p => p.socialPost?.status === 'published').length}
            </p>
          </div>

          <div className="p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-2 mb-1">
              <CalendarIcon size={16} className="text-gray-600" />
              <span className="text-sm font-medium">Utkast</span>
            </div>
            <p className="text-2xl font-bold text-gray-600">
              {projects.filter(p => p.socialPost?.status === 'draft').length}
            </p>
          </div>
        </div>

        {/* Advanced Scheduling Tools */}
        <div className="mt-8">
          <h4 className="font-medium text-gray-900 mb-4">Avancerade verktyg</h4>
          <div className="space-y-2">
            <button
              onClick={() => setViewMode('bulk')}
              className={`w-full p-3 text-left rounded-lg border transition-colors ${
                viewMode === 'bulk'
                  ? 'bg-blue-50 border-blue-200 text-blue-700'
                  : 'bg-white border-gray-200 hover:bg-gray-50'
              }`}
            >
              <div className="flex items-center gap-3">
                <Grid size={18} className={viewMode === 'bulk' ? 'text-blue-600' : 'text-gray-600'} />
                <div>
                  <div className="font-medium text-sm">Bulk Scheduler</div>
                  <div className="text-xs text-gray-500">Hantera flera inlägg</div>
                </div>
              </div>
            </button>

            <button
              onClick={() => setViewMode('queue')}
              className={`w-full p-3 text-left rounded-lg border transition-colors ${
                viewMode === 'queue'
                  ? 'bg-blue-50 border-blue-200 text-blue-700'
                  : 'bg-white border-gray-200 hover:bg-gray-50'
              }`}
            >
              <div className="flex items-center gap-3">
                <List size={18} className={viewMode === 'queue' ? 'text-blue-600' : 'text-gray-600'} />
                <div>
                  <div className="font-medium text-sm">Publiceringsköer</div>
                  <div className="text-xs text-gray-500">Övervaka publicering</div>
                </div>
              </div>
            </button>

            <button
              onClick={() => setViewMode('settings')}
              className={`w-full p-3 text-left rounded-lg border transition-colors ${
                viewMode === 'settings'
                  ? 'bg-blue-50 border-blue-200 text-blue-700'
                  : 'bg-white border-gray-200 hover:bg-gray-50'
              }`}
            >
              <div className="flex items-center gap-3">
                <Settings size={18} className={viewMode === 'settings' ? 'text-blue-600' : 'text-gray-600'} />
                <div>
                  <div className="font-medium text-sm">Inställningar</div>
                  <div className="text-xs text-gray-500">Konfigurera automation</div>
                </div>
              </div>
            </button>
          </div>
        </div>

        <div className="mt-6 space-y-3">
          <button
            onClick={handleCreatePost}
            className="w-full adobe-button bg-primary text-primary-foreground px-4 py-2 flex items-center justify-center gap-2"
          >
            <Plus size={18} />
            Skapa nytt inlägg
          </button>

          <button
            onClick={() => setViewMode('calendar')}
            className={`w-full px-4 py-2 border rounded-lg flex items-center justify-center gap-2 ${
              viewMode === 'calendar'
                ? 'bg-blue-50 border-blue-200 text-blue-700'
                : 'border-gray-300 text-gray-700 hover:bg-gray-50'
            }`}
          >
            <CalendarIcon size={18} />
            Kalendervy
          </button>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col">
        {viewMode === 'calendar' && (
          <>
            {/* Calendar Header */}
            <div className="border-b border-border px-6 py-4">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-4">
                  <h1 className="text-2xl font-bold">Innehållskalender</h1>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => navigateMonth('prev')}
                      className="p-1 hover:bg-accent rounded"
                    >
                      <ChevronLeft size={18} />
                    </button>
                    <h2 className="text-lg font-semibold min-w-[150px] text-center">
                      {format(currentDate, 'MMMM yyyy', { locale: sv })}
                    </h2>
                    <button
                      onClick={() => navigateMonth('next')}
                      className="p-1 hover:bg-accent rounded"
                    >
                      <ChevronRight size={18} />
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setCurrentDate(new Date())}
                    className="px-3 py-1 text-sm border rounded-lg hover:bg-accent"
                  >
                    Idag
                  </button>
                  <div className="flex gap-1 border rounded-lg p-1">
                    <button
                      onClick={() => setCalendarView('month')}
                      className={`px-3 py-1 text-sm rounded ${calendarView === 'month' ? 'bg-accent' : 'hover:bg-accent/50'}`}
                    >
                      Månad
                    </button>
                    <button
                      onClick={() => setCalendarView('week')}
                      className={`px-3 py-1 text-sm rounded ${calendarView === 'week' ? 'bg-accent' : 'hover:bg-accent/50'}`}
                    >
                      Vecka
                    </button>
                    <button
                      onClick={() => setCalendarView('day')}
                      className={`px-3 py-1 text-sm rounded ${calendarView === 'day' ? 'bg-accent' : 'hover:bg-accent/50'}`}
                    >
                      Dag
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {/* Content based on view mode */}
        {viewMode === 'calendar' && (
          <div className="flex-1 overflow-auto p-4">
            <div className="grid grid-cols-7 gap-px bg-border rounded-lg overflow-hidden">
              {/* Weekday headers */}
              {['Mån', 'Tis', 'Ons', 'Tors', 'Fre', 'Lör', 'Sön'].map(day => (
                <div key={day} className="bg-muted p-3 text-center text-sm font-semibold">
                  {day}
                </div>
              ))}

              {/* Calendar days */}
              {calendarDays.map(day => {
                const scheduledPosts = getScheduledPostsForDay(day);
                const isCurrentMonth = isSameMonth(day, currentDate);
                const isToday = isSameDay(day, new Date());

                return (
                  <div
                    key={day.toISOString()}
                    className={`bg-background min-h-[120px] p-2 border-r border-b ${
                      !isCurrentMonth ? 'opacity-40' : ''
                    } ${isToday ? 'bg-primary/5' : ''}`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <span className={`text-sm font-medium ${isToday ? 'text-primary' : ''}`}>
                        {format(day, 'd')}
                      </span>
                      {isCurrentMonth && (
                        <button
                          onClick={handleCreatePost}
                          className="opacity-0 hover:opacity-100 p-1 hover:bg-accent rounded"
                        >
                          <Plus size={14} />
                        </button>
                      )}
                    </div>
                    <div className="space-y-1">
                      {scheduledPosts.slice(0, 3).map((post, index) => (
                        <PostBadge key={`${post.id}-${index}`} post={post} />
                      ))}
                      {scheduledPosts.length > 3 && (
                        <button className="text-xs text-primary hover:underline">
                          +{scheduledPosts.length - 3} mer
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {viewMode === 'bulk' && (
          <BulkScheduler onClose={() => setViewMode('calendar')} />
        )}

        {viewMode === 'queue' && (
          <PostQueue
            onViewPost={(postId) => {
              // Handle view post
              console.log('View post:', postId);
            }}
            onEditPost={(postId) => {
              // Handle edit post
              console.log('Edit post:', postId);
              setActiveView('editor');
            }}
          />
        )}

        {viewMode === 'settings' && (
          <ScheduleSettings
            onSave={(settings) => {
              // Handle save settings
              console.log('Save settings:', settings);
              setViewMode('calendar');
            }}
            onCancel={() => setViewMode('calendar')}
          />
        )}
      </div>
    </div>
  );
};

const PostBadge: React.FC<{ post: SocialMediaPost }> = ({ post }) => {
  const { selectProject, setActiveView, projects } = useAppStore();

  const handleClick = () => {
    const project = projects.find(p => p.socialPost?.id === post.id);
    if (project) {
      selectProject(project);
      setActiveView('editor');
    }
  };

  return (
    <button
      onClick={handleClick}
      className={`w-full px-2 py-1 rounded text-xs truncate flex items-center gap-1 border ${getStatusColor(post.status)} hover:opacity-80 transition-opacity`}
    >
      <span className="flex items-center gap-0.5">
        {post.platforms.filter(p => p.selected).map(platform => {
          const icon = platform.type === 'instagram' ? <Instagram size={14} /> :
                       platform.type === 'facebook' ? <Facebook size={14} /> :
                       platform.type === 'twitter' ? <Twitter size={14} /> :
                       platform.type === 'linkedin' ? <Linkedin size={14} /> : null;
          return (
            <span key={platform.type} className="opacity-70">
              {icon}
            </span>
          );
        })}
      </span>
      <span className="truncate flex-1 text-left">{post.title}</span>
      {getStatusIcon(post.status)}
    </button>
  );
};

function getStatusColor(status: SocialMediaPost['status']) {
  switch (status) {
    case 'scheduled': return 'bg-blue-50 text-blue-700 border-blue-200';
    case 'published': return 'bg-green-50 text-green-700 border-green-200';
    case 'draft': return 'bg-gray-50 text-gray-600 border-gray-200';
    case 'failed': return 'bg-red-50 text-red-700 border-red-200';
    default: return 'bg-gray-50 text-gray-600';
  }
}

function getStatusIcon(status: SocialMediaPost['status']) {
  switch (status) {
    case 'scheduled': return <Clock size={12} />;
    case 'published': return <CheckCircle size={12} />;
    case 'failed': return <AlertCircle size={12} />;
    default: return null;
  }
}