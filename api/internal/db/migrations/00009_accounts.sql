-- +goose Up
create table password_resets (
    user_id bigint primary key references users (id) on delete cascade,
    token_hash bytea not null constraint password_resets_token_hash_key unique,
    expires_at timestamptz not null,
    created_at timestamptz not null default now()
);

create table user_avatars (
    user_id bigint primary key references users (id) on delete cascade,
    key text not null constraint user_avatars_key_key unique,
    image bytea not null
);

-- +goose Down
drop table user_avatars;
drop table password_resets;
