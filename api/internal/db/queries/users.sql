-- name: CreateUser :one
insert into users (username, email, password_hash, display_name)
values ($1, $2, $3, $4)
returning *;

-- name: GetUserByLogin :one
select * from users
where username = @login::citext or email = @login::citext;
