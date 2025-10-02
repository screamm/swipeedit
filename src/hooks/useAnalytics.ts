import { useCallback, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { analytics } from '@/lib/analytics';

export function useAnalytics() {
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      analytics.identify(user.id, {
        userId: user.id,
        email: user.email,
        plan: user.plan,
        signupDate: user.createdAt,
        lastActiveDate: new Date().toISOString(),
      });
    } else {
      analytics.reset();
    }
  }, [user]);

  const trackPageView = useCallback((page: string, title?: string) => {
    analytics.page({ page, title });
  }, []);

  const trackEvent = useCallback((eventName: string, properties?: Record<string, any>) => {
    analytics.track(eventName, properties);
  }, []);

  const trackProjectCreated = useCallback((projectType: string, templateId?: string) => {
    analytics.trackProjectCreated(projectType, templateId);
  }, []);

  const trackProjectSaved = useCallback((projectId: string, projectType: string) => {
    analytics.trackProjectSaved(projectId, projectType);
  }, []);

  const trackProjectExported = useCallback((
    projectId: string,
    projectType: string,
    exportFormat: string
  ) => {
    analytics.trackProjectExported(projectId, projectType, exportFormat);
  }, []);

  const trackTemplateUsed = useCallback((templateId: string, templateCategory: string) => {
    analytics.trackTemplateUsed(templateId, templateCategory);
  }, []);

  const trackMediaUploaded = useCallback((
    mediaType: 'image' | 'video',
    fileSize: number,
    format: string
  ) => {
    analytics.trackMediaUploaded(mediaType, fileSize, format);
  }, []);

  const trackUserAction = useCallback((action: string, context?: string, value?: number) => {
    analytics.trackUserAction(action, context, value);
  }, []);

  const trackError = useCallback((errorType: string, errorMessage: string, context?: string) => {
    analytics.trackError(errorType, errorMessage, context);
  }, []);

  const trackPerformance = useCallback((metric: string, value: number, context?: string) => {
    analytics.trackPerformance(metric, value, context);
  }, []);

  const trackFeatureUsage = useCallback((feature: string, action?: string) => {
    analytics.trackFeatureUsage(feature, action);
  }, []);

  const trackPurchase = useCallback((
    transactionId: string,
    value: number,
    currency: string,
    items: any[]
  ) => {
    analytics.trackPurchase(transactionId, value, currency, items);
  }, []);

  const trackEngagement = useCallback((
    engagementType: 'scroll' | 'click' | 'time_on_page',
    value?: number
  ) => {
    analytics.trackEngagement(engagementType, value);
  }, []);

  const trackFunnelStep = useCallback((funnel: string, step: string, stepIndex: number) => {
    analytics.trackFunnelStep(funnel, step, stepIndex);
  }, []);

  return {
    trackPageView,
    trackEvent,
    trackProjectCreated,
    trackProjectSaved,
    trackProjectExported,
    trackTemplateUsed,
    trackMediaUploaded,
    trackUserAction,
    trackError,
    trackPerformance,
    trackFeatureUsage,
    trackPurchase,
    trackEngagement,
    trackFunnelStep,
  };
}