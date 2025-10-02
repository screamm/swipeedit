import { useCallback, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { monitoring } from '@/lib/monitoring';

export function useMonitoring() {
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      monitoring.setUserContext({
        id: user.id,
        email: user.email,
        plan: user.plan,
      });
    } else {
      monitoring.clearUserContext();
    }
  }, [user]);

  const captureError = useCallback((error: Error, context?: Record<string, any>) => {
    monitoring.captureError(error, context);
  }, []);

  const captureMessage = useCallback((
    message: string,
    level: 'error' | 'warning' | 'info' = 'info',
    extra?: Record<string, any>
  ) => {
    monitoring.captureMessage(message, level, extra);
  }, []);

  const trackPageView = useCallback((pageName: string) => {
    monitoring.trackPageView(pageName);
  }, []);

  const trackUserAction = useCallback((action: string, properties?: Record<string, any>) => {
    monitoring.trackUserAction(action, properties);
  }, []);

  const measurePerformance = useCallback(async <T>(
    name: string,
    fn: () => Promise<T>
  ): Promise<T> => {
    return monitoring.measurePerformance(name, fn);
  }, []);

  const addBreadcrumb = useCallback((
    message: string,
    category: string,
    data?: Record<string, any>
  ) => {
    monitoring.addBreadcrumb(message, category, data);
  }, []);

  return {
    captureError,
    captureMessage,
    trackPageView,
    trackUserAction,
    measurePerformance,
    addBreadcrumb,
  };
}