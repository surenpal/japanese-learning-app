# Watashi No Nihongo

A web app for learning Japanese and preparing for the JLPT. Learners can:

- Study hiragana and katakana.
- Work through JLPT lessons by level, covering vocabulary, kanji (with stroke order) and grammar.
- Review words with flashcards that return just before they are forgotten, and win rematches against old mistakes.
- Take timed N5 and N4 mock tests or a level check, see why each point was lost, and practise exactly that with the exam coach.
- Play four short games, a daily word puzzle and six story conversations.
- See the next lesson, three daily missions, a streak and due reviews on the Today page, and stamps, skills and weekly progress on the Progress page.
- Travel across Japan by train: every finished lesson moves them on, and 18 cities each have a scene, a local dish, a dialect phrase and a stamp (see `docs/JOURNEY.md`).
- Search words, kanji and grammar in English, romaji, kana or kanji.
- Ask an AI assistant questions about Japanese.
- Call Poko and talk out loud in Japanese, in real time (off until `OPENAI_API_KEY` is set).
- Read the N5, N4, N3 and N2 lessons in Nepali, Vietnamese, Burmese, Indonesian, Korean, Filipino or Chinese.

It is built with Next.js 16 (App Router), React 19, Tailwind CSS 4, Prisma 7 with PostgreSQL, and Auth.js (NextAuth v5) for email and password sign-in. The AI assistant uses Groq and looks up related words, kanji and grammar in the lesson data.

## Environment variables

Create a `.env` file in the project root:

```bash
# PostgreSQL connection string
DATABASE_URL="postgresql://user:password@localhost:5432/nihongo"

# Secret used to sign sessions. Generate one with: npx auth secret
AUTH_SECRET="..."

# API key for the AI assistant, from https://console.groq.com/keys
GROQ_API_KEY="..."
```

To let learners reset a forgotten password, the app also needs an account to send email from:

```bash
# A Gmail address made for the app. It is also shown as the contact address on the privacy and terms pages
EMAIL_ADDRESS="..."

# A Google app password for that address, from https://myaccount.google.com/apppasswords (not its normal password)
EMAIL_PASSWORD="..."
```

If a reset email does not arrive, look for `[EMAIL]` and `[PASSWORD RESET]` in the Vercel logs. They say whether the email account refused the sign-in, the address has no account, or the email was sent. Visitors are told only when emails can't be sent at all.

Gmail allows 500 emails a day. Once the app has its own domain, any email service with an SMTP login can take over: set `EMAIL_HOST`, `EMAIL_USER` (when the login is not the address), and `EMAIL_PORT` (465 by default). Update the list of services on the privacy page (`src/app/privacy/page.tsx`) at the same time.

To open voice calls, add an OpenAI key. Without it, the Talk page and its links stay hidden:

```bash
# From https://platform.openai.com/api-keys. Voice calls are paid: buy credit first, and leave auto-recharge off to cap the cost
OPENAI_API_KEY="..."

# Optional limits on talking time. These are the values used when they are not set
VOICE_DAILY_MINUTES="10"     # for each learner
VOICE_MONTHLY_MINUTES="120"  # for the whole app
```

Browsers connect to OpenAI directly over WebRTC, and the server only starts and ends calls. If calls fail, look for `[VOICE]` in the Vercel logs. The model, voice and instructions are in `src/lib/talk/session.ts`, and the topics are in `src/lib/talk/topics.ts`.

On hosts with a connection pooler (such as Vercel with Neon), you can also set `DATABASE_URL_UNPOOLED` to a direct connection. Prisma migrations use it when it is set.

The site's own address, used in search listings and the sitemap, follows the main domain of the Vercel project. After you add a new domain there, deploy again and make the old address redirect to it. Set `NEXT_PUBLIC_SITE_URL` (such as `https://example.com`) only to use another address.

## What is open without an account

The kana and particle pages, all N5 lessons, and the first three lessons of each track on the other levels can be read by anyone and are listed in `/sitemap.xml`. Everything personal, and the other lessons, need an account. The rule is in `src/lib/public-access.ts`.

## Running locally

You need Node.js 20 or later and a PostgreSQL database.

```bash
npm install
npx prisma generate   # build the Prisma client
npm run db:migrate    # create the database tables
npm run db:seed       # load lessons, vocabulary, kanji and grammar
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000) and register an account.

## Useful scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Generate the Prisma client and build for production |
| `npm run lint` | Run ESLint |
| `npm test` | Check the learning rules: streaks, scheduling, traps, puzzle, reports |
| `npm run db:seed` | Load study content into the database |
| `npm run db:deploy` | Migrate and seed, on Vercel production builds only. Pull request previews never change a database |
| `npm run db:studio` | Open Prisma Studio to browse the data |
| `npm run check:content` | Check the lesson data for wrong or missing readings and furigana |
| `npm run data:corrections` | Apply the hand-made N3 to N1 corrections from `data/jlpt-import/corrections-n3-n1.json` |
| `npm run data:kana` | Rebuild `prisma/data/kana.json` |
| `npm run data:n1` | Rebuild the N1 lessons in `prisma/data/n1-*.json` from `data/jlpt-import` |
| `npm run data:kanji-strokes -- <kanjivg folder>` | Rebuild the kanji stroke order files in `public/kanji` from a KanjiVG checkout |
| `npx tsx scripts/build-journey-map.ts <countries-10m.json>` | Redraw the map of the journey from the `world-atlas` npm package |

## Japanese audio

The recordings in `public/audio` are ordinary MP3 files made ahead of time with [VOICEVOX Nemo](https://voicevox.hiroshiba.jp/nemo/). Running the app needs no key and no paid service. The [terms](https://voicevox.hiroshiba.jp/nemo/term/) allow use in a paid app as long as "VOICEVOX Nemo" is credited, so keep the credit in the footer and on the credits page.

| Command | What it does |
| --- | --- |
| `npm run audio:check -- --levels N5,N4,N3,N2,N1` | List lines that have no recording, and recordings no longer used |
| `npm run audio:build -- --levels N5,N4,N3,N2,N1 --prune` | Record what is missing and delete what is no longer used |
| `npm run audio:mock -- n4` | Record the listening questions of the N4 mock tests (`n5` for N5). Add question ids to record only those |

Recording needs the VOICEVOX Nemo engine and `ffmpeg`. `scripts/audio/voice.ts` says how to start the engine. A recording is named after its text and reading, so a changed sentence is never read out with the old recording: until it is recorded again, the app uses the Japanese voice of the learner's device.

When words are added, refresh their pitch accents first with the command at the top of `scripts/audio/accents.py`.

To serve the recordings from other storage, set `NEXT_PUBLIC_AUDIO_BASE_URL` when building.

## Languages

English is the language of the lesson data. The other languages in `src/lib/i18n-config.ts` each have a file in `messages`, where every text is stored under its exact English (words as `word|English meaning`). Anything without a translation is shown in English, and so is a text whose English was changed: add it again under the new English.

All N5, N4, N3 and N2 words, kanji, example words, example sentences, word notes, grammar explanations, lesson guides and lesson titles must have a translation in every language; `npm test` lists what is missing. The translations were written by an AI model and have not been checked by native speakers. Most Burmese word sentences are older machine translations.

## Project layout

- `src/app` holds pages and API routes.
- `src/components` holds UI components.
- `prisma` holds the schema, migrations, seed script and seed data.
- `messages` holds the lesson texts in other languages, one file per language (see "Languages").
- `data/jlpt-import` holds raw JLPT N5 to N1 data (see its README for sources and licences).
- `public/audio` holds the Japanese recordings, made with VOICEVOX Nemo.
- `public/kanji` holds the stroke order of every N5 to N1 kanji, made from [KanjiVG](https://kanjivg.tagaini.net) (CC BY-SA 3.0, see `public/kanji/LICENSE.txt`).
