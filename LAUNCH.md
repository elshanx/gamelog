# Launch checklist

The steps only you can do, in order. Day-to-day operation is in [deploy/README.md](deploy/README.md).

## 1. Repository variables

CI builds the images and publishes them to `ghcr.io`. At GitHub → the repository → Settings → Secrets and variables → Actions → Variables, set `DOMAIN`, `LEGAL_NAME`, `CONTACT_EMAIL` and `LEGAL_JURISDICTION` (see steps 2 and 5), then run the `ci` workflow on `main`. After the first run, make the three `gamelog-*` packages public in their package settings if they are not.

## 2. Domain

Buy a domain. You need access to its DNS records.

## 3. Twitch credentials for production

Register a second application so that your local one keeps working. A "New Secret" on the existing app would stop the old secret.

1. Turn on two-factor authentication on your Twitch account.
2. <https://dev.twitch.tv/console/apps> → Register Your Application. Any unique name, OAuth redirect URL `http://localhost`, client type Confidential.
3. Manage → copy the Client ID → New Secret. Keep both for step 9. Do not paste them into chat or commit them.

## 4. Email provider

Password reset needs one. Without it the site works and the reset is off.

1. Create an account with a transactional email provider that offers SMTP on port 587.
2. Add your domain there and create the SPF, DKIM and DMARC records it shows.
3. Note the SMTP host, username, password and a sender address such as `no-reply@your-domain`.

## 5. Contact address and legal values

- `CONTACT_EMAIL`: an address that you read. Set up mail or forwarding for it and send it a test message.
- `LEGAL_NAME`: the person or company that runs the site.
- `LEGAL_JURISDICTION`: the country whose law applies.

Read `/privacy` and `/terms` once on the live site. They are your statements, not legal advice.

## 6. IGDB, only if the site will make money

The API is free for non-commercial use. Before ads, payments or affiliate links, email `partner@igdb.com` for a commercial partnership. They ask for visible credit to IGDB.com, which the footer already has.

## 7. Server

1. Create a Linux server with Ubuntu 24.04 or 26.04 LTS, 1 GB RAM or more (x86), with your SSH key. The Oracle Cloud Always Free `VM.Standard.E2.1.Micro` is one choice. It blocks outgoing ports 25 and 465, so use 587.
2. In the provider's firewall allow inbound TCP 22, 80, 443 and UDP 443. Do not rely on `ufw`: ports published by Docker bypass it.
3. DNS: one `A` record from your domain to the server's IPv4 address. No `AAAA` record.
4. On a server with less than 4 GB of memory, add swap:

```sh
fallocate -l 2G /swapfile && chmod 600 /swapfile && mkswap /swapfile && swapon /swapfile
echo '/swapfile none swap sw 0 0' >> /etc/fstab
```

5. On the server, turn off SSH password login and turn on automatic security updates:

```sh
echo 'PasswordAuthentication no' > /etc/ssh/sshd_config.d/00-keys-only.conf && systemctl reload ssh
apt update && apt install -y unattended-upgrades && dpkg-reconfigure -plow unattended-upgrades
```

## 8. Docker and the code

Install Docker Engine from its apt repository (<https://docs.docker.com/engine/install/ubuntu/>), as root:

```sh
apt update && apt install -y ca-certificates curl git
install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
chmod a+r /etc/apt/keyrings/docker.asc
tee /etc/apt/sources.list.d/docker.sources <<SOURCES
Types: deb
URIs: https://download.docker.com/linux/ubuntu
Suites: $(. /etc/os-release && echo "${UBUNTU_CODENAME:-$VERSION_CODENAME}")
Components: stable
Architectures: $(dpkg --print-architecture)
Signed-By: /etc/apt/keyrings/docker.asc
SOURCES
apt update && apt install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
```

Then:

```sh
git clone https://github.com/elshanx/gamelog.git /opt/gamelog
```

## 9. Secrets

```sh
cd /opt/gamelog/deploy
cp .env.example .env
chmod 600 .env
openssl rand -hex 24
nano .env
```

Use the random string as `POSTGRES_PASSWORD`. Fill in `DOMAIN` and the values from steps 3 to 5. Keep a copy of `.env` in your password manager.

## 10. First deploy

```sh
sh deploy.sh pull
```

The database starts empty and the API creates the tables. Do not run `scripts/seed` here. Then check:

```sh
docker compose ps
curl -fsS https://YOUR_DOMAIN/healthz
```

In a browser: the home page shows games, sign-up works, "Forgot password" delivers an email, and `/privacy` shows your values.

If there is no certificate, check the `A` record and ports 80 and 443, then `docker compose logs caddy`.

## 11. First admin

Sign up with your own account, then run this with your username in lowercase (sign-up stores it that way):

```sh
docker compose exec postgres psql -U gamelog -d gamelog -c "update users set is_admin = true where username = 'YOUR_USERNAME'"
```

It must print `UPDATE 1`. `UPDATE 0` means the username did not match.

## 12. Off-site backups

Backups contain email addresses and password hashes, so send them to storage you control, encrypted.

```sh
apt install -y rclone
rclone config
```

Create a remote for your storage (S3, Backblaze B2, a storage box), then a `crypt` remote named `offsite` on top of it. Save the crypt passwords in your password manager. Then add with `crontab -e`:

```
30 3 * * * find /opt/gamelog/deploy/backups -name '*.dump' -mtime -2 | grep -q . && rclone copy /opt/gamelog/deploy/backups offsite: --include '*.dump' && rclone delete offsite: --min-age 14d && curl -fsS -m 10 HEARTBEAT_URL
```

It deletes old copies only while new backups keep arriving. `HEARTBEAT_URL` comes from step 13.

The privacy page says backups are kept for 14 days, so keep that number in both places. Run the two commands once by hand and check `rclone ls offsite:`.

## 13. Uptime alerts

In an uptime service (UptimeRobot, Better Stack, Healthchecks.io or similar), with email or phone alerts, create:

- monitors for `https://YOUR_DOMAIN/healthz` and `https://YOUR_DOMAIN/`
- a daily heartbeat (cron) monitor, and put its address in the cron line of step 12. It alerts you when backups stop, which the two monitors above cannot see.

## 14. Rehearse a restore

```sh
cd /opt/gamelog/deploy
docker compose run --rm --no-deps backup once
sh restore.sh backups/<the file it printed>
```

`restore.sh` runs as is on a new server too, after step 10.

Do this now, while losing data would cost nothing.
