import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Activity, Users, TrendingUp, AlertTriangle, Database, Zap } from 'lucide-react';
import { monitoring } from '@/lib/monitoring';
import { analytics } from '@/lib/analytics';
import { useAnalytics } from '@/hooks/useAnalytics';
import { usePerformanceMonitoring } from '@/hooks/usePerformanceMonitoring';

interface AnalyticsData {
  totalUsers: number;
  activeUsers: number;
  pageViews: number;
  projects: number;
  errors: number;
  performance: {
    averageLoadTime: number;
    memoryUsage: number;
    errorRate: number;
  };
}

export const AnalyticsDashboard: React.FC = () => {
  const [data, setData] = useState<AnalyticsData>({
    totalUsers: 1250,
    activeUsers: 89,
    pageViews: 15630,
    projects: 3420,
    errors: 12,
    performance: {
      averageLoadTime: 2.3,
      memoryUsage: 45.2,
      errorRate: 0.08,
    },
  });

  const [isLoading, setIsLoading] = useState(false);
  const { trackFeatureUsage } = useAnalytics();
  const { trackMemoryUsage, trackNetworkInformation } = usePerformanceMonitoring();

  useEffect(() => {
    trackFeatureUsage('analytics_dashboard', 'view');
    trackMemoryUsage();
    trackNetworkInformation();
  }, [trackFeatureUsage, trackMemoryUsage, trackNetworkInformation]);

  const handleTestError = () => {
    try {
      throw new Error('Test error for monitoring system');
    } catch (error) {
      monitoring.captureError(error as Error, {
        context: 'analytics_dashboard',
        test: true
      });
      trackFeatureUsage('error_testing', 'manual_test');
    }
  };

  const handleTestAnalytics = () => {
    analytics.track('Test Event', {
      category: 'admin',
      action: 'test_analytics',
      value: Math.random() * 100,
      timestamp: new Date().toISOString(),
    });
    trackFeatureUsage('analytics_testing', 'manual_test');
  };

  const handleLoadTest = async () => {
    setIsLoading(true);
    trackFeatureUsage('performance_testing', 'load_test');

    try {
      // Simulate load testing
      const promises = Array.from({ length: 10 }, (_, i) =>
        fetch(`/api/test-endpoint-${i}`, { method: 'GET' }).catch(() => null)
      );

      await Promise.all(promises);

      monitoring.captureMessage('Load test completed', 'info', {
        requests: 10,
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      monitoring.captureError(error as Error, {
        context: 'load_testing'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const refreshData = () => {
    setIsLoading(true);
    trackFeatureUsage('dashboard', 'refresh');

    // Simulate data refresh
    setTimeout(() => {
      setData(prev => ({
        ...prev,
        activeUsers: Math.floor(Math.random() * 150) + 50,
        pageViews: prev.pageViews + Math.floor(Math.random() * 100),
        errors: Math.floor(Math.random() * 20),
        performance: {
          ...prev.performance,
          memoryUsage: Math.random() * 100,
          errorRate: Math.random() * 0.5,
        }
      }));
      setIsLoading(false);
    }, 1000);
  };

  const cards = [
    {
      title: 'Totala användare',
      value: data.totalUsers.toLocaleString(),
      icon: <Users className="h-4 w-4" />,
      change: '+12%',
      trend: 'up' as const,
    },
    {
      title: 'Aktiva användare',
      value: data.activeUsers.toString(),
      icon: <Activity className="h-4 w-4" />,
      change: '+5%',
      trend: 'up' as const,
    },
    {
      title: 'Sidvisningar',
      value: data.pageViews.toLocaleString(),
      icon: <TrendingUp className="h-4 w-4" />,
      change: '+18%',
      trend: 'up' as const,
    },
    {
      title: 'Projekt',
      value: data.projects.toLocaleString(),
      icon: <Database className="h-4 w-4" />,
      change: '+8%',
      trend: 'up' as const,
    },
    {
      title: 'Fel (24h)',
      value: data.errors.toString(),
      icon: <AlertTriangle className="h-4 w-4" />,
      change: data.errors > 15 ? 'Hög' : 'Normal',
      trend: data.errors > 15 ? 'down' : 'up' as const,
    },
    {
      title: 'Prestanda',
      value: `${data.performance.averageLoadTime}s`,
      icon: <Zap className="h-4 w-4" />,
      change: `${data.performance.errorRate}% fel`,
      trend: data.performance.errorRate < 0.1 ? 'up' : 'down' as const,
    },
  ];

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Analytics & Monitoring Dashboard</h1>
        <div className="space-x-2">
          <Button
            variant="outline"
            onClick={refreshData}
            disabled={isLoading}
          >
            {isLoading ? 'Laddar...' : 'Uppdatera'}
          </Button>
          <Button
            variant="outline"
            onClick={handleTestError}
          >
            Testa felspårning
          </Button>
          <Button
            variant="outline"
            onClick={handleTestAnalytics}
          >
            Testa analytics
          </Button>
          <Button
            variant="outline"
            onClick={handleLoadTest}
            disabled={isLoading}
          >
            Belastningstest
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {cards.map((card, index) => (
          <Card key={index}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                {card.title}
              </CardTitle>
              {card.icon}
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{card.value}</div>
              <div className="flex items-center space-x-2 mt-2">
                <Badge
                  variant={card.trend === 'up' ? 'default' : 'destructive'}
                  className="text-xs"
                >
                  {card.change}
                </Badge>
                <span className="text-xs text-muted-foreground">
                  senaste 24h
                </span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Prestanda Metrics</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">Genomsnittlig laddningstid</span>
              <span className="text-sm">{data.performance.averageLoadTime}s</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-primary h-2 rounded-full transition-all duration-300"
                style={{ width: `${Math.min(data.performance.averageLoadTime * 20, 100)}%` }}
              ></div>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">Minnesanvändning</span>
              <span className="text-sm">{data.performance.memoryUsage.toFixed(1)}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className={`h-2 rounded-full transition-all duration-300 ${
                  data.performance.memoryUsage > 80 ? 'bg-red-500' :
                  data.performance.memoryUsage > 60 ? 'bg-yellow-500' : 'bg-green-500'
                }`}
                style={{ width: `${data.performance.memoryUsage}%` }}
              ></div>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">Felfrekvens</span>
              <span className="text-sm">{(data.performance.errorRate * 100).toFixed(2)}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className={`h-2 rounded-full transition-all duration-300 ${
                  data.performance.errorRate > 0.1 ? 'bg-red-500' : 'bg-green-500'
                }`}
                style={{ width: `${Math.max(data.performance.errorRate * 1000, 2)}%` }}
              ></div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>System Status</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">Sentry Monitoring</span>
              <Badge variant="default">Aktiv</Badge>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">Google Analytics</span>
              <Badge variant="default">Aktiv</Badge>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">Mixpanel Tracking</span>
              <Badge variant={import.meta.env.VITE_MIXPANEL_TOKEN ? 'default' : 'secondary'}>
                {import.meta.env.VITE_MIXPANEL_TOKEN ? 'Aktiv' : 'Konfiguration saknas'}
              </Badge>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">Error Boundaries</span>
              <Badge variant="default">Aktiv</Badge>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">Performance Monitoring</span>
              <Badge variant="default">Aktiv</Badge>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium">API Monitoring</span>
              <Badge variant="default">Aktiv</Badge>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Senaste händelser</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between items-center">
              <span>User login successful</span>
              <span className="text-muted-foreground">2 min sedan</span>
            </div>
            <div className="flex justify-between items-center">
              <span>Project created: Instagram Post</span>
              <span className="text-muted-foreground">5 min sedan</span>
            </div>
            <div className="flex justify-between items-center">
              <span>Performance metric recorded</span>
              <span className="text-muted-foreground">8 min sedan</span>
            </div>
            <div className="flex justify-between items-center">
              <span>Error resolved: API timeout</span>
              <span className="text-muted-foreground">12 min sedan</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AnalyticsDashboard;