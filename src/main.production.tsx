import React, { Suspense, lazy } from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { validateEnvironment } from './utils/env';
import { logger } from './utils/logger';
import './styles/globals.css';

// Initialize Sentry for error monitoring
import * as Sentry from '@sentry/react';
import { env } from './utils/env';

// Validate environment on startup
try {
  validateEnvironment();
} catch (error) {
  console.error('Environment validation failed:', error);
  throw error;
}

// Initialize Sentry in production
if (env.environment === 'production' && env.sentryDsn) {
  Sentry.init({
    dsn: env.sentryDsn,
    environment: env.environment,
    integrations: [
      new Sentry.BrowserTracing({
        tracePropagationTargets: ['localhost', /^https:\/\/api\.swipeedit\.com/],
      }),
      new Sentry.Replay({
        maskAllText: false,
        blockAllMedia: false,
      }),
    ],
    tracesSampleRate: 0.1,
    replaysSessionSampleRate: 0.1,
    replaysOnErrorSampleRate: 1.0,
    beforeSend(event, hint) {
      // Filter out low-priority errors
      if (event.level === 'info' || event.level === 'log') {
        return null;
      }
      return event;
    },
  });

  logger.info('Sentry initialized', { environment: env.environment });
}

// Lazy load the App component
const App = lazy(() => import('./App'));

// Loading fallback component
const LoadingFallback = () => (
  <div className="h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
    <div className="text-center">
      <div className="inline-block animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent"></div>
      <p className="mt-4 text-gray-600 font-medium">Laddar SwipeEdit...</p>
    </div>
  </div>
);

// Error boundary fallback
const ErrorFallback = ({ error }: { error: Error }) => (
  <div className="h-screen flex items-center justify-center bg-red-50">
    <div className="max-w-md p-8 bg-white rounded-lg shadow-lg">
      <h1 className="text-2xl font-bold text-red-600 mb-4">Något gick fel</h1>
      <p className="text-gray-700 mb-4">Ett oväntat fel inträffade. Vi har loggat problemet och kommer att fixa det så snart som möjligt.</p>
      <p className="text-sm text-gray-500 mb-4">{error.message}</p>
      <button
        onClick={() => window.location.reload()}
        className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
      >
        Ladda om sidan
      </button>
    </div>
  </div>
);

// Performance monitoring
if (env.environment === 'production' && 'PerformanceObserver' in window) {
  try {
    // Largest Contentful Paint
    const lcpObserver = new PerformanceObserver((list) => {
      const entries = list.getEntries();
      const lastEntry = entries[entries.length - 1] as any;
      logger.performance('LCP', lastEntry.renderTime || lastEntry.loadTime);
    });
    lcpObserver.observe({ type: 'largest-contentful-paint', buffered: true });

    // First Input Delay
    const fidObserver = new PerformanceObserver((list) => {
      const entries = list.getEntries();
      entries.forEach((entry: any) => {
        logger.performance('FID', entry.processingStart - entry.startTime);
      });
    });
    fidObserver.observe({ type: 'first-input', buffered: true });

    // Cumulative Layout Shift
    let clsValue = 0;
    const clsObserver = new PerformanceObserver((list) => {
      for (const entry of list.getEntries() as any[]) {
        if (!entry.hadRecentInput) {
          clsValue += entry.value;
          logger.performance('CLS', clsValue);
        }
      }
    });
    clsObserver.observe({ type: 'layout-shift', buffered: true });
  } catch (error) {
    logger.error('Failed to initialize performance monitoring', {}, error as Error);
  }
}

// Render app
const root = ReactDOM.createRoot(document.getElementById('root')!);

root.render(
  <React.StrictMode>
    <Sentry.ErrorBoundary fallback={ErrorFallback} showDialog>
      <BrowserRouter>
        <Suspense fallback={<LoadingFallback />}>
          <App />
        </Suspense>
      </BrowserRouter>
    </Sentry.ErrorBoundary>
  </React.StrictMode>
);

// Log app initialization
logger.info('SwipeEdit initialized', {
  version: env.appVersion,
  environment: env.environment,
});

// Report web vitals to analytics
if (env.enableAnalytics && 'performance' in window) {
  window.addEventListener('load', () => {
    const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
    if (navigation) {
      logger.performance('Page Load', navigation.loadEventEnd - navigation.fetchStart, {
        dns: navigation.domainLookupEnd - navigation.domainLookupStart,
        tcp: navigation.connectEnd - navigation.connectStart,
        ttfb: navigation.responseStart - navigation.requestStart,
        download: navigation.responseEnd - navigation.responseStart,
        domInteractive: navigation.domInteractive - navigation.fetchStart,
        domComplete: navigation.domComplete - navigation.fetchStart,
      });
    }
  });
}
