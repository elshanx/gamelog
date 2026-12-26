#!/bin/sh
set -eu
cd "$(dirname "$0")"
docker compose build
docker compose up -d --wait postgres
docker compose run --rm --no-deps backup once
docker compose up -d --wait
docker image prune -f
