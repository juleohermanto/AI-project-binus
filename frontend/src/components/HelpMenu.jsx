import { useEffect, useRef, useState } from 'react';
import { HelpCircle, Sparkles, Timer, Sprout, LifeBuoy } from 'lucide-react';
import './HelpMenu.css';

const STEPS = [
  { icon: Sparkles, title: 'Brain dump', desc: 'Type what’s on your mind. The AI turns it into prioritized tasks with 5–15 minute micro-steps.' },
  { icon: Timer, title: 'Focus mode', desc: 'Open a task and work one small step at a time with a gentle timer.' },
  { icon: Sprout, title: 'Grow your garden', desc: 'Every task you finish grows a plant. Collect them all in My Garden.' },
];

export default function HelpMenu() {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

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
    <div className="help" ref={wrapRef}>
      <button
        className={`header__icon help__trigger${open ? ' is-open' : ''}`}
        aria-label="Help"
        aria-haspopup="true"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <HelpCircle size={18} />
      </button>

      {open && (
        <div className="help__panel" role="dialog" aria-label="Help">
          <div className="help__head">
            <h3>How it works</h3>
            <p>Turn a busy mind into small, doable steps.</p>
          </div>

          <ol className="help__steps">
            {STEPS.map(({ icon: Icon, title, desc }, i) => (
              <li key={title} className="help__step">
                <span className="help__step-icon"><Icon size={16} /></span>
                <div className="help__step-text">
                  <span className="help__step-title">{i + 1}. {title}</span>
                  <span className="help__step-desc">{desc}</span>
                </div>
              </li>
            ))}
          </ol>

          <div className="help__support">
            <span className="help__support-icon"><LifeBuoy size={16} /></span>
            <div className="help__step-text">
              <span className="help__step-title">Contact support</span>
              <span className="help__step-desc">Coming soon.</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
