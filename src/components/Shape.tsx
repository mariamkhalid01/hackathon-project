import {OUTLINES, outlinePath, type ShapeName} from '@/lib/shape';

const PATHS = Object.fromEntries(
  Object.entries(OUTLINES).map(([name, outline]) => [name, outlinePath(outline, 50, 50, 40)]),
) as Record<ShapeName, string>;

/** The square, circle or triangle that stands for a gender. Takes the current text colour. */
export function Shape({name, className}: {name: ShapeName; className?: string}) {
  return (
    <svg viewBox="0 0 100 100" className={`overflow-visible ${className ?? ''}`} aria-hidden="true">
      <path d={PATHS[name]} fill="currentColor" />
    </svg>
  );
}
