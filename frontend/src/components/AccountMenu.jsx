import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, LogOut } from 'lucide-react';
import { useAuth } from '../context/auth';
import './AccountMenu.css';

export default function AccountMenu() {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);
  const navigate = useNavigate();
  const { user, logout } = useAuth();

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

  const handleLogout = async () => {
    setOpen(false);
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="account" ref={wrapRef}>
      <button
        className={`header__account account__trigger${open ? ' is-open' : ''}`}
        aria-haspopup="true"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <User size={14} /> <span className="account__label">Account</span>
      </button>

      {open && (
        <div className="account__panel" role="dialog" aria-label="Account">
          <div className="account__head">
            <span className="account__avatar"><User size={18} /></span>
            <div className="account__who">
              <span className="account__name">{user?.name ?? user?.email ?? 'Signed in'}</span>
              <span className="account__sub">{user?.name ? user.email : 'Your account'}</span>
            </div>
          </div>

          <button className="account__item" onClick={handleLogout}>
            <span className="account__item-icon"><LogOut size={16} /></span>
            Log out
          </button>
        </div>
      )}
    </div>
  );
}
