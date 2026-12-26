-- name: CreateUser :one
insert into users (username, email, password_hash, display_name)
values ($1, $2, $3, $4)
returning *;

-- name: GetUserByLogin :one
select * from users
where username = @login::citext or email = @login::citext;

-- name: GetUserByEmail :one
select * from users where email = @email::citext;

-- name: UpdateUserProfile :one
update users set
    display_name = coalesce(sqlc.narg('display_name'), display_name),
    bio = coalesce(sqlc.narg('bio'), bio)
where id = @id
returning *;
