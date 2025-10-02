// Comprehensive error handling system with TypeScript

export enum ErrorCode {
  // Authentication errors (1xxx)
  AUTH_INVALID_CREDENTIALS = 'AUTH_001',
  AUTH_TOKEN_EXPIRED = 'AUTH_002',
  AUTH_UNAUTHORIZED = 'AUTH_003',
  AUTH_FORBIDDEN = 'AUTH_004',
  AUTH_SESSION_EXPIRED = 'AUTH_005',
  AUTH_RATE_LIMITED = 'AUTH_006',

  // Validation errors (2xxx)
  VALIDATION_FAILED = 'VAL_001',
  VALIDATION_REQUIRED_FIELD = 'VAL_002',
  VALIDATION_INVALID_FORMAT = 'VAL_003',
  VALIDATION_SIZE_EXCEEDED = 'VAL_004',
  VALIDATION_DUPLICATE_ENTRY = 'VAL_005',

  // Network errors (3xxx)
  NETWORK_TIMEOUT = 'NET_001',
  NETWORK_OFFLINE = 'NET_002',
  NETWORK_SERVER_ERROR = 'NET_003',
  NETWORK_NOT_FOUND = 'NET_004',

  // Storage errors (4xxx)
  STORAGE_QUOTA_EXCEEDED = 'STORAGE_001',
  STORAGE_NOT_AVAILABLE = 'STORAGE_002',
  STORAGE_CORRUPTED = 'STORAGE_003',

  // Media errors (5xxx)
  MEDIA_INVALID_FORMAT = 'MEDIA_001',
  MEDIA_SIZE_EXCEEDED = 'MEDIA_002',
  MEDIA_UPLOAD_FAILED = 'MEDIA_003',
  MEDIA_PROCESSING_FAILED = 'MEDIA_004',

  // API errors (6xxx)
  API_RATE_LIMITED = 'API_001',
  API_INVALID_RESPONSE = 'API_002',
  API_SERVICE_UNAVAILABLE = 'API_003',
  API_DEPRECATED = 'API_004',

  // Business logic errors (7xxx)
  BUSINESS_INVALID_OPERATION = 'BIZ_001',
  BUSINESS_INSUFFICIENT_CREDITS = 'BIZ_002',
  BUSINESS_PLAN_LIMIT_EXCEEDED = 'BIZ_003',
  BUSINESS_FEATURE_LOCKED = 'BIZ_004',

  // Unknown errors (9xxx)
  UNKNOWN_ERROR = 'UNKNOWN_001'
}

export enum ErrorSeverity {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical'
}

export interface ErrorDetails {
  code: ErrorCode;
  message: string;
  severity: ErrorSeverity;
  userMessage?: string;
  technicalDetails?: any;
  timestamp: string;
  context?: Record<string, any>;
  stackTrace?: string;
  recoverable: boolean;
  retryable: boolean;
  retryAfter?: number; // seconds
}

export class AppError extends Error {
  public readonly code: ErrorCode;
  public readonly severity: ErrorSeverity;
  public readonly userMessage: string;
  public readonly technicalDetails?: any;
  public readonly timestamp: string;
  public readonly context?: Record<string, any>;
  public readonly recoverable: boolean;
  public readonly retryable: boolean;
  public readonly retryAfter?: number;

  constructor(details: Partial<ErrorDetails>) {
    const message = details.message || 'An unexpected error occurred';
    super(message);

    this.name = 'AppError';
    this.code = details.code || ErrorCode.UNKNOWN_ERROR;
    this.severity = details.severity || ErrorSeverity.MEDIUM;
    this.userMessage = details.userMessage || this.getDefaultUserMessage(this.code);
    this.technicalDetails = details.technicalDetails;
    this.timestamp = details.timestamp || new Date().toISOString();
    this.context = details.context;
    this.recoverable = details.recoverable ?? this.isRecoverable(this.code);
    this.retryable = details.retryable ?? this.isRetryable(this.code);
    this.retryAfter = details.retryAfter;

    // Capture stack trace
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, AppError);
    }
  }

  private getDefaultUserMessage(code: ErrorCode): string {
    const messages: Record<ErrorCode, string> = {
      [ErrorCode.AUTH_INVALID_CREDENTIALS]: 'Felaktigt användarnamn eller lösenord',
      [ErrorCode.AUTH_TOKEN_EXPIRED]: 'Din session har gått ut. Logga in igen.',
      [ErrorCode.AUTH_UNAUTHORIZED]: 'Du har inte behörighet att utföra denna åtgärd',
      [ErrorCode.AUTH_FORBIDDEN]: 'Åtkomst nekad',
      [ErrorCode.AUTH_SESSION_EXPIRED]: 'Din session har gått ut',
      [ErrorCode.AUTH_RATE_LIMITED]: 'För många inloggningsförsök. Försök igen senare.',

      [ErrorCode.VALIDATION_FAILED]: 'Valideringen misslyckades',
      [ErrorCode.VALIDATION_REQUIRED_FIELD]: 'Obligatoriska fält saknas',
      [ErrorCode.VALIDATION_INVALID_FORMAT]: 'Ogiltigt format',
      [ErrorCode.VALIDATION_SIZE_EXCEEDED]: 'Storleksgränsen överskriden',
      [ErrorCode.VALIDATION_DUPLICATE_ENTRY]: 'Duplicerad post',

      [ErrorCode.NETWORK_TIMEOUT]: 'Anslutningen tog för lång tid',
      [ErrorCode.NETWORK_OFFLINE]: 'Ingen internetanslutning',
      [ErrorCode.NETWORK_SERVER_ERROR]: 'Serverfel. Försök igen senare.',
      [ErrorCode.NETWORK_NOT_FOUND]: 'Resursen kunde inte hittas',

      [ErrorCode.STORAGE_QUOTA_EXCEEDED]: 'Lagringskvoten överskriden',
      [ErrorCode.STORAGE_NOT_AVAILABLE]: 'Lagring är inte tillgänglig',
      [ErrorCode.STORAGE_CORRUPTED]: 'Lagringsdata är korrupt',

      [ErrorCode.MEDIA_INVALID_FORMAT]: 'Ogiltigt mediaformat',
      [ErrorCode.MEDIA_SIZE_EXCEEDED]: 'Filen är för stor',
      [ErrorCode.MEDIA_UPLOAD_FAILED]: 'Uppladdningen misslyckades',
      [ErrorCode.MEDIA_PROCESSING_FAILED]: 'Mediabearbetning misslyckades',

      [ErrorCode.API_RATE_LIMITED]: 'För många förfrågningar. Försök igen senare.',
      [ErrorCode.API_INVALID_RESPONSE]: 'Ogiltigt API-svar',
      [ErrorCode.API_SERVICE_UNAVAILABLE]: 'Tjänsten är inte tillgänglig',
      [ErrorCode.API_DEPRECATED]: 'Denna funktion är föråldrad',

      [ErrorCode.BUSINESS_INVALID_OPERATION]: 'Ogiltig operation',
      [ErrorCode.BUSINESS_INSUFFICIENT_CREDITS]: 'Otillräckliga krediter',
      [ErrorCode.BUSINESS_PLAN_LIMIT_EXCEEDED]: 'Plangränsen överskriden',
      [ErrorCode.BUSINESS_FEATURE_LOCKED]: 'Denna funktion är låst för din plan',

      [ErrorCode.UNKNOWN_ERROR]: 'Ett oväntat fel uppstod'
    };

    return messages[code] || 'Ett fel uppstod';
  }

  private isRecoverable(code: ErrorCode): boolean {
    const recoverableCodes = [
      ErrorCode.NETWORK_TIMEOUT,
      ErrorCode.NETWORK_OFFLINE,
      ErrorCode.API_RATE_LIMITED,
      ErrorCode.AUTH_TOKEN_EXPIRED,
      ErrorCode.AUTH_SESSION_EXPIRED,
      ErrorCode.MEDIA_UPLOAD_FAILED
    ];

    return recoverableCodes.includes(code);
  }

  private isRetryable(code: ErrorCode): boolean {
    const retryableCodes = [
      ErrorCode.NETWORK_TIMEOUT,
      ErrorCode.NETWORK_SERVER_ERROR,
      ErrorCode.API_RATE_LIMITED,
      ErrorCode.MEDIA_UPLOAD_FAILED,
      ErrorCode.API_SERVICE_UNAVAILABLE
    ];

    return retryableCodes.includes(code);
  }

  toJSON(): ErrorDetails {
    return {
      code: this.code,
      message: this.message,
      severity: this.severity,
      userMessage: this.userMessage,
      technicalDetails: this.technicalDetails,
      timestamp: this.timestamp,
      context: this.context,
      stackTrace: this.stack,
      recoverable: this.recoverable,
      retryable: this.retryable,
      retryAfter: this.retryAfter
    };
  }
}

// Error factory functions
export const createAuthError = (
  code: ErrorCode = ErrorCode.AUTH_UNAUTHORIZED,
  message?: string,
  context?: Record<string, any>
): AppError => {
  return new AppError({
    code,
    message,
    severity: ErrorSeverity.HIGH,
    context,
    recoverable: false,
    retryable: false
  });
};

export const createValidationError = (
  field: string,
  message: string,
  value?: any
): AppError => {
  return new AppError({
    code: ErrorCode.VALIDATION_FAILED,
    message: `Validation failed for field: ${field}`,
    userMessage: message,
    severity: ErrorSeverity.LOW,
    context: { field, value },
    recoverable: true,
    retryable: false
  });
};

export const createNetworkError = (
  code: ErrorCode = ErrorCode.NETWORK_SERVER_ERROR,
  message?: string,
  retryAfter?: number
): AppError => {
  return new AppError({
    code,
    message,
    severity: ErrorSeverity.MEDIUM,
    recoverable: true,
    retryable: true,
    retryAfter
  });
};

// Error boundary component helper
export interface ErrorBoundaryState {
  hasError: boolean;
  error: AppError | null;
}

export class ErrorBoundary {
  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    if (error instanceof AppError) {
      return {
        hasError: true,
        error
      };
    }

    return {
      hasError: true,
      error: new AppError({
        code: ErrorCode.UNKNOWN_ERROR,
        message: error.message,
        severity: ErrorSeverity.HIGH,
        technicalDetails: error
      })
    };
  }

  static logErrorToService(error: AppError, errorInfo?: any): void {
    // In production, send to error tracking service
    console.error('Error logged:', {
      ...error.toJSON(),
      errorInfo,
      url: window.location.href,
      userAgent: navigator.userAgent,
      timestamp: new Date().toISOString()
    });
  }
}

// Error handler utilities
export class ErrorHandler {
  private static retryAttempts: Map<string, number> = new Map();
  private static maxRetries = 3;

  static async handle(error: Error | AppError): Promise<void> {
    const appError = error instanceof AppError
      ? error
      : new AppError({
          code: ErrorCode.UNKNOWN_ERROR,
          message: error.message,
          technicalDetails: error
        });

    // Log error
    ErrorBoundary.logErrorToService(appError);

    // Show user notification based on severity
    this.showUserNotification(appError);

    // Handle specific error types
    switch (appError.code) {
      case ErrorCode.AUTH_TOKEN_EXPIRED:
      case ErrorCode.AUTH_SESSION_EXPIRED:
        // Redirect to login
        window.location.href = '/login';
        break;

      case ErrorCode.NETWORK_OFFLINE:
        // Wait for connection
        this.waitForConnection();
        break;

      case ErrorCode.STORAGE_QUOTA_EXCEEDED:
        // Prompt to clear storage
        this.promptClearStorage();
        break;
    }
  }

  static async retry<T>(
    fn: () => Promise<T>,
    errorKey: string,
    options?: {
      maxRetries?: number;
      delay?: number;
      backoff?: boolean;
    }
  ): Promise<T> {
    const maxRetries = options?.maxRetries || this.maxRetries;
    const attempts = this.retryAttempts.get(errorKey) || 0;

    try {
      const result = await fn();
      this.retryAttempts.delete(errorKey);
      return result;
    } catch (error) {
      if (attempts >= maxRetries) {
        this.retryAttempts.delete(errorKey);
        throw error;
      }

      this.retryAttempts.set(errorKey, attempts + 1);

      const delay = options?.backoff
        ? Math.pow(2, attempts) * (options?.delay || 1000)
        : options?.delay || 1000;

      await new Promise(resolve => setTimeout(resolve, delay));
      return this.retry(fn, errorKey, options);
    }
  }

  private static showUserNotification(error: AppError): void {
    // This would integrate with your notification system
    const notification = {
      type: this.getNotificationType(error.severity),
      message: error.userMessage,
      duration: this.getNotificationDuration(error.severity)
    };

    console.log('Show notification:', notification);
  }

  private static getNotificationType(severity: ErrorSeverity): string {
    switch (severity) {
      case ErrorSeverity.LOW:
        return 'info';
      case ErrorSeverity.MEDIUM:
        return 'warning';
      case ErrorSeverity.HIGH:
      case ErrorSeverity.CRITICAL:
        return 'error';
    }
  }

  private static getNotificationDuration(severity: ErrorSeverity): number {
    switch (severity) {
      case ErrorSeverity.LOW:
        return 3000;
      case ErrorSeverity.MEDIUM:
        return 5000;
      case ErrorSeverity.HIGH:
        return 7000;
      case ErrorSeverity.CRITICAL:
        return 0; // Don't auto-dismiss
    }
  }

  private static waitForConnection(): void {
    const checkConnection = () => {
      if (navigator.onLine) {
        window.location.reload();
      } else {
        setTimeout(checkConnection, 3000);
      }
    };
    checkConnection();
  }

  private static promptClearStorage(): void {
    // This would show a modal to clear storage
    console.log('Prompt to clear storage');
  }
}

// Export convenience functions
export const handleError = ErrorHandler.handle.bind(ErrorHandler);
export const retryOperation = ErrorHandler.retry.bind(ErrorHandler);