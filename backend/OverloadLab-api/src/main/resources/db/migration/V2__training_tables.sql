create table test_result (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid not null references app_user(id) on delete cascade,
  taken_at          date not null,
  reps              int  not null check (reps >= 0),
  assigned_level_id text not null,
  created_at        timestamptz not null default now()
);

create index idx_test_result_user on test_result (user_id, taken_at, created_at);

create table workout_session (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references app_user(id) on delete cascade,
  workout_id text not null,
  level_id   text not null,
  done_on    date not null,
  passed     boolean not null,
  created_at timestamptz not null default now()
);

create index idx_workout_session_user on workout_session (user_id, done_on, created_at);

create table set_log (
  id          uuid primary key default gen_random_uuid(),
  session_id  uuid not null references workout_session(id) on delete cascade,
  set_n       int  not null,
  type        text not null check (type in ('fixed', 'amrap')),
  target_reps int,
  min_reps    int,
  reps_done   int  not null check (reps_done >= 0),
  unique (session_id, set_n)
);

create index idx_set_log_session on set_log (session_id);
