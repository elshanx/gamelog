-include .env
export

TOOL = go tool -modfile=tools/go.mod
APITYPES = internal/apitypes/types.gen.go
GEN_APITYPES = $(TOOL) oapi-codegen -config internal/apitypes/config.yaml

.PHONY: run test generate check-generated lint

run:
	go run ./cmd/api

test:
	go test ./...

generate:
	$(TOOL) sqlc generate
	$(GEN_APITYPES) -o $(APITYPES) openapi.yaml

check-generated:
	$(GEN_APITYPES) openapi.yaml | diff -u $(APITYPES) -

lint: check-generated
	go vet ./...
