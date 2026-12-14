# ALTER architecture

Technical architecture of ALTER, a web platform with a virtual 3D exhibition,
ticket booking and an online shop.

## 1. Overview and stack

The project has two parts:
- **Front end**: single-page application in React (Vite).
- **Back end**: REST API in plain PHP (custom MVC, no framework).
- **Database**: MySQL.
- **Hosting**: O2Switch shared hosting, Apache web server.

### Front end
- **Framework**: React 19 with Vite.
- **Routing**: `react-router-dom`; the route table lives in `src/config/routes.js`
  (also used to build the sitemap page).
- **Internationalisation**: `i18next` / `react-i18next` (French / English).
- **Styles**: plain CSS, one file per page or component.
- **SEO and meta tags**: `react-helmet-async`.
- **3D**: Three.js (home page scene in `components/3d/engine`); the mini-game is
  a 2D canvas (`components/shooter`).

### Back end
- **Language**: PHP 8.
- **Architecture**: custom MVC (model, controller; JSON views).
- **Authentication**: JWT signed by hand (`App\Config\JWT`, HS256).
- **Routing**: home-made router (`Router.php`) based on `$_SERVER['REQUEST_URI']`.
- **Dependencies**: Composer `vendor/` is committed. `composer.json` requires
  `firebase/php-jwt` (unused by the code); PHPMailer is used by the mail
  features but is not declared yet.

---

## 2. Front end (`/frontend`)

### Folder layout
```
frontend/
├── public/              # Static assets served as-is (3D models, textures, cartel images, shop images)
├── src/
│   ├── assets/          # Fonts and images imported by the code
│   ├── components/      # Reusable UI (Navbar, Footer, CartelOverlay, ProgressBar, ...)
│   │   ├── 3d/          # Three.js scene of the home page
│   │   ├── shooter/     # Mini-game: classes, data, engine, utils (gifPlayer)
│   │   └── css/         # Component styles
│   ├── config/          # api.js (API base URL), routes.js (route table)
│   ├── data/            # Static content (exhibition cartels)
│   ├── locales/         # i18next translation files (fr.json, en.json)
│   ├── pages/           # One component per route
│   └── utils/           # Helpers (translateError)
├── .env.local           # Optional, not committed: VITE_API_BASE_URL
└── vite.config.js
```

### Main pages (`src/pages`)
- `Home.jsx`: home page with the 3D scene and the `ProgressBar`.
- `Boutique.jsx`: product catalogue, filters and product variants.
- `Panier.jsx`: cart stored in `localStorage` and totals.
- `Paiement.jsx`: simulated checkout; sends the reservation and the order to the API.
- `Profil.jsx`: member area (reservations, profile update, password change).
- `Admin.jsx`: admin panel (roles, cancellations, users).
- `ReservationBillets.jsx`: date and time slot selection.
- `Login.jsx`, `Register.jsx`, `ForgotPassword.jsx`, `ResetPassword.jsx`: authentication flow.
- `Legal.jsx`, `Informations.jsx`, `Lexique.jsx`, `Sitemap.jsx`: content pages (translated with i18n).

### State and security
- **Authentication**: the JWT returned by the back end is stored in
  `localStorage` (key `token`).
- **Cart**: products and tickets are stored in `localStorage` (key `panier`).
- **API calls**: built from `API_BASE_URL` in `src/config/api.js`. When
  `VITE_API_BASE_URL` is not set, it defaults to the production domain.
- **Error messages**: the API returns French messages; `utils/translateError.js`
  maps them to i18n keys by pattern, so changing a back-end message can break
  its translation.

---

## 3. Back end (`/backend`)

The back end is a pure JSON API for the front end.

### Folder layout
```
backend/
├── public/              # Web entry point
│   ├── index.php        # Front controller: loads .env, CORS, declares the routes
│   └── .htaccess        # Rewrites everything to index.php
├── src/
│   ├── Config/          # Database (PDO) and JWT
│   ├── Controllers/     # Auth, Password, Produits, Reservation, Commande, User, Disponibilites
│   ├── Middleware/      # JWT check (admin role checked in the controllers)
│   ├── Models/          # SQL queries
│   └── Router.php       # Route registration and dispatch (GET/POST)
├── database.sql         # Schema + catalogue + sample data
├── .env.example         # Copy to .env (DB_*, JWT_SECRET, FRONT_URL, MAIL_*)
└── composer.json
```

### Routing (`Router.php`)
1. Apache receives `URL/api/some-route`.
2. `.htaccess` rewrites it to `index.php`.
3. `index.php` creates the `Router` and declares the routes
   (e.g. `$router->get('/api/produits', 'App\Controllers\ProduitsController', 'index')`).
4. `Router::dispatch()` keeps the part of the URI from `/api` onwards (so the
   same code works in a sub-folder locally and at the root in production) and
   looks for a matching route.
5. A matching controller method is called; otherwise a JSON 404 is returned.

### Models (`src/Models`)
Each model wraps PDO access:
- `UserModel`: users, roles, password hash (`password_hash`).
- `ProduitModel`: catalogue and variants.
- `ReservationModel` / `BilletModel` / `CreneauModel`: reservations, tickets and time slots.
- `CommandeModel` / `CommandeItemModel`: shop orders.
- `PasswordResetModel`: password reset tokens.

---

## 4. Hosting and deployment (O2Switch / cPanel)

On O2Switch, Apache `.htaccess` files emulate the SPA + API layout.

### Front end (React SPA)
The whole build output (`frontend/dist`) goes to the domain root (`public_html/`).
**Required file**: `public_html/.htaccess` (the root `.htaccess` of this repo).
It serves `index.html` for every request that does not match a real file or
folder, which is required for direct links such as `/boutique` or `/jeu`.

### Back end (PHP API)
The `backend` folder is uploaded to `public_html/api`.
**Required file**: `public_html/api/.htaccess` (`backend/.htaccess`), which
rewrites API requests to `public/index.php`.

### CORS
When the front end (`https://alter-exposition.fr`) and the API share the same
origin, no CORS header is needed. Allowed origins are listed in
`backend/public/index.php`, plus `FRONT_URL` from `.env`; any other origin gets
a 403.
