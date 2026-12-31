import {useLayoutEffect, useRef} from 'react';

const MIN_STRETCH = 50;
const MAX_STRETCH = 140;

interface FitWordProps {
  children: string;
  /** Font size in pixels when the word fits. Only very long words get smaller. */
  size: number;
  className?: string;
}

/**
 * Sets a German word to the full width of its column by changing the width of
 * the letters, not their size: "Uhr" becomes broad, "Fernbedienung" narrow.
 */
export function FitWord({children, size, className}: FitWordProps) {
  const outer = useRef<HTMLSpanElement>(null);
  const inner = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const box = outer.current;
    const text = inner.current;
    if (!box || !text) return;
    let cancelled = false;

    const widthAt = (stretch: number, fontSize: number) => {
      text.style.fontStretch = `${stretch}%`;
      text.style.fontSize = `${fontSize}px`;
      return text.getBoundingClientRect().width;
    };
    const fit = () => {
      if (cancelled) return;
      const available = box.clientWidth;
      if (available === 0) return;
      const narrow = widthAt(MIN_STRETCH, size);
      if (narrow > available) {
        widthAt(MIN_STRETCH, (size * available) / narrow - 0.5);
        return;
      }
      // Advance widths are not exactly linear along the axis, so search for the fit.
      let low = MIN_STRETCH;
      let high = MAX_STRETCH;
      for (let i = 0; i < 7; i++) {
        const middle = (low + high) / 2;
        if (widthAt(middle, size) <= available) low = middle;
        else high = middle;
      }
      widthAt(low, size);
    };

    fit();
    void document.fonts.ready.then(fit);
    const observer = new ResizeObserver(fit);
    observer.observe(box);
    return () => {
      cancelled = true;
      observer.disconnect();
    };
  }, [children, size]);

  return (
    <span ref={outer} className={`block w-full overflow-x-clip text-start leading-[1.12] ${className ?? ''}`}>
      <span ref={inner} lang="de" dir="ltr" className="inline-block font-display font-[800] whitespace-nowrap">
        {children}
      </span>
    </span>
  );
}
