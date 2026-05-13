// src/utils/auth.js
// ✅ SECURITY: In-memory storage for access token (cleared on page close)
// Refresh token is now handled by httpOnly cookie (backend only)
// NEVER use localStorage for sensitive tokens!

let accessTokenMemory = null;  // In-memory storage
const ACCESS_TOKEN_KEY = 'access_token_session';  // SessionStorage only (fallback)

// Initialize tokens from storage on page load
const initializeTokens = () => {
  if (!accessTokenMemory) {
    accessTokenMemory = sessionStorage.getItem(ACCESS_TOKEN_KEY);
  }
};

// Call initialization
initializeTokens();

export const setTokens = (accessToken) => {
  console.log('[Auth Utils] setTokens called with token:', accessToken.slice(0, 20) + '...');
  // Access token in memory (cleared when page closes)
  accessTokenMemory = accessToken;
  
  // Fallback: Store in sessionStorage (cleared when tab closes)
  sessionStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
  console.log('[Auth Utils] Token stored in memory and sessionStorage');
  
  // No longer store refresh token - it's in httpOnly cookie
};

export const getAccessToken = () => {
  // Return in-memory token first (fastest)
  if (accessTokenMemory) {
    console.log('[Auth Utils] getAccessToken returning in-memory token:', accessTokenMemory.slice(0, 20) + '...');
    return accessTokenMemory;
  }
  
  // Fallback to sessionStorage (cleared when tab closes)
  const sessionToken = sessionStorage.getItem(ACCESS_TOKEN_KEY);
  if (sessionToken) {
    console.log('[Auth Utils] getAccessToken returning sessionStorage token:', sessionToken.slice(0, 20) + '...');
  } else {
    console.warn('[Auth Utils] getAccessToken: NO TOKEN FOUND');
  }
  return sessionToken;
};

export const clearTokens = () => {
  // Clear in-memory token
  accessTokenMemory = null;
  
  // Also clear any fallback sessionStorage token
  sessionStorage.removeItem(ACCESS_TOKEN_KEY);
};

export const isAuthenticated = () => {
  return !!getAccessToken();
};