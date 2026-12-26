-- +goose Up
alter table users add column is_admin boolean not null default false;
alter table users add column suspended_at timestamptz;
alter table logs add column review_hidden_at timestamptz;

create table blocks (
    blocker_id bigint not null references users (id) on delete cascade,
    blocked_id bigint not null references users (id) on delete cascade,
    created_at timestamptz not null default now(),
    primary key (blocker_id, blocked_id),
    check (blocker_id <> blocked_id)
);

create index blocks_blocked_id_idx on blocks (blocked_id);

create table reports (
    id bigint generated always as identity primary key,
    kind text not null check (kind in ('review', 'profile')),
    reporter_id bigint not null references users (id) on delete cascade,
    target_user_id bigint not null references users (id) on delete cascade,
    log_id bigint references logs (id) on delete cascade,
    reason text not null check (reason in ('spam', 'harassment', 'hate', 'sexual', 'other')),
    details text not null default '',
    created_at timestamptz not null default now(),
    resolved_at timestamptz,
    resolved_by bigint references users (id) on delete set null,
    check (reporter_id <> target_user_id),
    check ((kind = 'review') = (log_id is not null))
);

create unique index reports_open_review_key on reports (reporter_id, log_id)
    where kind = 'review' and resolved_at is null;
create unique index reports_open_profile_key on reports (reporter_id, target_user_id)
    where kind = 'profile' and resolved_at is null;
create index reports_open_idx on reports (created_at, id) where resolved_at is null;
create index reports_target_user_id_idx on reports (target_user_id);
create index reports_log_id_idx on reports (log_id);

-- +goose Down
drop table reports;
drop table blocks;
alter table logs drop column review_hidden_at;
alter table users drop column suspended_at;
alter table users drop column is_admin;
