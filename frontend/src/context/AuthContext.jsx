import { useCallback, useEffect, useMemo, useState } from 'react';
import { AuthContext } from './auth';
import { apiFetch, refreshAccessToken, setAccessToken } from '../services/api';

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
  // While true, we're checking for an existing session on startup; guards
  // should wait instead of bouncing to /login prematurely.
  const [bootstrapping, setBootstrapping] = useState(!!readStored());

  // Persist the user profile so the UI survives refresh.
  const persist = useCallback((u) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(u));
    setUser(u);
  }, []);

  useEffect(() => {
    let active = true;
    if (!readStored()) {
      return () => { active = false; };
    }
    (async () => {
      const token = await refreshAccessToken();
      if (!active) return;
      if (!token) {
        // Refresh failed → session is gone; clear local state.
        localStorage.removeItem(STORAGE_KEY);
        setUser(null);
        setBootstrapping(false);
        return;
      }
      // Token restored → fetch the real profile so the UI shows verified data.
      try {
        const me = await apiFetch('/users/me');
        if (!active) return;
        persist(me.data);
      } catch {
        // Profile fetch failed but token is valid; keep the stored profile.
      }
      if (active) setBootstrapping(false);
    })();
    return () => { active = false; };
  }, [persist]);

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
    () => ({ user, isAuthenticated: !!user, bootstrapping, login, signup, logout }),
    [user, bootstrapping, login, signup, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
