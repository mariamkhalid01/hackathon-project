import {useEffect, useLayoutEffect, useRef} from 'react';
import {OUTLINES, type ShapeName} from '@/lib/shape';

export interface LensTarget {
  x: number;
  y: number;
  radius: number;
  shape: ShapeName;
}

export interface LensFrame {
  x: number;
  y: number;
  radius: number;
  outline: number[];
}

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Glides a lens towards its target and calls `draw` for each frame, outside of
 * React rendering. The loop stops as soon as the lens has settled.
 */
export function useLensMotion(target: LensTarget, draw: (frame: LensFrame) => void): void {
  const frame = useRef<LensFrame | null>(null);
  const drawRef = useRef(draw);
  useLayoutEffect(() => {
    drawRef.current = draw;
  });

  const {x, y, radius, shape} = target;
  useEffect(() => {
    const goal = OUTLINES[shape];
    const current = frame.current;
    if (!current || prefersReducedMotion()) {
      frame.current = {x, y, radius, outline: [...goal]};
      drawRef.current(frame.current);
      return;
    }

    let request = 0;
    let last = performance.now();
    const step = (now: number) => {
      // Frame-rate independent easing, capped after a background pause.
      const t = 1 - Math.exp(-Math.min(now - last, 64) / 95);
      last = now;
      let distance = 0;
      const ease = (from: number, to: number) => {
        distance = Math.max(distance, Math.abs(to - from));
        return from + (to - from) * t;
      };
      current.x = ease(current.x, x);
      current.y = ease(current.y, y);
      current.radius = ease(current.radius, radius);
      for (let i = 0; i < goal.length; i++) {
        const from = current.outline[i]!;
        distance = Math.max(distance, Math.abs(goal[i]! - from) * radius);
        current.outline[i] = from + (goal[i]! - from) * t;
      }
      if (distance < 0.3) {
        current.x = x;
        current.y = y;
        current.radius = radius;
        current.outline = [...goal];
        drawRef.current(current);
        return;
      }
      drawRef.current(current);
      request = requestAnimationFrame(step);
    };
    request = requestAnimationFrame(step);
    return () => cancelAnimationFrame(request);
  }, [x, y, radius, shape]);
}
