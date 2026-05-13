import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { getAccessToken, setTokens, clearTokens } from '../utils/auth.js';
import { login as apiLogin, logout as apiLogout, fetchProfile, signup as apiSignup } from '../services/auth.js';
import { startTokenAutoRefresh, stopTokenAutoRefresh, initializeAuth } from '../services/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      console.log('[AuthContext] initAuth: Initializing auth...');
      try {
        // ✅ First try to refresh token (sets access token in memory)
        const refreshSuccess = await initializeAuth();
        console.log('[AuthContext] initAuth: Token refresh result:', refreshSuccess);
        
        if (refreshSuccess) {
          // ✅ Then fetch user profile if token refresh succeeded
          const response = await fetchProfile();
          console.log('[AuthContext] initAuth: Profile fetched:', response.data);
          setUser(response.data);
        } else {
          // Token refresh failed, user is not authenticated
          console.log('[AuthContext] initAuth: Token refresh failed, user not authenticated');
          setUser(null);
        }
      } catch (error) {
        console.log('[AuthContext] initAuth: Error:', error);
        // Profile fetch failed even after successful refresh
        clearTokens();
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    initAuth();
    
    // ✅ Cleanup: stop auto-refresh on unmount
    return () => {
      stopTokenAutoRefresh();
    };
  }, []);

  const login = async (identifier, password) => {
    console.log('[AuthContext] login called with identifier:', identifier);
    try {
      const response = await apiLogin(identifier, password);
      console.log('[AuthContext] Login response received:', { hasAccessToken: !!response.data.access_token });
      const profile = await fetchProfile();
      console.log('[AuthContext] Profile fetched:', profile.data);
      setUser(profile.data);
      startTokenAutoRefresh();  // ✅ Start auto-refresh after successful login
      // Note: loading state is not updated here - it's only updated on app init
      return profile.data;
    } catch (error) {
      console.error('[AuthContext] Login failed:', error);
      clearTokens();
      setUser(null);
      throw error;
    }
  };

  const signup = async (name, email, mobileNumber, password) => {
    const response = await apiSignup(name, email, password, mobileNumber || null);
    return response.data;
  };

  const logout = () => {
    apiLogout();
    stopTokenAutoRefresh();  // ✅ Stop auto-refresh on logout
    setUser(null);
  };

  const value = useMemo(
    () => ({ user, loading, login, logout, signup, isAuthenticated: Boolean(user) }),
    [user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return context;
}
