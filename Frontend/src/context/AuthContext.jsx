import React, { createContext, useContext, useState, useEffect } from 'react';
import { authenticateMockUser } from '../data/mockAuth';
import {
  loadFromStorage,
  saveToStorage,
  removeFromStorage,
  STORAGE_KEYS,
} from '../services/storageService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => loadFromStorage(STORAGE_KEYS.AUTH_USER, null));

  useEffect(() => {
    if (user) {
      saveToStorage(STORAGE_KEYS.AUTH_USER, user);
    } else {
      removeFromStorage(STORAGE_KEYS.AUTH_USER);
    }
  }, [user]);

  const login = (email, password, role) => {
    const result = authenticateMockUser(email, password, role);
    if (result.error) {
      return { success: false, error: result.error };
    }
    setUser(result.user);
    return { success: true, user: result.user };
  };

  const logout = () => {
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isAuthenticated: Boolean(user) }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
