-- name: SaveAvatar :exec
insert into user_avatars (user_id, key, image)
values ($1, $2, $3)
on conflict (user_id) do update set key = excluded.key, image = excluded.image;

-- name: DeleteAvatar :exec
delete from user_avatars where user_id = $1;

-- name: SetAvatarURL :one
update users set avatar_url = $2 where id = $1
returning *;

-- name: GetAvatar :one
select a.image from user_avatars a
join users u on u.id = a.user_id
where a.key = $1 and u.suspended_at is null;
