#!/bin/sh
set -eu
cd "$(dirname "$0")"
if [ "${1:-}" = pull ]; then
  TAG=$(git rev-parse HEAD)
  export TAG
  docker compose pull caddy web api
  sed -i '/^TAG=/d' .env
  echo "TAG=$TAG" >> .env
else
  docker compose build
fi
docker compose up -d --wait postgres
docker compose run --rm --no-deps backup once
docker compose up -d --wait
if [ "${1:-}" = pull ]; then
  docker image prune -af
else
  docker image prune -f
fi
