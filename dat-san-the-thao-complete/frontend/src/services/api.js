import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const TOKEN_KEYS = {
  ACCESS: 'datsan_access_token',
  REFRESH: 'datsan_refresh_token',
};

export function getStoredTokens() {
  return {
    accessToken: localStorage.getItem(TOKEN_KEYS.ACCESS),
    refreshToken: localStorage.getItem(TOKEN_KEYS.REFRESH),
  };
}

export function setStoredTokens({ accessToken, refreshToken }) {
  if (accessToken) localStorage.setItem(TOKEN_KEYS.ACCESS, accessToken);
  if (refreshToken) localStorage.setItem(TOKEN_KEYS.REFRESH, refreshToken);
}

export function clearStoredTokens() {
  localStorage.removeItem(TOKEN_KEYS.ACCESS);
  localStorage.removeItem(TOKEN_KEYS.REFRESH);
}

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const { accessToken } = getStoredTokens();
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest?._retry) {
      const { refreshToken } = getStoredTokens();
      if (refreshToken && !originalRequest?.url?.includes('/auth/refresh')) {
        originalRequest._retry = true;
        try {
          const res = await axios.post(`${API_BASE_URL}/auth/refresh`, { refreshToken });
          const nextAccess = res.data?.data?.accessToken;
          const nextRefresh = res.data?.data?.refreshToken;
          setStoredTokens({ accessToken: nextAccess, refreshToken: nextRefresh });
          originalRequest.headers.Authorization = `Bearer ${nextAccess}`;
          return api(originalRequest);
        } catch {
          clearStoredTokens();
          window.dispatchEvent(new Event('auth:session-expired'));
        }
      }
    }
    return Promise.reject(error);
  }
);

export default api;
