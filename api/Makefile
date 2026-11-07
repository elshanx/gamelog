-include .env
export

SQLC ?= $(shell go env GOPATH)/bin/sqlc

.PHONY: run test generate lint

run:
	go run ./cmd/api

test:
	go test ./...

generate:
	$(SQLC) generate

lint:
	go vet ./...
