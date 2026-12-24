-- +goose Up
alter table games
    add column artwork_url text not null default '',
    add column developer text not null default '',
    add column theme jsonb;

update games set fetched_at = 'epoch';

alter table logs add column played_at timestamptz;

update logs set played_at = created_at where status = 'played';

create table favourites (
    user_id bigint not null constraint favourites_user_id_fkey references users (id) on delete cascade,
    position smallint not null constraint favourites_position_range check (position between 1 and 4),
    game_id bigint not null constraint favourites_game_id_fkey references games (id),
    constraint favourites_pkey primary key (user_id, position),
    constraint favourites_user_id_game_id_key unique (user_id, game_id)
);

-- +goose Down
drop table favourites;
alter table logs drop column played_at;
alter table games
    drop column theme,
    drop column developer,
    drop column artwork_url;
