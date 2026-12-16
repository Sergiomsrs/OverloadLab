create table app_user (
  id            uuid primary key default gen_random_uuid(),
  email         text not null unique,
  password_hash text not null,
  enabled       boolean not null default true,
  created_at    timestamptz not null default now()
);

create index idx_app_user_email on app_user (email);
