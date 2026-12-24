-- +goose Up
delete from log_likes using logs
where logs.id = log_likes.log_id and logs.user_id = log_likes.user_id;

-- +goose Down
