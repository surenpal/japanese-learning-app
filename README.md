# Watashi No Nihongo

A web app for learning Japanese and preparing for the JLPT. Learners can:

- Study hiragana and katakana.
- Work through JLPT lessons by level, covering vocabulary, kanji (with stroke order) and grammar.
- Review words with flashcards that return just before they are forgotten, and win rematches against old mistakes.
- Take timed N5 mock tests or a level check, see why each point was lost, and practise exactly that with the exam coach.
- Play four short games, a daily word puzzle and six story conversations.
- See the next lesson, three daily missions, a streak and due reviews on the Today page, and stamps, skills and weekly progress on the Progress page.
- Search words, kanji and grammar in English, romaji, kana or kanji.
- Ask an AI assistant questions about Japanese.
- Use the interface in many languages.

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

On hosts with a connection pooler (such as Vercel with Neon), you can also set `DATABASE_URL_UNPOOLED` to a direct connection. Prisma migrations use it when it is set.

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
| `npm run i18n:build-en` | Rebuild `messages/en.json` from the database |
| `npm run i18n:translate` | Translate the English messages into the other languages |
| `npm run data:n1` | Rebuild the N1 lessons in `prisma/data/n1-*.json` from `data/jlpt-import` |
| `npm run data:kanji-strokes -- <kanjivg folder>` | Rebuild the kanji stroke order files in `public/kanji` from a KanjiVG checkout |

## Project layout

- `src/app` holds pages and API routes.
- `src/components` holds UI components.
- `prisma` holds the schema, migrations, seed script and seed data.
- `messages` holds interface translations.
- `data/jlpt-import` holds raw JLPT N5 to N1 data (see its README for sources and licences).
- `public/kanji` holds the stroke order of every N5 to N1 kanji, made from [KanjiVG](https://kanjivg.tagaini.net) (CC BY-SA 3.0, see `public/kanji/LICENSE.txt`).
