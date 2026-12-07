import './Spinner.css';

export default function Spinner({ size = 18, label }) {
  return (
    <span className="spinner" role="status" aria-live="polite">
      <span className="spinner__ring" style={{ width: size, height: size }} />
      {label && <span className="spinner__label">{label}</span>}
    </span>
  );
}