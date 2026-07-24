import axios from "axios";
import { storage } from "@/src/api/storage";
import { API_BASE_URL } from "@/src/config/api";

const api = axios.create({
  baseURL: API_BASE_URL,
});

let accessToken: string | null = null;
let refreshToken: string | null = null;

let isRefreshing = false;
let refreshSubscribers: ((token: string) => void)[] = [];

// ----------------------
// Token helpers
// ----------------------
export const loadTokens = async () => {
  accessToken = await storage.get("accessToken");
  refreshToken = await storage.get("refreshToken");
};

export const saveTokens = async (access: string, refresh?: string) => {
  accessToken = access;
  await storage.set("accessToken", access);

  if (refresh) {
    refreshToken = refresh;
    await storage.set("refreshToken", refresh);
  }
};

export const clearTokens = async () => {
  accessToken = null;
  refreshToken = null;

  await storage.remove("accessToken");
  await storage.remove("refreshToken");
};

// ----------------------
// Request interceptor (FIXED)
// ----------------------
api.interceptors.request.use((config) => {
  if (accessToken) {
    config.headers = config.headers ?? {};
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

// ----------------------
// Refresh helpers
// ----------------------
const subscribeTokenRefresh = (cb: (token: string) => void) => {
  refreshSubscribers.push(cb);
};

const onRefreshed = (token: string) => {
  refreshSubscribers.forEach((cb) => cb(token));
  refreshSubscribers = [];
};

// ----------------------
// Response interceptor
// ----------------------
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      refreshToken
    ) {
      if (isRefreshing) {
        return new Promise((resolve) => {
          subscribeTokenRefresh((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            resolve(api(originalRequest));
          });
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        // FIXED: use api instance + correct endpoint
        const res = await api.post("/api/token/refresh/", {
          refresh: refreshToken,
        });

        const newAccess = res.data.access;

        await saveTokens(newAccess);

        onRefreshed(newAccess);

        originalRequest.headers.Authorization = `Bearer ${newAccess}`;
        return api(originalRequest);
      } catch (err) {
        await clearTokens();
        return Promise.reject(err);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

export default api;