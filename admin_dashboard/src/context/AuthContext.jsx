import React, { createContext, useContext, useState, useEffect } from 'react';
import { billingClient } from '../api/client';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const response = await billingClient.get('/auth/me');
      if (response.success && response.user && response.user.role === 'ADMIN') {
        setUser(response.user);
      } else {
        setUser(null);
      }
    } catch (err) {
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email, password) => {
    try {
      setError(null);
      const response = await billingClient.post('/auth/login', { email, password });
      if (response.success && response.user) {
        if (response.user.role !== 'ADMIN') {
          setError('Access denied. Administrator privileges required.');
          return false;
        }
        setUser(response.user);
        return true;
      }
      return false;
    } catch (err) {
      setError(err.message || 'Login failed');
      return false;
    }
  };

  const logout = async () => {
    try {
      await billingClient.post('/auth/logout', {});
    } catch (err) {
      console.error('Logout error:', err);
    } finally {
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isLoading, error }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
