import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import { setAuthToken } from '../services/api.js';

const STORAGE_KEY = 'iror_auth_state';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [authState, setAuthState] = useState(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) {
      return { token: null, user: null };
    }
    try {
      const parsed = JSON.parse(stored);
      return {
        token: parsed.token || null,
        user: parsed.user || null,
      };
    } catch {
      return { token: null, user: null };
    }
  });

  useEffect(() => {
    setAuthToken(authState.token);
  }, [authState.token]);

  useEffect(() => {
    if (authState.token) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(authState));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, [authState]);

  const login = useCallback((payload) => {
    setAuthState({
      token: payload.token,
      user: payload.user,
    });
  }, []);

  const logout = useCallback(() => {
    setAuthState({ token: null, user: null });
  }, []);

  const setUser = useCallback((updater) => {
    setAuthState((current) => {
      const nextUser = typeof updater === 'function' ? updater(current.user) : updater;
      return { ...current, user: nextUser };
    });
  }, []);

  const value = useMemo(
    () => ({
      user: authState.user,
      token: authState.token,
      role: authState.user?.role || 'guest',
      login,
      logout,
      setUser,
    }),
    [authState, login, logout, setUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

AuthProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

export default AuthContext;

