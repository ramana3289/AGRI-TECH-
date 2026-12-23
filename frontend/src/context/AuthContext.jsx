import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authAPI } from '../services/api';
import { ROLE_DASHBOARD_PATH } from '../utils/constants';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('agritech_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('agritech_token') || null);
  const [loading, setLoading] = useState(true);

  const clearSession = useCallback(() => {
    localStorage.removeItem('agritech_token');
    localStorage.removeItem('agritech_user');
    setToken(null);
    setUser(null);
  }, []);

  const persistSession = useCallback((nextToken, nextUser) => {
    localStorage.setItem('agritech_token', nextToken);
    localStorage.setItem('agritech_user', JSON.stringify(nextUser));
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  const refreshUser = useCallback(async () => {
    const storedToken = localStorage.getItem('agritech_token');
    if (!storedToken) {
      setLoading(false);
      return null;
    }
    try {
      const { data } = await authAPI.me();
      localStorage.setItem('agritech_user', JSON.stringify(data.user));
      setUser(data.user);
      setToken(storedToken);
      return data.user;
    } catch {
      clearSession();
      return null;
    } finally {
      setLoading(false);
    }
  }, [clearSession]);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  useEffect(() => {
    const onUnauthorized = () => clearSession();
    window.addEventListener('agritech:unauthorized', onUnauthorized);
    return () => window.removeEventListener('agritech:unauthorized', onUnauthorized);
  }, [clearSession]);

  const login = async (credentials) => {
    const { data } = await authAPI.login(credentials);
    persistSession(data.token, data.user);
    return data.user;
  };

  const register = async (payload) => {
    const { data } = await authAPI.register(payload);
    persistSession(data.token, data.user);
    return data.user;
  };

  const resetWithToken = async (resetToken, newPassword) => {
    const { data } = await authAPI.resetPassword(resetToken, newPassword);
    persistSession(data.token, data.user);
    return data.user;
  };

  const updateProfile = async (payload) => {
    const { data } = await authAPI.updateProfile(payload);
    localStorage.setItem('agritech_user', JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  };

  const uploadAvatar = async (file) => {
    const fd = new FormData();
    fd.append('avatar', file);
    const { data } = await authAPI.uploadAvatar(fd);
    localStorage.setItem('agritech_user', JSON.stringify(data.user));
    setUser(data.user);
    return data.user;
  };

  const toggleWishlist = async (productId) => {
    const { data } = await authAPI.toggleWishlist(productId);
    setUser((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, wishlist: data.wishlistIds };
      localStorage.setItem('agritech_user', JSON.stringify(updated));
      return updated;
    });
    return data;
  };

  const toggleSavedLand = async (landId) => {
    const { data } = await authAPI.toggleSavedLand(landId);
    setUser((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, savedLands: data.savedLandIds };
      localStorage.setItem('agritech_user', JSON.stringify(updated));
      return updated;
    });
    return data;
  };

  const logout = () => clearSession();

  const dashboardPath = user ? ROLE_DASHBOARD_PATH[user.role] || '/' : '/login';
  const wishlistIds = (user?.wishlist || []).map((id) => (typeof id === 'object' ? id._id : String(id)));
  const savedLandIds = (user?.savedLands || []).map((id) =>
    typeof id === 'object' ? id._id : String(id)
  );

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(user && token),
        dashboardPath,
        wishlistIds,
        savedLandIds,
        login,
        register,
        resetWithToken,
        logout,
        updateProfile,
        uploadAvatar,
        toggleWishlist,
        toggleSavedLand,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
