import axios from "axios";
import type { AxiosError, AxiosRequestConfig } from "axios";
import {
  clearToken,
  goToLogin,
  readToken,
  storeToken,
} from "@/lib/session-token";

const SERVER_URL = import.meta.env.VITE_VRAKSH_SERVER_URL;

const axiosInstance = axios.create({
  baseURL: SERVER_URL,
  headers: { "Content-Type": "application/json" },
  withCredentials: true, // Include credentials (cookies) in requests
});

interface QueuedRequest {
  resolve: (token: string) => void;
  reject: (error: Error) => void;
}

let isRefreshing = false;
let failedQueue: QueuedRequest[] = [];

const processQueue = (error: Error | null = null, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else if (token) {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

// Add a request interceptor
axiosInstance.interceptors.request.use(
  (config) => {
    const publicRoutes = ["/api/branch/username/", "/api/auth/refresh"];

    const isPublicRoute = publicRoutes.some((route) =>
      config.url?.includes(route)
    );

    if (!isPublicRoute) {
      const token = readToken();
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }

    return config;
  },
  (error) => Promise.reject(error)
);

interface RefreshTokenResponse {
  data: {
    access_token: string;
    success: boolean;
  };
}

// Add a response interceptor
axiosInstance.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as AxiosRequestConfig & { _retry?: boolean };

    // If the error is not 401 or the request has already been retried, reject.
    // A refused refresh must not wait for itself in the queue below.
    if (
      error.response?.status !== 401 ||
      originalRequest._retry ||
      originalRequest.url?.includes("/api/auth/refresh")
    ) {
      return Promise.reject(error);
    }

    if (isRefreshing) {
      // If a refresh is already in progress, queue this request
      return new Promise<string>((resolve, reject) => {
        failedQueue.push({ resolve, reject });
      })
        .then((token) => {
          if (originalRequest.headers) {
            originalRequest.headers.Authorization = `Bearer ${token}`;
          }
          return axiosInstance(originalRequest);
        })
        .catch((err) => Promise.reject(err));
    }

    originalRequest._retry = true;
    isRefreshing = true;

    try {
      // Get current token for refresh attempt
      const currentToken = readToken();
      
      if (!currentToken) {
        throw new Error("No access token available");
      }

      const response = await axiosInstance.get<RefreshTokenResponse>("/api/auth/refresh", {
        timeout: 60000,
        headers: {
          Authorization: `Bearer ${currentToken}`
        }
      });

      const { access_token } = response.data.data;

      if (access_token) {
        storeToken(access_token);

        // Update Authorization header
        axiosInstance.defaults.headers.common["Authorization"] = `Bearer ${access_token}`;
        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${access_token}`;
        }

        // Process queued requests
        processQueue(null, access_token);

        return axiosInstance(originalRequest);
      }
    } catch (refreshError) {
      processQueue(refreshError as Error, null);
      clearToken();
      goToLogin();
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  }
);

export default axiosInstance;
