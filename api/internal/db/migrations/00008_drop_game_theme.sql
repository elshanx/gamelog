-- +goose Up
alter table games drop column theme;

-- +goose Down
alter table games add column theme jsonb;
