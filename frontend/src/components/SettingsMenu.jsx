import { useEffect, useRef, useState } from 'react';
import { Settings, Bell, Volume2 } from 'lucide-react';
import useSettings from '../hooks/useSettings';
import './SettingsMenu.css';

function Toggle({ id, icon: Icon, label, description, checked, onChange }) {
  return (
    <div className="settings__row">
      <span className="settings__row-icon"><Icon size={16} /></span>
      <label className="settings__row-text" htmlFor={id}>
        <span className="settings__row-label">{label}</span>
        <span className="settings__row-desc">{description}</span>
      </label>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        className={`switch${checked ? ' is-on' : ''}`}
        onClick={() => onChange(!checked)}
      />
    </div>
  );
}

export default function SettingsMenu() {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);
  const { settings, setSetting } = useSettings();

  // Close on outside click, Escape, and page scroll.
  useEffect(() => {
    if (!open) return;
    const onDown = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    const onScroll = () => setOpen(false);
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('scroll', onScroll);
    };
  }, [open]);

  return (
    <div className="settings" ref={wrapRef}>
      <button
        className={`header__icon settings__trigger${open ? ' is-open' : ''}`}
        aria-label="Settings"
        aria-haspopup="true"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <Settings size={18} />
      </button>

      {open && (
        <div className="settings__panel" role="dialog" aria-label="Settings">
          <div className="settings__head">
            <h3>Settings</h3>
            <p>Your preferences are saved on this device.</p>
          </div>

          <Toggle
            id="set-notifications"
            icon={Bell}
            label="Notifications"
            description="Reminders and nudges (coming soon)."
            checked={settings.notifications}
            onChange={(v) => setSetting('notifications', v)}
          />

          <Toggle
            id="set-focus-sound"
            icon={Volume2}
            label="Focus sound"
            description="Start focus sessions with brown noise on."
            checked={settings.focusSoundDefault}
            onChange={(v) => setSetting('focusSoundDefault', v)}
          />
        </div>
      )}
    </div>
  );
}
