import {registerSW} from 'virtual:pwa-register';
import {usePwa} from '@/store/pwa';
import type {InstallPrompt} from './install';

/** Must run before the page has loaded, or the browser's install event is missed. */
export function startPwa(): void {
  addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    usePwa.setState({prompt: event as InstallPrompt});
  });
  addEventListener('appinstalled', () => usePwa.setState({prompt: null, installed: true}));

  // Asks the browser not to clear an installed app's progress when space runs out.
  if (usePwa.getState().installed) void navigator.storage?.persist?.();

  const update = registerSW({
    onNeedRefresh: () => usePwa.setState({update: () => void update(true)}),
    onRegisteredSW: (_url, registration) => {
      // Installed apps stay open for days, so look for a new version when they come back into view.
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') registration?.update().catch(() => {});
      });
    },
  });
}
