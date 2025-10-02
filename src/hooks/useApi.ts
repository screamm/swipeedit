// React hooks for API integration with error handling and loading states

import { useState, useEffect, useCallback, useRef } from 'react';
import { api } from '@/services/api';
import { AppError, handleError } from '@/utils/errors';

interface ApiState<T> {
  data: T | null;
  loading: boolean;
  error: AppError | null;
  lastUpdated: number | null;
}

interface ApiOptions {
  immediate?: boolean;
  onSuccess?: (data: any) => void;
  onError?: (error: AppError) => void;
  retryOnError?: boolean;
  maxRetries?: number;
}

// Generic API hook
export function useApiCall<T>(
  apiCall: () => Promise<any>,
  options: ApiOptions = {}
): ApiState<T> & {
  execute: () => Promise<void>;
  retry: () => Promise<void>;
  reset: () => void;
} {
  const {
    immediate = false,
    onSuccess,
    onError,
    retryOnError = false,
    maxRetries = 3
  } = options;

  const [state, setState] = useState<ApiState<T>>({
    data: null,
    loading: false,
    error: null,
    lastUpdated: null,
  });

  const retryCount = useRef(0);
  const isMounted = useRef(true);

  const execute = useCallback(async () => {
    if (!isMounted.current) return;

    setState(prev => ({ ...prev, loading: true, error: null }));

    try {
      const response = await apiCall();

      if (!isMounted.current) return;

      const data = response.data;
      setState({
        data,
        loading: false,
        error: null,
        lastUpdated: Date.now(),
      });

      retryCount.current = 0;
      onSuccess?.(data);
    } catch (error) {
      if (!isMounted.current) return;

      const appError = error instanceof AppError ? error : new AppError({
        message: error instanceof Error ? error.message : 'Unknown error'
      });

      setState(prev => ({
        ...prev,
        loading: false,
        error: appError,
      }));

      onError?.(appError);
      await handleError(appError);

      // Auto-retry if configured and error is retryable
      if (retryOnError && appError.retryable && retryCount.current < maxRetries) {
        retryCount.current++;
        setTimeout(() => execute(), appError.retryAfter || 1000);
      }
    }
  }, [apiCall, onSuccess, onError, retryOnError, maxRetries]);

  const retry = useCallback(async () => {
    retryCount.current = 0;
    await execute();
  }, [execute]);

  const reset = useCallback(() => {
    setState({
      data: null,
      loading: false,
      error: null,
      lastUpdated: null,
    });
    retryCount.current = 0;
  }, []);

  useEffect(() => {
    isMounted.current = true;
    if (immediate) {
      execute();
    }

    return () => {
      isMounted.current = false;
    };
  }, [immediate, execute]);

  return { ...state, execute, retry, reset };
}

// Authentication hooks
export function useLogin() {
  return useApiCall<{ user: any; token: string }>(
    () => api.login({ email: '', password: '' }),
    { immediate: false }
  );
}

export function useRegister() {
  return useApiCall<{ user: any; token: string }>(
    () => api.register({ name: '', email: '', password: '' }),
    { immediate: false }
  );
}

// User hooks
export function useUser(userId: string, options: ApiOptions = {}) {
  const apiCall = useCallback(
    () => api.getUser(userId),
    [userId]
  );

  return useApiCall(apiCall, {
    immediate: true,
    ...options
  });
}

export function useUpdateUser(userId: string) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<AppError | null>(null);

  const updateUser = useCallback(async (userData: any) => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.updateUser(userId, userData);
      return response.data;
    } catch (error) {
      const appError = error instanceof AppError ? error : new AppError({
        message: error instanceof Error ? error.message : 'Update failed'
      });
      setError(appError);
      await handleError(appError);
      throw appError;
    } finally {
      setLoading(false);
    }
  }, [userId]);

  return { updateUser, loading, error };
}

// Project hooks
export function useProjects(params?: any, options: ApiOptions = {}) {
  const apiCall = useCallback(
    () => api.getProjects(params),
    [JSON.stringify(params)]
  );

  return useApiCall(apiCall, {
    immediate: true,
    ...options
  });
}

export function useProject(projectId: string, options: ApiOptions = {}) {
  const apiCall = useCallback(
    () => api.getProject(projectId),
    [projectId]
  );

  return useApiCall(apiCall, {
    immediate: !!projectId,
    ...options
  });
}

export function useCreateProject() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<AppError | null>(null);

  const createProject = useCallback(async (projectData: any) => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.createProject(projectData);
      return response.data;
    } catch (error) {
      const appError = error instanceof AppError ? error : new AppError({
        message: error instanceof Error ? error.message : 'Creation failed'
      });
      setError(appError);
      await handleError(appError);
      throw appError;
    } finally {
      setLoading(false);
    }
  }, []);

  return { createProject, loading, error };
}

export function useUpdateProject(projectId: string) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<AppError | null>(null);

  const updateProject = useCallback(async (projectData: any) => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.updateProject(projectId, projectData);
      return response.data;
    } catch (error) {
      const appError = error instanceof AppError ? error : new AppError({
        message: error instanceof Error ? error.message : 'Update failed'
      });
      setError(appError);
      await handleError(appError);
      throw appError;
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  return { updateProject, loading, error };
}

export function useDeleteProject() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<AppError | null>(null);

  const deleteProject = useCallback(async (projectId: string) => {
    setLoading(true);
    setError(null);

    try {
      await api.deleteProject(projectId);
      return true;
    } catch (error) {
      const appError = error instanceof AppError ? error : new AppError({
        message: error instanceof Error ? error.message : 'Deletion failed'
      });
      setError(appError);
      await handleError(appError);
      throw appError;
    } finally {
      setLoading(false);
    }
  }, []);

  return { deleteProject, loading, error };
}

// Media hooks
export function useUploadMedia() {
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<AppError | null>(null);

  const uploadMedia = useCallback(async (file: File) => {
    setLoading(true);
    setProgress(0);
    setError(null);

    try {
      const response = await api.uploadMedia(file, (progress) => {
        setProgress(progress);
      });
      return response.data;
    } catch (error) {
      const appError = error instanceof AppError ? error : new AppError({
        message: error instanceof Error ? error.message : 'Upload failed'
      });
      setError(appError);
      await handleError(appError);
      throw appError;
    } finally {
      setLoading(false);
      setProgress(0);
    }
  }, []);

  return { uploadMedia, loading, progress, error };
}

// Social media hooks
export function useSocialAccounts(options: ApiOptions = {}) {
  const apiCall = useCallback(() => api.getSocialAccounts(), []);

  return useApiCall(apiCall, {
    immediate: true,
    ...options
  });
}

export function useConnectSocialAccount() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<AppError | null>(null);

  const connectAccount = useCallback(async (platform: string, authCode: string) => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.connectSocialAccount(platform, authCode);
      return response.data;
    } catch (error) {
      const appError = error instanceof AppError ? error : new AppError({
        message: error instanceof Error ? error.message : 'Connection failed'
      });
      setError(appError);
      await handleError(appError);
      throw appError;
    } finally {
      setLoading(false);
    }
  }, []);

  return { connectAccount, loading, error };
}

export function useScheduledPosts(params?: any, options: ApiOptions = {}) {
  const apiCall = useCallback(
    () => api.getScheduledPosts(params),
    [JSON.stringify(params)]
  );

  return useApiCall(apiCall, {
    immediate: true,
    retryOnError: true,
    ...options
  });
}

export function useSchedulePost() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<AppError | null>(null);

  const schedulePost = useCallback(async (postData: any) => {
    setLoading(true);
    setError(null);

    try {
      const response = await api.schedulePost(postData);
      return response.data;
    } catch (error) {
      const appError = error instanceof AppError ? error : new AppError({
        message: error instanceof Error ? error.message : 'Scheduling failed'
      });
      setError(appError);
      await handleError(appError);
      throw appError;
    } finally {
      setLoading(false);
    }
  }, []);

  return { schedulePost, loading, error };
}

// Analytics hooks
export function useAnalytics(params: any, options: ApiOptions = {}) {
  const apiCall = useCallback(
    () => api.getAnalytics(params),
    [JSON.stringify(params)]
  );

  return useApiCall(apiCall, {
    immediate: !!params.startDate && !!params.endDate,
    ...options
  });
}

export function usePostAnalytics(postId: string, options: ApiOptions = {}) {
  const apiCall = useCallback(
    () => api.getPostAnalytics(postId),
    [postId]
  );

  return useApiCall(apiCall, {
    immediate: !!postId,
    ...options
  });
}

// Templates hooks
export function useTemplates(params?: any, options: ApiOptions = {}) {
  const apiCall = useCallback(
    () => api.getTemplates(params),
    [JSON.stringify(params)]
  );

  return useApiCall(apiCall, {
    immediate: true,
    ...options
  });
}

export function useTemplate(templateId: string, options: ApiOptions = {}) {
  const apiCall = useCallback(
    () => api.getTemplate(templateId),
    [templateId]
  );

  return useApiCall(apiCall, {
    immediate: !!templateId,
    ...options
  });
}

// Polling hook for real-time updates
export function usePolling<T>(
  apiCall: () => Promise<any>,
  interval: number = 30000, // 30 seconds default
  options: ApiOptions = {}
) {
  const [isPolling, setIsPolling] = useState(false);
  const pollInterval = useRef<NodeJS.Timeout>();

  const result = useApiCall<T>(apiCall, {
    immediate: true,
    ...options
  });

  const startPolling = useCallback(() => {
    if (isPolling) return;

    setIsPolling(true);
    pollInterval.current = setInterval(() => {
      result.execute();
    }, interval);
  }, [isPolling, interval, result]);

  const stopPolling = useCallback(() => {
    if (pollInterval.current) {
      clearInterval(pollInterval.current);
      pollInterval.current = undefined;
    }
    setIsPolling(false);
  }, []);

  useEffect(() => {
    return () => {
      if (pollInterval.current) {
        clearInterval(pollInterval.current);
      }
    };
  }, []);

  return {
    ...result,
    isPolling,
    startPolling,
    stopPolling
  };
}

// WebSocket hook for real-time updates
export function useWebSocket(url: string, options: {
  onMessage?: (data: any) => void;
  onError?: (error: Event) => void;
  onOpen?: () => void;
  onClose?: () => void;
  reconnectAttempts?: number;
} = {}) {
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<Event | null>(null);
  const ws = useRef<WebSocket | null>(null);
  const reconnectCount = useRef(0);

  const {
    onMessage,
    onError,
    onOpen,
    onClose,
    reconnectAttempts = 5
  } = options;

  const connect = useCallback(() => {
    try {
      ws.current = new WebSocket(url);

      ws.current.onopen = () => {
        setIsConnected(true);
        setError(null);
        reconnectCount.current = 0;
        onOpen?.();
      };

      ws.current.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          onMessage?.(data);
        } catch (error) {
          console.error('Failed to parse WebSocket message:', error);
        }
      };

      ws.current.onerror = (error) => {
        setError(error);
        onError?.(error);
      };

      ws.current.onclose = () => {
        setIsConnected(false);
        onClose?.();

        // Auto-reconnect
        if (reconnectCount.current < reconnectAttempts) {
          reconnectCount.current++;
          setTimeout(connect, Math.pow(2, reconnectCount.current) * 1000);
        }
      };
    } catch (error) {
      console.error('WebSocket connection failed:', error);
    }
  }, [url, onMessage, onError, onOpen, onClose, reconnectAttempts]);

  const disconnect = useCallback(() => {
    if (ws.current) {
      ws.current.close();
      ws.current = null;
    }
  }, []);

  const sendMessage = useCallback((data: any) => {
    if (ws.current && ws.current.readyState === WebSocket.OPEN) {
      ws.current.send(JSON.stringify(data));
    }
  }, []);

  useEffect(() => {
    connect();
    return disconnect;
  }, [connect, disconnect]);

  return {
    isConnected,
    error,
    sendMessage,
    disconnect
  };
}