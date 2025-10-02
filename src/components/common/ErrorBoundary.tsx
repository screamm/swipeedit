import React, { Component, ErrorInfo, ReactNode } from 'react';
import { monitoring } from '@/lib/monitoring';
import { Button } from '@/components/ui/button';
import { RefreshCw, Home, Bug } from 'lucide-react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  level?: 'page' | 'component';
}

interface State {
  hasError: boolean;
  error?: Error;
  errorInfo?: ErrorInfo;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    this.setState({ error, errorInfo });

    // Log error to monitoring service
    monitoring.captureError(error, {
      componentStack: errorInfo.componentStack,
      errorBoundary: true,
      level: this.props.level || 'component',
    });

    // Also log to console in development
    if (import.meta.env.DEV) {
      console.error('ErrorBoundary caught an error:', error, errorInfo);
    }
  }

  private handleReload = () => {
    window.location.reload();
  };

  private handleGoHome = () => {
    window.location.href = '/';
  };

  private handleReportError = () => {
    if (this.state.error) {
      monitoring.captureMessage(
        `User reported error: ${this.state.error.message}`,
        'error',
        {
          userReported: true,
          error: this.state.error.toString(),
          stack: this.state.error.stack,
        }
      );
    }
    alert('Tack för din rapport! Vi har loggat felet.');
  };

  private handleRetry = () => {
    this.setState({ hasError: false, error: undefined, errorInfo: undefined });
  };

  render() {
    if (this.state.hasError) {
      // Custom fallback component if provided
      if (this.props.fallback) {
        return this.props.fallback;
      }

      const isPageLevel = this.props.level === 'page';

      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
          <div className="max-w-md w-full space-y-8">
            <div className="text-center">
              <Bug className="mx-auto h-12 w-12 text-red-500" />
              <h2 className="mt-6 text-3xl font-extrabold text-gray-900">
                {isPageLevel ? 'Något gick fel' : 'Komponentfel'}
              </h2>
              <p className="mt-2 text-sm text-gray-600">
                {isPageLevel
                  ? 'Vi stötte på ett oväntat fel. Försök igen eller kontakta support om problemet kvarstår.'
                  : 'En del av sidan kunde inte laddas korrekt.'
                }
              </p>

              {import.meta.env.DEV && this.state.error && (
                <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-md text-left">
                  <p className="text-sm font-medium text-red-800">
                    Debug information:
                  </p>
                  <p className="text-sm text-red-700 mt-1">
                    {this.state.error.message}
                  </p>
                  {this.state.error.stack && (
                    <pre className="text-xs text-red-600 mt-2 overflow-auto max-h-32">
                      {this.state.error.stack}
                    </pre>
                  )}
                </div>
              )}
            </div>

            <div className="space-y-4">
              {isPageLevel ? (
                <>
                  <Button
                    onClick={this.handleReload}
                    className="w-full flex items-center justify-center space-x-2"
                    variant="default"
                  >
                    <RefreshCw className="h-4 w-4" />
                    <span>Ladda om sidan</span>
                  </Button>

                  <Button
                    onClick={this.handleGoHome}
                    className="w-full flex items-center justify-center space-x-2"
                    variant="outline"
                  >
                    <Home className="h-4 w-4" />
                    <span>Gå till startsidan</span>
                  </Button>
                </>
              ) : (
                <Button
                  onClick={this.handleRetry}
                  className="w-full flex items-center justify-center space-x-2"
                  variant="default"
                >
                  <RefreshCw className="h-4 w-4" />
                  <span>Försök igen</span>
                </Button>
              )}

              <Button
                onClick={this.handleReportError}
                className="w-full"
                variant="ghost"
                size="sm"
              >
                Rapportera fel
              </Button>
            </div>

            <p className="text-xs text-center text-gray-500">
              Fel-ID: {Date.now().toString(36)}
            </p>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;