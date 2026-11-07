-- +goose Up
create table games (
    id bigint primary key,
    slug text not null unique,
    name text not null,
    summary text not null default '',
    cover_url text not null default '',
    release_date date,
    genres text[] not null default '{}',
    platforms text[] not null default '{}',
    fetched_at timestamptz not null default now()
);

-- +goose Down
drop table games;
