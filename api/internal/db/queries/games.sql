-- name: UpsertGame :batchone
insert into games (id, slug, name, summary, cover_url, release_date, genres, platforms, artwork_url, developer)
values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
on conflict (id) do update set
    slug = excluded.slug,
    name = excluded.name,
    summary = excluded.summary,
    cover_url = excluded.cover_url,
    release_date = excluded.release_date,
    genres = excluded.genres,
    platforms = excluded.platforms,
    artwork_url = excluded.artwork_url,
    developer = excluded.developer,
    theme = case
        when games.artwork_url = excluded.artwork_url and games.cover_url = excluded.cover_url then games.theme
    end,
    fetched_at = now()
returning *;

-- name: GetGameBySlug :one
select * from games where slug = $1;

-- name: SetGameTheme :exec
update games set theme = @theme
where id = @id and artwork_url = @artwork_url and cover_url = @cover_url;

-- name: LockGames :exec
select pg_advisory_xact_lock(hashtext('games'));

-- name: ReleaseSlugs :exec
update games set slug = games.slug || '~' || games.id
from (select unnest(@slugs::text[]) as slug, unnest(@ids::bigint[]) as id) as incoming
where games.slug = incoming.slug and games.id <> incoming.id;

-- name: SearchStoredGames :many
select * from games
where strpos(slug, '~') = 0
    and (strpos(lower(name), @query::text) > 0 or slug ~ ('(^|-)' || nullif(@slug_letters::text, '') || '(-|$)'))
order by coalesce(starts_with(lower(name), @query::text) or slug ~ ('^' || nullif(@slug_letters::text, '') || '(-|$)'), false) desc,
    (select count(*) from logs where logs.game_id = games.id) desc,
    id
limit 20;
