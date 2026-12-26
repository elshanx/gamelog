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
select image from user_avatars where key = $1;
