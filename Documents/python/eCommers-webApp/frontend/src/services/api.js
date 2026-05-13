import axios from 'axios';
import { getAccessToken, setTokens, clearTokens } from '../utils/auth.js';

const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL,
  withCredentials: true,  // ✅ Include httpOnly cookies in requests
  headers: {
    'Content-Type': 'application/json',
  },
});

// Store token expiry time
let tokenExpiryTime = null;
let autoRefreshTimeout = null;

// ✅ Get CSRF token from meta tag (if available)
const getCsrfToken = () => {
  const token = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
  return token || null;
};

// ✅ Set up auto-refresh before token expires
const setupAutoRefresh = (expiresIn = 15) => {
  // Clear previous timeout
  if (autoRefreshTimeout) {
    clearTimeout(autoRefreshTimeout);
  }
  
  // Refresh after (expiresIn - 2) minutes to avoid expiry mid-request
  const refreshAfter = (expiresIn - 2) * 60 * 1000;
  
  autoRefreshTimeout = setTimeout(() => {
    refreshAccessToken();
  }, refreshAfter);
};

// Global flag to prevent concurrent refresh attempts
let isRefreshing = false;
let failedQueue = [];
let refreshPromise = null;

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.originalRequest.headers.Authorization = `Bearer ${token}`;
      prom.resolve(api(prom.originalRequest));
    }
  });
  failedQueue = [];
};

// ✅ Manually refresh access token (now uses httpOnly cookie)
const refreshAccessToken = async () => {
  if (refreshPromise) {
    console.log('[API] Token refresh already pending, reusing existing promise');
    return refreshPromise;
  }

  refreshPromise = (async () => {
    console.log('[API] Attempting token refresh...');
    try {
      const response = await api.post('/auth/refresh', {});
      const { access_token } = response.data;
      console.log('[API] Token refresh successful');
      setTokens(access_token);  // Only set access token
      setupAutoRefresh(15);  // Restart auto-refresh timer
      return access_token;
    } catch (error) {
      console.error('[API] Token refresh failed:', error.response?.status, error.response?.data?.detail);
      clearTokens();
      throw error;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
};

// Request interceptor to add access token & CSRF protection
api.interceptors.request.use(
  (config) => {
    const token = getAccessToken();
    console.log(`[API Request] ${config.method.toUpperCase()} ${config.url}`, { hasToken: !!token, tokenLength: token ? token.length : 0 });
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log(`[API] Authorization header SET for ${config.url}: Bearer ${token.slice(0, 20)}...`);
    } else {
      console.warn(`[API] ⚠️ NO TOKEN for ${config.method.toUpperCase()} ${config.url}`);
    }
    
    console.log(`[API] Final headers for ${config.url}:`, {
      'Content-Type': config.headers['Content-Type'],
      'Authorization': config.headers.Authorization ? config.headers.Authorization.substring(0, 30) + '...' : 'NONE',
      'withCredentials': config.withCredentials
    });
    
    // ✅ Add CSRF token for POST/PUT/DELETE requests
    const csrfToken = getCsrfToken();
    if (csrfToken && ['POST', 'PUT', 'DELETE', 'PATCH'].includes(config.method?.toUpperCase())) {
      config.headers['X-CSRF-Token'] = csrfToken;
    }
    
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to handle token refresh & errors
api.interceptors.response.use(
  (response) => {
    console.log(`[API Response] ${response.config.method.toUpperCase()} ${response.config.url} - ${response.status}`);
    return response;
  },
  async (error) => {
    const originalRequest = error.config;
    console.error(`[API Error] ${error.config.method.toUpperCase()} ${error.config.url} - ${error.response?.status}`, error.response?.data);

    // ✅ Do NOT retry refresh endpoint itself
    if (originalRequest.url.includes('/auth/refresh')) {
      console.error('[API] Refresh endpoint failed, not retrying');
      return Promise.reject(error);
    }

    // Handle 401 Unauthorized (token expired or invalid)
    if (error.response?.status === 401 && !originalRequest._retry) {
      console.warn('[API] Got 401, attempting token refresh...');
      if (isRefreshing) {
        // If refresh is already in progress, queue this request
        console.log('[API] Token refresh already in progress, queueing request');
        originalRequest._retry = true;
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject, originalRequest });
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        console.log('[API] Calling refreshAccessToken()...');
        const newToken = await refreshAccessToken();
        
        if (newToken) {
          console.log('[API] Token refresh succeeded, retrying original request');
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
          processQueue(null, newToken);
          return api(originalRequest);
        }
      } catch (refreshError) {
        console.error('[API] Token refresh failed:', refreshError.message);
        processQueue(refreshError, null);
        
        // Only redirect to login if not already on login page
        if (!window.location.pathname.includes('/login')) {
          console.log('[API] Redirecting to login after refresh failure');
          clearTokens();
          window.location.href = '/login';
        }
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false;
      }
    }

    // Handle 403 Forbidden (permission denied)
    if (error.response?.status === 403) {
      console.error('[API] Access denied (403)');
      // Optional: redirect to unauthorized page
    }

    return Promise.reject(error);
  }
);

// ✅ Export function to start auto-refresh when app loads
export const startTokenAutoRefresh = () => {
  const token = getAccessToken();
  if (token) {
    setupAutoRefresh(15);  // 15 minute expiry
  }
};

// ✅ Export function to stop auto-refresh on logout
export const stopTokenAutoRefresh = () => {
  if (autoRefreshTimeout) {
    clearTimeout(autoRefreshTimeout);
  }
};

// ✅ Initialize auth on app load (call this in AuthContext)
export const initializeAuth = async () => {
  try {
    // Try to refresh token on app load
    await refreshAccessToken();
    startTokenAutoRefresh();  // Start auto-refresh if successful
    return true; // Indicate success
  } catch (error) {
    // Refresh failed - check if we have a valid access token
    const existingToken = getAccessToken();
    if (existingToken) {
      // Try to validate the existing token by making a test request
      try {
        await api.get('/auth/profile');
        // Token is still valid, start auto-refresh
        startTokenAutoRefresh();
        return true; // User is still authenticated
      } catch (profileError) {
        // Token is also invalid, clear everything
        clearTokens();
        return false;
      }
    } else {
      // No token at all
      clearTokens();
      return false;
    }
  }
};

export default api;
