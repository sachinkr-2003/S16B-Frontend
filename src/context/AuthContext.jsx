import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { apiFetch, getCachedUser, getToken, setCachedUser, setToken } from '../utils/api';
import { swalToast } from '../utils/swal';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => (getToken() ? getCachedUser() : null));
  const [balance, setBalance] = useState(() => {
    if (!getToken()) return 0;
    const cached = getCachedUser();
    return cached ? Number(cached.balance || 0) : 0;
  });
  const [flash, setFlashState] = useState(null);
  const [siteConfig, setSiteConfig] = useState({
    site_name: 'S16B',
    support_email: 'support@s16b.com',
    game_statuses: {},
  });
  const [loadingAuth, setLoadingAuth] = useState(true);
  const lastSyncRef = useRef(0);

  const setFlash = useCallback((type, text) => {
    if (!text) {
      setFlashState(null);
      return;
    }
    setFlashState({ type, text });
    swalToast(text, type === 'error' ? 'error' : 'success');
  }, []);

  const clearFlash = useCallback(() => setFlashState(null), []);

  const refreshMe = useCallback(async () => {
    const token = getToken();
    if (!token) {
      setCachedUser(null);
      setUser(null);
      setBalance(0);
      setLoadingAuth(false);
      return;
    }
    const { ok, status, data } = await apiFetch('/api/auth/me');
    if (ok && data.success && data.user) {
      setCachedUser(data.user);
      setUser(data.user);
      setBalance(Number(data.user.balance || 0));
    } else if (status === 401 || status === 403) {
      // Only clear session when server explicitly rejects token as invalid/expired/banned
      setToken('');
      setCachedUser(null);
      setUser(null);
      setBalance(0);
    }
    setLoadingAuth(false);
  }, []);

  const refreshConfig = useCallback(async () => {
    const { ok, data } = await apiFetch('/api/auth/config');
    if (ok && data.success) {
      setSiteConfig(data);
    }
  }, []);

  useEffect(() => {
    refreshConfig();
    refreshMe();

    const syncOnFocus = () => {
      if (document.hidden) return;
      const now = Date.now();
      if (now - lastSyncRef.current < 5000) return;
      lastSyncRef.current = now;
      refreshConfig();
      if (getToken()) refreshMe();
    };
    window.addEventListener('focus', syncOnFocus);
    document.addEventListener('visibilitychange', syncOnFocus);
    return () => {
      window.removeEventListener('focus', syncOnFocus);
      document.removeEventListener('visibilitychange', syncOnFocus);
    };
  }, [refreshConfig, refreshMe]);

  const loginSuccess = useCallback((token, loggedUser, message = '') => {
    setToken(token);
    setCachedUser(loggedUser);
    setUser(loggedUser);
    setBalance(Number(loggedUser.balance || 0));
    if (message) {
      setFlashState({ type: 'success', text: message });
      swalToast(message, 'success');
    }
  }, []);

  const logout = useCallback(() => {
    apiFetch('/api/auth/logout', { method: 'POST' }).catch(() => {});
    setToken('');
    setCachedUser(null);
    setUser(null);
    setBalance(0);
    const outMsg = 'You have been logged out successfully.';
    setFlashState({ type: 'success', text: outMsg });
    swalToast(outMsg, 'info');
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        balance,
        setBalance,
        siteConfig,
        loadingAuth,
        flash,
        setFlash,
        clearFlash,
        refreshMe,
        refreshConfig,
        loginSuccess,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
