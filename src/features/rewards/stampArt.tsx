import type {ReactNode} from 'react';
import {ROOM_ITEMS} from '@/features/room/items';
import {OUTLINES, outlinePath} from '@/lib/shape';
import type {StampId} from '@/services/rewards/stamps';
import {ARTICLES, type Article} from '@/types/vocabulary';

const GENDER_FILL: Record<Article, string> = {der: 'var(--color-der)', die: 'var(--color-die)', das: 'var(--color-das)'};

/** An object from the room, scaled to fit the picture area. */
function fromRoom(id: string): ReactNode {
  const item = ROOM_ITEMS.find((candidate) => candidate.id === id);
  if (!item) return null;
  const [x, y, width, height] = item.box;
  const scale = Math.min(76 / width, 76 / height);
  return (
    <g transform={`translate(50 50) scale(${scale}) translate(${-(x + width / 2)} ${-(y + height / 2)})`} strokeWidth={3 / scale}>
      {item.art}
    </g>
  );
}

/** One dot per day of practice. */
function dots(count: number, columns: number, radius: number): ReactNode {
  const rows = Math.ceil(count / columns);
  const gap = radius * 2.7;
  return Array.from({length: count}, (_, i) => {
    const row = Math.floor(i / columns);
    const inRow = Math.min(columns, count - row * columns);
    return (
      <circle key={i} r={radius} strokeWidth="3"
        cx={50 + ((i % columns) - (inRow - 1) / 2) * gap} cy={50 + (row - (rows - 1) / 2) * gap} />
    );
  });
}

const iris = (radius: number) => <path d={outlinePath(OUTLINES.open, 50, 50, radius)} strokeWidth="3" />;

export const STAMP_ART: Readonly<Record<StampId, ReactNode>> = {
  trio: ARTICLES.map((article, i) => (
    <path key={article} d={outlinePath(OUTLINES[article], [28, 72, 50][i]!, [34, 34, 70][i]!, 17)} strokeWidth="3"
      style={{fill: `var(--gender, ${GENDER_FILL[article]})`}} />
  )),
  camera1: <>{iris(36)}<circle cx="50" cy="50" r="17" fill="var(--line)" /><circle cx="56" cy="44" r="5" stroke="none" /></>,
  rhythm3: dots(3, 3, 11),
  run10: fromRoom('fahrrad'),
  comeback: fromRoom('katze'),
  room: fromRoom('sofa'),
  rhythm7: dots(7, 4, 8.5),
  camera10: (
    <>
      {Array.from({length: 10}, (_, i) => {
        const angle = (i / 10) * Math.PI * 2 - Math.PI / 2;
        return <circle key={i} cx={50 + 36 * Math.cos(angle)} cy={50 + 36 * Math.sin(angle)} r="6.5" strokeWidth="3" />;
      })}
      {iris(20)}
      <circle cx="50" cy="50" r="8" fill="var(--line)" />
    </>
  ),
  challenges7: fromRoom('uhr'),
  mastered: fromRoom('pflanze'),
  rhythm30: dots(30, 6, 5),
  allWords: fromRoom('buch'),
};
