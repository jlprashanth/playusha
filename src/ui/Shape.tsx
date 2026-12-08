/**
 * Material 3 Expressive shapes, drawn as SVG from polar functions so they
 * scale cleanly: a soft circle, a 9-sided "cookie", a 4-leaf "clover",
 * a 12-point "sunny" and a 6-petal "flower".
 */
export type ShapeName = 'circle' | 'cookie' | 'clover' | 'sunny' | 'flower';

const SPEC: Record<ShapeName, { lobes: number; depth: number }> = {
  circle: { lobes: 0, depth: 0 },
  cookie: { lobes: 9, depth: 0.07 },
  clover: { lobes: 4, depth: 0.2 },
  sunny: { lobes: 12, depth: 0.05 },
  flower: { lobes: 6, depth: 0.14 },
};

const cache = new Map<ShapeName, string>();

export function shapePath(name: ShapeName): string {
  const hit = cache.get(name);
  if (hit) return hit;
  const { lobes, depth } = SPEC[name];
  const steps = 240;
  const R = 50 / (1 + depth);
  let d = '';
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * Math.PI * 2;
    const r = R * (1 + depth * Math.cos(lobes * t));
    const x = 50 + r * Math.cos(t - Math.PI / 2);
    const y = 50 + r * Math.sin(t - Math.PI / 2);
    d += `${i ? 'L' : 'M'}${x.toFixed(2)} ${y.toFixed(2)}`;
  }
  d += 'Z';
  cache.set(name, d);
  return d;
}

interface ShapeProps {
  name: ShapeName;
  size?: number;
  className?: string;
  children?: React.ReactNode;
  /** CSS colour for the fill; text colour is set with `color`. */
  fill?: string;
  color?: string;
  label?: string;
}

/** A shape with optional centred content (a number or an icon). */
export function Shape({ name, size = 48, className, children, fill, color, label }: ShapeProps) {
  return (
    <span
      className={`shape ${className ?? ''}`}
      style={{ width: size, height: size, color }}
      role={label ? 'img' : undefined}
      aria-label={label}
    >
      <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden="true">
        <path d={shapePath(name)} fill={fill ?? 'currentColor'} />
      </svg>
      {children !== undefined && <span className="shape__content">{children}</span>}
    </span>
  );
}
