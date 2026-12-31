# Deutsch Lens

Discover German in the world around you. Point your camera at an everyday object, decide whether it is **der**, **die** or **das**, and learn why.

The interface is available in English and Arabic (right to left). Object recognition runs in the browser; the camera picture never leaves the device.

## Run it

```bash
npm install
npm run dev
```

Browsers only allow camera access on `localhost` or over HTTPS, so testing on a phone needs an HTTPS address.

| Command | Purpose |
| --- | --- |
| `npm run lint` | Strict type check |
| `npm test` | Unit tests: vocabulary data, translations, detection, progress, spaced repetition, rewards |
| `npm run build` | Production build in `dist/`, deployable to any static host |

## Where things are

| Path | Contents |
| --- | --- |
| `src/data/vocabulary/words.ts` | The curated word list. Only `services/vocabulary` reads it |
| `src/services/detection/labelMap.ts` | Links model labels to vocabulary ids |
| `src/services/detection/tracker.ts` | Decides when a detection is stable enough to ask about |
| `src/features/` | Home, explore (camera), room, practice, vocabulary, progress, settings |
| `src/i18n/locales/` | All interface text |
| `src/store/` | Settings and progress, saved in `localStorage` |
| `src/services/learning/` | Points, spaced repetition, session building, statistics |
| `src/services/pwa/` | Installing, offline camera model, new versions |
| `src/services/rewards/` | Levels, rhythm, daily challenge, stamps |
| `src/config/app.ts` | Scoring, review steps, goals, timing and detection thresholds |

**Add a word:** add an entry to `words.ts`. Write the Arabic in everyday Egyptian Arabic and put the formal word, if it differs, in `formalArabic`. Mark it `rare` if learners hardly need it, so that practice brings it in last. If the model can recognise it, also add it to `labelMap.ts`. The tests check that it is complete.

**Add a language:** add it to `LOCALES` in `src/types/vocabulary.ts`. The type checker then lists what is missing.

See [docs/AUDIT.md](docs/AUDIT.md) for the review of the original version and [docs/IMPLEMENTATION_LOG.md](docs/IMPLEMENTATION_LOG.md) for progress and open work.
