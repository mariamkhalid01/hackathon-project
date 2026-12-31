import {useId} from 'react';
import type {StampId} from '@/services/rewards/stamps';
import {STAMP_ART} from './stampArt';

const WIDTH = 120;
const HEIGHT = 140;
const HOLE = 10;

/** The centres of the perforation holes along all four edges. */
const HOLES = [
  ...Array.from({length: WIDTH / HOLE + 1}, (_, i) => [[i * HOLE, 0], [i * HOLE, HEIGHT]]).flat(),
  ...Array.from({length: HEIGHT / HOLE + 1}, (_, i) => [[0, i * HOLE], [WIDTH, i * HOLE]]).flat(),
] as [number, number][];

/** A postage stamp with toothed edges. Until it is earned, only its empty place in the album. */
export function Stamp({id, earned, className}: {id: StampId; earned: boolean; className?: string}) {
  const mask = useId();
  const colours: Record<string, string> = earned
    ? {'--fill': 'var(--color-white)', '--line': 'var(--color-ink)', '--page': 'var(--color-sun)'}
    : {'--fill': 'transparent', '--line': 'var(--color-ink-soft)', '--page': 'transparent', '--gender': 'transparent'};
  return (
    <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} aria-hidden="true" className={className} style={colours}>
      {earned ? (
        <>
          <mask id={mask}>
            <rect width={WIDTH} height={HEIGHT} fill="white" />
            {HOLES.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="3.2" fill="black" />)}
          </mask>
          <g mask={`url(#${mask})`}>
            <rect width={WIDTH} height={HEIGHT} fill="var(--color-white)" />
            <rect x="9" y="9" width={WIDTH - 18} height={HEIGHT - 18} fill="var(--color-sun)" />
          </g>
        </>
      ) : (
        <rect x="2" y="2" width={WIDTH - 4} height={HEIGHT - 4} fill="none" stroke="var(--line)" strokeWidth="2" strokeDasharray="5 5" />
      )}
      <g transform="translate(10 20)" fill="var(--fill)" stroke="var(--line)" strokeLinejoin="round" strokeLinecap="round"
        opacity={earned ? 1 : 0.45}>
        {STAMP_ART[id]}
      </g>
    </svg>
  );
}
