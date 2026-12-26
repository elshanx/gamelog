-- name: CreateReport :execrows
insert into reports (kind, reporter_id, target_user_id, log_id, reason, details)
values ($1, $2, $3, $4, $5, $6)
on conflict do nothing;

-- name: ListOpenReports :many
select
    r.id,
    r.kind,
    r.reason,
    r.details,
    r.created_at,
    reporter.username as reporter,
    sqlc.embed(u),
    coalesce(l.review, '')::text as review,
    (l.review_hidden_at is not null)::boolean as review_hidden,
    coalesce(g.name, '')::text as game_name,
    coalesce(g.slug, '')::text as game_slug
from reports r
join users reporter on reporter.id = r.reporter_id
join users u on u.id = r.target_user_id
left join logs l on l.id = r.log_id
left join games g on g.id = l.game_id
where r.resolved_at is null
order by r.created_at, r.id
limit 50;

-- name: LockOpenReport :one
select * from reports where id = $1 and resolved_at is null for update;

-- name: ResolveReports :exec
update reports set resolved_at = now(), resolved_by = @resolved_by
where resolved_at is null
  and kind = @kind
  and target_user_id = @target_user_id
  and log_id is not distinct from sqlc.narg('log_id');

-- name: HideReview :exec
update logs set review_hidden_at = now() where id = $1 and review_hidden_at is null;

-- name: ClearBio :exec
update users set bio = '' where id = $1;

-- name: SuspendUser :execrows
update users set suspended_at = coalesce(suspended_at, now()) where id = $1 and not is_admin;
