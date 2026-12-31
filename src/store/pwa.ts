import {create} from 'zustand';
import {installWay, runsInstalled, type InstallPrompt, type InstallWay} from '@/services/pwa/install';

interface PwaState {
  prompt: InstallPrompt | null;
  installed: boolean;
  /** Set when a new version is waiting. Calling it reloads the page. */
  update: (() => void) | null;
}

/** Lives as long as the page. Nothing here is saved. */
export const usePwa = create<PwaState>()(() => ({prompt: null, installed: runsInstalled(), update: null}));

export function useInstallWay(): InstallWay {
  return usePwa(({prompt, installed}) => installWay({
    installed, hasPrompt: prompt !== null, userAgent: navigator.userAgent, touchPoints: navigator.maxTouchPoints,
  }));
}

export async function install(): Promise<void> {
  const {prompt} = usePwa.getState();
  if (!prompt) return;
  await prompt.prompt();
  const {outcome} = await prompt.userChoice;
  // The event works once. After a "no", the browser sends a new one when it is ready to ask again.
  usePwa.setState({prompt: null, installed: outcome === 'accepted'});
}
