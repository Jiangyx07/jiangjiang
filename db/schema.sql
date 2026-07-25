-- Users are handled by Supabase Auth. Below are additional tables.

create table if not exists stories (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  description text,
  cover_url text,
  is_published boolean default false,
  created_at timestamptz default now()
);

create table if not exists story_nodes (
  id uuid primary key default gen_random_uuid(),
  story_id uuid references stories(id) on delete cascade,
  node_key text not null, -- e.g. "start", "room1"
  content jsonb not null, -- content: { text: "...", meta: {...} }
  created_at timestamptz default now(),
  unique(story_id, node_key)
);

create table if not exists choices (
  id uuid primary key default gen_random_uuid(),
  story_id uuid references stories(id) on delete cascade,
  from_node text not null,
  choice_text text not null,
  to_node text not null,
  price_cents integer default 0, -- if >0 then this choice is locked until purchase
  created_at timestamptz default now()
);

create table if not exists user_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  story_id uuid not null,
  current_node text not null,
  progress_json jsonb,
  updated_at timestamptz default now(),
  unique(user_id, story_id)
);

create table if not exists purchases (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  story_id uuid,
  to_node text,
  price_cents integer not null,
  stripe_session_id text,
  created_at timestamptz default now()
);
