This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://github.com/vercel/next.js/tree/canary/packages/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.js`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Supabase database integration

Supabase Auth and its browser/server clients are already integrated in this app. The registration and login pages continue using that existing authentication flow. Once the database script is installed, an Auth trigger creates a `students` profile automatically and backfills existing accounts.

### Connect a Supabase project

1. Create a project at [supabase.com/dashboard](https://supabase.com/dashboard).
2. In **Project Settings → API**, copy the Project URL and the publishable key. Find the service role key in the same API settings area. The service role key is server-only and must never be exposed in browser code or committed.
3. Copy `.env.local.example` to `.env.local`. Fill in `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, and `NEXT_PUBLIC_SITE_URL`. Put the service role secret in `SUPABASE_SERVICE_ROLE_KEY` without a `NEXT_PUBLIC_` prefix. Restart `npm run dev` after changing environment values.
4. In the Supabase SQL Editor, run these files in order:
   - [`supabase/grading-system.sql`](supabase/grading-system.sql) (creates the existing grading scale and compatibility result table).
   - [`supabase/database-integration.sql`](supabase/database-integration.sql) (profiles, subjects, quizzes, questions, attempts, answers, normalized results, learning progress, RLS, and secure database functions).
   - [`supabase/quiz-content-seed.sql`](supabase/quiz-content-seed.sql) (loads the current Quiz Arena question bank into the protected question table).
   - [`supabase/accessibility-preferences.sql`](supabase/accessibility-preferences.sql) (optional per-account accessibility preferences; each student can access only their own settings).
   - [`supabase/offline-learning.sql`](supabase/offline-learning.sql) (idempotent, metadata-only sync receipts for offline learning activity).
   - [`supabase/flashcards-academy.sql`](supabase/flashcards-academy.sql) (official and personal flashcard decks, own-account review history, and duplicate-safe review sync).
   - [`supabase/downloads-centre.sql`](supabase/downloads-centre.sql) (private learning-material metadata, category access rules, and the private Supabase Storage bucket for teacher uploads).
   - [`supabase/examinations.sql`](supabase/examinations.sql) (student-owned timed/practice attempts, saved responses, provisional/final scores, and teacher review queue).
5. When the question bank changes, run `npm run generate:quiz-data` and run the generated `supabase/quiz-content-seed.sql` in Supabase again. The browser quiz data file is generated without answer keys; grading uses the server-only `app/quizzes/quiz-bank.js`.
6. To grant administrator access, set the account's trusted Supabase Auth `app_metadata.role` to `admin`; use `teacher` for authorized teachers. Do not use editable `user_metadata` for roles.

### Tables and security

The database contains `students`, `subjects`, `quizzes`, `questions`, `quiz_attempts`, `quiz_answers`, `results`, `learning_progress`, and `grading_scale`. The earlier `quiz_results` table remains as a compatibility table so current dashboard/result links keep working. The optional `accessibility_preferences` table stores only each student's own reading settings. The `offline_activity_sync` table records idempotency receipts for queued activity. `offline_quiz_attempts` holds only self-reported practice counts, is marked unverified, and is separate from official grades and averages. The database function writes normalized and compatibility results atomically. Secure quiz scores are calculated on the server; authenticated users cannot insert or update official marks. RLS limits student/profile, attempt, answer, result, and progress reads to the owner, with administrator policies using trusted app metadata. Correct-answer rows are restricted to administrators and the server service role.

Completed Quiz Arena attempts and scores update database learning progress. Existing lesson/practice completion events are also synced when the student is signed in; their client-reported marks are not used to change the secure quiz average. Signed-out quiz results can be graded for the on-screen review, but cannot be saved to a student account.

### Business management foundation (Stage 1)

[`supabase/business-foundation.sql`](supabase/business-foundation.sql) is an isolated Stage 1 migration for future business features. It adds administrator-managed business settings, subscription plan definitions, and school package definitions. Prices use exact decimal KES values; plan features are stored as JSON arrays. Catalog entries are inactive by default, and no example prices are inserted. Authenticated administrators are checked using trusted `app_metadata.role`; public users can only read active catalog entries. Existing quiz tables and authentication flows are not changed.

This foundation does not yet create subscriptions, orders, invoices, payments, M-Pesa integration, or financial reports. Run it in the Supabase SQL Editor only after the existing database migrations above. It is safe to rerun and does not require payment credentials. The project/package identity remains `english-brain-challenge`.

### Test the connection and workflows

After configuring keys and running the SQL files, start the app with `npm run dev` and:

1. Register a test account, verify its email if Supabase email confirmation is enabled, then log in.
2. Confirm that `public.students` gets a row for the Auth user. The trigger also backfills accounts that existed before the migration.
3. Complete a Quiz Arena quiz while signed in. Confirm the attempt, answer rows, normalized `results` row, compatibility `quiz_results` row, and subject `learning_progress` row in the Supabase Table Editor.
4. Open `/dashboard` and `/results/<result-id>` to confirm the student's history and answer review. Open `/admin` as an account with `app_metadata.role=admin` to verify class results and CSV export.
5. In Supabase **Authentication → Policies** (or the SQL editor), verify a student session can select only its own profile/results and cannot insert or update results. Verify the same student cannot select `questions`; an administrator can.
6. Log out and confirm `/dashboard` redirects to login. Try registering/logging in again to verify Auth remains connected.
7. For offline support, run a production build and `npm run start` on `localhost` or deploy over HTTPS. Open `/offline`, save one lesson, flashcard, reading passage, and practice quiz, then disconnect and reload `/offline`. Complete an offline practice item, reconnect while signed in to the same account, and verify the activity sync receipt is unique and learning progress increments once. Confirm secure Quiz Arena submissions still require the network.

Database-backed checks require a real Supabase project and credentials. This workspace has no `.env.local`, so live registration, SQL execution, RLS policy behavior, and database writes still need to be exercised in the configured project. `npm run lint` and `npm run build` validate the local app but do not substitute for those live checks.

## Learner accessibility and revision tools

The reading-settings control is available across the app, with a dedicated `/accessibility` page. Text size, light/dark theme, high contrast, a readable font option, line spacing, keyboard focus support, and browser speech for selected text are available. Preferences stay on the device when signed out and sync to the signed-in student's own account after `supabase/accessibility-preferences.sql` is installed. Speech uses the browser's available English voice; unsupported browsers receive an on-screen message. The Vocabulary Builder uses the existing curated dictionary and grammar lesson content; it adds browser pronunciation, saved/recent words, grammar rule search, and spaced review. Review progress is stored on this device and the Student Dashboard shows due words from that schedule.

## Offline learning and installable app

The PWA manifest, install icons, production service worker, and `/offline` library provide an offline shell. In a deployed HTTPS site, or a local production build on `localhost`, open `/offline` while connected and save grammar lessons, reading passages, vocabulary flashcards, and selected practice quizzes. These entries are the current public learning content; the secure Quiz Arena answer keys, paid materials, credentials, and student records are not cached. Saved content and its practice queue live in IndexedDB on the current device. Offline practice activity and self-reported quiz counts sync once through `supabase/offline-learning.sql` when the same signed-in account reconnects. Offline quiz counts are stored as unverified practice summaries, never become official marks, and do not affect grades or averages. Answers are not synced. Signed-out activity remains local and is not assigned to another account. Safari on iOS may require the browser's **Share → Add to Home Screen** command; browsers without an install prompt can still use the offline library after it has been saved.

The **Flashcards Academy** at `/flashcards` brings existing vocabulary and lesson material into eight online/offline categories. It includes daily review, shuffle/navigation, reveal and response tracking, per-category progress, and a dashboard summary. Reviews use the existing offline IndexedDB content and queue; the stable event ID is also used by the authenticated Supabase RPC so retrying a sync does not duplicate review counts, and an older offline review cannot overwrite a newer response. Run `supabase/flashcards-academy.sql` after `database-integration.sql` and `offline-learning.sql` to enable account sync and managed decks. Admins and teachers (trusted `app_metadata.role`) can manage official decks; signed-in students can manage only their own personal decks. Without the migration or a signed-in account, built-in curriculum cards still work and progress stays on the device.

The service worker caches only the `/offline` app shell and versioned static app assets. It does not cache navigation responses for authenticated pages, API responses, Supabase traffic, or user records. Offline support requires HTTPS in deployment. Browser storage can be cleared by the learner or browser, so it is not a substitute for a server backup.

## Downloads Centre and exam revision

`/downloads` includes ten resource categories and printable starter notes, worksheets, revision material, an original practice sample, and answer sheet. Starter resources download directly as plain text. Authorized teachers and administrators (`app_metadata.role` of `teacher` or `admin`) can upload PDF, DOCX, PPTX, and XLSX files up to 10 MB; the files are stored in the private `learning-materials` Supabase Storage bucket and served only after the signed-in user's database and Storage policies allow access. Install `supabase/downloads-centre.sql` after the existing database setup to enable uploaded resources. Teacher uploads need an authenticated account with the trusted app metadata role.

`/exams` contains five original English practice papers. Each has exactly 50 questions and 100 marks, with a 90-minute timed mode and a relaxed practice mode. Active paper payloads omit correct answers and marking explanations. Timed attempts require sign-in plus `SUPABASE_SERVICE_ROLE_KEY`; responses are saved as students progress, scoring occurs on the server, and written answers remain provisional until a teacher or administrator marks them at `/exams/review`. The `/exam-answers` guide is server-gated while a timed attempt is in progress. Exam attempts and results appear in the exam centre and Student Dashboard after `supabase/examinations.sql` is installed. Guest practice runs work in the current browser but do not sync to an account. Run `npm run check:exams` to verify the five-paper question counts, mark totals, written/reading coverage, and answer-key sanitization.

The examination papers are generated from a server-only curated bank, not represented as official past papers. PDF papers and answer sheets can also be uploaded through Downloads Centre. Database-backed upload, RLS, signed-in attempt persistence, timed autosave, teacher marking, and answer-guide lockout still need live verification against the configured Supabase project; no `.env.local` or live database credentials are available in this workspace.
