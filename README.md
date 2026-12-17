# MathIO

Free, problem-first high school math lessons with a full assessment platform: a question bank, an assessment builder,
printable tests with answer keys, online delivery by link or QR code, and auto-grading.

**Now available:** Algebra 1, Units 1–2 (8 lessons, 100 question templates) and Calculus, Units 1–2 (8 lessons, 104 question templates).

## Features

- **Lessons** (`/courses/algebra-1`): launch, explore, discuss, key ideas and an exit check. Printable student handout.
  Signed-in teachers also see pacing, look-fors, misconceptions and answers.
- **Question bank** (`/dashboard/bank`): every question is a template with random parameters, so it can produce
  endless versions with the same skill and difficulty. Multiple choice, numeric, and show-your-work questions.
- **Assessment builder**: start from a ready-made homework, quiz or unit test, or from scratch. Add, remove, reorder,
  swap a single question's numbers, regenerate the whole thing ("New version"), or keep it and make a "Version B".
- **Print and answer key**: print-optimized pages; use the browser's "Save as PDF" to download.
- **Online delivery**: open an assessment and students join at `/a` with a 6-character code, the link or a QR code.
  No student accounts. Multiple choice and numeric answers (including fractions like `3/4`) grade instantly.
- **Results**: scores per student, teacher grading for written answers with feedback and overrides, and a skill
  report sorted from weakest to strongest.
- **Classes**: tag assessments with a class period.

## Development

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # question bank and grading tests
npm run typecheck
npm run lint
```

With no `DATABASE_URL`, the app uses an embedded Postgres (PGlite) stored in `.data/pglite`. Migrations in
`./drizzle` run automatically on start.

## Running locally with Supabase

You don't need a database for local development (see above), but if you'd rather use a local Supabase:

1. Start Supabase (Docker must be running): `supabase start`
2. Run `supabase status` and copy the **DB URL**. By default it is
   `postgresql://postgres:postgres@127.0.0.1:54322/postgres`.
3. Create `.env.local` in the project folder:

   ```bash
   DATABASE_URL=postgresql://postgres:postgres@127.0.0.1:54322/postgres
   SESSION_SECRET=any-random-text-at-least-32-characters-long
   ```

4. `npm install`, then `npm run dev` and open http://localhost:3000.

MathIO creates its tables on first start. You can see them in Supabase Studio (http://127.0.0.1:54323) under Table Editor.

To let students join from their phones on the same Wi-Fi, run `npm run dev -- -H 0.0.0.0`, set
`APP_URL=http://<your computer's IP>:3000` in `.env.local` so the QR code points to your computer, and restart.

## Deploying

1. Create a Postgres database (Supabase and Neon both have free tiers).
2. Set the environment variables from `.env.example`: `SESSION_SECRET` (required), `DATABASE_URL`, and `APP_URL`.
3. Deploy as a standard Next.js app (for example on Vercel).

## Adding content

- Lessons live in `src/content/<course>/lessons.ts`.
- Question templates live in `src/content/<course>/questions-*.ts`. A template's `generate(rng)` returns a question
  for a seed. **Never rename or reorder existing template ids**: saved assessments refer to them. Add new templates at
  the end of a lesson's list.
- Text uses `\( inline \)` and `\[ display \]` LaTeX; dollar signs in text are plain money.
- `npm test` generates 200 versions of every template and checks that the math renders, multiple choice options are
  distinct, and equation and inequality answers actually satisfy the original problem.

## Stack

Next.js 16 (App Router, server actions) · TypeScript · Tailwind CSS 4 · Drizzle ORM + Postgres · KaTeX · iron-session.

All lessons, questions, names and designs in this repository are original.
