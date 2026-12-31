import {useLayoutEffect, useRef, type ReactNode} from 'react';
import {OUTLINES, outlinePoints} from '@/lib/shape';
import type {Article} from '@/types/vocabulary';
import {GENDER_BG} from './genderStyles';

interface ShapeRevealProps {
  article: Article;
  className?: string;
  children: ReactNode;
}

/** Floods an area with a gender's colour by growing its shape from the middle. */
export function ShapeReveal({article, className = '', children}: ShapeRevealProps) {
  const element = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const target = element.current;
    if (!target || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const {width, height} = target.getBoundingClientRect();
    const polygon = (radius: number) => {
      const points = outlinePoints(OUTLINES[article], width / 2, height / 2, radius);
      return `polygon(${points.map(([x, y]) => `${x.toFixed(1)}px ${y.toFixed(1)}px`).join(',')})`;
    };
    // The flat side of the triangle is its closest edge, so it needs the largest margin.
    const full = Math.hypot(width, height) * 0.95;
    const animation = target.animate(
      [{clipPath: polygon(Math.min(width, height) * 0.08)}, {clipPath: polygon(full)}],
      {duration: 480, easing: 'cubic-bezier(0.5, 0, 0.2, 1)'},
    );
    return () => animation.cancel();
  }, [article]);

  return (
    <section ref={element} className={`text-white ${GENDER_BG[article]} ${className}`}>
      {children}
    </section>
  );
}
