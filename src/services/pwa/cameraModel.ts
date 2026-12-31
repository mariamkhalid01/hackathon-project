/** The recognition model: fixed files on Google's servers, about 18 MB in all. */
const MODEL_DIR = 'https://storage.googleapis.com/tfjs-models/savedmodel/ssdlite_mobilenet_v2/';
export const MODEL_URL = `${MODEL_DIR}model.json`;

/** Also used by the service worker (vite.config.ts), which fills it when the camera is first used. */
export const MODEL_CACHE = 'camera-model';

export const canSaveModel = (): boolean => 'caches' in globalThis && 'serviceWorker' in navigator;

async function weightUrls(model: Response): Promise<string[]> {
  const {weightsManifest} = (await model.json()) as {weightsManifest: {paths: string[]}[]};
  return weightsManifest.flatMap((group) => group.paths).map((path) => MODEL_DIR + path);
}

/** True only if every part is there: browsers may stop half-way or clear their storage. */
export async function isModelSaved(): Promise<boolean> {
  if (!canSaveModel()) return false;
  const cache = await caches.open(MODEL_CACHE);
  const model = await cache.match(MODEL_URL);
  if (!model) return false;
  const parts = await Promise.all((await weightUrls(model)).map((url) => cache.match(url)));
  return parts.every(Boolean);
}

/** Fetches only what is missing, so a broken download can be continued. */
export async function saveModel(): Promise<void> {
  const cache = await caches.open(MODEL_CACHE);
  if (!(await cache.match(MODEL_URL))) await cache.add(MODEL_URL);
  const urls = await weightUrls((await cache.match(MODEL_URL))!);
  await Promise.all(urls.map(async (url) => {
    if (!(await cache.match(url))) await cache.add(url);
  }));
}
