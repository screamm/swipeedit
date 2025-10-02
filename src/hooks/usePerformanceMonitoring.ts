import { useEffect, useCallback, useRef } from 'react';
import { useAnalytics } from './useAnalytics';
import { useMonitoring } from './useMonitoring';

interface PerformanceMetrics {
  name: string;
  startTime: number;
  endTime?: number;
  duration?: number;
}

export function usePerformanceMonitoring() {
  const { trackPerformance } = useAnalytics();
  const { addBreadcrumb } = useMonitoring();
  const metricsRef = useRef<Map<string, PerformanceMetrics>>(new Map());
  const observerRef = useRef<PerformanceObserver | null>(null);

  useEffect(() => {
    // Track Core Web Vitals
    if ('PerformanceObserver' in window) {
      const observer = new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) {
          if (entry.entryType === 'measure') {
            trackPerformance(entry.name, entry.duration, 'custom_measure');
            addBreadcrumb(`Performance: ${entry.name}`, 'performance', {
              duration: entry.duration,
            });
          } else if (entry.entryType === 'navigation') {
            const navEntry = entry as PerformanceNavigationTiming;
            trackPerformance('page_load_time', navEntry.loadEventEnd - navEntry.navigationStart, 'navigation');
            trackPerformance('dom_content_loaded', navEntry.domContentLoadedEventEnd - navEntry.navigationStart, 'navigation');
            trackPerformance('first_paint', navEntry.responseEnd - navEntry.requestStart, 'navigation');
          }
        }
      });

      try {
        observer.observe({ entryTypes: ['measure', 'navigation'] });
        observerRef.current = observer;
      } catch (error) {
        console.warn('Performance observer not supported:', error);
      }
    }

    // Track Web Vitals using the web-vitals library pattern
    const trackWebVitals = () => {
      // Track First Input Delay (FID)
      if ('PerformanceObserver' in window) {
        try {
          const fidObserver = new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) {
              const fid = entry.processingStart - entry.startTime;
              trackPerformance('first_input_delay', fid, 'web_vitals');
            }
          });
          fidObserver.observe({ type: 'first-input', buffered: true });
        } catch (error) {
          // Ignore if not supported
        }
      }

      // Track Largest Contentful Paint (LCP)
      if ('PerformanceObserver' in window) {
        try {
          const lcpObserver = new PerformanceObserver((list) => {
            const entries = list.getEntries();
            const lastEntry = entries[entries.length - 1];
            trackPerformance('largest_contentful_paint', lastEntry.startTime, 'web_vitals');
          });
          lcpObserver.observe({ type: 'largest-contentful-paint', buffered: true });
        } catch (error) {
          // Ignore if not supported
        }
      }

      // Track Cumulative Layout Shift (CLS)
      if ('PerformanceObserver' in window) {
        try {
          let clsValue = 0;
          const clsObserver = new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) {
              if (!(entry as any).hadRecentInput) {
                clsValue += (entry as any).value;
              }
            }
            trackPerformance('cumulative_layout_shift', clsValue, 'web_vitals');
          });
          clsObserver.observe({ type: 'layout-shift', buffered: true });
        } catch (error) {
          // Ignore if not supported
        }
      }
    };

    trackWebVitals();

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, [trackPerformance, addBreadcrumb]);

  const startMeasure = useCallback((name: string) => {
    const startTime = performance.now();
    metricsRef.current.set(name, { name, startTime });

    // Also use Performance API if available
    if (performance.mark) {
      performance.mark(`${name}-start`);
    }
  }, []);

  const endMeasure = useCallback((name: string, context?: string) => {
    const endTime = performance.now();
    const metric = metricsRef.current.get(name);

    if (metric) {
      const duration = endTime - metric.startTime;
      metric.endTime = endTime;
      metric.duration = duration;

      // Track the measurement
      trackPerformance(name, duration, context || 'user_action');
      addBreadcrumb(`Measured: ${name}`, 'performance', { duration, context });

      // Use Performance API if available
      if (performance.mark && performance.measure) {
        try {
          performance.mark(`${name}-end`);
          performance.measure(name, `${name}-start`, `${name}-end`);
        } catch (error) {
          // Ignore if marks don't exist
        }
      }

      metricsRef.current.delete(name);
      return duration;
    }

    return null;
  }, [trackPerformance, addBreadcrumb]);

  const measureFunction = useCallback(async <T>(
    name: string,
    fn: () => Promise<T> | T,
    context?: string
  ): Promise<T> => {
    startMeasure(name);
    try {
      const result = await fn();
      endMeasure(name, context);
      return result;
    } catch (error) {
      endMeasure(name, context);
      throw error;
    }
  }, [startMeasure, endMeasure]);

  const trackResourceTiming = useCallback(() => {
    if (!performance.getEntriesByType) return;

    const resources = performance.getEntriesByType('resource') as PerformanceResourceTiming[];

    resources.forEach((resource) => {
      if (resource.duration > 1000) { // Only track slow resources
        trackPerformance(`resource_${resource.initiatorType}`, resource.duration, 'resource_timing');
      }
    });
  }, [trackPerformance]);

  const trackMemoryUsage = useCallback(() => {
    if ('memory' in performance) {
      const memory = (performance as any).memory;
      trackPerformance('memory_used', memory.usedJSHeapSize, 'memory');
      trackPerformance('memory_total', memory.totalJSHeapSize, 'memory');
      trackPerformance('memory_limit', memory.jsHeapSizeLimit, 'memory');
    }
  }, [trackPerformance]);

  const trackNetworkInformation = useCallback(() => {
    if ('connection' in navigator) {
      const connection = (navigator as any).connection;
      trackPerformance('network_downlink', connection.downlink, 'network');
      trackPerformance('network_rtt', connection.rtt, 'network');
    }
  }, [trackPerformance]);

  return {
    startMeasure,
    endMeasure,
    measureFunction,
    trackResourceTiming,
    trackMemoryUsage,
    trackNetworkInformation,
  };
}