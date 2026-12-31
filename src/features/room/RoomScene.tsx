import {useCallback, useEffect, useId, useMemo, useRef, type CSSProperties, type KeyboardEvent, type MouseEvent, type PointerEvent} from 'react';
import {useTranslation} from 'react-i18next';
import {German} from '@/components/German';
import {GENDER_BG, GENDER_VAR} from '@/components/genderStyles';
import {useLensMotion, type LensFrame, type LensTarget} from '@/hooks/useLensMotion';
import {outlinePath} from '@/lib/shape';
import {getWord} from '@/services/vocabulary/vocabulary';
import type {Locale} from '@/types/vocabulary';
import {ROOM_ITEMS, SCENE, type RoomItem} from './items';

interface RoomSceneProps {
  /** The object the lens is on, if any. */
  targetId: string | null;
  /** Whether the lens shows the gender (colour, shape and name) of its target. */
  reveal: boolean;
  /** Objects that keep their gender colour outside the lens. */
  solvedIds: ReadonlySet<string>;
  onTarget: (id: string) => void;
  /**
   * `browse`: the lens follows the pointer and arrow keys.
   * `select`: every object is a button.
   */
  mode: 'browse' | 'select';
  /** Scroll the target into view on narrow screens. */
  follow?: boolean;
  label: string;
}

const center = ({box: [x, y, w, h]}: RoomItem) => ({x: x + w / 2, y: y + h / 2});
const radiusFor = ({box: [, , w, h]}: RoomItem) => Math.min(Math.max(Math.hypot(w, h) * 0.56, 84), 235);

/** Prefers the smallest object under the pointer, otherwise the closest one. */
function itemAt(x: number, y: number): RoomItem {
  const score = ({box: [bx, by, w, h]}: RoomItem) => {
    const dx = Math.max(bx - x, 0, x - (bx + w));
    const dy = Math.max(by - y, 0, y - (by + h));
    return Math.hypot(dx, dy) * 1000 + Math.sqrt(w * h);
  };
  return ROOM_ITEMS.reduce((best, item) => (score(item) < score(best) ? item : best));
}

const colours = (fill: string, page = 'var(--color-white)') =>
  ({'--fill': fill, '--line': 'var(--color-ink)', '--page': page, fill: 'var(--fill)'}) as CSSProperties;

export function RoomScene({targetId, reveal, solvedIds, onTarget, mode, follow = false, label}: RoomSceneProps) {
  const {t, i18n} = useTranslation();
  const locale = i18n.language as Locale;
  const clipId = useId();
  const scroller = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const clip = useRef<SVGPathElement>(null);
  const ring = useRef<SVGPathElement>(null);
  const tag = useRef<HTMLDivElement>(null);

  const target = ROOM_ITEMS.find((item) => item.id === targetId);
  const word = getWord(target?.id);
  const lens: LensTarget = target && word
    ? {...center(target), radius: radiusFor(target), shape: reveal ? word.article : 'open'}
    : {x: SCENE.width / 2, y: SCENE.height / 2, radius: 0, shape: 'open'};

  const draw = useCallback(({x, y, radius, outline}: LensFrame) => {
    const path = outlinePath(outline, x, y, radius);
    clip.current?.setAttribute('d', path);
    // A zero-size path would still show its round line caps as a dot.
    ring.current?.setAttribute('d', radius < 1 ? '' : path);
    if (tag.current) {
      tag.current.style.left = `${(x / SCENE.width) * 100}%`;
      // Keeps the whole label inside the scene, whatever its scale.
      tag.current.style.top = `min(${((y + radius) / SCENE.height) * 100}%, calc(100% - 2.75rem))`;
    }
  }, []);
  useLensMotion(lens, draw);

  const targetX = target ? center(target).x : null;
  useEffect(() => {
    const box = scroller.current;
    if (!follow || !box || targetX === null || box.scrollWidth <= box.clientWidth) return;
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    box.scrollTo({
      left: (targetX / SCENE.width) * box.scrollWidth - box.clientWidth / 2,
      behavior: smooth ? 'smooth' : 'auto',
    });
  }, [follow, targetX]);

  const targetFromPointer = (event: MouseEvent) => {
    const rect = svg.current?.getBoundingClientRect();
    if (!rect) return;
    const x = ((event.clientX - rect.left) / rect.width) * SCENE.width;
    const y = ((event.clientY - rect.top) / rect.height) * SCENE.height;
    const {id} = itemAt(x, y);
    if (id !== targetId) onTarget(id);
  };

  const onArrowKeys = (event: KeyboardEvent) => {
    const step = {ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1}[event.key];
    if (!step) return;
    event.preventDefault();
    const order = [...ROOM_ITEMS].sort((a, b) => center(a).x - center(b).x);
    const index = order.findIndex((item) => item.id === targetId);
    const next = order[(index + step + order.length) % order.length];
    if (next) onTarget(next.id);
  };

  const browse = mode === 'browse';

  const room = useMemo(() => ROOM_ITEMS.map((item) => {
    const entry = getWord(item.id)!;
    const solved = solvedIds.has(item.id);
    const fill = solved ? GENDER_VAR[entry.article] : 'var(--color-sun)';
    const name = entry.translations[locale].word;
    const select = () => onTarget(item.id);
    const button = browse ? {} : {
      role: 'button',
      tabIndex: 0,
      'aria-label': solved ? t('room.objectSolved', {word: name}) : name,
      onClick: select,
      onKeyDown: (event: KeyboardEvent) => {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        event.preventDefault();
        select();
      },
    };
    const [x, y, w, h] = item.box;
    return (
      <g key={item.id} data-item={item.id} style={colours(fill)} {...button}
        className={browse ? '' : 'group cursor-pointer outline-none'}>
        {!browse && (
          <rect x={x - 6} y={y - 6} width={w + 12} height={h + 12} rx="8" fill="transparent" stroke="none"
            className="group-focus-visible:fill-white" />
        )}
        <g className={browse || solved ? '' : 'group-hover:fill-white group-hover:[--fill:var(--color-white)]'}>
          {item.art}
        </g>
      </g>
    );
  }), [solvedIds, locale, browse, onTarget, t]);

  const lensRoom = useMemo(() => ROOM_ITEMS.map((item) => {
    const entry = getWord(item.id)!;
    const fill = reveal && item.id === targetId ? GENDER_VAR[entry.article] : 'var(--color-white)';
    return <g key={item.id} style={colours(fill, 'var(--color-white)')}>{item.art}</g>;
  }), [reveal, targetId]);

  return (
    <div ref={scroller} dir="ltr" className="overflow-x-auto overflow-y-hidden overscroll-x-contain [scrollbar-width:none]">
      <div className={`relative ${mode === 'select' ? 'min-w-[50rem] md:min-w-[68rem]' : 'min-w-[68rem]'}`}
        {...(browse && {
          role: 'group',
          tabIndex: 0,
          'aria-label': label,
          onKeyDown: onArrowKeys,
          onPointerMove: (e: PointerEvent) => { if (e.pointerType === 'mouse') targetFromPointer(e); },
          onClick: targetFromPointer,
        })}
        style={{outlineOffset: '-6px'}}>
        <svg ref={svg} viewBox={`0 0 ${SCENE.width} ${SCENE.height}`} className="block w-full select-none"
          {...(browse ? {'aria-hidden': true} : {role: 'group', 'aria-label': label})}
          stroke="var(--color-ink)" strokeWidth="5" strokeLinejoin="round" strokeLinecap="round">
          <defs>
            <clipPath id={clipId}><path ref={clip} /></clipPath>
          </defs>
          <path d="M0 570H2000V640H0z" fill="var(--color-sun-deep)" stroke="none" />
          <path d="M0 570H2000" />
          {room}
          <g clipPath={`url(#${clipId})`} pointerEvents="none">
            <rect width={SCENE.width} height={SCENE.height} fill="var(--color-paper)" stroke="none" />
            <path d="M0 570H2000" />
            {lensRoom}
          </g>
          <path ref={ring} fill="none" strokeWidth="9" pointerEvents="none" />
        </svg>
        {/* Placed by the lens loop, so it moves with the lens. */}
        <div ref={tag} aria-live="polite" className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2">
          {reveal && word && (
            <div className={`px-4 py-2 text-center whitespace-nowrap text-white ${GENDER_BG[word.article]}`}>
              <German className="block font-display text-2xl leading-tight font-[780] md:text-3xl">
                {word.article} {word.german}
              </German>
              <span lang={locale} dir="auto" className="block leading-snug">{word.translations[locale].word}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
