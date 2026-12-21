import React, { createContext, useState, useContext, useEffect } from 'react';
import { authApi } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('token') || null);
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('user');
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Optionally validate token on initial app load if token exists
    if (token && !user) {
      authApi.getCurrentUser()
        .then((userData) => {
          setUser(userData);
          localStorage.setItem('user', JSON.stringify(userData));
        })
        .catch(() => {
          logout();
        });
    }
  }, [token]);

  const login = async (email, password) => {
    setLoading(true);
    try {
      const data = await authApi.login({ email, password });
      const userDetails = {
        id: data.userId,
        name: data.name,
        email: data.email,
        role: data.role.toLowerCase(), // Normalize to 'patient' | 'doctor' | 'admin'
      };

      setToken(data.token);
      setUser(userDetails);

      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(userDetails));
      setLoading(false);
      return userDetails;
    } catch (err) {
      setLoading(false);
      const msg = err.response?.data?.error || 'Login failed. Please check your credentials.';
      throw new Error(msg);
    }
  };

  const register = async (userData) => {
    setLoading(true);
    try {
      const data = await authApi.register(userData);
      const userDetails = {
        id: data.userId,
        name: data.name,
        email: data.email,
        role: data.role.toLowerCase(),
      };

      setToken(data.token);
      setUser(userDetails);

      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(userDetails));
      setLoading(false);
      return userDetails;
    } catch (err) {
      setLoading(false);
      const msg = err.response?.data?.error || 'Registration failed.';
      throw new Error(msg);
    }
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout, isAuthenticated: !!token && !!user, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}
