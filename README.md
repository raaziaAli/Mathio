# MathIO

Free, problem-first high school math lessons with a full assessment platform: a question bank, an assessment builder,
printable tests with answer keys, online delivery by link or QR code, and auto-grading.

**Now available:** Algebra 1, Units 1–2 (8 lessons, 100 question templates).

## Features

**Free resources**
- **Courses and lessons** (`/courses`): launch, explore, discuss, key ideas and an exit check. Printable student
  handout. Signed-in teachers also see pacing, look-fors, misconceptions and answers.
- **Practice mode** (`/practice`): students practice any lesson with no account. Instant feedback, worked solutions,
  and a missed question is followed by the same skill with new numbers. Five in a row masters the lesson.

**Assessments (all free)**
- **Question bank** (`/dashboard/bank`): every question is a template with random parameters, so it can produce
  endless versions with the same skill and difficulty. Multiple choice, numeric and show-your-work questions.
- **Ready-made** homework, quizzes, unit reviews and unit tests for every unit.
- **Builder**: add, remove, reorder, swap one question's numbers, "New version" for everything, or "Make Version B".
- **Print and answer keys**, including paper versions A–D with different numbers. Keys include worked solutions.
- **Online delivery**: students join at `/a` with a 6-character code, the link or a QR code. No student accounts.
  Multiple choice and numeric answers (fractions like `3/4` are fine) grade instantly.
- **Unique version per student** (optional): same skills, different numbers, so answers can't be copied.
- **Learning after the test** (optional): students see correct answers and worked solutions once they submit.
- **Results**: scores, teacher grading with feedback and overrides, a skill report, question analysis with the most
  common wrong answers, and CSV export.
- **Departments**: create or join with a code, share assessments, and copy colleagues' work.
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
- `npm test` generates hundreds of versions of every template and checks that the math renders and multiple choice
  options are distinct. For Algebra 1, `algebra1.semantic.test.ts` re-derives the answer to each question from its
  text and checks that no distractor is also correct.
- Add worked steps with the `solution` option of `numQ`/`mcQ`; `src/lib/questions/steps.ts` has helpers.

## Stack

Next.js 16 (App Router, server actions) · TypeScript · Tailwind CSS 4 · Drizzle ORM + Postgres · KaTeX · iron-session.

All lessons, questions, names and designs in this repository are original.
