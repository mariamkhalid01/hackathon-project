# Audit of the hackathon version

The app was one 600-line component, `src/App.tsx`. The idea and the TensorFlow.js / COCO-SSD detection worked and are kept.

## Bugs

| Problem | Effect | Now |
| --- | --- | --- |
| Camera cleanup captured `stream` while it was still `null` | The camera was never switched off; StrictMode opened two streams | `useCamera` owns the stream and always closes it, also when the tab is hidden |
| No error handling around `model.detect` | One failed frame ended detection for good | Single failures are skipped; repeated ones show a retry |
| Model and camera errors shared one message | A failed download was reported as a permission problem | Separate messages and retries |
| The whole app waited for camera and model | No camera meant no app | The camera opens on request; there is a room and a word picker without it |
| Wrong answers never showed the correct article | Learners were not told the answer | Always shown, with an explanation |
| "Try again" after a wrong answer paid full points | Points could be farmed | One answer per question; misses go to review |
| Lock after two seconds at a score of 0.35, regardless of position | Questions about wrong objects | Same label in the same place in 6 of 7 passes at 0.5 or more, then confirmed by the learner |
| State changes inside a `setTimeLeft` updater | Ran twice in StrictMode | Separate timer component |

## Language content

- *Laptop* only accepted *das*. *Der* is more common; both are standard and both are now accepted.
- COCO's `mouse` is the computer mouse, but was taught as the animal.
- Tendencies were given as rules ("-ur is 100% DIE", but: *das Abitur*).
- Feedback was slang in one dialect, and hints assumed Arabic speakers.

## Technical debt and security

- `vite.config.ts` was set up to inline `GEMINI_API_KEY` into the public bundle. Nothing used it. Removed.
- Unused: `@google/genai`, `express`, `dotenv`, `autoprefixer`, `tsx`.
- React's type packages were missing and strict mode was off, so the type check found almost nothing.
- 16 known vulnerabilities in dependencies, 2 of them critical.
- No tests, no saved progress, and unused imports for features that did not exist.

## Accessibility

- Text as small as 8 px, low contrast, no live announcements, and a time limit that could not be turned off.
