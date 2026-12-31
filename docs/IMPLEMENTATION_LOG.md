# Implementation log

## Phase 1: foundation and redesign

### What changed

- **Structure:** data, services, stores and features are separate. Strict TypeScript.
- **Languages:** English and Arabic with full right-to-left layout. Switching is immediate and keeps an open question.
- **Camera:** stable detection, confirmation by the learner, a choice where German has several words (*Tasse / Becher / Glas*), manual selection, and clear errors.
- **The room:** exploring without a camera. Correct answers colour objects in.
- **Words:** 64 curated entries with search, filters, review marks, examples and explanations. Pronunciation uses the device's German voice and is hidden if there is none.
- **Settings:** language, time limit, how points work, delete progress.

### Decisions

- **Every gender has a shape as well as a colour** (der square, die circle, das triangle). It is a second memory cue and works without colour vision. Blue, red and green therefore never mean "right" or "wrong".
- **Practice and Progress are not in the navigation yet.** They arrive with their phases instead of as empty pages.
- **Levels were removed for now.** They only hid objects from the camera, so a learner pointing at a book got no reaction. Points and the double-points run are kept. Levels return in phase 3.
- **Hash URLs** (`/#/words`) work on every static host without configuration.
- **No backend.** Progress is saved in the browser until accounts are needed.

### What was tested

- `npm run lint`, `npm test` (101 tests) and `npm run build`.
- In Chromium at 1440, 390 and 360 px, in both languages: room, word and settings flows, keyboard answers, timeout, saving and deleting progress, unknown addresses.
- Camera with a simulated webcam showing real photos and the real model: recognition, ambiguity, wrong answer, no repeated question, switching camera. Permission denied, no camera, failed model download and retry. The camera is off after leaving and in a hidden tab.

### Not tested

- Real phones, Safari and Firefox. Detection speed on low-end devices is unknown.
- Pronunciation: the test browser has no German voice.
- Screen readers. Roles, labels and focus are in place, but nobody has listened to it.
- Arabic text and vocabulary have not been reviewed by a second person.

### Known limits

- COCO-SSD knows 80 objects; 51 of them have a word here. Others are reported as not in the list.
- The first camera use downloads about 18 MB from Google's model storage.

## Next: phase 2

Flashcards, article quizzes, a simple spaced-repetition schedule and daily goals. Answers, misses and timestamps are already saved for this.
