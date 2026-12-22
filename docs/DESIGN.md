# Design guide

Watashi No Nihongo looks like a Japanese railway. Each course is a **line** with its own colour, each lesson is a **station**, and finishing something earns a **station stamp**. The railway is there to answer three questions quickly: where am I, what is next, and how far have I come. If a railway detail does not help with one of those, leave it out.

## Colour

All colours are variables in `src/app/globals.css` and switch for dark mode by themselves. Do not add `dark:` versions of them.

| Class | Use |
| --- | --- |
| `bg-paper`, `bg-surface`, `bg-sunk` | Page, card, and recessed area (tracks, chips) |
| `text-ink`, `text-ink-soft`, `text-ink-mute` | Main, second and quiet text. All pass WCAG AA on `paper` and `surface` |
| `border-line` | Borders and rules |
| `bg-brand` with `text-brand-ink` | The one thing to press next. Never use yellow for text |
| `text-ok` on `bg-ok-tint` | Right, done. Also `bad`, `warn`, `info` |
| `bg-(--line-color)` | The colour of a line. Put `data-line="n5"` on a parent first |

Line colours are for bands, rings and dots, not for text or for backgrounds behind text.

## Type

- `font-display` (Zen Maru Gothic): headings and signs, in English and Japanese.
- `font-sans` (Figtree): everything else. It is the default.
- `font-study` (Klee One): large Japanese that is being studied. It has the handwritten shapes taught in school.

Put `lang="ja"` on Japanese text, or use `JpText`, which does it. Without it some phones draw Chinese forms of the kanji and screen readers read it as English.

## Components

- `components/ui`: `Button`, `Card`, `Badge`, `Progress`, `Input`, `PageHeader`, `EmptyState`, `JpText`.
- `components/brand/station`: `StationSign` (a lesson and its neighbours), `StationCode` (line and number), `RouteList` (lessons as stops).
- `components/brand/stamp`: `Stamp`, for finished levels, missions and achievements.
- `components/brand/poko`: `Poko` and `PokoSays`.

Lines and their names are in `src/lib/levels.ts`. Menu links are in `src/lib/nav.ts`.

## Poko

Poko (ぽこ) is a tanuki and the stationmaster. Poko is dry, kind and on the learner's side, a little proud of the timetable. Poko explains a mistake in one line and moves on. No baby talk, no guilt about missed days, no exclamation marks in a row.

- Right: "Right on time."
- Wrong: "Close. そら is the sky, そう is 'so'. Everyone mixes them up once."
- Back after a break: "The trains kept running. Pick up where you got off."

## Writing

Plain English, for people whose first language may not be English. Say what a button does: "Start lesson", not "Let's go". Sentence case everywhere.

## Motion

`animate-pop`, `animate-rise`, `animate-shake` and `animate-stamp`. Use motion as an answer to something the learner did. It is switched off for people who ask their device for less motion.

The one exception is the winter background: slow snow behind the home pages and menus, with Mt. Fuji on the home pages. Lessons, reviews, games and tests stay calm. The list of pages is in `src/lib/winter.ts`.

The city pictures of the train journey also move: they are the reward at the end of a lesson, never part of one.

## Sound

Buttons and links make a soft water drop, from `components/effects/click-sound`. It never plays over Japanese audio. Put `data-quiet` on a button that opens the microphone or has a sound of its own. The journey adds two sounds in `lib/audio/chime`, a melody when a train arrives and the thump of a city stamp. They follow the same switch. Learners switch the snow and the sound off with `EffectToggles`, next to the light and dark switch.
