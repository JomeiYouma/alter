# ALTER: interactive exhibition website

Website for **ALTER**, an exhibition on *Akira* and the question "how can a
society be described by looking at its technology?". It combines a scroll-driven
3D ride through Neo-Tokyo, ticket booking, an online shop and a browser mini-game.

**Live site:** https://alter-exposition.fr

## Features

- **3D home page**: a Three.js scene (motorcycle, endless road, buildings) driven
  by scroll, with exhibition cartels shown along the ride.
- **Ticket booking**: calendar, time slots with remaining capacity, ticket types,
  confirmation email.
- **Shop**: product catalogue with colour variants, cart stored in `localStorage`,
  simulated checkout (no real payment).
- **Accounts**: registration, login (JWT), profile with photo, password change,
  password reset by email.
- **Admin panel**: users, roles and reservations.
- **Mini-game** (`/jeu`): a canvas vertical shooter with weapons, items and ten
  levels ending with a boss fight.
- **Bilingual UI** (French / English) with i18next; content pages (practical
  info, glossary, legal notice, sitemap).

## Stack

| Part | Technologies |
|------|--------------|
| Front end | React 19, Vite, React Router, react-i18next, react-helmet-async, Three.js, gifuct-js, Bootstrap Icons |
| Back end | PHP 8 REST API, custom MVC (router, controllers, PDO models), hand-written HS256 JWT, PHPMailer (Gmail SMTP) |
| Database | MySQL / MariaDB |
| Hosting | O2Switch shared hosting (Apache, cPanel), Let's Encrypt HTTPS |

See [`architecture_alter.md`](architecture_alter.md) for the folder layout, the
routing and the deployment details.

## Run locally

Requirements: Node.js 20.19+ or 22.12+ (Vite 8), PHP 8 with the `pdo_mysql` extension, MySQL or
MariaDB.

### 1. Database

Create a database (for example `alter_db`) and import
[`backend/database.sql`](backend/database.sql). The dump contains the schema,
the product catalogue and a few sample rows.

### 2. Back end (API)

```bash
cp backend/.env.example backend/.env   # then fill in DB_*, JWT_SECRET, MAIL_*
php -S localhost:8000 -t backend/public backend/public/index.php
curl http://localhost:8000/api/ping    # {"message":"pong","status":"success"}
```

`JWT_SECRET` must be set or every request returns a 500. The API only accepts
CORS requests from the origins listed in `backend/public/index.php`
(`localhost:5173`, `localhost:5174`, `localhost:3000`, the production domain)
plus `FRONT_URL`.

Password reset and booking emails need `MAIL_USER` / `MAIL_PASS` (a Gmail app
password) and the PHPMailer library, which is not declared in `composer.json`
yet (see the note below).

### 3. Front end

```bash
cd frontend
echo "VITE_API_BASE_URL=http://localhost:8000" > .env.local
npm ci
npm run dev        # http://localhost:5173
```

Without `VITE_API_BASE_URL`, the front end calls the **production API**
(`https://alter-exposition.fr`).

Other scripts: `npm run build` (output in `frontend/dist`), `npm run preview`,
`npm run lint`.

## Deploy (O2Switch)

Deployment is manual; nothing is deployed from GitHub.

1. **Front end**: `cd frontend && npm ci && npm run build`, then upload the
   content of `frontend/dist/` to `public_html/`.
2. **API**: upload `backend/` to `public_html/api/` (with its `vendor/` folder),
   create the MySQL database and user in cPanel, import the SQL dump and write
   `public_html/api/.env` with the production values.
3. **Routing**: upload the root [`.htaccess`](.htaccess) to `public_html/`. It
   forces HTTPS, forwards the `Authorization` header, sends `/api/*` to the PHP
   front controller and every other unknown path to the React `index.html`.

## Known limitations

- `PasswordController` and `ReservationController` use PHPMailer, but
  `backend/composer.json` only requires `firebase/php-jwt` (which the code does
  not use: tokens are signed by `App\Config\JWT`). Run
  `composer require phpmailer/phpmailer` before relying on email locally.
- `npm run lint` reports pre-existing React hooks errors (setState in effects,
  functions used before their declaration).

## Context

Non-commercial university project (Université Gustave Eiffel, 2026) by a team
of seven students working as the fictional agency *Le Projecteur*: development
(front end, back end, 3D and game), UX/UI, graphic and motion design. The two
Opquast quality rule lists chosen by the team are documented
[here](https://docs.google.com/document/d/1y4VHPvm4qiaNInDvegVanA7cMyVMnttLqYBWSkk0u_8/edit?usp=sharing).
