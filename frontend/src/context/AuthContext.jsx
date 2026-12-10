import { useCallback, useMemo, useState } from 'react';
import { AuthContext } from './auth';
// import { apiFetch, setAccessToken } from '../services/api'; // ← uncomment for Option A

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

  // ── Option B (current): client-side only, no backend call. ──────────────
  // To switch to Option A later, replace the body of `login` with a real call:
  //
  //   const res = await apiFetch('/auth/login', { method: 'POST', auth: false,
  //     body: { email, password } });
  //   setAccessToken(res.data.accessToken);
  //   const u = res.data.user;
  //   localStorage.setItem(STORAGE_KEY, JSON.stringify(u));
  //   setUser(u);
  //
  // The page, guard, and routes don't change — only this function.
  const login = useCallback(async ({ email }) => {
    const u = { email };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(u));
    setUser(u);
    return u;
  }, []);

  // ── Option B (current): client-side only. For Option A, replace with:
  //   const res = await apiFetch('/auth/signup', { method: 'POST', auth: false,
  //     body: { name, email, password } });
  //   setAccessToken(res.data.accessToken);
  //   const u = res.data.user;  localStorage.setItem(...); setUser(u);
  const signup = useCallback(async ({ name, email }) => {
    const u = { name, email };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(u));
    setUser(u);
    return u;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    // setAccessToken(null); // ← uncomment for Option A
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, isAuthenticated: !!user, login, signup, logout }),
    [user, login, signup, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
