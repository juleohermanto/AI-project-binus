import { NavLink } from 'react-router-dom';
import { CalendarCheck, Sprout } from 'lucide-react';
import './MobileTabs.css';

// Phone-only bottom navigation. Hidden on desktop
const tabs = [
  { to: '/today', label: 'Today', end: true, icon: CalendarCheck },
  { to: '/garden', label: 'My garden', icon: Sprout },
];

export default function MobileTabs() {
  return (
    <nav className="mtabs" aria-label="Primary">
      <div className="mtabs__inner">
        {tabs.map(({ to, label, end, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) => `mtabs__btn${isActive ? ' is-active' : ''}`}
          >
            <Icon size={19} />
            {label}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
