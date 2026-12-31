import {useCallback, useRef} from 'react';
import {useLensMotion, type LensFrame, type LensTarget} from '@/hooks/useLensMotion';
import {outlinePath} from '@/lib/shape';

interface CameraLensProps {
  target: LensTarget;
  width: number;
  height: number;
  /** 0 to 1: how sure the detection is. Drawn along the edge of the lens. */
  progress: number;
  /** Colour around the lens. */
  shade: string;
}

/** Darkens the picture except for a moving, shape-shifting lens. */
export function CameraLens({target, width, height, progress, shade}: CameraLensProps) {
  const cover = useRef<SVGPathElement>(null);
  const ring = useRef<SVGPathElement>(null);
  const sweep = useRef<SVGPathElement>(null);

  const draw = useCallback(({x, y, radius, outline}: LensFrame) => {
    const path = outlinePath(outline, x, y, radius);
    cover.current?.setAttribute('d', `M-50 -50H9999V9999H-50Z${path}`);
    ring.current?.setAttribute('d', path);
    sweep.current?.setAttribute('d', path);
  }, []);
  useLensMotion(target, draw);

  return (
    <svg width={width} height={height} className="absolute inset-0" aria-hidden="true">
      <path ref={cover} fill={shade} fillOpacity="0.8" fillRule="evenodd" className="transition-[fill] duration-300" />
      <path ref={ring} fill="none" stroke="var(--color-white)" strokeWidth="5" strokeLinejoin="round" />
      <path ref={sweep} fill="none" stroke="var(--color-sun)" strokeWidth="11" strokeLinejoin="round"
        pathLength={1} strokeDasharray={`${progress} 1`} opacity={progress > 0 ? 1 : 0}
        className="transition-[stroke-dasharray] duration-200" />
    </svg>
  );
}
