
create table public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  display_name text,
  avatar_url text,
  bio text,
  created_at timestamptz not null default now(),
  password text
);


-- Generic invitations/tokens table used for email verification and password resets
create table if not exists public.invitations (
  id bigserial primary key,
  email text not null,
  role text not null check (role in ('email_verification','password_reset')),
  token text not null unique,
  expires_at timestamptz,
  status text not null default 'pending' check (status in ('pending','used','revoked')),
  created_at timestamptz not null default now()
);
create index if not exists invitations_email_role_status_idx on public.invitations (email, role, status);


create table public.profiles (
  user_id uuid primary key references public.users(id) on delete cascade,
  role text not null default 'reader' check (role in ('reader','writer')),
  followers_count integer not null default 0,
  following_count integer not null default 0,
  views_count integer not null default 0,
  updated_at timestamptz not null default now()
);

-- Genres
create table public.genres (
  id uuid primary key,
  name text not null,
  slug text unique,
  parent_id uuid references public.genres(id) on delete set null,
  created_at timestamptz not null default now()
);

-- Stories
create table public.stories (
  id uuid primary key,
  author_id uuid not null references public.users(id) on delete cascade,
  title text not null,
  summary text,
  status text not null default 'draft' check (status in ('draft','published')),
  visibility text not null default 'public' check (visibility in ('public','premium')),
  cover_image_url text,
  slug text unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Story <-> Genres (M2M)
create table public.story_genres (
  story_id uuid not null references public.stories(id) on delete cascade,
  genre_id uuid not null references public.genres(id) on delete cascade,
  primary key (story_id, genre_id)
);

-- Episodes
create table public.story_episodes (
  id uuid primary key,
  story_id uuid not null references public.stories(id) on delete cascade,
  episode_num integer not null,
  title text not null,
  content text not null,
  is_free boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (story_id, episode_num)
);

-- Memberships
create table public.memberships (
  id uuid primary key,
  user_id uuid not null references public.users(id) on delete cascade,
  plan_type text not null check (plan_type in ('1d','3d','1w','2w','1m','3m')),
  expiry_at timestamptz not null,
  created_at timestamptz not null default now()
);

-- Follows
create table public.follows (
  follower_id uuid not null references public.users(id) on delete cascade,
  followed_id uuid not null references public.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, followed_id),
  check (follower_id <> followed_id)
);

-- Messages
create table public.messages (
  id uuid primary key,
  sender_id uuid not null references public.users(id) on delete cascade,
  receiver_id uuid not null references public.users(id) on delete cascade,
  content text not null,
  created_at timestamptz not null default now(),
  read boolean not null default false
);

-- Onboarding triggers: mirror auth.users into public.users and create profile
create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
as $$
begin
  -- Ensure a corresponding row exists in public.users
  insert into public.users (id, email)
  values (new.id, new.email)
  on conflict (id) do update set email = excluded.email;

  -- Create default profile with role from metadata if provided
  insert into public.profiles (user_id, role)
  values (new.id, coalesce(new.raw_user_meta_data->>'role', 'reader'))
  on conflict (user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_auth_user();