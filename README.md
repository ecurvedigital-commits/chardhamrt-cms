# Raghuvanshi Travels CMS (`chardhamrt-cms`)

Standalone Content Management System & Admin Panel for **chardhamrt.com** (Raghuvanshi Travels, Haridwar).

## Architecture
- `backend/`: Node.js 20 + Express + MongoDB (Mongoose) + Zod + JWT (`httpOnly` cookies) + Multer/Cloudinary
- `admin/`: React + Vite + Tailwind CSS + React Router + React Query + `react-hook-form`
- `public-client/`: Vanilla JS hydration script (`chardham-cms.js`) + static-site integration guide

---

## Quick Start (Local Development)

### 1. Environment Setup
```bash
cd chardhamrt-cms
cp .env.example .env
```
Edit `.env` with your MongoDB URI (`MONGO_URI`), `JWT_SECRET`, and `ADMIN_EMAIL` / `ADMIN_PASSWORD`.

### 2. Install Dependencies
```bash
# Backend
cd backend
npm install

# Admin Panel
cd ../admin
npm install
```

### 3. Seed Initial Content & Admin User
```bash
cd ../backend
npm run seed
```
This seeds all 8 packages, 14 FAQs, 4 testimonials, navigation mega-menus, trust stats, partners, certifications, Hindi shloka footer, contact settings, the initial admin account (`mustChangePassword: true`), and **one default public API key** (printed once in the console).

### 4. Run in Development
Open two terminals:
```bash
# Terminal 1 — Backend (http://localhost:5000)
cd chardhamrt-cms/backend
npm run dev

# Terminal 2 — Admin Panel (http://localhost:5173)
cd chardhamrt-cms/admin
npm run dev
```

### 5. Build & Production Start

#### Option A: Docker Compose (MongoDB + Backend)
```bash
cd chardhamrt-cms
docker compose up -d --build
docker compose exec backend npm run seed
```

#### Option B: PM2 + Static Admin Build
```bash
# Build Admin Panel
cd chardhamrt-cms/admin
npm run build
# Output is in admin/dist/ (serve with Nginx)

# Start Backend with PM2
cd ../backend
NODE_ENV=production pm2 start src/server.js --name chardhamrt-cms-api
```
> **Production Security Guard:** When `NODE_ENV=production`, the server and seed script will **refuse to start** if `ADMIN_PASSWORD` is under 8 characters or equals `123456`, or if `JWT_SECRET` is weak.

---

## VPS + Nginx Reverse Proxy + HTTPS Deployment

1. Point `cms.chardhamrt.com` (API) and `admin.chardhamrt.com` (Admin UI) to your VPS IP.
2. Example Nginx config:
```nginx
server {
    listen 80;
    server_name cms.chardhamrt.com;

    client_max_body_size 55M;

    location / {
        proxy_pass http://127.0.0.1:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}

server {
    listen 80;
    server_name admin.chardhamrt.com;
    root /var/www/chardhamrt-cms/admin/dist;
    index index.html;

    location /api/ {
        proxy_pass http://127.0.0.1:5000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location /uploads/ {
        proxy_pass http://127.0.0.1:5000;
    }

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```
3. Enable HTTPS with Certbot:
```bash
sudo certbot --nginx -d cms.chardhamrt.com -d admin.chardhamrt.com
```

---

## API Key Security Model (Important)
- A key used in browser JavaScript (`public-client/chardham-cms.js`) is **visible to website visitors** in network requests.
- Therefore, the `x-api-key` is an **identifier and rate-limit handle for READ-ONLY public content** (`GET /api/public/*` and `POST /api/public/enquiries`), **not a secret**.
- Protection is enforced by:
  1. **Read-only scope**: API keys can **never** write CMS content or access `/api/admin/*`.
  2. **Origin restriction**: Each key validates the `Origin` / `Referer` header against its `allowedOrigins` list.
  3. **Instant revoke/rotate**: Compromised or unwanted keys can be revoked or rotated from the Admin Panel.
- If you want to hide the key completely from browser DevTools, use the server-side proxy examples in `public-client/README.md`.

---

## API Reference

### Health & Auth
- `GET /api/health` — Server status
- `POST /api/auth/login` — Admin login (sets `httpOnly` cookie `cdrt_token`, rate-limited 5 req / 15 min)
- `POST /api/auth/logout` — Clear session cookie
- `GET /api/auth/me` — Current authenticated admin
- `POST /api/auth/change-password` — Update password (required on first login)

### Public Read API (requires `x-api-key` header)
- `GET /api/public/home` — Aggregated home page JSON (cached with `Cache-Control` + `ETag`)
- `GET /api/public/packages` — Active packages (supports `?category=`, `?featured=true`, `?grid=true`)
- `GET /api/public/packages/:slug` — Single package by slug
- `GET /api/public/faqs` — Active FAQs
- `GET /api/public/testimonials` — Active testimonials
- `POST /api/public/enquiries` — Submit enquiry (rate-limited, honeypot-protected, Zod-validated)

### Admin Write API (requires JWT `httpOnly` cookie)
- `GET /api/admin/dashboard` — Counts & recent enquiries
- `GET /api/admin/preview/home` — Live preview of `/api/public/home`
- `POST /api/admin/upload` — Upload image (max 5 MB) or video (max 50 MB)
- `GET/PUT /api/admin/site-settings` — Global settings
- `GET /api/admin/home-config` & `PUT /api/admin/home-config/:section` — Section configs (`hero`, `hero-slider`, `packages-section`, `trust-section`, `story-section`, `associated-section`, `certifications-section`, `faq-section`, `testimonials-section`, `sacred-footer`, `enquiry-form`)
- CRUD + `PATCH /reorder` for: `/navigation`, `/packages`, `/stories`, `/partners`, `/certifications`, `/faqs`, `/testimonials`
- `GET /api/admin/enquiries`, `GET /api/admin/enquiries/export`, `PUT/DELETE /api/admin/enquiries/:id`
- `GET/POST /api/admin/api-keys`, `POST /api/admin/api-keys/:id/revoke`, `POST /api/admin/api-keys/:id/rotate`

### Example Requests
```bash
# curl
curl -H "x-api-key: cdrt_live_YOUR_KEY" https://cms.chardhamrt.com/api/public/home
```
```js
// fetch
const res = await fetch('https://cms.chardhamrt.com/api/public/home', {
  headers: { 'x-api-key': 'cdrt_live_YOUR_KEY' },
});
const { data } = await res.json();
```

## Visual Site Editor

The **Visual Site Editor** tab shows the real website and lets you click text, images, videos and links to change them. Edits are drafts until **Publish** is clicked. The website keeps its built-in content and lays the published edits over it, so it still works if the CMS is offline.

Settings:

- Website (`.env.local`, see `.env.example` in the website folder): `VITE_CMS_URL`, `VITE_CMS_API_KEY`, `VITE_CMS_ADMIN_ORIGIN`
- Admin panel (`admin/.env`, see `admin/.env.example`): `VITE_SITE_URL`

For production, set the live addresses in both before building, add the website address to the API key's allowed origins and to `CORS_ORIGINS`, and make sure the website's host does not block the admin panel from framing it (`X-Frame-Options` / `frame-ancestors`).
