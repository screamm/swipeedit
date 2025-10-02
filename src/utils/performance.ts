// Performance optimization utilities

import { useCallback, useEffect, useRef, useMemo } from 'react';

// Debounce hook
export function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = React.useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

// Throttle hook
export function useThrottle<T>(value: T, interval: number): T {
  const [throttledValue, setThrottledValue] = React.useState<T>(value);
  const lastExecuted = useRef<number>(Date.now());

  useEffect(() => {
    if (Date.now() >= lastExecuted.current + interval) {
      lastExecuted.current = Date.now();
      setThrottledValue(value);
    } else {
      const timerId = setTimeout(() => {
        lastExecuted.current = Date.now();
        setThrottledValue(value);
      }, interval);

      return () => clearTimeout(timerId);
    }
  }, [value, interval]);

  return throttledValue;
}

// Intersection Observer hook for lazy loading
export function useIntersectionObserver(
  elementRef: React.RefObject<Element>,
  options?: IntersectionObserverInit
): boolean {
  const [isIntersecting, setIsIntersecting] = React.useState(false);

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsIntersecting(entry.isIntersecting);
      },
      options
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [elementRef, options]);

  return isIntersecting;
}

// Virtual scroll hook for large lists
export function useVirtualScroll<T>(
  items: T[],
  containerHeight: number,
  itemHeight: number,
  overscan = 3
) {
  const [scrollTop, setScrollTop] = React.useState(0);

  const visibleStart = Math.floor(scrollTop / itemHeight);
  const visibleEnd = Math.ceil((scrollTop + containerHeight) / itemHeight);

  const startIndex = Math.max(0, visibleStart - overscan);
  const endIndex = Math.min(items.length, visibleEnd + overscan);

  const visibleItems = items.slice(startIndex, endIndex);
  const totalHeight = items.length * itemHeight;
  const offsetY = startIndex * itemHeight;

  return {
    visibleItems,
    totalHeight,
    offsetY,
    startIndex,
    endIndex,
    setScrollTop
  };
}

// Memory cache with TTL
export class MemoryCache<T> {
  private cache: Map<string, { value: T; expiry: number }> = new Map();
  private timers: Map<string, NodeJS.Timeout> = new Map();

  constructor(private defaultTTL: number = 5 * 60 * 1000) {} // 5 minutes default

  set(key: string, value: T, ttl: number = this.defaultTTL): void {
    // Clear existing timer if present
    const existingTimer = this.timers.get(key);
    if (existingTimer) {
      clearTimeout(existingTimer);
    }

    const expiry = Date.now() + ttl;
    this.cache.set(key, { value, expiry });

    // Set auto-cleanup timer
    const timer = setTimeout(() => {
      this.delete(key);
    }, ttl);
    this.timers.set(key, timer);
  }

  get(key: string): T | undefined {
    const item = this.cache.get(key);
    if (!item) return undefined;

    if (Date.now() > item.expiry) {
      this.delete(key);
      return undefined;
    }

    return item.value;
  }

  delete(key: string): void {
    this.cache.delete(key);
    const timer = this.timers.get(key);
    if (timer) {
      clearTimeout(timer);
      this.timers.delete(key);
    }
  }

  clear(): void {
    this.cache.clear();
    this.timers.forEach(timer => clearTimeout(timer));
    this.timers.clear();
  }

  has(key: string): boolean {
    return this.cache.has(key) && Date.now() <= (this.cache.get(key)?.expiry || 0);
  }

  size(): number {
    return this.cache.size;
  }
}

// Request deduplication
export class RequestDeduplicator {
  private pending: Map<string, Promise<any>> = new Map();

  async dedupe<T>(
    key: string,
    request: () => Promise<T>
  ): Promise<T> {
    // If there's a pending request, return it
    const pending = this.pending.get(key);
    if (pending) {
      return pending;
    }

    // Create new request
    const promise = request().finally(() => {
      this.pending.delete(key);
    });

    this.pending.set(key, promise);
    return promise;
  }
}

// Image lazy loading with placeholder
export function useLazyImage(
  src: string,
  placeholder?: string
): {
  imageSrc: string;
  isLoading: boolean;
  error: Error | null;
} {
  const [imageSrc, setImageSrc] = React.useState(placeholder || '');
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<Error | null>(null);

  useEffect(() => {
    let isMounted = true;
    const image = new Image();

    image.onload = () => {
      if (isMounted) {
        setImageSrc(src);
        setIsLoading(false);
      }
    };

    image.onerror = (e) => {
      if (isMounted) {
        setError(new Error('Failed to load image'));
        setIsLoading(false);
      }
    };

    image.src = src;

    return () => {
      isMounted = false;
    };
  }, [src]);

  return { imageSrc, isLoading, error };
}

// Web Worker utility
export class WorkerPool {
  private workers: Worker[] = [];
  private queue: Array<{
    data: any;
    resolve: (value: any) => void;
    reject: (error: any) => void;
  }> = [];
  private busy: Set<Worker> = new Set();

  constructor(
    private workerScript: string,
    private poolSize: number = navigator.hardwareConcurrency || 4
  ) {
    this.initializeWorkers();
  }

  private initializeWorkers(): void {
    for (let i = 0; i < this.poolSize; i++) {
      const worker = new Worker(this.workerScript);
      worker.onmessage = this.handleWorkerMessage.bind(this, worker);
      worker.onerror = this.handleWorkerError.bind(this, worker);
      this.workers.push(worker);
    }
  }

  private handleWorkerMessage(worker: Worker, event: MessageEvent): void {
    const task = this.queue.shift();
    if (task) {
      task.resolve(event.data);
    }
    this.busy.delete(worker);
    this.processQueue();
  }

  private handleWorkerError(worker: Worker, error: ErrorEvent): void {
    const task = this.queue.shift();
    if (task) {
      task.reject(error);
    }
    this.busy.delete(worker);
    this.processQueue();
  }

  private processQueue(): void {
    if (this.queue.length === 0) return;

    const availableWorker = this.workers.find(w => !this.busy.has(w));
    if (!availableWorker) return;

    const task = this.queue[0];
    this.busy.add(availableWorker);
    availableWorker.postMessage(task.data);
  }

  execute<T>(data: any): Promise<T> {
    return new Promise((resolve, reject) => {
      this.queue.push({ data, resolve, reject });
      this.processQueue();
    });
  }

  terminate(): void {
    this.workers.forEach(worker => worker.terminate());
    this.workers = [];
    this.queue = [];
    this.busy.clear();
  }
}

// Performance monitoring
export class PerformanceMonitor {
  private marks: Map<string, number> = new Map();
  private measures: Map<string, number[]> = new Map();

  mark(name: string): void {
    this.marks.set(name, performance.now());
  }

  measure(name: string, startMark: string, endMark?: string): number {
    const start = this.marks.get(startMark);
    if (!start) {
      throw new Error(`Start mark "${startMark}" not found`);
    }

    const end = endMark ? this.marks.get(endMark) : performance.now();
    if (endMark && !end) {
      throw new Error(`End mark "${endMark}" not found`);
    }

    const duration = (end || performance.now()) - start;
    const measures = this.measures.get(name) || [];
    measures.push(duration);
    this.measures.set(name, measures);

    return duration;
  }

  getMetrics(name: string): {
    count: number;
    total: number;
    average: number;
    min: number;
    max: number;
    percentiles: {
      p50: number;
      p75: number;
      p95: number;
      p99: number;
    };
  } | null {
    const measures = this.measures.get(name);
    if (!measures || measures.length === 0) return null;

    const sorted = [...measures].sort((a, b) => a - b);
    const count = sorted.length;
    const total = sorted.reduce((sum, val) => sum + val, 0);
    const average = total / count;

    const getPercentile = (p: number) => {
      const index = Math.ceil((count * p) / 100) - 1;
      return sorted[Math.max(0, Math.min(index, count - 1))];
    };

    return {
      count,
      total,
      average,
      min: sorted[0],
      max: sorted[count - 1],
      percentiles: {
        p50: getPercentile(50),
        p75: getPercentile(75),
        p95: getPercentile(95),
        p99: getPercentile(99)
      }
    };
  }

  clear(name?: string): void {
    if (name) {
      this.measures.delete(name);
    } else {
      this.measures.clear();
    }
  }

  clearMarks(name?: string): void {
    if (name) {
      this.marks.delete(name);
    } else {
      this.marks.clear();
    }
  }
}

// Batch processor for reducing API calls
export class BatchProcessor<T, R> {
  private batch: T[] = [];
  private timer: NodeJS.Timeout | null = null;
  private processing = false;

  constructor(
    private processor: (batch: T[]) => Promise<R[]>,
    private options: {
      maxBatchSize?: number;
      maxWaitTime?: number;
      onError?: (error: Error) => void;
    } = {}
  ) {}

  async add(item: T): Promise<R> {
    return new Promise((resolve, reject) => {
      this.batch.push(item);

      // Store resolve/reject callbacks
      const index = this.batch.length - 1;
      (item as any).__resolve = resolve;
      (item as any).__reject = reject;
      (item as any).__index = index;

      if (this.batch.length >= (this.options.maxBatchSize || 10)) {
        this.flush();
      } else if (!this.timer) {
        this.timer = setTimeout(() => {
          this.flush();
        }, this.options.maxWaitTime || 100);
      }
    });
  }

  private async flush(): Promise<void> {
    if (this.processing || this.batch.length === 0) return;

    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }

    this.processing = true;
    const currentBatch = [...this.batch];
    this.batch = [];

    try {
      const results = await this.processor(currentBatch);
      currentBatch.forEach((item: any, index) => {
        if (item.__resolve) {
          item.__resolve(results[index]);
        }
      });
    } catch (error) {
      currentBatch.forEach((item: any) => {
        if (item.__reject) {
          item.__reject(error);
        }
      });
      if (this.options.onError) {
        this.options.onError(error as Error);
      }
    } finally {
      this.processing = false;
    }
  }
}

// Memoization decorator
export function memoize<T extends (...args: any[]) => any>(
  fn: T,
  options: {
    maxSize?: number;
    ttl?: number;
    keyGenerator?: (...args: Parameters<T>) => string;
  } = {}
): T {
  const cache = new MemoryCache<ReturnType<T>>(options.ttl);
  const maxSize = options.maxSize || 100;
  const keyGenerator = options.keyGenerator || ((...args) => JSON.stringify(args));

  return ((...args: Parameters<T>) => {
    const key = keyGenerator(...args);
    const cached = cache.get(key);
    if (cached !== undefined) {
      return cached;
    }

    const result = fn(...args);
    if (cache.size() >= maxSize) {
      // Simple LRU: clear everything when full
      cache.clear();
    }
    cache.set(key, result);
    return result;
  }) as T;
}

import React from 'react';

// Export performance utilities
export const performanceUtils = {
  monitor: new PerformanceMonitor(),
  cache: new MemoryCache(),
  deduplicator: new RequestDeduplicator(),

  measureComponent: (componentName: string) => {
    return (WrappedComponent: React.ComponentType<any>) => {
      return React.forwardRef((props: any, ref: any) => {
        const renderStart = performance.now();

        React.useEffect(() => {
          const renderTime = performance.now() - renderStart;
          console.log(`Component ${componentName} rendered in ${renderTime.toFixed(2)}ms`);
        });

        return <WrappedComponent {...props} ref={ref} />;
      });
    };
  }
};