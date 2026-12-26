-- name: PutBlock :exec
insert into blocks (blocker_id, blocked_id)
values ($1, $2)
on conflict do nothing;

-- name: DeleteBlock :exec
delete from blocks where blocker_id = $1 and blocked_id = $2;

-- name: DeleteFollowsBetween :exec
delete from follows
where (follower_id = @first_id and followee_id = @second_id)
   or (follower_id = @second_id and followee_id = @first_id);

-- name: GetBlockState :one
select
    exists (select 1 from blocks a where a.blocker_id = @viewer_id and a.blocked_id = @user_id) as viewer_blocks,
    exists (select 1 from blocks b where b.blocker_id = @user_id and b.blocked_id = @viewer_id) as blocks_viewer;

-- name: ListBlockedUsers :many
select sqlc.embed(u)
from blocks b
join users u on u.id = b.blocked_id
where b.blocker_id = $1 and u.suspended_at is null
order by b.created_at desc, u.id;
