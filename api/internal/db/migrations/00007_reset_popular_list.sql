-- +goose Up
delete from game_lists where name = 'popular';

update games set fetched_at = 'epoch' where release_precision = '' and release_date is not null;

-- +goose Down
