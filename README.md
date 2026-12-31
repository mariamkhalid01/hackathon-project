<p align="center">
  <a href="https://deutsch-lens.vercel.app"><img src="docs/images/banner.png" width="880" alt="Deutsch Lens. Discover German in the world around you. der is a blue square, die a red circle, das a green triangle."></a>
</p>

<p align="center">
  <strong><a href="https://deutsch-lens.vercel.app">Open the app</a></strong>
</p>

Every German noun is **der**, **die** or **das**, and learners have to know which. Deutsch Lens teaches it with the things around you: point your camera at a cup, a chair or a dog, choose the article, and find out why it is right.

<table>
  <tr>
    <td><img src="docs/images/home.png" width="200" alt="Home page with a lens over a drawn room, showing der Stuhl"></td>
    <td><img src="docs/images/practice.png" width="200" alt="Feedback after a practice question, with the correct article and the reason"></td>
    <td><img src="docs/images/word.png" width="200" alt="Word page for die Tür with plural, example sentence and explanation"></td>
    <td><img src="docs/images/arabic.png" width="200" alt="Home page in Egyptian Arabic, laid out from right to left"></td>
  </tr>
  <tr>
    <td align="center">Home</td>
    <td align="center">Practice</td>
    <td align="center">Words</td>
    <td align="center">Egyptian Arabic</td>
  </tr>
</table>

## What it does

- **Explore with the camera.** The app recognises everyday objects and asks for their article. No camera? A drawn room works the same way.
- **One shape and colour per gender.** der is a blue square, die a red circle and das a green triangle, everywhere in the app.
- **116 words** with plural, example sentence, translation and a reason for the gender. Tendencies are called tendencies, not rules.
- **Practice that comes back at the right time.** Articles, flashcards and reviews after 1, 3, 7, 14 and 30 days.
- **English and Egyptian Arabic,** with a full right-to-left layout.
- **Installable, and works offline.** The camera needs one download of about 18 MB first.
- **Private.** No account and no tracking. Pictures are analysed on the device and never leave it, and progress stays in the browser.

## Install it on a phone

Open [deutsch-lens.vercel.app](https://deutsch-lens.vercel.app), then:

- **Android (Chrome):** tap **Install** at the bottom of the home page.
- **iPhone (Safari):** tap the share button, then **Add to Home Screen**. The installed app keeps its own progress, separate from Safari.

## Run it on your computer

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

## How it is built

React 19, TypeScript, Vite and Tailwind CSS. TensorFlow.js runs the COCO-SSD model in the browser. There is no server, no database and no API key: the build is a folder of static files. Every change on `main` goes live through Vercel.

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

## Add to it

**Add a word:** add an entry to `words.ts`. Write the Arabic in everyday Egyptian Arabic and put the formal word, if it differs, in `formalArabic`. Mark it `rare` if learners hardly need it, so that practice brings it in last. If the model can recognise it, also add it to `labelMap.ts`. The tests check that it is complete.

**Add a language:** add it to `LOCALES` in `src/types/vocabulary.ts`. The type checker then lists what is missing.

## Read more

See [docs/AUDIT.md](docs/AUDIT.md) for the review of the original version and [docs/IMPLEMENTATION_LOG.md](docs/IMPLEMENTATION_LOG.md) for progress and open work.
