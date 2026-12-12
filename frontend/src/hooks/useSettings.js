import { useCallback, useEffect, useState } from 'react';

const STORAGE_KEY = 'tumbuh.settings';

export const DEFAULT_SETTINGS = {
  notifications: false, // feature arrives later; stored preference until then
  focusSoundDefault: false, // start Focus sessions with brown noise on
};

function readSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

// Small localStorage-backed settings store. Any component can read/update
// preferences; changes persist across refreshes and sync across open tabs.
export default function useSettings() {
  const [settings, setSettings] = useState(readSettings);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // storage unavailable (private mode / quota) — ignore, stay in-memory
    }
  }, [settings]);

  // Keep multiple tabs/instances in sync.
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === STORAGE_KEY) setSettings(readSettings());
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const setSetting = useCallback((key, value) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  }, []);

  return { settings, setSetting };
}
