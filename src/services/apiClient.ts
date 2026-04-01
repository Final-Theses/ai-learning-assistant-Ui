import axios, { type AxiosInstance, type AxiosRequestConfig } from 'axios';
import { firebaseService } from './firebaseService';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

const API_TIMEOUT = parseInt(import.meta.env.VITE_API_TIMEOUT || '120000');

class ApiClient {
  private client: AxiosInstance;
  private retryMap: Map<string, boolean> = new Map();
  constructor() {
    this.client = axios.create({
      baseURL: `${API_BASE_URL}/api/v1`,
      timeout: API_TIMEOUT,
    });
    this.setupInterceptors();
  }
  private setupInterceptors(): void {
    // Request interceptor
    this.client.interceptors.request.use(
      async (config: any) => {
        if (config?.data instanceof FormData) {
          if (config.headers) {
            delete config.headers['Content-Type'];
            delete config.headers['content-type'];
          }
        } else {
          config.headers = config.headers || {};
          if (!config.headers['Content-Type'] && !config.headers['content-type']) {
            config.headers['Content-Type'] = 'application/json';
          }
        }

        console.log('[API Request]', { method: config.method?.toUpperCase(), url: config.url, baseURL: config.baseURL });
        const user = firebaseService.getCurrentUser();
        if (user) {
          try {
            const token = await firebaseService.getIdToken(user);
            config.headers.Authorization = `Bearer ${token}`;
            console.log('[API Auth] Token attached for user:', user.uid);
          } catch (error) {
            console.error('Failed to get Firebase token:', error);
          }
        } else {
          console.warn('[API Auth] No user logged in');
        }
        return config;
      },
      (error: any) => Promise.reject(error)
    );

    // Response interceptor
    this.client.interceptors.response.use(
      (response: any) => {
        console.log('[API Response]', { status: response.status, url: response.config.url });
        return response;
      },
      async (error: any) => {
        const config = error.config;
        console.error('[API Error]', {
          url: config?.url,
          method: config?.method,
          status: error.response?.status,
          statusText: error.response?.statusText,
          data: error.response?.data,
          message: error.message,
        });

        const requestKey = `${config?.method}:${config?.url}`;
        if (error.response?.status === 401 && !this.retryMap.get(requestKey)) {
          this.retryMap.set(requestKey, true);
          try {
            const user = firebaseService.getCurrentUser();
            if (user) {
              const newToken = await firebaseService.getIdToken(user, true);
              config.headers.Authorization = `Bearer ${newToken}`;
              console.log('[API Retry] Retrying with refreshed token');
              return this.client(config);
            }
          } catch (refreshError) {
            console.error('Failed to refresh Firebase token:', refreshError);
            window.location.href = '/login';
          } finally {
            this.retryMap.delete(requestKey);
          }
        }
        return Promise.reject(error);
      }
    );
  }
  getInstance(): AxiosInstance {
    return this.client;
  }
  get<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    return this.client.get<T>(url, config).then((res: any) => res.data);
  }
  post<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> {
    // Let axios handle FormData automatically (don't force multipart header)
    if (data instanceof FormData) {
      return this.client.post<T>(url, data, config).then((res: any) => res.data);
    }
    return this.client.post<T>(url, data, config).then((res: any) => res.data);
  }
  put<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> {
    return this.client.put<T>(url, data, config).then((res: any) => res.data);
  }
  delete<T>(url: string, config?: AxiosRequestConfig): Promise<T> {
    return this.client.delete<T>(url, config).then((res: any) => res.data);
  }
  patch<T>(url: string, data?: unknown, config?: AxiosRequestConfig): Promise<T> {
    return this.client.patch<T>(url, data, config).then((res: any) => res.data);
  }
}

export const apiClient = new ApiClient();
