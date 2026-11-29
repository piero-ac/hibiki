# Hibiki

> A Japanese shadowing app built with Next.js and Supabase.

**Demo Video**:https://youtu.be/H70_k8iyBIY
**Project Link:** https://hibiki-mu.vercel.app/

Hibiki helps advanced Japanese learners improve their pronunciation through shadowing: listening to a native speaker and speaking along with them. Learners work through curated Lessons at every JLPT level (with a focus on N2 and N1). Each Lesson walks them through seven Steps, from listening at slow speed to a final shadow at natural speed that they can record and play back against the native audio. When they're done, they Mark Done, and Hibiki tracks their practice over time.

Hibiki doesn't grade pronunciation. The AI grading feature (Whisper transcription plus an Accuracy Score) is switched off so the app can focus on the shadowing itself. See [AI grading (switched off)](#ai-grading-switched-off) below.

See [`GLOSSARY.md`](GLOSSARY.md) for the domain vocabulary (Lesson, Step, Shadowing Attempt, Lesson Status, and so on).

---

## Features

- 🎧 Seven-Step Lesson flow: a Slow Round and a Natural Round (Listen, Shadow with Transcript, Shadow without Transcript), then a Final Recording
- 🎤 Record your final shadow in the browser and play it back together with the native audio. Recordings are never uploaded or stored ([ADR 0001](docs/adr/0001-recordings-are-never-stored.md))
- ✅ Mark Done to log a Shadowing Attempt, as many times per Lesson as you like
- 📚 Curated Lesson library across every JLPT level, focused on N2 and N1, with native audio at natural and slow speed
- 🏷️ Lesson Status on every Lesson (New, Shadowed, Shadowed 3×+), with filtering by JLPT Level, Category, and Lesson Status
- 🎲 Random Lesson practice
- 📈 Progress page showing practice Activity: Lessons completed, Lessons practiced, days practiced, and recent Shadowing Attempts
- 🔐 Authentication with Supabase Auth, with email confirmation
- 📱 Mobile-first design built on shadcn/ui

---

## Tech Stack

### Frontend

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS
- shadcn/ui
- Lucide Icons

### Backend

- Next.js Server Actions
- Supabase
- PostgreSQL
- Row Level Security (RLS)
- Supabase Storage (private bucket for the native audio)

---

## Getting Started

### Clone the repository

```bash
git clone https://github.com/piero-ac/hibiki.git

cd hibiki
```

### Install dependencies

```bash
npm install
```

### Configure environment variables

Create a `.env.local` file in the project root.

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=

OPENAI_API_KEY=   # optional while AI grading is switched off
```

`OPENAI_API_KEY` is optional while AI grading is switched off. It's only read when a Recording is graded, so you can leave it blank.

### Set up local Supabase

```bash
npx supabase start
npm run db:reset-dev  # apply migrations, seed Lessons, users, attempts, and Lesson audio
```

`db:reset-dev` uploads the seeded Lessons' Native Audio from `supabase/dev/lesson-audio/`. A bare `npx supabase db reset` forgets Storage objects, so use `db:reset-dev` (or `npm run db:seed-dev` afterwards) to get the audio back.

### Start the development server

```bash
npm run dev
```

Open:

```
http://localhost:3000
```

---

## Generate Supabase Types

After updating your database schema, regenerate the TypeScript types:

```bash
npm run update-types
```

---

## Tests

Unit tests run in Node and need nothing else:

```bash
npm test
```

Integration tests run against local Supabase (Docker required). They seed their own throwaway test Learners with the local service role key, sign in as them, and delete them afterwards. Some also insert their own test Lessons with the service role key and delete them afterwards. They also need the seeded Lessons from `supabase/seed.sql`.

```bash
npx supabase start             # start local Supabase
npx supabase db reset --local  # apply migrations and seed the Lessons (first run, or after schema changes)
npm run test:integration
```

The integration tests read the local URL and keys from `npx supabase status` and refuse to run against a non-local URL.

---

## Project Structure

```
src/
├── app/
│   ├── auth/
│   ├── (app)/
│   └── (lesson)/
│
├── components/
│   ├── app/            # navbar and mobile tab bar
│   ├── auth/
│   ├── home/
│   ├── lesson-player/  # the seven-Step Lesson flow
│   ├── progress/
│   ├── sentences/      # Lesson picker
│   └── ui/             # shadcn components
│
├── lib/
│   ├── lesson-catalogue/
│   ├── lesson-player/
│   ├── progress/
│   └── supabase/
├── types/
└── utils/
```

---

## Architecture

Hibiki follows a server-first architecture using the Next.js App Router.

- Server Components fetch application data
- Server Actions handle authentication and Mark Done
- Supabase manages authentication, PostgreSQL data, and the private native audio in Storage
- PostgreSQL views power the Progress page's Activity
- Learner Recordings stay in the browser and are never stored
- The UI is shadcn/ui, re-themed only through CSS tokens ([ADR 0002](docs/adr/0002-shadcn-only-components-themed-by-tokens.md))

---

## AI grading (switched off)

Hibiki used to grade every Recording: it sent the audio to OpenAI Whisper, compared the transcript with the Lesson's Sentence, and stored an Accuracy Score. That feature is now switched off, and the app is about shadowing practice rather than scores:

- Progress comes only from Shadowing Attempts (Mark Done). Lesson Status and the Progress page never use Accuracy Scores.
- The Final Recording Step has no "Grade my Recording" button, and Scores aren't shown anywhere.

The grading code is still in the repo, dormant: the `checkPronunciation` Server Action in `src/app/(lesson)/lessons/[id]/actions.ts`, the scoring in `src/lib/scoring.ts`, and the `ai_grading_attempts` table. To bring it back, set `AI_GRADING_ENABLED` to `true` in `src/components/lesson-player/lesson-player.tsx` and set a real `OPENAI_API_KEY`. Showing Scores on the Progress page again would also need a `scores` part in `src/lib/progress`.

---

## Roadmap

- [x] Supabase database migrations
- [x] Local Supabase development and repeatable seed data
- [x] Database security tests for RLS, storage, and profile creation
- [x] Seven-Step Lesson flow with Mark Done
- [x] Progress based on Shadowing Attempts
- [x] Mobile-first UI redo
- [x] CI for lint, formatting, types, unused code, unit tests, and build
- [ ] Admin panel for Lesson management
- [ ] Progress charts and visualizations
- [ ] User settings
- [ ] Run the integration tests in CI
- [ ] Decide whether AI grading comes back, and in what form
- [ ] Docker support for the complete application

---

## License

This project is licensed under the MIT License.
