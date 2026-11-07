-- name: UpsertGame :batchone
insert into games (id, slug, name, summary, cover_url, release_date, genres, platforms)
values ($1, $2, $3, $4, $5, $6, $7, $8)
on conflict (id) do update set
    slug = excluded.slug,
    name = excluded.name,
    summary = excluded.summary,
    cover_url = excluded.cover_url,
    release_date = excluded.release_date,
    genres = excluded.genres,
    platforms = excluded.platforms,
    fetched_at = now()
returning *;

-- name: GetGameBySlug :one
select * from games where slug = $1;
