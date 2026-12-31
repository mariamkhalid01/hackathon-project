import {ROOM_ITEMS} from './items';

const SHOWN = ['teppich', 'sofa', 'katze', 'lampe'];

/** A corner of the room, as a preview. */
export function RoomVignette() {
  return (
    <svg viewBox="800 128 660 512" aria-hidden="true" className="block w-full [--fill:var(--color-sun)] [--line:var(--color-ink)]"
      fill="var(--fill)" stroke="var(--color-ink)" strokeWidth="5" strokeLinejoin="round" strokeLinecap="round">
      <path d="M700 570H1500V640H700z" fill="var(--color-sun-deep)" stroke="none" />
      <path d="M700 570H1500" />
      {ROOM_ITEMS.filter(({id}) => SHOWN.includes(id)).map(({id, art}) => <g key={id}>{art}</g>)}
    </svg>
  );
}
