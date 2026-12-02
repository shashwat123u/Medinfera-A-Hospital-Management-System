import React, { createContext, useState, useEffect } from 'react';
import { authService } from '../services/authService';
import { setAccessToken, setRefreshToken as saveRefreshToken, getRefreshToken, clearTokens } from '../services/api';

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const restoreSession = async () => {
      const storedRefreshToken = getRefreshToken();
      if (storedRefreshToken) {
        try {
          // Step 1: exchange refresh token for a new access token
          const refreshRes = await authService.refresh(storedRefreshToken);
          const { accessToken, refreshToken: newRefreshToken } = refreshRes.data.data;
          setAccessToken(accessToken);
          saveRefreshToken(newRefreshToken);

          // Step 2: fetch the authenticated user
          const meRes = await authService.me();
          setUser(meRes.data.data);
          setIsAuthenticated(true);
        } catch (error) {
          clearTokens();
        }
      }
      setIsLoading(false);
    };

    restoreSession();
  }, []);

  const login = async (email, password) => {
    const response = await authService.login({ email, password });
    const { accessToken, refreshToken, user } = response.data.data;
    setAccessToken(accessToken);
    saveRefreshToken(refreshToken);
    setUser(user);
    setIsAuthenticated(true);
    return user;
  };

  const logout = async () => {
    const refreshToken = getRefreshToken();
    try {
      if (refreshToken) {
        await authService.logout(refreshToken);
      }
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      clearTokens();
      setUser(null);
      setIsAuthenticated(false);
      window.location.href = '/login';
    }
  };

  const changePassword = async (data) => {
    await authService.changePassword(data);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        isLoading,
        login,
        logout,
        changePassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
