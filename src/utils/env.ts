// Environment configuration with validation
// This centralizes all environment variable access and provides type safety

interface EnvironmentConfig {
  apiUrl: string;
  appVersion: string;
  jwtSecret: string;
  sessionSecret: string;
  enableAnalytics: boolean;
  enableMonitoring: boolean;
  sentryDsn?: string;
  environment: 'development' | 'production' | 'test';
}

function getEnvVar(key: string, defaultValue?: string): string {
  const value = import.meta.env[key] || defaultValue;
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

function getBooleanEnv(key: string, defaultValue: boolean = false): boolean {
  const value = import.meta.env[key];
  if (value === undefined) return defaultValue;
  return value === 'true' || value === '1';
}

// Validate environment variables on app start
export function validateEnvironment(): void {
  const required = ['VITE_API_URL'];
  const missing = required.filter(key => !import.meta.env[key]);

  if (missing.length > 0) {
    console.error('Missing required environment variables:', missing);
    throw new Error(`Missing environment variables: ${missing.join(', ')}`);
  }

  // Warn about missing secrets in production
  if (import.meta.env.PROD) {
    const secrets = ['VITE_JWT_SECRET', 'VITE_SESSION_SECRET'];
    const missingSecrets = secrets.filter(key => !import.meta.env[key]);

    if (missingSecrets.length > 0) {
      console.warn('Missing recommended secrets:', missingSecrets);
    }
  }
}

// Export typed environment configuration
export const env: EnvironmentConfig = {
  apiUrl: getEnvVar('VITE_API_URL', 'https://api.swipeedit.com/v1'),
  appVersion: getEnvVar('VITE_APP_VERSION', '1.0.0'),
  jwtSecret: getEnvVar('VITE_JWT_SECRET', import.meta.env.DEV ? 'dev-jwt-secret' : ''),
  sessionSecret: getEnvVar('VITE_SESSION_SECRET', import.meta.env.DEV ? 'dev-session-secret' : ''),
  enableAnalytics: getBooleanEnv('VITE_ENABLE_ANALYTICS', false),
  enableMonitoring: getBooleanEnv('VITE_ENABLE_MONITORING', false),
  sentryDsn: import.meta.env.VITE_SENTRY_DSN,
  environment: (import.meta.env.MODE as any) || 'development',
};

// Throw error if secrets are missing in production
if (import.meta.env.PROD && (!env.jwtSecret || !env.sessionSecret)) {
  throw new Error('JWT_SECRET and SESSION_SECRET must be set in production');
}

export default env;
