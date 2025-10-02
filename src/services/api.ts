// Production-ready API service with error handling, retry logic, and caching

import { AppError, ErrorCode } from '@/utils/errors';
import { MemoryCache } from '@/utils/performance';
import { monitoring } from '@/lib/monitoring';

export interface ApiConfig {
  baseUrl: string;
  timeout: number;
  retryAttempts: number;
  retryDelay: number;
  enableCache: boolean;
  cacheTimeout: number;
  headers?: Record<string, string>;
}

export interface ApiResponse<T> {
  data: T;
  success: boolean;
  message?: string;
  timestamp: string;
  requestId: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    pageSize: number;
    totalPages: number;
    totalItems: number;
    hasNext: boolean;
    hasPrevious: boolean;
  };
}

class ApiService {
  private baseUrl: string;
  private timeout: number;
  private retryAttempts: number;
  private retryDelay: number;
  private cache: MemoryCache<any>;
  private enableCache: boolean;
  private defaultHeaders: Record<string, string>;

  constructor(config: ApiConfig) {
    this.baseUrl = config.baseUrl;
    this.timeout = config.timeout;
    this.retryAttempts = config.retryAttempts;
    this.retryDelay = config.retryDelay;
    this.enableCache = config.enableCache;
    this.cache = new MemoryCache(config.cacheTimeout);
    this.defaultHeaders = {
      'Content-Type': 'application/json',
      'X-Requested-With': 'XMLHttpRequest',
      ...config.headers,
    };
  }

  private async makeRequest<T>(
    endpoint: string,
    options: RequestInit & {
      useCache?: boolean;
      cacheKey?: string;
      retryOnFailure?: boolean;
    } = {}
  ): Promise<ApiResponse<T>> {
    const {
      useCache = this.enableCache && options.method === 'GET',
      cacheKey = `${options.method || 'GET'}_${endpoint}`,
      retryOnFailure = true,
      ...fetchOptions
    } = options;

    // Check cache first
    if (useCache && this.cache.has(cacheKey)) {
      const cachedData = this.cache.get(cacheKey);
      if (cachedData) {
        return cachedData;
      }
    }

    const url = `${this.baseUrl}${endpoint}`;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeout);

    const requestOptions: RequestInit = {
      ...fetchOptions,
      headers: {
        ...this.defaultHeaders,
        ...this.getAuthHeaders(),
        ...fetchOptions.headers,
      },
      signal: controller.signal,
    };

    let lastError: Error;

    const startTime = performance.now();

    for (let attempt = 0; attempt <= this.retryAttempts; attempt++) {
      try {
        const response = await fetch(url, requestOptions);
        clearTimeout(timeoutId);

        const duration = performance.now() - startTime;
        monitoring.trackApiCall(endpoint, method, duration, response.status);

        if (!response.ok) {
          throw this.createHttpError(response);
        }

        const data: ApiResponse<T> = await response.json();

        // Cache successful GET requests
        if (useCache && options.method === 'GET') {
          this.cache.set(cacheKey, data);
        }

        return data;
      } catch (error) {
        lastError = error as Error;

        // Track errors in monitoring
        monitoring.captureError(lastError, {
          endpoint,
          method,
          attempt: attempt + 1,
          maxAttempts: this.retryAttempts + 1
        });

        // Don't retry on client errors (4xx) or abort
        if (
          !retryOnFailure ||
          error instanceof AppError &&
          (error.code === ErrorCode.AUTH_UNAUTHORIZED ||
           error.code === ErrorCode.VALIDATION_FAILED) ||
          error.name === 'AbortError'
        ) {
          break;
        }

        // Wait before retry (exponential backoff)
        if (attempt < this.retryAttempts) {
          await this.delay(this.retryDelay * Math.pow(2, attempt));
        }
      }
    }

    clearTimeout(timeoutId);
    throw lastError;
  }

  private createHttpError(response: Response): AppError {
    const statusCode = response.status;
    let errorCode: ErrorCode;
    let message = response.statusText;

    switch (statusCode) {
      case 400:
        errorCode = ErrorCode.VALIDATION_FAILED;
        message = 'Förfrågan innehåller ogiltiga data';
        break;
      case 401:
        errorCode = ErrorCode.AUTH_UNAUTHORIZED;
        message = 'Behörighet krävs';
        break;
      case 403:
        errorCode = ErrorCode.AUTH_FORBIDDEN;
        message = 'Åtkomst nekad';
        break;
      case 404:
        errorCode = ErrorCode.NETWORK_NOT_FOUND;
        message = 'Resursen kunde inte hittas';
        break;
      case 408:
        errorCode = ErrorCode.NETWORK_TIMEOUT;
        message = 'Förfrågan tog för lång tid';
        break;
      case 429:
        errorCode = ErrorCode.API_RATE_LIMITED;
        message = 'För många förfrågningar';
        break;
      case 500:
      case 502:
      case 503:
      case 504:
        errorCode = ErrorCode.NETWORK_SERVER_ERROR;
        message = 'Serverfel';
        break;
      default:
        errorCode = ErrorCode.NETWORK_SERVER_ERROR;
    }

    return new AppError({
      code: errorCode,
      message,
      technicalDetails: { status: statusCode, url: response.url },
    });
  }

  private getAuthHeaders(): Record<string, string> {
    const token = this.getStoredToken();
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  private getStoredToken(): string | null {
    return localStorage.getItem('swipeedit_token') || sessionStorage.getItem('swipeedit_token');
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  // Auth endpoints
  async login(credentials: { email: string; password: string }): Promise<ApiResponse<{
    user: any;
    token: string;
    refreshToken: string;
  }>> {
    return this.makeRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
      useCache: false,
    });
  }

  async register(userData: {
    name: string;
    email: string;
    password: string;
  }): Promise<ApiResponse<{ user: any; token: string }>> {
    return this.makeRequest('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
      useCache: false,
    });
  }

  async refreshToken(refreshToken: string): Promise<ApiResponse<{
    token: string;
    refreshToken: string;
  }>> {
    return this.makeRequest('/auth/refresh', {
      method: 'POST',
      body: JSON.stringify({ refreshToken }),
      useCache: false,
    });
  }

  async logout(): Promise<ApiResponse<null>> {
    return this.makeRequest('/auth/logout', {
      method: 'POST',
      useCache: false,
    });
  }

  // User endpoints
  async getUser(userId: string): Promise<ApiResponse<any>> {
    return this.makeRequest(`/users/${userId}`);
  }

  async updateUser(userId: string, userData: Partial<any>): Promise<ApiResponse<any>> {
    return this.makeRequest(`/users/${userId}`, {
      method: 'PATCH',
      body: JSON.stringify(userData),
      useCache: false,
    });
  }

  // Project endpoints
  async getProjects(params?: {
    page?: number;
    pageSize?: number;
    category?: string;
    search?: string;
  }): Promise<ApiResponse<PaginatedResponse<any>>> {
    const searchParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          searchParams.append(key, value.toString());
        }
      });
    }

    const endpoint = `/projects${searchParams.toString() ? `?${searchParams.toString()}` : ''}`;
    return this.makeRequest(endpoint);
  }

  async getProject(projectId: string): Promise<ApiResponse<any>> {
    return this.makeRequest(`/projects/${projectId}`);
  }

  async createProject(projectData: any): Promise<ApiResponse<any>> {
    return this.makeRequest('/projects', {
      method: 'POST',
      body: JSON.stringify(projectData),
      useCache: false,
    });
  }

  async updateProject(projectId: string, projectData: Partial<any>): Promise<ApiResponse<any>> {
    return this.makeRequest(`/projects/${projectId}`, {
      method: 'PATCH',
      body: JSON.stringify(projectData),
      useCache: false,
    });
  }

  async deleteProject(projectId: string): Promise<ApiResponse<null>> {
    return this.makeRequest(`/projects/${projectId}`, {
      method: 'DELETE',
      useCache: false,
    });
  }

  // Media endpoints
  async uploadMedia(file: File, onProgress?: (progress: number) => void): Promise<ApiResponse<{
    id: string;
    url: string;
    thumbnail?: string;
    metadata: any;
  }>> {
    const formData = new FormData();
    formData.append('file', file);

    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();

      if (onProgress) {
        xhr.upload.addEventListener('progress', (e) => {
          if (e.lengthComputable) {
            onProgress((e.loaded / e.total) * 100);
          }
        });
      }

      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          try {
            const response = JSON.parse(xhr.responseText);
            resolve(response);
          } catch (error) {
            reject(new AppError({
              code: ErrorCode.API_INVALID_RESPONSE,
              message: 'Invalid response format',
            }));
          }
        } else {
          reject(this.createHttpError({
            status: xhr.status,
            statusText: xhr.statusText,
            url: `${this.baseUrl}/media/upload`,
          } as Response));
        }
      };

      xhr.onerror = () => {
        reject(new AppError({
          code: ErrorCode.MEDIA_UPLOAD_FAILED,
          message: 'File upload failed',
        }));
      };

      xhr.ontimeout = () => {
        reject(new AppError({
          code: ErrorCode.NETWORK_TIMEOUT,
          message: 'Upload timeout',
        }));
      };

      xhr.timeout = this.timeout;

      const token = this.getStoredToken();
      if (token) {
        xhr.setRequestHeader('Authorization', `Bearer ${token}`);
      }

      xhr.open('POST', `${this.baseUrl}/media/upload`);
      xhr.send(formData);
    });
  }

  async deleteMedia(mediaId: string): Promise<ApiResponse<null>> {
    return this.makeRequest(`/media/${mediaId}`, {
      method: 'DELETE',
      useCache: false,
    });
  }

  // Social media endpoints
  async getSocialAccounts(): Promise<ApiResponse<any[]>> {
    return this.makeRequest('/social/accounts');
  }

  async connectSocialAccount(platform: string, authCode: string): Promise<ApiResponse<any>> {
    return this.makeRequest(`/social/connect/${platform}`, {
      method: 'POST',
      body: JSON.stringify({ authCode }),
      useCache: false,
    });
  }

  async disconnectSocialAccount(accountId: string): Promise<ApiResponse<null>> {
    return this.makeRequest(`/social/accounts/${accountId}`, {
      method: 'DELETE',
      useCache: false,
    });
  }

  async schedulePost(postData: any): Promise<ApiResponse<any>> {
    return this.makeRequest('/social/posts', {
      method: 'POST',
      body: JSON.stringify(postData),
      useCache: false,
    });
  }

  async getScheduledPosts(params?: {
    page?: number;
    pageSize?: number;
    status?: string;
    platform?: string;
  }): Promise<ApiResponse<PaginatedResponse<any>>> {
    const searchParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          searchParams.append(key, value.toString());
        }
      });
    }

    const endpoint = `/social/posts${searchParams.toString() ? `?${searchParams.toString()}` : ''}`;
    return this.makeRequest(endpoint);
  }

  async updateScheduledPost(postId: string, postData: Partial<any>): Promise<ApiResponse<any>> {
    return this.makeRequest(`/social/posts/${postId}`, {
      method: 'PATCH',
      body: JSON.stringify(postData),
      useCache: false,
    });
  }

  async deleteScheduledPost(postId: string): Promise<ApiResponse<null>> {
    return this.makeRequest(`/social/posts/${postId}`, {
      method: 'DELETE',
      useCache: false,
    });
  }

  // Analytics endpoints
  async getAnalytics(params: {
    startDate: string;
    endDate: string;
    platforms?: string[];
    metrics?: string[];
  }): Promise<ApiResponse<any>> {
    const searchParams = new URLSearchParams();
    searchParams.append('startDate', params.startDate);
    searchParams.append('endDate', params.endDate);

    if (params.platforms) {
      params.platforms.forEach(platform =>
        searchParams.append('platforms', platform)
      );
    }

    if (params.metrics) {
      params.metrics.forEach(metric =>
        searchParams.append('metrics', metric)
      );
    }

    return this.makeRequest(`/analytics?${searchParams.toString()}`);
  }

  async getPostAnalytics(postId: string): Promise<ApiResponse<any>> {
    return this.makeRequest(`/analytics/posts/${postId}`);
  }

  // Templates endpoints
  async getTemplates(params?: {
    category?: string;
    search?: string;
    page?: number;
    pageSize?: number;
  }): Promise<ApiResponse<PaginatedResponse<any>>> {
    const searchParams = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          searchParams.append(key, value.toString());
        }
      });
    }

    const endpoint = `/templates${searchParams.toString() ? `?${searchParams.toString()}` : ''}`;
    return this.makeRequest(endpoint);
  }

  async getTemplate(templateId: string): Promise<ApiResponse<any>> {
    return this.makeRequest(`/templates/${templateId}`);
  }

  // Cache management
  clearCache(): void {
    this.cache.clear();
  }

  getCacheSize(): number {
    return this.cache.size();
  }

  setAuthToken(token: string): void {
    localStorage.setItem('swipeedit_token', token);
  }

  removeAuthToken(): void {
    localStorage.removeItem('swipeedit_token');
    sessionStorage.removeItem('swipeedit_token');
  }
}

// Create singleton instance
const apiConfig: ApiConfig = {
  baseUrl: process.env.REACT_APP_API_URL || 'https://api.swipeedit.com/v1',
  timeout: 30000, // 30 seconds
  retryAttempts: 3,
  retryDelay: 1000, // 1 second
  enableCache: true,
  cacheTimeout: 5 * 60 * 1000, // 5 minutes
  headers: {
    'X-App-Version': process.env.REACT_APP_VERSION || '1.0.0',
  },
};

export const api = new ApiService(apiConfig);
export default api;