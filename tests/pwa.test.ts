import {afterEach, beforeEach, describe, expect, it, vi} from 'vitest';
import {isModelSaved, MODEL_URL, saveModel} from '@/services/pwa/cameraModel';
import {installWay} from '@/services/pwa/install';

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) Safari/604.1';
const MAC = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Safari/605.1.15';
const way = (change: object) => installWay({installed: false, hasPrompt: false, userAgent: MAC, touchPoints: 0, ...change});

describe('way to install', () => {
  it('fits the device', () => {
    expect(way({})).toBe('menu');
    expect(way({userAgent: IPHONE, touchPoints: 5})).toBe('ios');
    expect(way({touchPoints: 5})).toBe('ios');
    expect(way({hasPrompt: true})).toBe('prompt');
    expect(way({installed: true, hasPrompt: true, userAgent: IPHONE})).toBe('installed');
  });
});

describe('camera model for offline use', () => {
  const stored = new Map<string, string>();
  const requested: string[] = [];
  let broken = '';
  beforeEach(() => {
    stored.clear();
    requested.length = 0;
    broken = '';
    vi.stubGlobal('navigator', {serviceWorker: {}});
    vi.stubGlobal('caches', {open: async () => ({
      match: async (url: string) => (stored.has(url) ? new Response(stored.get(url)) : undefined),
      add: async (url: string) => {
        requested.push(url);
        if (broken && url.endsWith(broken)) throw new TypeError('offline');
        stored.set(url, url === MODEL_URL ? JSON.stringify({weightsManifest: [{paths: ['a', 'b']}, {paths: ['c']}]}) : 'x');
      },
    })});
  });
  afterEach(() => vi.unstubAllGlobals());

  it('is saved once every part is there', async () => {
    expect(await isModelSaved()).toBe(false);
    await saveModel();
    expect(await isModelSaved()).toBe(true);
    expect(requested).toHaveLength(4);
  });
  it('is not saved after a broken download, which can be continued', async () => {
    broken = 'c';
    await expect(saveModel()).rejects.toThrow();
    expect(await isModelSaved()).toBe(false);
    requested.length = 0;
    broken = '';
    await saveModel();
    expect(requested.map((url) => url.split('/').pop())).toEqual(['c']);
    expect(await isModelSaved()).toBe(true);
  });
});
