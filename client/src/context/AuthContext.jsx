import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { loginAdmin, logoutAdmin, getMe } from '../api/http.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const checkAuth = useCallback(async () => {
    try {
      const data = await getMe();
      if (data?.admin) {
        setAdmin(data.admin);
      } else {
        setAdmin(null);
      }
    } catch {
      setAdmin(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  async function login(email, password) {
    const data = await loginAdmin(email, password);
    if (data?.user) {
      setAdmin(data.user);
    }
    return data;
  }

  async function logout() {
    try {
      await logoutAdmin();
    } catch {
      // Ignore network errors on logout
    } finally {
      setAdmin(null);
    }
  }

  const value = {
    admin,
    isAuthenticated: Boolean(admin),
    isLoading,
    login,
    logout,
    checkAuth
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
