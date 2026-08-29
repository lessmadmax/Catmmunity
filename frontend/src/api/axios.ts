import axios, { AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import toast from 'react-hot-toast';
import { useAuthStore } from '@/store/authStore';
import type { ApiResponse } from '@/types';

const REFRESH_URL = '/auth/refresh';

const instance: AxiosInstance = axios.create({
  baseURL: '/api',
  timeout: 10000,
  withCredentials: true,
});

let isRefreshing = false;
let refreshSubscribers: Array<(token: string) => void> = [];

const onRefreshed = (token: string) => {
  refreshSubscribers.forEach((cb) => cb(token));
  refreshSubscribers = [];
};

const addRefreshSubscriber = (cb: (token: string) => void) => {
  refreshSubscribers.push(cb);
};

instance.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const accessToken = useAuthStore.getState().accessToken;
    if (accessToken) {
      config.headers.Authorization = `Bearer ${accessToken}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

instance.interceptors.response.use(
  (response) => {
    const data = response.data as ApiResponse<any>;
    if (data && typeof data === 'object' && 'code' in data && 'data' in data) {
      return data.data;
    }
    return response.data;
  },
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (originalRequest.url === REFRESH_URL) {
        useAuthStore.getState().logout();
        toast.error('로그인이 필요합니다.');
        return Promise.reject(error);
      }

      if (isRefreshing) {
        return new Promise((resolve) => {
          addRefreshSubscriber((token: string) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            resolve(instance(originalRequest));
          });
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const refreshToken = useAuthStore.getState().refreshToken;
        if (!refreshToken) {
          throw new Error('No refresh token');
        }

        const refreshResponse = await axios.post(
          '/api' + REFRESH_URL,
          { refreshToken },
          { withCredentials: true }
        );
        const newAccessToken = refreshResponse.data.data?.accessToken;
        const newRefreshToken = refreshResponse.data.data?.refreshToken;

        if (newAccessToken) {
          useAuthStore.getState().login(
            useAuthStore.getState().user,
            newAccessToken,
            newRefreshToken
          );
          onRefreshed(newAccessToken);
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
          return instance(originalRequest);
        } else {
          throw new Error('No access token');
        }
      } catch (refreshError) {
        useAuthStore.getState().logout();
        toast.error('로그인이 만료되었습니다. 다시 로그인해주세요.');
        if (window.location.pathname !== '/login') {
          window.location.href = '/login';
        }
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    if (error.response?.data?.message) {
      toast.error(error.response.data.message);
    } else if (error.message && !error.response) {
      toast.error('네트워크 오류가 발생했습니다.');
    }

    return Promise.reject(error);
  }
);

export default instance;
