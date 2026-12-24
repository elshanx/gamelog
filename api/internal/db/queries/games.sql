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
