-- name: UpsertLog :exec
insert into logs (user_id, game_id, status, rating, review, played_at)
values ($1, $2, $3, $4, $5, case when $3 = 'played' then now() end)
on conflict (user_id, game_id) do update set
    status = excluded.status,
    rating = excluded.rating,
    review = excluded.review,
    played_at = case when excluded.status = 'played' then coalesce(logs.played_at, excluded.played_at) end,
    updated_at = now()
where (logs.status, logs.rating, logs.review) is distinct from (excluded.status, excluded.rating, excluded.review);

-- name: DeleteLogByGameSlug :execrows
delete from logs l
using games g
where g.id = l.game_id and g.slug = $1 and l.user_id = $2;

-- name: GetLogOwner :one
select user_id from logs where id = $1;

-- name: ListSpotlightLogIDs :many
select recent.id
from follows f
cross join lateral (
    select l.id, l.updated_at from logs l
    where l.user_id = f.followee_id
    order by l.updated_at desc, l.id desc
    limit @per_player
) recent
where f.follower_id = @follower_id
order by recent.updated_at desc, recent.id desc
limit @page_size;

-- name: ListLogs :many
select
    sqlc.embed(l),
    sqlc.embed(u),
    sqlc.embed(g),
    (select count(*) from log_likes ll where ll.log_id = l.id) as like_count,
    exists (
        select 1 from log_likes ll
        where ll.log_id = l.id and ll.user_id = sqlc.narg('viewer_id')
    ) as liked_by_viewer
from logs l
join users u on u.id = l.user_id
join games g on g.id = l.game_id
left join follows f
    on f.follower_id = sqlc.narg('followed_by') and f.followee_id = l.user_id
where (sqlc.narg('user_id')::bigint is null or l.user_id = sqlc.narg('user_id'))
  and (sqlc.narg('ids')::bigint[] is null or l.id = any(sqlc.narg('ids')::bigint[]))
  and (sqlc.narg('game_id')::bigint is null or l.game_id = sqlc.narg('game_id'))
  and (sqlc.narg('status')::text is null or l.status = sqlc.narg('status'))
  and (sqlc.narg('followed_by')::bigint is null or f.follower_id is not null)
  and (sqlc.narg('rating')::smallint is null or l.rating = sqlc.narg('rating'))
  and (not @reviewed_only::boolean or l.rating is not null or l.review <> '')
  and (
      sqlc.narg('cursor_updated_at')::timestamptz is null
      or (l.updated_at, l.id) < (sqlc.narg('cursor_updated_at')::timestamptz, sqlc.narg('cursor_id')::bigint)
  )
order by
    case when sqlc.narg('sort')::text = 'rating' then l.rating end desc nulls last,
    case when sqlc.narg('sort')::text = 'released' then g.release_date end desc nulls last,
    case when sqlc.narg('sort')::text = 'title' then lower(g.name) end,
    case when @by_played_at::boolean then l.played_at end desc nulls last,
    l.updated_at desc,
    l.id desc
limit @page_size offset @page_offset;

-- name: ListRatingCounts :many
select rating, count(*) as log_count
from logs
where game_id = $1
group by rating;

-- name: CountShelf :one
select count(*) from logs
where user_id = @user_id
  and status = @status
  and (sqlc.narg('rating')::smallint is null or rating = sqlc.narg('rating'));

-- name: PutLogLike :exec
insert into log_likes (user_id, log_id)
values ($1, $2)
on conflict do nothing;

-- name: DeleteLogLike :exec
delete from log_likes where user_id = $1 and log_id = $2;

-- name: ListLoggedGames :many
select sqlc.embed(g), count(*) over () as total
from logs l
join games g on g.id = l.game_id
where l.user_id = @user_id
  and (@query::text = '' or strpos(lower(g.name), @query::text) > 0 or strpos(g.slug, nullif(@slug_query::text, '')) > 0)
order by lower(g.name), g.id
limit @page_size offset @page_offset;

-- name: ListLogStatuses :many
select g.slug, l.status
from logs l
join games g on g.id = l.game_id
where l.user_id = @user_id and g.slug = any(@slugs::text[]);
