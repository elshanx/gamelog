FROM golang:1.27.5-alpine AS api-build
WORKDIR /src
COPY api/go.mod api/go.sum ./
RUN go mod download
COPY api/ .
RUN CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /out/api ./cmd/api

FROM alpine:3.25 AS api
COPY --from=api-build /out/api /usr/local/bin/api
USER nobody
EXPOSE 8080
CMD ["api"]

FROM node:24-slim AS node-base
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

FROM node-base AS web-build
COPY --from=ghcr.io/pnpm/pnpm:12.11.2 /opt/pnpm /opt/pnpm
RUN ln -s /opt/pnpm/pnpm /usr/local/bin/pnpm
COPY web/package.json web/pnpm-lock.yaml web/pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile
COPY web/ .
ARG SITE_URL
ARG LEGAL_NAME
ARG CONTACT_EMAIL
ARG LEGAL_JURISDICTION
RUN API_URL=http://api.invalid pnpm exec next build

FROM node-base AS web
ENV NODE_ENV=production HOSTNAME=0.0.0.0 PORT=3000
COPY --from=web-build /app/public ./public
COPY --from=web-build --chown=node:node /app/.next/standalone ./
COPY --from=web-build /app/.next/static ./.next/static
RUN mkdir -p .next/cache && chown node:node .next/cache
USER node
EXPOSE 3000
CMD ["node", "server.js"]

FROM caddy:2.11.9-builder-alpine AS caddy-build
RUN XCADDY_SETCAP=0 xcaddy build --with github.com/mholt/caddy-ratelimit@5625512f24f6f59d6f64fb3aafe5eecff0b286db

FROM caddy:2.11.9-alpine AS caddy
COPY --from=caddy-build /usr/bin/caddy /usr/bin/caddy
COPY deploy/Caddyfile /etc/caddy/Caddyfile

FROM web AS all-in-one
ENV API_URL=http://127.0.0.1:8080 COOKIE_SECURE=true
COPY --from=api /etc/ssl/certs/ca-certificates.crt /etc/ssl/certs/ca-certificates.crt
COPY --from=api /usr/local/bin/api /usr/local/bin/api
COPY --from=caddy /usr/bin/caddy /usr/local/bin/caddy
COPY --from=caddy /etc/caddy/Caddyfile /etc/caddy/Caddyfile
COPY deploy/start.sh /usr/local/bin/start.sh
CMD ["bash", "/usr/local/bin/start.sh"]
