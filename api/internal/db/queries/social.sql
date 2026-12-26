-- name: GetUserByUsername :one
select * from users where username = @username::citext;

-- name: GetProfile :one
select
    sqlc.embed(u),
    (select count(*) from follows f where f.followee_id = u.id) as follower_count,
    (select count(*) from follows f where f.follower_id = u.id) as following_count,
    (select count(*) from logs l where l.user_id = u.id) as log_count,
    (select count(*) from logs l where l.user_id = u.id and l.status = 'played') as played_count,
    (select count(*) from logs l where l.user_id = u.id and l.status = 'playing') as playing_count,
    (select count(*) from logs l where l.user_id = u.id and l.status = 'backlog') as backlog_count,
    exists (
        select 1 from follows f
        where f.follower_id = sqlc.narg('viewer_id') and f.followee_id = u.id
    ) as viewer_follows
from users u
where u.username = @username::citext;

-- name: PutFollow :exec
insert into follows (follower_id, followee_id)
values ($1, $2)
on conflict do nothing;

-- name: DeleteFollow :exec
delete from follows where follower_id = $1 and followee_id = $2;
