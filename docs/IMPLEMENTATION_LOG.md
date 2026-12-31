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

## Phase 2: learning system

### What changed

- **Practice:** a review of due words, an article quiz of ten words, and flashcards that ask for the German word and its article. Missed words come round once more at the end of the session.
- **Spaced repetition:** five steps, reviewed after 1, 3, 7, 14 and 30 days (`src/services/learning/schedule.ts`). A right answer on or after the due day moves a word one step up. A miss makes it due the same day. With a hint the wait stays the same. Room and camera answers feed the same schedule.
- **Progress:** answers per day against a daily goal, accuracy per article, the most common mix-up, and how many words are on each step.
- **Daily goal:** 5, 10 or 20 answers, set in Settings.
- **Explanations:** the generic "no pattern" text is gone. Words now name a real tendency with its exceptions, or say clearly that they are an exception. A word links to others with the same pattern.
- **Navigation:** Practice and Progress are in the menu. On phones and tablets Settings moved to the top bar.

### Decisions

- **Early answers do not advance a word.** Otherwise a word could reach 30 days in one afternoon.
- **Flashcards earn no points and do not count towards accuracy,** because learners rate themselves. They do count for reviews and the daily goal. Repeats of an answer just shown earn no points either.
- **"To review" now means due today.** The learner can still mark a word to bring it forward, or as learned to leave it out.
- **Progress from phase 1 is kept.** Old answers get a schedule from their date and result (`sanitizeProgress`). Days before the upgrade cannot be reconstructed, so the chart starts empty.
- **No streaks or levels yet.** They belong to phase 3.

### What was tested

- `npm run lint`, `npm test` (123 tests) and `npm run build`.
- In Chromium, both languages: a quiz with misses and repeats, a review started from phase 1 data, flashcards by keyboard, language switch during a card, timeout, goal, chart, reset. Layout from 360 to 1440 px.
- The phase 1 room, word and camera checks again.

### Not tested

- The phase 1 list above still applies: real phones, Safari, Firefox, pronunciation and screen readers.
- The new Arabic texts and the new grammar notes have not been reviewed by a second person.
- Reviews over real weeks. The schedule was tested with simulated dates.

### Known limits

- Progress is stored in one browser and does not move between devices.
- With 64 words, a keen learner will have met every word within a week or so.

## Next: phase 3

Levels, streaks, achievements and daily challenges, built on the days and answers saved here.
