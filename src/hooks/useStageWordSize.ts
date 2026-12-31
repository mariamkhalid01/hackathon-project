import {useSyncExternalStore} from 'react';

function subscribe(callback: () => void): () => void {
  window.addEventListener('resize', callback);
  return () => window.removeEventListener('resize', callback);
}

/** Font size in pixels for a word that owns the page, limited by width and height. */
export function useStageWordSize(): number {
  return useSyncExternalStore(subscribe, () =>
    Math.round(Math.max(72, Math.min(window.innerWidth * 0.19, window.innerHeight * 0.26))),
  );
}
