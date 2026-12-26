-- name: IssuePasswordReset :execrows
insert into password_resets (user_id, token_hash, expires_at)
values ($1, $2, $3)
on conflict (user_id) do update set
    token_hash = excluded.token_hash,
    expires_at = excluded.expires_at,
    created_at = now()
where password_resets.created_at < now() - interval '5 minutes';

-- name: GetPasswordResetUser :one
select user_id from password_resets where token_hash = $1 and expires_at > now();

-- name: ConsumePasswordReset :execrows
delete from password_resets where token_hash = $1 and expires_at > now();

-- name: DeletePasswordReset :exec
delete from password_resets where user_id = $1;

-- name: DeleteExpiredPasswordResets :exec
delete from password_resets where expires_at <= now();

-- name: SetPassword :exec
update users set password_hash = $2 where id = $1;

-- name: ReplacePassword :execrows
update users set password_hash = @new_hash where id = @id and password_hash = @old_hash;

-- name: DeleteUser :execrows
delete from users where id = $1 and password_hash = $2;
