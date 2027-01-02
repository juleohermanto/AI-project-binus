import { NavLink } from 'react-router-dom';
import { Lock, ChevronLeft } from 'lucide-react';
import SettingsMenu from './SettingsMenu';
import AccountMenu from './AccountMenu';
import HelpMenu from './HelpMenu';
import MobileTabs from './MobileTabs';
import './Header.css';

const links = [
  { to: '/today', label: 'Today', end: true },
  { to: '/garden', label: 'My garden' },
];

export default function Header({ locked = false, tabs = false, minimal = false }) {
  const now = new Date();
  const today = now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  const todayShort = now.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });

  return (
    <>
    <header className="header">
      <div className="header__brand">
        <span className="header__logo"><img src="/image.png" alt="SekaRin logo" /></span>
        <span className="header__name">SekaRin</span>
        <span className="header__tagline">Sekarang Kelarin</span>
      </div>

      <nav className={`header__nav${locked ? ' is-locked' : ''}`}>
        {links.map((l) => (
          <NavLink
            key={l.to}
            to={l.to}
            end={l.end}
            tabIndex={locked ? -1 : 0}
            onClick={(e) => locked && e.preventDefault()}
            className={({ isActive }) => `header__link${isActive ? ' is-active' : ''}`}
          >
            {l.label}
          </NavLink>
        ))}
      </nav>

      <div className="header__right">
        {locked ? (
          <div className="header__lock"><Lock size={14} /> Pause to navigate</div>
        ) : minimal ? (
          <NavLink to="/today" className="header__lock header__back">
            <ChevronLeft size={14} /> Back to Today
          </NavLink>
        ) : (
          <span className="header__date">
            <span className="header__date-full">{today}</span>
            <span className="header__date-short">{todayShort}</span>
          </span>
        )}
        {!minimal && (
          <>
            <HelpMenu />
            <SettingsMenu />
            <AccountMenu />
          </>
        )}
      </div>
    </header>
    {tabs && <MobileTabs />}
    </>
  );
}