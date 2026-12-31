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

## Phase 3: motivation

### What changed

- **Levels:** level 2 starts at 100 points and each further level takes 100 more than the last. The level is drawn as a lens that gains a side per level.
- **Rhythm:** the number of days with practice. One day off never breaks it; two in a row start a new one. A twelve-week view shows how close each day came to the goal.
- **Daily challenge:** seven kinds in a fixed cycle, so no kind follows itself. Finishing one adds 30 points. A challenge session brings in enough fitting words.
- **Stamps:** twelve achievements, drawn as postage stamps with objects from the room.
- **Feedback:** a finished challenge, a new level or a new stamp is named right after the answer and in the session summary.

### Decisions

- **A rhythm instead of a streak.** A strict streak punishes one missed evening and makes people practise for the number. There are no reminders, losses or countdowns.
- **Rewards follow learning.** Flashcards still earn no points, because learners rate themselves; going through cards can only finish the card challenge.
- **Stamps are read off saved progress** (`src/services/rewards/stamps.ts`) and are kept once earned. Progress from phases 1 and 2 is credited silently.
- **"Camera" stamps need the camera to recognise the object.** Picking a word from the list does not count.
- **A level is not a language level.** It measures practice in this app, not A1 or B1.

### What was tested

- `npm run lint`, `npm test` (140 tests) and `npm run build`.
- In Chromium, both languages, 360 to 1440 px: challenge from start to bonus, level and stamp feedback, upgrade from phase 2 data, the twelve-week view, reset. The checks from phases 1 and 2 again, including the camera with a simulated webcam.

### Not tested

- Still open from before: real phones, Safari, Firefox, pronunciation, screen readers, and a review of the Arabic by a fluent speaker.
- Whether the pace of levels and stamps feels right over weeks of real use.

## Words, batch 1

### What changed

- **116 words instead of 64.** The camera now has a German word for all 80 kinds of object the model recognises. The rest are everyday things from the kitchen, bathroom and wardrobe.
- **Two accepted articles** are explained with the word itself, so *Sandwich* and *Hotdog* work like *Laptop*.
- **New explanations** for nouns in -ant and for borrowed words that are not neuter.

### Decisions

- **Rare words come last in practice.** The model knows seven objects a learner hardly needs, such as *Hydrant*. They are marked `rare`.
- **The stamp "Every word" now needs all 116.** Whoever has it already keeps it.
- **Batches rather than one big list,** so that a German and an Arabic speaker can read each one.

### What was tested

- Genders and plurals of all 116 words were compared with Wiktionary data (the `german-nouns` package, used for the check only). *Frisbeescheibe* and *Baseballhandschuh* are not listed there; their final parts are.
- New tests: every model label has a word, hints never contain the answer, rare words come last.

### Not tested

- Example sentences, Arabic translations and the claims about which article is more common have not been reviewed by fluent speakers.
- Recognition of the new objects by a real camera.

## Arabic: everyday Egyptian

### What changed

- **All Arabic is now Egyptian Arabic as people speak it,** not formal Arabic: the interface, the explanations and all 116 words with their example sentences.
- **Search still finds the formal words.** Both *معلقة* and *ملعقة* lead to *Löffel* (`formalArabic` in `words.ts`).
- **"Tomorrow" and "in 3 days" come from the locale files,** because browsers only offer formal Arabic.

### Decisions

- **Grammar terms stay** (*أداة التعريف*, *مذكر*, *مؤنث*, *محايد*). Egyptians learn them under these names at school.
- **The language is called "عربي مصري" in the settings,** so that nobody expects formal Arabic.
- **A test catches common formal words** such as *هذه* or *ليس*, so that later texts keep the tone.

### Not tested

- The texts still need to be read by an Egyptian speaker.

## Installable app

### What changed

- **The app can be installed** on phones and computers, with its own icon and full screen. Browsers with an install dialog get a button on Home and in Settings; iPhones and other browsers get short instructions.
- **It works without internet** after the first visit: words, practice, the room and progress. The camera works offline once its model (about 18 MB) is saved, either by using the camera once or with the button in Settings.
- **New versions wait for the learner.** A bar offers the update, but never during a session or in Explore's camera and room.
- **The icon** is the yellow lens on dark purple that the site always had. A version with the three gender shapes was tried and taken back at the owner's request.
- **The colour above the app** follows the page.

### Fixed afterwards

- With "reduce motion" switched on, long German words were cut off in practice and on word pages. Every style change went through a tiny transition, so the letters were measured too early.

### Decisions

- **`vite-plugin-pwa` (Workbox) instead of a hand-written service worker.** Mistakes there can lock people into an old version. It is only used at build time, apart from about 16 KB of Workbox code. No new service is involved.
- **The model is not downloaded unasked,** because 18 MB matter on mobile data.
- **An installed app asks the browser to keep its data.** Browsers may refuse.

### What was tested

- `npm run lint`, `npm test` (202 tests) and `npm run build`.
- In Chromium: installability, every offline case above with the server switched off, a broken and repeated model download, recognition offline with a simulated webcam, and an update to a second version. The layouts at 360 px in both languages, with simulated iPhone and install dialog. The earlier checks again.

### Not tested

- Installing on a real Android phone or iPhone, and the camera inside the installed app.

### Known limits

- On iPhones the installed app keeps its own progress, separate from Safari. The app says so. Accounts, or an export, would solve it.
- `npm audit` reports 5 low or moderate findings in build tools, none in what is delivered to learners.

## Next

More words by topic (school, city, food), then phase 4: progress that moves between devices. That needs a decision first, because accounts mean a backend and stored personal data.
