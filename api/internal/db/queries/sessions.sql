-- name: CreateSession :execrows
insert into sessions (token_hash, user_id, expires_at)
select @token_hash, id, @expires_at from users
where id = @user_id and password_hash = @password_hash and suspended_at is null
for share;

-- name: GetUserBySessionTokenHash :one
select u.* from sessions s
join users u on u.id = s.user_id
where s.token_hash = $1 and s.expires_at > now() and u.suspended_at is null;

-- name: DeleteSession :exec
delete from sessions where token_hash = $1;

-- name: DeleteUserSessions :exec
delete from sessions where user_id = $1;

-- name: DeleteExpiredSessions :exec
delete from sessions where expires_at <= now();
