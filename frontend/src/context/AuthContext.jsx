import { useCallback, useMemo, useState } from 'react';
import { AuthContext } from './auth';
import { apiFetch, setAccessToken } from '../services/api';

const STORAGE_KEY = 'sekarin.auth';

function readStored() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStored);

  // Persist the user profile so the UI (Account menu, guard) survives refresh.
  // Note: the access token lives in memory only; on a hard refresh it's gone and
  // the app relies on the refresh-token cookie via /auth/refresh to get a new one.
  const persist = useCallback((u) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(u));
    setUser(u);
  }, []);

  const login = useCallback(async ({ email, password }) => {
    const res = await apiFetch('/auth/login', {
      method: 'POST',
      auth: false,
      body: { email, password },
    });
    setAccessToken(res.data.accessToken);
    persist(res.data.user);
    return res.data.user;
  }, [persist]);

  const signup = useCallback(async ({ name, email, password }) => {
    const res = await apiFetch('/auth/signup', {
      method: 'POST',
      auth: false,
      body: { name, email, password },
    });
    setAccessToken(res.data.accessToken);
    persist(res.data.user);
    return res.data.user;
  }, [persist]);

  const logout = useCallback(async () => {
    // Best-effort: revoke the refresh-token cookie on the server, then clear locally.
    try {
      await apiFetch('/auth/logout', { method: 'POST', auth: false });
    } catch {
      // ignore network / missing-backend errors — still clear local state below
    }
    localStorage.removeItem(STORAGE_KEY);
    setAccessToken(null);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, isAuthenticated: !!user, login, signup, logout }),
    [user, login, signup, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
