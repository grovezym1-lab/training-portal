# Training Portal

A training dashboard portal: schedule trainings, manage pre-reading + acknowledgement, track attendance, take a quiz, generate a PDF certificate. Built with **Vite + React + Tailwind + Supabase**, deployable to **Netlify** in one click.

Features in this MVP:
- Roles: **Admin / Trainer / Trainee**
- Schedule trainings + add people
- Pre-reading material + acknowledge step
- Quiz with auto-grading
- Attendance tracking
- Face-to-face vs Online toggle
- Calendar view
- Certificate generation (PDF download)

---

## Quick start (10 minutes)

### 1. Create a Supabase project
1. Go to https://supabase.com → New project.
2. Once it's ready, open **SQL Editor → New query**, paste the contents of `supabase-schema.sql`, run it.
3. Open **Project Settings → API**. Copy:
   - `Project URL`
   - `anon public` key

### 2. Local setup
```bash
git clone <your-repo-url>
cd training-portal
npm install
cp .env.example .env
```
Edit `.env`:
```
VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOi…
```
Then:
```bash
npm run dev
```
Open http://localhost:5173, click **Create an account**, and sign up.

### 3. Make yourself admin
In Supabase **SQL Editor**:
```sql
update profiles set role = 'admin' where email = 'you@example.com';
```
Refresh the app — you'll see the **Admin** menu item.

### 4. Create your first training
Go to **Admin → New training**, fill in the form, and you can immediately add people to it.

### 5. Add quiz questions
In Supabase Table Editor → `quiz_questions`, insert rows like:
```json
{
  "training_id": "<paste the training UUID>",
  "position": 1,
  "prompt": "What is the first rule of medication safety?",
  "options": ["Verify patient", "Skip the chart", "Guess", "Ask later"],
  "correct_index": 0
}
```
(Add a UI for this later — the schema is ready.)

---

## Deploying to Netlify

### Option A — GitHub flow (recommended)
1. Push this repo to GitHub.
2. On Netlify, click **Add new site → Import an existing project → GitHub**.
3. Select the repo. Netlify auto-detects `netlify.toml` (build = `npm run build`, publish = `dist`).
4. Under **Environment variables**, add:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. Click **Deploy**.

### Option B — Drag and drop
```bash
npm run build
```
Drag the `dist/` folder onto https://app.netlify.com/drop.

---

## Project structure

```
src/
  components/Layout.jsx        ← sidebar + outlet
  hooks/useAuth.jsx            ← session + profile context
  lib/supabase.js              ← Supabase client
  lib/certificate.js           ← jsPDF certificate generator
  pages/
    Login.jsx
    Dashboard.jsx              ← overview + upcoming
    Trainings.jsx              ← catalogue + filter by mode
    TrainingDetail.jsx         ← progress, pre-reading, acknowledge, attended
    Quiz.jsx                   ← grades + generates certificate
    Calendar.jsx               ← month view with training dots
    Admin.jsx                  ← create trainings + add people
supabase-schema.sql            ← run once in Supabase SQL Editor
netlify.toml                   ← deploy config
```

## Next steps you'll likely want
- Email notifications when someone is enrolled (Supabase Edge Functions + Resend)
- A UI for editing quiz questions (currently you insert via SQL)
- Bulk-import users from CSV
- Certificate storage in Supabase Storage instead of client download
- Reminder emails before scheduled date

## Troubleshooting
- **Blank page after login**: check the browser console — usually means the `profiles` row wasn't created. Re-run the trigger from the schema.
- **RLS errors**: confirm you're signed in. The anon key works only for authenticated users on most tables.
- **Quiz "No questions configured"**: you need to insert quiz_questions rows for that training (see step 5 above).
