#!/bin/sh
set -eu
file="/backups/$(basename "${1:?usage: sh restore.sh backups/<file>.dump}")"
cd "$(dirname "$0")"

postgres() {
  docker compose exec -T postgres "$@"
}

postgres dropdb -U gamelog --if-exists gamelog_restore
postgres createdb -U gamelog gamelog_restore
postgres pg_restore -U gamelog -d gamelog_restore --exit-on-error "$file"
docker compose stop web api backup
postgres dropdb -U gamelog --force gamelog
postgres psql -U gamelog -d postgres -v ON_ERROR_STOP=1 -c 'alter database gamelog_restore rename to gamelog'
docker compose up -d --wait
