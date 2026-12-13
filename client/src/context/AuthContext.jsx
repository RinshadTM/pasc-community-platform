import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, TOKEN_STORAGE_KEY } from '@/services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const res = await api.get('/auth/me');
      setUser(res.data?.data?.user || null);
      return res.data?.data?.user || null;
    } catch {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (identifier, password) => {
    const res = await api.post('/auth/login', { identifier, password });
    const { token, user: loggedInUser } = res.data.data;
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
    }
    setUser(loggedInUser);
    return loggedInUser;
  };

  const register = async (payload) => {
    const res = await api.post('/auth/register', payload);
    const { token, user: registeredUser, applicationRef } = res.data.data;
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
    }
    setUser(registeredUser);
    return { user: registeredUser, applicationRef, message: res.data.message };
  };

  const logout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // Clear local session regardless
    } finally {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      setUser(null);
    }
  };

  const isAdmin = user?.role === 'Super Admin' || user?.role === 'Admin';
  const isApprovedMember =
    isAdmin ||
    (user?.role === 'Member' &&
      user?.memberProfile?.status === 'Approved' &&
      user?.memberProfile?.isActive);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated: Boolean(user),
        isAdmin,
        isApprovedMember,
        login,
        register,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
