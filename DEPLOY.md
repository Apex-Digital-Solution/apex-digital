# Deploying Apex Digital to a DigitalOcean Ubuntu server

Native setup on one droplet: **Node.js (PM2) + MySQL + Nginx + Let's Encrypt**.

| Site | Domain | Runs as |
|---|---|---|
| Website (Next.js) | `apexdigital.asia` (+ `www` → redirect) | PM2 `apex-web` on `127.0.0.1:3000` |
| Admin (React SPA) | `admin.apexdigital.asia` | Static files served by Nginx |
| API (NestJS) | `api.apexdigital.asia` | PM2 `apex-api` on `127.0.0.1:4000` |
| Database | — | MySQL on localhost only |

---

## 0. What you need before you start

| Item | Where to get it |
|---|---|
| Droplet: Ubuntu 24.04, **≥ 2 GB RAM** (the Next.js build needs it) | DigitalOcean. Note its **public IPv4** |
| The code on GitHub (private repo is fine) | Push the branch (or merge to `main`) |
| Cloudflare Turnstile **site key + secret** for `apexdigital.asia` | dash.cloudflare.com › Turnstile › Add site. The API refuses to start in production with the test key |
| SMTP login + inbox to notify (optional) | Gmail app password, Zoho, Brevo… |
| Telegram bot token + chat ID (optional) | @BotFather, then @userinfobot for the chat ID |
| E-mail for SSL certificates | Yours |

In the commands below replace `203.0.113.10` with your droplet IP and `YOUR_USER` with your GitHub user.

---

## 1. DNS at z.com

z.com › Domain › DNS settings — add:

| Type | Host | Value |
|---|---|---|
| A | `@` | 203.0.113.10 |
| A | `www` | 203.0.113.10 |
| A | `admin` | 203.0.113.10 |
| A | `api` | 203.0.113.10 |

Propagation takes minutes to hours. Check with `nslookup api.apexdigital.asia`. All four names must resolve before step 10 (SSL).

---

## 2. First login: sudo user + SSH hardening

As **root**:

```bash
adduser deploy
usermod -aG sudo deploy
rsync --archive --chown=deploy:deploy ~/.ssh /home/deploy   # reuse your SSH key
```

In a **new** terminal confirm `ssh deploy@203.0.113.10` works, then disable root and password logins:

```bash
sudo sed -i 's/^#\?PermitRootLogin.*/PermitRootLogin no/; s/^#\?PasswordAuthentication.*/PasswordAuthentication no/' /etc/ssh/sshd_config
sudo systemctl restart ssh
```

Everything below runs as **`deploy`**.

---

## 3. Firewall, updates, swap

```bash
sudo apt update && sudo apt -y upgrade
sudo ufw allow OpenSSH
sudo ufw allow 80,443/tcp
sudo ufw --force enable
sudo apt -y install fail2ban unattended-upgrades
```

Swap keeps builds from running out of memory on small droplets:

```bash
sudo fallocate -l 2G /swapfile && sudo chmod 600 /swapfile && sudo mkswap /swapfile && sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
```

---

## 4. Install packages (Node 22, Git, Nginx, MySQL, Certbot, PM2)

```bash
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt -y install nodejs git build-essential nginx mysql-server certbot python3-certbot-nginx
sudo npm install -g pm2
node -v && npm -v && mysql --version
```

---

## 5. MySQL: database + non-root user

```bash
sudo mysql_secure_installation      # answer Y to everything; MySQL stays on localhost only
openssl rand -hex 24                # use the output as the DB password (hex = no URL-escaping needed)
sudo mysql
```

```sql
CREATE DATABASE apex_digital CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
CREATE USER 'apex'@'localhost' IDENTIFIED BY 'PASTE_HEX_PASSWORD';
GRANT ALL PRIVILEGES ON apex_digital.* TO 'apex'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

The `apex` user can only access `apex_digital`. Production uses `prisma migrate deploy`, which needs no shadow database.

---

## 6. Get the code and generate secrets

```bash
sudo mkdir -p /var/www/apex && sudo chown deploy:deploy /var/www/apex
cd /var/www/apex
git clone git@github.com:YOUR_USER/apex-digital.git .      # needs a GitHub deploy key or HTTPS token
git checkout main                                           # or feature/apex-digital-platform
```

```bash
openssl rand -base64 48 | tr -d '\n'; echo   # → JWT_ACCESS_SECRET
openssl rand -hex 32                          # → REVALIDATE secret (shared by api + web)
```

---

## 7. API — `api.apexdigital.asia`

```bash
cd /var/www/apex/api
cp .env.example .env && nano .env
```

```ini
NODE_ENV=production
PORT=4000
API_PREFIX=api/v1
API_PUBLIC_URL=https://api.apexdigital.asia

DATABASE_URL="mysql://apex:PASTE_HEX_PASSWORD@localhost:3306/apex_digital"

JWT_ACCESS_SECRET=PASTE_JWT_SECRET
JWT_ACCESS_TTL=15m
REFRESH_TOKEN_TTL_DAYS=7
COOKIE_SECURE=true
COOKIE_SAMESITE=lax
COOKIE_DOMAIN=

CORS_ORIGINS=https://admin.apexdigital.asia,https://apexdigital.asia,https://www.apexdigital.asia
TRUST_PROXY=1
SWAGGER_ENABLED=false

UPLOAD_DIR=/var/www/apex/uploads
UPLOAD_MAX_MB=5

TURNSTILE_ENABLED=true
TURNSTILE_SECRET_KEY=PASTE_REAL_TURNSTILE_SECRET

SMTP_HOST=
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=
SMTP_PASS=
MAIL_FROM="Apex Digital <no-reply@apexdigital.asia>"
MAIL_TO=you@yourmail.com
TELEGRAM_BOT_TOKEN=
TELEGRAM_CHAT_ID=

WEB_REVALIDATE_URL=http://127.0.0.1:3000/api/revalidate
WEB_REVALIDATE_SECRET=PASTE_REVALIDATE_SECRET

SEED_SUPERADMIN_EMAIL=bob@apexdigital.asia
SEED_SUPERADMIN_PASSWORD=ChooseAStrong!Pass1
SEED_CONTENT_EMAIL=alice@apexdigital.asia
SEED_CONTENT_PASSWORD=ChooseAnother!Pass2
```

Change both seed passwords **before** seeding (min. 10 characters with upper-case, lower-case and a number). Set `SWAGGER_ENABLED=true` temporarily if you need `/docs`.

```bash
mkdir -p /var/www/apex/uploads
npm ci
npx prisma migrate deploy
npm run db:seed
npm run build
pm2 start dist/main.js --name apex-api
curl -s http://127.0.0.1:4000/api/v1/health      # → "database":"up"
```

---

## 8. Website — `apexdigital.asia`

The **API must be running** — the build reads live content.

```bash
cd /var/www/apex/web
nano .env.production.local
```

```ini
API_URL=http://127.0.0.1:4000/api/v1
REVALIDATE_SECRET=PASTE_REVALIDATE_SECRET
NEXT_PUBLIC_SITE_URL=https://apexdigital.asia
NEXT_PUBLIC_API_URL=https://api.apexdigital.asia/api/v1
NEXT_PUBLIC_TURNSTILE_SITE_KEY=PASTE_REAL_TURNSTILE_SITE_KEY
IMAGES_ALLOW_LOCAL_IP=false
```

```bash
npm ci
npm run build
cp -r public .next/standalone/ && cp -r .next/static .next/standalone/.next/
cp .env.production.local .next/standalone/
cd .next/standalone && PORT=3000 HOSTNAME=127.0.0.1 pm2 start server.js --name apex-web && cd -
```

`NEXT_PUBLIC_*` values are baked into the build — rebuild after changing them. Images load from `https://api.apexdigital.asia`, so they only work once SSL (step 10) is done.

---

## 9. Admin — `admin.apexdigital.asia`

```bash
cd /var/www/apex/admin
cat > .env.production.local <<'EOF'
VITE_API_URL=https://api.apexdigital.asia/api/v1
VITE_WEBSITE_URL=https://apexdigital.asia
VITE_SITE_DOMAIN=apexdigital.asia
VITE_UPLOAD_MAX_MB=5
EOF
npm ci && npm run build      # outputs admin/dist — static files served by Nginx
```

---

## 10. Nginx + SSL

```bash
sudo nano /etc/nginx/sites-available/apex
```

```nginx
# API
server {
    server_name api.apexdigital.asia;
    client_max_body_size 6m;
    location / {
        proxy_pass http://127.0.0.1:4000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}

# Admin (static single-page app)
server {
    server_name admin.apexdigital.asia;
    root /var/www/apex/admin/dist;
    index index.html;
    location /assets/ { expires 1y; add_header Cache-Control "public, immutable"; }
    location / { try_files $uri /index.html; }
}

# www → apex domain
server {
    server_name www.apexdigital.asia;
    return 301 https://apexdigital.asia$request_uri;
}

# Website
server {
    server_name apexdigital.asia;
    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/apex /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d apexdigital.asia -d www.apexdigital.asia -d admin.apexdigital.asia -d api.apexdigital.asia --redirect -m you@yourmail.com --agree-tos
```

Certbot adds HTTPS to each server block and renews automatically.

---

## 11. Survive reboots

```bash
pm2 save
pm2 startup systemd      # run the sudo command it prints
pm2 status
```

---

## 12. After go-live

1. Sign in at `https://admin.apexdigital.asia` as the Super Admin (Bob).
   - **Contact Info**: real phone, e-mail, Telegram, Viber and the Messenger link (used by "Start a Project").
   - **Site Settings**: check logo, colours and SEO text.
2. Google Search Console: add `https://apexdigital.asia`, paste the verification token in **Admin › Site Settings**, submit `https://apexdigital.asia/sitemap.xml`.
3. Backups — daily database dump. Create `~/.my.cnf` first (`chmod 600 ~/.my.cnf`):
   ```ini
   [client]
   user=apex
   password=PASTE_HEX_PASSWORD
   ```
   ```bash
   mkdir -p ~/backups
   (crontab -l 2>/dev/null; echo '0 3 * * * mysqldump --single-transaction apex_digital | gzip > ~/backups/apex_$(date +\%F).sql.gz') | crontab -
   ```
   Also back up `/var/www/apex/uploads` (e.g. DigitalOcean droplet backups).

---

## Updating later

```bash
cd /var/www/apex && git pull

cd api && npm ci && npx prisma migrate deploy && npm run build && pm2 restart apex-api

cd ../web && npm ci && npm run build \
  && cp -r public .next/standalone/ && cp -r .next/static .next/standalone/.next/ \
  && cp .env.production.local .next/standalone/ && pm2 restart apex-web

cd ../admin && npm ci && npm run build
```

---

## Troubleshooting & notes

- **Order matters**: build/start the API before building the website.
- **Admin login across subdomains**: the refresh cookie lives on `api.apexdigital.asia`; admin and API share the parent domain, so `COOKIE_SAMESITE=lax` works.
- **Contact form always fails**: the Turnstile site must list `apexdigital.asia` as a hostname, and the API needs the matching secret.
- **API won't start**: `pm2 logs apex-api` — invalid `.env` values are reported by name at startup.
- **Website shows old content**: check `WEB_REVALIDATE_URL` / secrets match in both `.env` files; `pm2 logs apex-web`.
- **Images 404 or blocked**: confirm `https://api.apexdigital.asia/uploads/<file>` loads and `NEXT_PUBLIC_API_URL` points at the API domain.
