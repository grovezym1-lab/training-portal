-- =====================================================================
-- Training Portal — Supabase schema
-- Run this in the Supabase SQL Editor (SQL → New query → Run)
-- =====================================================================

-- 1. PROFILES (extends auth.users)
create table if not exists profiles (
  id uuid primary key references auth.users on delete cascade,
  email text,
  full_name text,
  role text not null default 'trainee' check (role in ('admin','trainer','trainee')),
  created_at timestamptz default now()
);

-- Auto-create profile on signup
create or replace function handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into profiles (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email,'@',1)));
  return new;
end; $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

-- 2. TRAININGS
create table if not exists trainings (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  category text,
  mode text not null default 'face_to_face' check (mode in ('face_to_face','online')),
  location text,
  scheduled_at timestamptz not null,
  max_seats int default 20,
  pre_reading_url text,
  created_by uuid references profiles(id),
  created_at timestamptz default now()
);

-- 3. ENROLLMENTS (one row per user per training)
create table if not exists enrollments (
  id uuid primary key default gen_random_uuid(),
  training_id uuid not null references trainings(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  acknowledged_at timestamptz,
  attended_at timestamptz,
  quiz_score int,
  quiz_passed_at timestamptz,
  completed_at timestamptz,
  certificate_issued boolean default false,
  created_at timestamptz default now(),
  unique (training_id, user_id)
);

-- 4. QUIZ QUESTIONS
create table if not exists quiz_questions (
  id uuid primary key default gen_random_uuid(),
  training_id uuid not null references trainings(id) on delete cascade,
  position int not null default 0,
  prompt text not null,
  options jsonb not null,           -- array of strings
  correct_index int not null
);

-- =====================================================================
-- ROW LEVEL SECURITY
-- =====================================================================
alter table profiles      enable row level security;
alter table trainings     enable row level security;
alter table enrollments   enable row level security;
alter table quiz_questions enable row level security;

-- Profiles: everyone reads, only self updates
create policy "profiles read all"  on profiles for select using (true);
create policy "profiles update self" on profiles for update using (auth.uid() = id);

-- Trainings: everyone reads, admins write
create policy "trainings read all"  on trainings for select using (true);
create policy "trainings admin write" on trainings for all
  using (exists (select 1 from profiles where id = auth.uid() and role in ('admin','trainer')))
  with check (exists (select 1 from profiles where id = auth.uid() and role in ('admin','trainer')));

-- Enrollments: users see own + admins see all
create policy "enrollments self read" on enrollments for select
  using (auth.uid() = user_id or exists (select 1 from profiles where id = auth.uid() and role in ('admin','trainer')));
create policy "enrollments self write" on enrollments for insert
  with check (auth.uid() = user_id or exists (select 1 from profiles where id = auth.uid() and role in ('admin','trainer')));
create policy "enrollments self update" on enrollments for update
  using (auth.uid() = user_id or exists (select 1 from profiles where id = auth.uid() and role in ('admin','trainer')));
create policy "enrollments admin delete" on enrollments for delete
  using (exists (select 1 from profiles where id = auth.uid() and role = 'admin'));

-- Quiz questions: everyone reads (needed for taking quiz), admins write
create policy "quiz read all" on quiz_questions for select using (true);
create policy "quiz admin write" on quiz_questions for all
  using (exists (select 1 from profiles where id = auth.uid() and role in ('admin','trainer')))
  with check (exists (select 1 from profiles where id = auth.uid() and role in ('admin','trainer')));

-- =====================================================================
-- SEED DATA (optional - remove if you don't want examples)
-- =====================================================================
-- After your first signup, run this to make yourself an admin:
--   update profiles set role = 'admin' where email = 'you@example.com';

-- Example training
-- insert into trainings (title, description, category, mode, scheduled_at, max_seats, pre_reading_url)
-- values (
--   'Medication Safety Basics',
--   'Core principles of safe medication handling and ownership.',
--   'Medication', 'face_to_face', now() + interval '7 days', 15,
--   'https://example.com/pre-reading.pdf'
-- );
