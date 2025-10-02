interface AnalyticsConfig {
  googleAnalyticsId?: string;
  mixpanelToken?: string;
  enabled: boolean;
  debugMode: boolean;
}

interface UserProperties {
  userId?: string;
  email?: string;
  plan?: string;
  signupDate?: string;
  lastActiveDate?: string;
}

interface EventProperties {
  [key: string]: string | number | boolean | null;
}

interface PageViewData {
  page: string;
  title?: string;
  referrer?: string;
  url?: string;
}

class AnalyticsService {
  private config: AnalyticsConfig;
  private initialized = false;
  private pendingEvents: Array<() => void> = [];

  constructor() {
    this.config = {
      googleAnalyticsId: import.meta.env.VITE_ANALYTICS_ID,
      mixpanelToken: import.meta.env.VITE_MIXPANEL_TOKEN,
      enabled: import.meta.env.VITE_ENABLE_ANALYTICS === 'true' && import.meta.env.VITE_NODE_ENV !== 'test',
      debugMode: import.meta.env.VITE_NODE_ENV === 'development',
    };
  }

  async init() {
    if (!this.config.enabled || this.initialized) {
      return;
    }

    try {
      await this.initializeProviders();
      this.initialized = true;

      // Process pending events
      this.pendingEvents.forEach(event => event());
      this.pendingEvents = [];

      if (this.config.debugMode) {
        console.log('Analytics initialized successfully');
      }
    } catch (error) {
      console.error('Failed to initialize analytics:', error);
    }
  }

  private async initializeProviders() {
    const promises: Promise<void>[] = [];

    // Initialize Google Analytics
    if (this.config.googleAnalyticsId) {
      promises.push(this.initializeGoogleAnalytics());
    }

    // Initialize Mixpanel
    if (this.config.mixpanelToken) {
      promises.push(this.initializeMixpanel());
    }

    await Promise.all(promises);
  }

  private async initializeGoogleAnalytics(): Promise<void> {
    return new Promise((resolve) => {
      const script = document.createElement('script');
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${this.config.googleAnalyticsId}`;
      document.head.appendChild(script);

      script.onload = () => {
        window.dataLayer = window.dataLayer || [];
        window.gtag = function() {
          window.dataLayer.push(arguments);
        };

        window.gtag('js', new Date());
        window.gtag('config', this.config.googleAnalyticsId, {
          page_title: document.title,
          page_location: window.location.href,
          anonymize_ip: true,
        });

        resolve();
      };

      script.onerror = () => resolve(); // Don't block on analytics failures
    });
  }

  private async initializeMixpanel(): Promise<void> {
    return new Promise((resolve) => {
      const script = document.createElement('script');
      script.async = true;
      script.src = 'https://cdn.mxpnl.com/libs/mixpanel-2-latest.min.js';
      document.head.appendChild(script);

      script.onload = () => {
        if (window.mixpanel) {
          window.mixpanel.init(this.config.mixpanelToken, {
            debug: this.config.debugMode,
            track_pageview: false, // We'll handle this manually
            persistence: 'localStorage',
          });
        }
        resolve();
      };

      script.onerror = () => resolve(); // Don't block on analytics failures
    });
  }

  private executeOrQueue(fn: () => void) {
    if (this.initialized) {
      fn();
    } else {
      this.pendingEvents.push(fn);
    }
  }

  identify(userId: string, properties?: UserProperties) {
    if (!this.config.enabled) return;

    this.executeOrQueue(() => {
      // Google Analytics
      if (window.gtag && this.config.googleAnalyticsId) {
        window.gtag('config', this.config.googleAnalyticsId, {
          user_id: userId,
          custom_map: {
            user_plan: properties?.plan,
            user_email: properties?.email,
          }
        });
      }

      // Mixpanel
      if (window.mixpanel) {
        window.mixpanel.identify(userId);
        if (properties) {
          window.mixpanel.people.set({
            $email: properties.email,
            $created: properties.signupDate,
            plan: properties.plan,
            last_active: properties.lastActiveDate || new Date().toISOString(),
          });
        }
      }

      if (this.config.debugMode) {
        console.log('Analytics identify:', userId, properties);
      }
    });
  }

  track(eventName: string, properties?: EventProperties) {
    if (!this.config.enabled) return;

    this.executeOrQueue(() => {
      const eventData = {
        ...properties,
        timestamp: new Date().toISOString(),
        page_url: window.location.href,
        page_title: document.title,
        user_agent: navigator.userAgent,
        screen_resolution: `${screen.width}x${screen.height}`,
      };

      // Google Analytics
      if (window.gtag) {
        window.gtag('event', eventName, {
          event_category: properties?.category || 'user_action',
          event_label: properties?.label,
          value: properties?.value,
          custom_parameters: eventData,
        });
      }

      // Mixpanel
      if (window.mixpanel) {
        window.mixpanel.track(eventName, eventData);
      }

      if (this.config.debugMode) {
        console.log('Analytics track:', eventName, eventData);
      }
    });
  }

  page(pageData: PageViewData) {
    if (!this.config.enabled) return;

    this.executeOrQueue(() => {
      const data = {
        ...pageData,
        timestamp: new Date().toISOString(),
        referrer: document.referrer,
        url: window.location.href,
        title: document.title,
      };

      // Google Analytics
      if (window.gtag) {
        window.gtag('config', this.config.googleAnalyticsId, {
          page_title: data.title,
          page_location: data.url,
        });

        window.gtag('event', 'page_view', {
          page_title: data.title,
          page_location: data.url,
        });
      }

      // Mixpanel
      if (window.mixpanel) {
        window.mixpanel.track('Page View', data);
      }

      if (this.config.debugMode) {
        console.log('Analytics page view:', data);
      }
    });
  }

  // Specific tracking methods for common events
  trackProjectCreated(projectType: string, templateId?: string) {
    this.track('Project Created', {
      category: 'project',
      project_type: projectType,
      template_id: templateId,
      source: templateId ? 'template' : 'blank',
    });
  }

  trackProjectSaved(projectId: string, projectType: string) {
    this.track('Project Saved', {
      category: 'project',
      project_id: projectId,
      project_type: projectType,
    });
  }

  trackProjectExported(projectId: string, projectType: string, exportFormat: string) {
    this.track('Project Exported', {
      category: 'project',
      project_id: projectId,
      project_type: projectType,
      export_format: exportFormat,
    });
  }

  trackTemplateUsed(templateId: string, templateCategory: string) {
    this.track('Template Used', {
      category: 'template',
      template_id: templateId,
      template_category: templateCategory,
    });
  }

  trackMediaUploaded(mediaType: 'image' | 'video', fileSize: number, format: string) {
    this.track('Media Uploaded', {
      category: 'media',
      media_type: mediaType,
      file_size: fileSize,
      file_format: format,
    });
  }

  trackUserAction(action: string, context?: string, value?: number) {
    this.track('User Action', {
      category: 'user_interaction',
      action,
      context,
      value,
    });
  }

  trackError(errorType: string, errorMessage: string, context?: string) {
    this.track('Error Occurred', {
      category: 'error',
      error_type: errorType,
      error_message: errorMessage,
      context,
    });
  }

  trackPerformance(metric: string, value: number, context?: string) {
    this.track('Performance Metric', {
      category: 'performance',
      metric,
      value,
      context,
    });
  }

  trackFeatureUsage(feature: string, action?: string) {
    this.track('Feature Usage', {
      category: 'feature',
      feature,
      action,
    });
  }

  // E-commerce tracking
  trackPurchase(transactionId: string, value: number, currency: string, items: any[]) {
    if (!this.config.enabled) return;

    this.executeOrQueue(() => {
      // Google Analytics Enhanced E-commerce
      if (window.gtag) {
        window.gtag('event', 'purchase', {
          transaction_id: transactionId,
          value: value,
          currency: currency,
          items: items,
        });
      }

      // Mixpanel Revenue tracking
      if (window.mixpanel) {
        window.mixpanel.track('Purchase', {
          transaction_id: transactionId,
          revenue: value,
          currency: currency,
          items: items,
        });

        window.mixpanel.people.track_charge(value);
      }
    });
  }

  // User engagement tracking
  trackEngagement(engagementType: 'scroll' | 'click' | 'time_on_page', value?: number) {
    this.track('User Engagement', {
      category: 'engagement',
      type: engagementType,
      value,
    });
  }

  // Conversion funnel tracking
  trackFunnelStep(funnel: string, step: string, stepIndex: number) {
    this.track('Funnel Step', {
      category: 'funnel',
      funnel_name: funnel,
      step_name: step,
      step_index: stepIndex,
    });
  }

  // Reset user data (for logout)
  reset() {
    if (!this.config.enabled) return;

    this.executeOrQueue(() => {
      if (window.mixpanel) {
        window.mixpanel.reset();
      }

      if (this.config.debugMode) {
        console.log('Analytics reset');
      }
    });
  }
}

// Global analytics instance
export const analytics = new AnalyticsService();

// Initialize analytics when imported
if (typeof window !== 'undefined') {
  analytics.init();
}

export default analytics;

// Type declarations for global objects
declare global {
  interface Window {
    dataLayer: any[];
    gtag: (...args: any[]) => void;
    mixpanel: any;
  }
}