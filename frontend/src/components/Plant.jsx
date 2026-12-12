import { resolvePlant } from '../data/plants';

const modules = import.meta.glob('../assets/plants/*.{svg,png,webp,jpg}', {
  eager: true,
  import: 'default',
});

// Map file key (e.g. "row-1-column-1") -> image URL.
const images = Object.fromEntries(
  Object.entries(modules).map(([path, url]) => [
    path.split('/').pop().replace(/\.\w+$/, ''),
    url,
  ])
);

export default function Plant({ variant, size = 130, alt = '' }) {
  const entry = resolvePlant(variant);
  const src = images[entry.key];

  return (
    <span style={{ position: 'relative', display: 'block', zIndex: 1 }}>
      <span
        aria-hidden="true"
        style={{
          position: 'absolute', left: '50%', bottom: size * 0.05, zIndex: 0,
          width: size * 0.75, height: size * 0.1, transform: 'translateX(-50%)',
          borderRadius: '50%', background: 'rgba(9, 30, 18, 0.24)', filter: 'blur(1px)',
        }}
      />
      <img
        src={src}
        alt={alt || entry.name}
        style={{
          position: 'relative', bottom: size * 0.05, zIndex: 1,
          display: 'block', height: size, width: 'auto',
        }}
      />
    </span>
  );
}
