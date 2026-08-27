# AI Agents Engineering University

A self-hosted, university-grade learning platform that teaches **AI agent engineering** from
deep-learning foundations all the way to research- and production-grade systems. It is a single-user,
local-first web app: **11 cumulative stages** + a dedicated **mathematics track** — **67 full lessons**,
each with intuitive explanation, a mathematical treatment (rendered with KaTeX), a runnable-locally code
tutorial, real/verified references, tiered exercises, and a knowledge-check quiz. Every stage ends in a
guided build project, and the curriculum finishes with a capstone.

> See **[docs/CURRICULUM.md](docs/CURRICULUM.md)** for the complete stage-by-stage outline.

## Design principles

These constraints shaped the whole app and are worth knowing up front:

- **No in-app code execution.** Coding is tutorial-style: each lesson ships copyable **starter code**,
  **documented expected output**, and a **gated solution** — you run everything locally. This keeps the
  platform safe (no arbitrary code runs on the server) and simple.
- **No paid API required.** Every code tutorial uses a **mock LLM / mock policy / deterministic
  algorithm**, so you can work through the entire curriculum without any API key or subscription.
- **Architectures before frameworks.** You build agents from scratch first; frameworks (LangChain,
  LangGraph, CrewAI, …) come only after you understand the machinery they wrap.
- **Local, single-user.** One implicit learner. All progress, notes, bookmarks, attempts, diagnostic
  results, and spaced-repetition flashcards persist in a local SQLite file — no accounts, no cloud.
- **Verified sources only.** External references point to real papers, docs, and books.

## Tech stack

| Layer | Choice |
|---|---|
| Framework | Next.js 16 (App Router) + React 19, TypeScript |
| Styling | Tailwind CSS v4 (class-based dark mode) |
| Content | MDX via `next-mdx-remote/rsc` with `remark-math`, `rehype-katex`, `rehype-highlight`, `rehype-slug` |
| Diagrams / math | Mermaid (fenced ```mermaid blocks), KaTeX (`$…$` / `$$…$$`) |
| Persistence | Node's built-in `node:sqlite` (zero native dependencies) |

There is **no separate backend service** — the Next.js app is full-stack, with server components and
server actions reading/writing SQLite directly.

## Prerequisites

- **Node.js 24 or newer.** The app uses the built-in `node:sqlite` module (`DatabaseSync`); it was
  developed and tested on **Node 26**. No separate database server is needed.
- npm (ships with Node).

> Code tutorials and the build projects are worked through in your **own** local environment (typically
> Python 3). They are not executed by the app, so they have no bearing on running the platform itself.

## Quick start

```bash
npm install
npm run dev
```

Open <http://localhost:3000>. The SQLite database is created automatically on first run at
`data/learn.db` (and seeded with the single learner) — nothing to configure.

## Available scripts

| Script | What it does |
|---|---|
| `npm run dev` | Start the development server on <http://localhost:3000> |
| `npm run build` | Production build |
| `npm run start` | Serve the production build (run `build` first) |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Type-check with `tsc --noEmit` |
| `npm test` | Run the content-integrity test suite (Node's built-in runner; no server needed) |
| `npm run smoke` | HTTP smoke-test every route against a **running** server (`BASE_URL` optional) |

### Testing

- **`npm test`** runs `tests/content.test.mjs` — dependency-free checks that guard the content
  pipeline: lesson ids are unique, every authored id has an MDX file (and vice versa), prerequisites
  resolve, code fences are balanced, projects reference real stages/lessons, and diagnostic questions
  are well-formed. Run it after editing anything under `content/`.
- **`npm run smoke`** hits every route (including sampled lesson/project ids and the 404 path) against a
  server you start first:

  ```bash
  npm run build && npm run start   # (or: npm run dev) in one terminal
  npm run smoke                    # in another
  ```

## Using the app

| Route | Purpose |
|---|---|
| `/` | **Dashboard** — overall progress, "continue where you left off", latest diagnostic, bookmarks, and flashcards due |
| `/curriculum` | **Roadmap** — all 11 stages + the math track, with per-lesson links and progress |
| `/diagnostic` | **Placement diagnostic** — a short quiz that recommends a starting stage |
| `/lesson/[id]` | **Lesson reader** — MDX lesson with code tutorials, quizzes, exercises, callouts, resources, math, and diagrams; inline notes, bookmarking, and "add flashcard" |
| `/lab` | **Coding Lab** — index of the per-stage build projects and the capstone |
| `/lab/[id]` | **Project guide** — the full guided spec for one project: brief, prerequisites, deliverables, definition of done, milestones (steps + checkpoints), suggested scaffold, stretch goals, and pitfalls |
| `/review` | **Spaced repetition** — SM-2 flashcard review, plus weak-area recommendations from your exercise attempts and diagnostic gaps |
| `/search` | **Search** — find lessons across the catalog |

## Project structure

```
app/                 Next.js App Router routes (dashboard, curriculum, lesson, lab, review, search, diagnostic)
components/          UI components and MDX lesson components (CodeTutorial, Quiz, Exercise, Callout, ResourceList, …)
content/
  stages.ts          The 11-stage curriculum tree (stages → modules → lessons) — structured data
  math-track.ts      The mathematics track (3 modules, 6 lessons)
  projects.ts        Per-stage build projects + the capstone (guided specs)
  diagnostic.ts      Placement-diagnostic questions
  authored.ts        Set of lesson ids that have authored MDX (drives the client-side "soon" badge)
  index.ts           Flat indexes + lookups (getLesson, lessonOrder, adjacency, prerequisites, totals)
  lessons/*.mdx      The 67 lesson bodies (prose + math + code tutorials + quizzes + exercises)
lib/
  db/index.ts        node:sqlite connection, schema migration, single-user seed
  db/queries.ts      All progress/notes/bookmarks/attempts/diagnostic/flashcard queries
  actions.ts         Server actions (mutations) called from client components
  srs.ts             SM-2 spaced-repetition scheduling
  placement.ts       Diagnostic scoring → recommended stage
  mdx.tsx            MDX compile pipeline (math/highlight plugins + custom components)
data/                Local SQLite database (git-ignored, auto-created)
```

### How lessons are authored

Each lesson is an MDX file in `content/lessons/<id>.mdx` following a consistent section structure
(intuitive explanation → technical deep dive → mathematical foundations → hands-on implementation →
real-world applications → external resources → exercises → knowledge check). Custom MDX components —
`<CodeTutorial>`, `<Quiz>`, `<Exercise>`, `<Callout>`, `<ResourceList>`/`<Resource>` — render the
interactive parts. After adding a lesson file, add its id to `content/authored.ts`.

> **MDX gotcha:** the `setup`/`starter`/`solution`/`expectedOutput` props of `<CodeTutorial>` are
> JavaScript template literals — do **not** put backticks inside the code, and close each prop with
> `` `} `` (never a stray Markdown code fence).

## Configuration

| Env var | Default | Purpose |
|---|---|---|
| `LEARN_DB_PATH` | `./data/learn.db` | Path to the SQLite database file |

That is the only configuration. There are **no API keys** and no other required environment variables.

## Persistence & resetting progress

All state lives in the SQLite database (default `data/learn.db`, git-ignored). The schema — users,
`lesson_progress`, `exercise_attempts`, `notes`, `bookmarks`, `diagnostic_results`, `flashcards` — is
created automatically on first run, and a single learner (`id = 1`) is seeded.

To wipe all progress and start fresh, stop the server and delete the database:

```bash
rm -f data/learn.db data/learn.db-shm data/learn.db-wal
```

It will be recreated empty on the next start. To back up your progress, copy `data/learn.db`.

## Production build & deployment

This is a local, single-user app; the intended "deployment" is running it on your own machine:

```bash
npm run build
npm run start      # serves on http://localhost:3000
```

Because persistence is a local SQLite file written directly by the server, deploy only to an environment
with a **persistent, writable filesystem** and a **single** server instance (serverless/multi-instance
hosts that assume a stateless filesystem are not a fit without swapping the persistence layer). Point
`LEARN_DB_PATH` at durable storage if the working directory is ephemeral. Node 24+ must be available in
the runtime for `node:sqlite`.

## Troubleshooting

- **`Cannot find module 'node:sqlite'` / `DatabaseSync is not a constructor`** — your Node is too old.
  Upgrade to Node 24+ (`node --version`).
- **A lesson shows a "soon" badge or 404s** — its id isn't in `content/authored.ts`, or the
  `content/lessons/<id>.mdx` file is missing.
- **A lesson fails to render (500)** — usually a backtick inside a `<CodeTutorial>` code prop or a stray
  ` ``` ` fence that left a prop unterminated. Grep the file for both.
- **Progress didn't persist** — confirm the process can write to `data/` (or wherever `LEARN_DB_PATH`
  points).

## License

Private project (`"private": true`). No license granted for redistribution.
