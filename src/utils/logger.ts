// Production-ready logging utility
// Replaces all console.log statements with structured logging

import { env } from './env';

export enum LogLevel {
  DEBUG = 'debug',
  INFO = 'info',
  WARN = 'warn',
  ERROR = 'error',
}

interface LogEntry {
  level: LogLevel;
  message: string;
  timestamp: string;
  context?: Record<string, any>;
  error?: Error;
}

class Logger {
  private isDevelopment = env.environment === 'development';
  private isProduction = env.environment === 'production';

  private log(level: LogLevel, message: string, context?: Record<string, any>, error?: Error): void {
    const entry: LogEntry = {
      level,
      message,
      timestamp: new Date().toISOString(),
      context,
      error,
    };

    // In development, use console
    if (this.isDevelopment) {
      this.logToConsole(entry);
    }

    // In production, send to monitoring service
    if (this.isProduction && env.enableMonitoring) {
      this.logToService(entry);
    }

    // Always log errors to console
    if (level === LogLevel.ERROR) {
      console.error(message, context, error);
    }
  }

  private logToConsole(entry: LogEntry): void {
    const { level, message, context, error } = entry;
    const style = this.getConsoleStyle(level);

    console.log(`%c[${level.toUpperCase()}]%c ${message}`, style, '', context || '');
    if (error) {
      console.error(error);
    }
  }

  private getConsoleStyle(level: LogLevel): string {
    switch (level) {
      case LogLevel.DEBUG:
        return 'color: #888; font-weight: bold;';
      case LogLevel.INFO:
        return 'color: #0066cc; font-weight: bold;';
      case LogLevel.WARN:
        return 'color: #ff9800; font-weight: bold;';
      case LogLevel.ERROR:
        return 'color: #f44336; font-weight: bold;';
      default:
        return '';
    }
  }

  private logToService(entry: LogEntry): void {
    // Send to monitoring service (Sentry, Datadog, etc.)
    // Implementation depends on your monitoring solution
    try {
      if (window.Sentry) {
        if (entry.level === LogLevel.ERROR && entry.error) {
          window.Sentry.captureException(entry.error, {
            level: entry.level,
            extra: entry.context,
          });
        } else {
          window.Sentry.captureMessage(entry.message, {
            level: entry.level as any,
            extra: entry.context,
          });
        }
      }
    } catch (e) {
      // Fail silently if monitoring is not available
    }
  }

  debug(message: string, context?: Record<string, any>): void {
    this.log(LogLevel.DEBUG, message, context);
  }

  info(message: string, context?: Record<string, any>): void {
    this.log(LogLevel.INFO, message, context);
  }

  warn(message: string, context?: Record<string, any>): void {
    this.log(LogLevel.WARN, message, context);
  }

  error(message: string, context?: Record<string, any>, error?: Error): void {
    this.log(LogLevel.ERROR, message, context, error);
  }

  // Specific logging methods
  apiCall(method: string, url: string, status: number, duration: number): void {
    this.info('API Call', {
      method,
      url,
      status,
      duration: `${duration.toFixed(2)}ms`,
    });
  }

  userAction(action: string, context?: Record<string, any>): void {
    this.info('User Action', {
      action,
      ...context,
    });
  }

  performance(metric: string, value: number, context?: Record<string, any>): void {
    this.info('Performance Metric', {
      metric,
      value,
      ...context,
    });
  }
}

// Export singleton instance
export const logger = new Logger();

// Extend window for Sentry types
declare global {
  interface Window {
    Sentry?: any;
  }
}

export default logger;
