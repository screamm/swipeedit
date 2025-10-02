import React from 'react';
import * as Sentry from '@sentry/react';
import { BrowserTracing } from '@sentry/tracing';
import { AppError } from '@/lib/errors';

export interface MonitoringConfig {
  dsn: string;
  environment: string;
  release?: string;
  sampleRate: number;
  tracesSampleRate: number;
  enabled: boolean;
}

class MonitoringService {
  private initialized = false;

  init(config: MonitoringConfig) {
    if (!config.enabled || this.initialized) {
      return;
    }

    Sentry.init({
      dsn: config.dsn,
      environment: config.environment,
      release: config.release,
      sampleRate: config.sampleRate,
      tracesSampleRate: config.tracesSampleRate,
      integrations: [
        new BrowserTracing({
          tracePropagationTargets: [
            'localhost',
            /^\//,
            /^https:\/\/api\.swipeedit\.com/,
            /^https:\/\/staging-api\.swipeedit\.com/,
          ],
        }),
      ],
      beforeSend: (event) => {
        if (event.exception?.values?.[0]?.type === 'ChunkLoadError') {
          return null;
        }
        return event;
      },
    });

    this.initialized = true;
  }

  captureError(error: Error, context?: Record<string, any>) {
    if (!this.initialized) {
      console.error('Monitoring not initialized:', error);
      return;
    }

    Sentry.withScope((scope) => {
      if (context) {
        Object.entries(context).forEach(([key, value]) => {
          scope.setTag(key, value);
        });
      }

      if (error instanceof AppError) {
        scope.setLevel('warning');
        scope.setTag('errorCode', error.code);
        scope.setTag('statusCode', error.statusCode);
      }

      Sentry.captureException(error);
    });
  }

  captureMessage(message: string, level: 'error' | 'warning' | 'info' = 'info', extra?: Record<string, any>) {
    if (!this.initialized) {
      console[level]('Monitoring not initialized:', message);
      return;
    }

    Sentry.withScope((scope) => {
      scope.setLevel(level);
      if (extra) {
        scope.setContext('extra', extra);
      }
      Sentry.captureMessage(message);
    });
  }

  setUserContext(user: { id: string; email?: string; plan?: string }) {
    if (!this.initialized) return;

    Sentry.setUser({
      id: user.id,
      email: user.email,
      plan: user.plan,
    });
  }

  clearUserContext() {
    if (!this.initialized) return;
    Sentry.setUser(null);
  }

  addBreadcrumb(message: string, category: string, data?: Record<string, any>) {
    if (!this.initialized) return;

    Sentry.addBreadcrumb({
      message,
      category,
      level: 'info',
      data,
      timestamp: Date.now() / 1000,
    });
  }

  startTransaction(name: string, op: string) {
    if (!this.initialized) return null;
    return Sentry.startTransaction({ name, op });
  }

  measurePerformance(name: string, fn: () => Promise<any>) {
    const transaction = this.startTransaction(name, 'function');
    const startTime = performance.now();

    return fn()
      .then((result) => {
        const duration = performance.now() - startTime;
        this.addBreadcrumb(`${name} completed`, 'performance', { duration });
        return result;
      })
      .catch((error) => {
        this.captureError(error, { operation: name });
        throw error;
      })
      .finally(() => {
        transaction?.finish();
      });
  }

  trackPageView(pageName: string) {
    this.addBreadcrumb(`Page view: ${pageName}`, 'navigation');
  }

  trackUserAction(action: string, properties?: Record<string, any>) {
    this.addBreadcrumb(action, 'user', properties);
  }

  trackApiCall(endpoint: string, method: string, duration: number, status: number) {
    this.addBreadcrumb(
      `API ${method} ${endpoint}`,
      'http',
      { duration, status }
    );

    if (status >= 400) {
      this.captureMessage(
        `API Error: ${method} ${endpoint}`,
        'warning',
        { status, duration }
      );
    }
  }

  getSessionReplayUrl(): string | null {
    if (!this.initialized) return null;
    return Sentry.getCurrentHub().getClient()?.getDsn()?.toString() || null;
  }
}

export const monitoring = new MonitoringService();

export const initializeMonitoring = () => {
  const config: MonitoringConfig = {
    dsn: import.meta.env.VITE_SENTRY_DSN || '',
    environment: import.meta.env.VITE_NODE_ENV || 'development',
    release: import.meta.env.VITE_APP_VERSION,
    sampleRate: import.meta.env.VITE_NODE_ENV === 'production' ? 0.1 : 1.0,
    tracesSampleRate: import.meta.env.VITE_NODE_ENV === 'production' ? 0.1 : 1.0,
    enabled: !!import.meta.env.VITE_SENTRY_DSN && import.meta.env.VITE_NODE_ENV !== 'test',
  };

  monitoring.init(config);
};

export const withMonitoring = <T extends (...args: any[]) => any>(
  fn: T,
  name?: string
): T => {
  return ((...args: any[]) => {
    const functionName = name || fn.name || 'anonymous';

    try {
      const result = fn(...args);

      if (result instanceof Promise) {
        return result.catch((error) => {
          monitoring.captureError(error, { function: functionName, args });
          throw error;
        });
      }

      return result;
    } catch (error) {
      monitoring.captureError(error as Error, { function: functionName, args });
      throw error;
    }
  }) as T;
};

export const MonitoringProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  React.useEffect(() => {
    initializeMonitoring();
  }, []);

  return <>{children}</>;
};

export default monitoring;
