-- +goose Up
alter table games add column release_precision text not null default '';

create table game_lists (
    name text primary key,
    game_ids bigint[] not null,
    fetched_at timestamptz not null default now()
);

-- +goose Down
drop table game_lists;
alter table games drop column release_precision;
