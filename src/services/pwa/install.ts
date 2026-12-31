/** Chromium's event for its own install dialog. Not in the DOM typings, because it is not a standard. */
export interface InstallPrompt extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{outcome: 'accepted' | 'dismissed'}>;
}

/**
 * How this browser installs the app: `prompt` opens a dialog, `ios` and
 * `menu` need the learner to do it by hand.
 */
export type InstallWay = 'installed' | 'prompt' | 'ios' | 'menu';

interface Device {
  installed: boolean;
  hasPrompt: boolean;
  userAgent: string;
  touchPoints: number;
}

export function installWay({installed, hasPrompt, userAgent, touchPoints}: Device): InstallWay {
  if (installed) return 'installed';
  if (hasPrompt) return 'prompt';
  // iPads call themselves Macs, but no Mac has a touch screen.
  const isIos = /iPhone|iPad|iPod/.test(userAgent) || (/Macintosh/.test(userAgent) && touchPoints > 1);
  return isIos ? 'ios' : 'menu';
}

export const runsInstalled = (): boolean =>
  matchMedia('(display-mode: standalone)').matches || (navigator as {standalone?: boolean}).standalone === true;
