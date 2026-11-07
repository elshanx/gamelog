-- +goose Up
create table logs (
    id bigint generated always as identity primary key,
    user_id bigint not null references users (id) on delete cascade,
    game_id bigint not null references games (id),
    status text not null check (status in ('played', 'playing', 'backlog')),
    rating smallint check (rating between 1 and 10),
    review text not null default '',
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    unique (user_id, game_id)
);

create index logs_user_id_updated_at_idx on logs (user_id, updated_at desc, id desc);
create index logs_game_id_updated_at_idx on logs (game_id, updated_at desc, id desc);

create table follows (
    follower_id bigint not null references users (id) on delete cascade,
    followee_id bigint not null references users (id) on delete cascade,
    created_at timestamptz not null default now(),
    primary key (follower_id, followee_id),
    check (follower_id <> followee_id)
);

create index follows_followee_id_idx on follows (followee_id);

create table log_likes (
    user_id bigint not null references users (id) on delete cascade,
    log_id bigint not null references logs (id) on delete cascade,
    created_at timestamptz not null default now(),
    primary key (user_id, log_id)
);

create index log_likes_log_id_idx on log_likes (log_id);

-- +goose Down
drop table log_likes;
drop table follows;
drop table logs;
