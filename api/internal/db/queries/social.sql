-- name: GetUserByUsername :one
select * from users where username = @username::citext and suspended_at is null;

-- name: GetProfile :one
select
    sqlc.embed(u),
    (
        select count(*) from follows f
        join users other on other.id = f.follower_id
        where f.followee_id = u.id and other.suspended_at is null
    ) as follower_count,
    (
        select count(*) from follows f
        join users other on other.id = f.followee_id
        where f.follower_id = u.id and other.suspended_at is null
    ) as following_count,
    (select count(*) from logs l where l.user_id = u.id) as log_count,
    (select count(*) from logs l where l.user_id = u.id and l.status = 'played') as played_count,
    (select count(*) from logs l where l.user_id = u.id and l.status = 'playing') as playing_count,
    (select count(*) from logs l where l.user_id = u.id and l.status = 'backlog') as backlog_count,
    exists (
        select 1 from follows f
        where f.follower_id = sqlc.narg('viewer_id') and f.followee_id = u.id
    ) as viewer_follows,
    exists (
        select 1 from blocks b
        where b.blocker_id = sqlc.narg('viewer_id') and b.blocked_id = u.id
    ) as viewer_blocks,
    exists (
        select 1 from blocks b
        where b.blocker_id = u.id and b.blocked_id = sqlc.narg('viewer_id')
    ) as blocks_viewer
from users u
where u.username = @username::citext and u.suspended_at is null;

-- name: PutFollow :exec
insert into follows (follower_id, followee_id)
values ($1, $2)
on conflict do nothing;

-- name: DeleteFollow :exec
delete from follows where follower_id = $1 and followee_id = $2;
