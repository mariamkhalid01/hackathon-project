import {useTranslation} from 'react-i18next';
import {levelFor} from '@/services/rewards/level';

const MAX_SIDES = 12;

/** A triangle at level 1; every level adds a side until the lens is almost round. */
function lensPath(level: number): string {
  const sides = Math.min(level + 2, MAX_SIDES);
  return Array.from({length: sides}, (_, i) => {
    // Clockwise from the top, so the outline fills like a clock.
    const angle = (i / sides) * Math.PI * 2 - Math.PI / 2;
    return `${i === 0 ? 'M' : 'L'}${(50 + 42 * Math.cos(angle)).toFixed(2)} ${(50 + 42 * Math.sin(angle)).toFixed(2)}`;
  }).join('') + 'Z';
}

/** The learner's level as a lens. The dark part of its rim shows the way to the next level. */
export function LevelLens({points, className = ''}: {points: number; className?: string}) {
  const {t} = useTranslation();
  const {level, into, size} = levelFor(points);
  const path = lensPath(level);
  return (
    <span className={`relative grid shrink-0 place-items-center ${className}`}>
      <svg viewBox="0 0 100 100" aria-hidden="true" className="absolute inset-0 size-full overflow-visible" strokeLinejoin="round" strokeWidth="7">
        <path d={path} fill="var(--color-sun)" stroke="var(--color-line)" />
        {into > 0 && (
          <path d={path} fill="none" stroke="var(--color-ink)" pathLength={100}
            strokeDasharray={`${(into / size) * 100} 100`} className="transition-[stroke-dasharray] duration-500" />
        )}
      </svg>
      <span className="sr-only">{t('rewards.level', {level})}</span>
      {/* The centre of a triangle lies below the middle of its box. */}
      <span aria-hidden="true" className={`relative font-display text-[length:inherit] leading-none font-[800] text-ink ${level === 1 ? 'top-[4%]' : ''}`}>{level}</span>
    </span>
  );
}
