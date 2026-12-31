#!/bin/bash
set -eu

PORT=8080 api &
HOSTNAME=127.0.0.1 PORT=3000 node /app/server.js &
SITE_ADDRESS=":${PORT:?}" API_UPSTREAM=127.0.0.1:8080 WEB_UPSTREAM=127.0.0.1:3000 \
  caddy run --config /etc/caddy/Caddyfile --adapter caddyfile &

trap 'kill $(jobs -p) 2>/dev/null; wait; exit 0' TERM INT
wait -n
exit 1
