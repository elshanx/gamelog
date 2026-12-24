-- name: ListFavourites :many
select sqlc.embed(g)
from favourites f
join games g on g.id = f.game_id
where f.user_id = $1
order by f.position;

-- name: LockUser :exec
select id from users where id = $1 for update;

-- name: DeleteFavourites :exec
delete from favourites where user_id = $1;

-- name: InsertFavourite :exec
insert into favourites (user_id, position, game_id)
values ($1, $2, $3);
