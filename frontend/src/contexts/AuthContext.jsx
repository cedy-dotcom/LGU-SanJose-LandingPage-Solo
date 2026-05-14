import { createContext, useState, useEffect, useCallback } from 'react';
import axiosInstance from '../lib/axios';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const isAdminRoute = useCallback((pathname) => {
    return pathname.startsWith('/Dashboard') || pathname === '/Login';
  }, []);

  // Check if user is already authenticated on mount
  const checkAuth = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const pathname = typeof window !== 'undefined' ? window.location.pathname : '/';
      const endpoint = isAdminRoute(pathname)
        ? '/auth/check-admin-auth'
        : '/auth/check-user-auth';

      const response = await axiosInstance.get(endpoint, {
        withCredentials: true,
      });

      if (response.data && response.data.user) {
        setUser(response.data.user);
      } else {
        setUser(null);
      }
    } catch (err) {
      // User is not authenticated, which is normal
      setUser(null);
      if (err.response?.status !== 401) {
        console.error('Auth check failed:', err);
      }
    } finally {
      setLoading(false);
    }
  }, [isAdminRoute]);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  const login = useCallback(async (username, password) => {
    try {
      setError(null);
      const response = await axiosInstance.post(
        '/auth/user-login',
        { username, password },
        { withCredentials: true }
      );

      if (response.data.user) {
        setUser(response.data.user);
      }
      return response.data;
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Login failed. Please try again.';
      setError(errorMessage);
      setUser(null);
      throw err;
    }
  }, []);

  const register = useCallback(async (fullname, username, password, confirmPassword) => {
    try {
      setError(null);
      const response = await axiosInstance.post(
        '/auth/user-register',
        { fullname, username, password, confirmPassword },
        { withCredentials: true }
      );
      return response.data;
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Registration failed. Please try again.';
      setError(errorMessage);
      throw err;
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await axiosInstance.delete('/auth/user-logout', {
        withCredentials: true,
      });
      setUser(null);
      setError(null);
    } catch (err) {
      console.error('Logout error:', err);
      // Clear local state even if request fails
      setUser(null);
    }
  }, []);

  const isAuthenticated = !!user;
  // Infer user type: if fullname exists, it's a regular user; otherwise admin
  const isAdmin = isAuthenticated && !user?.fullname;
  const isRegularUser = isAuthenticated && !!user?.fullname;

  const value = {
    user,
    loading,
    error,
    login,
    register,
    logout,
    isAuthenticated,
    isAdmin,
    isRegularUser,
    checkAuth,
    setError,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
