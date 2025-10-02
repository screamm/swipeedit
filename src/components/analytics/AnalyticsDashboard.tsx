import React, { useState } from 'react';
import {
  TrendingUp,
  TrendingDown,
  Eye,
  Heart,
  MessageCircle,
  Share2,
  Users,
  Calendar,
  Target,
  BarChart3,
  PieChart,
  Activity,
  Instagram,
  Facebook,
  Twitter,
  Linkedin,
  Youtube,
  Download,
  Filter
} from 'lucide-react';

interface AnalyticsData {
  platform: string;
  followers: number;
  engagement: number;
  reach: number;
  impressions: number;
  likes: number;
  comments: number;
  shares: number;
  saves: number;
  clickThroughRate: number;
  growthRate: number;
}

const mockAnalytics: AnalyticsData[] = [
  {
    platform: 'instagram',
    followers: 12543,
    engagement: 4.2,
    reach: 8940,
    impressions: 15600,
    likes: 1240,
    comments: 89,
    shares: 45,
    saves: 156,
    clickThroughRate: 2.8,
    growthRate: 12.5
  },
  {
    platform: 'facebook',
    followers: 8932,
    engagement: 3.1,
    reach: 5430,
    impressions: 12300,
    likes: 892,
    comments: 67,
    shares: 123,
    saves: 45,
    clickThroughRate: 1.9,
    growthRate: 8.3
  },
  {
    platform: 'twitter',
    followers: 6754,
    engagement: 2.8,
    reach: 4200,
    impressions: 9800,
    likes: 567,
    comments: 89,
    shares: 234,
    saves: 23,
    clickThroughRate: 3.2,
    growthRate: 15.7
  },
  {
    platform: 'linkedin',
    followers: 3421,
    engagement: 5.6,
    reach: 2100,
    impressions: 4500,
    likes: 289,
    comments: 45,
    shares: 67,
    saves: 34,
    clickThroughRate: 4.1,
    growthRate: 22.1
  }
];

const topPosts = [
  {
    id: '1',
    title: 'Sommarkampanj 2024',
    platform: 'instagram',
    thumbnail: '/posts/summer-campaign.jpg',
    engagement: 8.4,
    reach: 15600,
    likes: 1892,
    comments: 156,
    publishedAt: '2024-06-15'
  },
  {
    id: '2',
    title: 'Produktlansering Video',
    platform: 'youtube',
    thumbnail: '/posts/product-launch.jpg',
    engagement: 6.7,
    reach: 12400,
    likes: 1456,
    comments: 234,
    publishedAt: '2024-06-10'
  },
  {
    id: '3',
    title: 'Behind the Scenes',
    platform: 'tiktok',
    thumbnail: '/posts/behind-scenes.jpg',
    engagement: 12.3,
    reach: 8900,
    likes: 2341,
    comments: 89,
    publishedAt: '2024-06-12'
  }
];

interface AnalyticsDashboardProps {
  className?: string;
}

export const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({ className = '' }) => {
  const [timeRange, setTimeRange] = useState('30d');
  const [selectedPlatform, setSelectedPlatform] = useState('all');

  const getPlatformIcon = (platform: string) => {
    switch (platform) {
      case 'instagram': return <Instagram size={20} />;
      case 'facebook': return <Facebook size={20} />;
      case 'twitter': return <Twitter size={20} />;
      case 'linkedin': return <Linkedin size={20} />;
      case 'youtube': return <Youtube size={20} />;
      default: return <Activity size={20} />;
    }
  };

  const getPlatformColor = (platform: string) => {
    switch (platform) {
      case 'instagram': return 'from-purple-500 to-pink-500';
      case 'facebook': return 'from-blue-600 to-blue-800';
      case 'twitter': return 'from-sky-500 to-sky-700';
      case 'linkedin': return 'from-blue-700 to-blue-900';
      case 'youtube': return 'from-red-600 to-red-800';
      default: return 'from-gray-500 to-gray-700';
    }
  };

  const totalFollowers = mockAnalytics.reduce((sum, platform) => sum + platform.followers, 0);
  const avgEngagement = mockAnalytics.reduce((sum, platform) => sum + platform.engagement, 0) / mockAnalytics.length;
  const totalReach = mockAnalytics.reduce((sum, platform) => sum + platform.reach, 0);
  const totalImpressions = mockAnalytics.reduce((sum, platform) => sum + platform.impressions, 0);

  const exportReport = () => {
    const reportData = {
      timeRange,
      platforms: mockAnalytics,
      topPosts,
      summary: {
        totalFollowers,
        avgEngagement,
        totalReach,
        totalImpressions
      },
      generatedAt: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `analytics-report-${timeRange}-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className={`space-y-6 ${className}`}>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Analytics Dashboard</h1>
          <p className="text-gray-600">Översikt över dina sociala medier-prestationer</p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="7d">Senaste 7 dagarna</option>
            <option value="30d">Senaste 30 dagarna</option>
            <option value="90d">Senaste 90 dagarna</option>
            <option value="1y">Senaste året</option>
          </select>

          <button
            onClick={exportReport}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center gap-2"
          >
            <Download size={16} />
            Exportera
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Totala följare</p>
              <p className="text-2xl font-bold text-gray-900">
                {totalFollowers.toLocaleString()}
              </p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
              <Users className="text-blue-600" size={24} />
            </div>
          </div>
          <div className="flex items-center mt-4">
            <TrendingUp className="text-green-500 mr-1" size={16} />
            <span className="text-sm text-green-600 font-medium">+12.5%</span>
            <span className="text-sm text-gray-500 ml-2">från förra månaden</span>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Genomsnittlig engagement</p>
              <p className="text-2xl font-bold text-gray-900">
                {avgEngagement.toFixed(1)}%
              </p>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
              <Heart className="text-purple-600" size={24} />
            </div>
          </div>
          <div className="flex items-center mt-4">
            <TrendingUp className="text-green-500 mr-1" size={16} />
            <span className="text-sm text-green-600 font-medium">+0.8%</span>
            <span className="text-sm text-gray-500 ml-2">från förra månaden</span>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Total räckvidd</p>
              <p className="text-2xl font-bold text-gray-900">
                {totalReach.toLocaleString()}
              </p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
              <Eye className="text-green-600" size={24} />
            </div>
          </div>
          <div className="flex items-center mt-4">
            <TrendingUp className="text-green-500 mr-1" size={16} />
            <span className="text-sm text-green-600 font-medium">+18.2%</span>
            <span className="text-sm text-gray-500 ml-2">från förra månaden</span>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-600 text-sm font-medium">Totala visningar</p>
              <p className="text-2xl font-bold text-gray-900">
                {totalImpressions.toLocaleString()}
              </p>
            </div>
            <div className="w-12 h-12 bg-yellow-100 rounded-xl flex items-center justify-center">
              <BarChart3 className="text-yellow-600" size={24} />
            </div>
          </div>
          <div className="flex items-center mt-4">
            <TrendingUp className="text-green-500 mr-1" size={16} />
            <span className="text-sm text-green-600 font-medium">+25.7%</span>
            <span className="text-sm text-gray-500 ml-2">från förra månaden</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Plattformsprestanda</h3>
          <div className="space-y-4">
            {mockAnalytics.map((platform) => (
              <div key={platform.platform} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-lg bg-gradient-to-r ${getPlatformColor(platform.platform)} flex items-center justify-center text-white`}>
                    {getPlatformIcon(platform.platform)}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 capitalize">{platform.platform}</p>
                    <p className="text-sm text-gray-600">{platform.followers.toLocaleString()} följare</p>
                  </div>
                </div>

                <div className="text-right">
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-semibold text-gray-900">
                      {platform.engagement}%
                    </span>
                    {platform.growthRate > 0 ? (
                      <TrendingUp className="text-green-500" size={16} />
                    ) : (
                      <TrendingDown className="text-red-500" size={16} />
                    )}
                  </div>
                  <p className="text-sm text-gray-600">
                    +{platform.growthRate}% tillväxt
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Bästa inläggen</h3>
          <div className="space-y-4">
            {topPosts.map((post, index) => (
              <div key={post.id} className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg">
                <div className="w-8 h-8 bg-gradient-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                  {index + 1}
                </div>

                <div className="w-12 h-12 bg-gray-300 rounded-lg flex-shrink-0">
                  <div className="w-full h-full bg-gradient-to-br from-blue-400 to-purple-500 rounded-lg"></div>
                </div>

                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900 truncate">{post.title}</p>
                  <div className="flex items-center gap-4 mt-1">
                    <div className="flex items-center gap-1 text-sm text-gray-600">
                      <Heart size={12} />
                      {post.likes.toLocaleString()}
                    </div>
                    <div className="flex items-center gap-1 text-sm text-gray-600">
                      <MessageCircle size={12} />
                      {post.comments}
                    </div>
                    <div className="flex items-center gap-1 text-sm text-gray-600">
                      <Eye size={12} />
                      {post.reach.toLocaleString()}
                    </div>
                  </div>
                </div>

                <div className="text-right flex-shrink-0">
                  <p className="text-lg font-semibold text-gray-900">{post.engagement}%</p>
                  <p className="text-xs text-gray-500">engagement</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Detaljerade mätvärden</h3>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 font-medium text-gray-900">Plattform</th>
                <th className="text-center py-3 px-4 font-medium text-gray-900">Följare</th>
                <th className="text-center py-3 px-4 font-medium text-gray-900">Engagement</th>
                <th className="text-center py-3 px-4 font-medium text-gray-900">Räckvidd</th>
                <th className="text-center py-3 px-4 font-medium text-gray-900">Visningar</th>
                <th className="text-center py-3 px-4 font-medium text-gray-900">CTR</th>
                <th className="text-center py-3 px-4 font-medium text-gray-900">Tillväxt</th>
              </tr>
            </thead>
            <tbody>
              {mockAnalytics.map((platform) => (
                <tr key={platform.platform} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-lg bg-gradient-to-r ${getPlatformColor(platform.platform)} flex items-center justify-center text-white`}>
                        {getPlatformIcon(platform.platform)}
                      </div>
                      <span className="font-medium text-gray-900 capitalize">{platform.platform}</span>
                    </div>
                  </td>
                  <td className="text-center py-4 px-4 text-gray-900">
                    {platform.followers.toLocaleString()}
                  </td>
                  <td className="text-center py-4 px-4 text-gray-900">
                    {platform.engagement}%
                  </td>
                  <td className="text-center py-4 px-4 text-gray-900">
                    {platform.reach.toLocaleString()}
                  </td>
                  <td className="text-center py-4 px-4 text-gray-900">
                    {platform.impressions.toLocaleString()}
                  </td>
                  <td className="text-center py-4 px-4 text-gray-900">
                    {platform.clickThroughRate}%
                  </td>
                  <td className="text-center py-4 px-4">
                    <div className="flex items-center justify-center gap-1">
                      {platform.growthRate > 0 ? (
                        <TrendingUp className="text-green-500" size={16} />
                      ) : (
                        <TrendingDown className="text-red-500" size={16} />
                      )}
                      <span className={`font-medium ${
                        platform.growthRate > 0 ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {platform.growthRate > 0 ? '+' : ''}{platform.growthRate}%
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
