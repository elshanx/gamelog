-- +goose Up
create extension if not exists citext;

create table users (
    id bigint generated always as identity primary key,
    username citext not null constraint users_username_key unique
        constraint users_username_format check (username::text ~ '^[a-z0-9_]{3,30}$'),
    email citext not null constraint users_email_key unique,
    password_hash text not null,
    display_name text not null,
    bio text not null default '',
    avatar_url text not null default '',
    created_at timestamptz not null default now()
);

create table sessions (
    token_hash bytea primary key,
    user_id bigint not null references users (id) on delete cascade,
    created_at timestamptz not null default now(),
    expires_at timestamptz not null
);

create index sessions_user_id_idx on sessions (user_id);

-- +goose Down
drop table sessions;
drop table users;
