#!/bin/sh
set -eu
umask 077

backup() {
  file="/backups/gamelog-$(date -u +%Y%m%d-%H%M%S).dump"
  pg_dump -Fc -f "$file.part" && mv "$file.part" "$file" && echo "backup written: $file"
}

if [ "${1:-}" = once ]; then
  backup
  exit
fi

while true; do
  if backup; then
    find /backups -name 'gamelog-*' -mtime +13 -delete
  else
    echo "backup failed" >&2
  fi
  sleep 86400
done
