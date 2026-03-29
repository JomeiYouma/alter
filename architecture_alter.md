# Architecture Project ALTER

Ce document décrit l'architecture technique complète du projet "ALTER", une plateforme web comportant une exposition virtuelle 3D, une billetterie et une boutique en ligne.

## 1. Vue d'Ensemble & Stack Technologique

Le projet est divisé en deux parties principales :
- **Frontend** : Application Single Page (SPA) développée en React (Vite).
- **Backend** : API REST développée en PHP natif (Vanilla MVC) sans framework lourd.
- **Base de données** : MySQL.
- **Hébergement** : Serveur mutualisé O2Switch avec serveur web Apache.

### Technologies Frontend
- **Framework** : React 18 avec Vite.
- **Routage** : `react-router-dom` pour la gestion des pages.
- **Internationalisation** : `i18next` / `react-i18next` (support FR/EN).
- **Styles** : CSS Vanilla (avec variables globales et thèmes sombres/clairs).
- **SEO & Meta** : `react-helmet-async`.
- **3D / Animations** : Spline / Three.js (Intégration d'un mini-jeu "shooter" et d'environnements 3D).

### Technologies Backend
- **Langage** : PHP 8.0+.
- **Architecture** : MVC Custom (Modèle - Vue - Contrôleur).
- **Authentification** : JWT (JSON Web Tokens) géré manuellement.
- **Routage** : Routeur maison (`Router.php`) basé sur `$_SERVER['REQUEST_URI']`.
- **Dépendances** : Chargées via Composer (`vendor`), incluant potentiellement PHPMailer et firebase/php-jwt.

---

## 2. Architecture Frontend (`/frontend`)

L'application Frontend est le point d'entrée principal des utilisateurs.

### Structure des dossiers
```
frontend/
├── dist/                # Build de production généré par Vite
├── public/              # Ressources publiques statiques (images fallback)
├── src/                 # Code source principal
│   ├── assets/          # Images, Fontes, Modèles 3D
│   ├── components/      # Composants UI réutilisables (Navbar, Footer, CartelOverlay, etc.)
│   │   ├── 3d/          # Composants liés à l'intégration Spline/Three.js
│   │   ├── shooter/     # Logique de jeu (minijeu) et utilitaires (gifPlayer)
│   │   └── css/         # Fichiers de style spécifiques aux composants
│   ├── config/          # Configuration de l'application (`api.js` pour base URL)
│   ├── data/            # Données statiques ou mockées
│   ├── locales/         # Fichiers de traduction JSON (`fr.json`, `en.json`) pour i18next
│   ├── pages/           # Vues complètes (associées à des routes)
│   └── utils/           # Fonctions utilitaires diverses
├── .env                 # Variables d'environnement (VITE_API_BASE_URL)
└── vite.config.js       # Configuration du bundler Vite
```

### Pages Principales (`/src/pages`)
- `Home.jsx` : Page d'accueil intégrant l'expérience 3D dynamique et le composant `ProgressBar`.
- `Boutique.jsx` : Catalogue de produits virtuels, filtres et variantes de produits.
- `Panier.jsx` : Gestion locale du panier (via `localStorage`) et calcul des totaux.
- `Paiement.jsx` : Simulateur de checkout et validation de la commande/réservation via l'API.
- `Profil.jsx` : Espace membre sécurisé (historique des réservations, mise à jour du profil).
- `Admin.jsx` : Panneau d'administration protégé pour gérer les rôles, les annulations et autres utilisateurs.
- `ReservationBillets.jsx` : Choix des dates/créneaux de réservation.
- `Login.jsx`, `Register.jsx`, `ForgotPassword.jsx`, `ResetPassword.jsx` : Flux d'authentification complet.
- `Legal.jsx`, `Informations.jsx`, `Lexique.jsx`, `Sitemap.jsx` : Pages de contenu texte (traduites via i18n).

### Gestion de l'état et sécurité
- **Authentification** : Le JWT retourné par le backend est stocké dans le `localStorage` (clé `token`).
- **Panier** : Les produits et billets ajoutés sont stockés dans le `localStorage` (clé `panier`).
- **Appels API** : Utilisent principalement l'URL de base configurée dans `src/config/api.js` (`API_BASE_URL`).

---

## 3. Architecture Backend (`/backend`)

Le backend agit comme une API pure fournissant des données au format JSON au Frontend.

### Structure des dossiers
```
backend/
├── public/              # Document Root virtuel pour le backend (point d'entrée)
│   ├── index.php        # Front Controller: Reçoit toutes les requêtes (Bootstrap)
│   └── .htaccess        # Redirige tout vers index.php
├── src/                 # Logique métier et d'accès aux données
│   ├── Config/          # Configuration globale de l'app (Database, Mailer)
│   ├── Controllers/     # Gère la logique (Auth, Produits, Réservation)
│   ├── Middleware/      # Vérification des tokens JWT, Auth Admin
│   ├── Models/          # Requêtes SQL vers la base de données
│   └── Router.php       # Enregistrement et dispatch des requêtes (GET/POST)
├── .env                 # Variables serveurs (DB_HOST, JWT_SECRET, FRONT_URL)
└── composer.json        # Dépendances PHP
```

### Fonctionnement du Routage (`Router.php`)
1. Apache reçoit `URL/api/ma-route`.
2. Le `.htaccess` redirige vers `index.php`.
3. `index.php` instancie le `Router` et déclare les routes (ex: `$router->get('/api/produits', 'ProduitsController', 'index')`).
4. `Router::dispatch()` nettoie l'URL (il enlève dynamiquement le `basePath` du script) et tente de faire correspondre avec les routes déclarées.
5. Si un Controller/Méthode est trouvé, il est exécuté. Sinon, une erreur 404 JSON est envoyée (`Route non trouvée`).

### Modèles de données (`src/Models`)
Chaque Model encapsule l'accès PDO :
- `UserModel` : Utilisateurs, rôles, hash du mot de passe (`password_hash`).
- `ProduitModel` : Récupération du catalogue et des variantes.
- `ReservationModel` / `BilletModel` : Gestion des tickets et événements.
- `CommandeModel` / `CommandeItemModel` : Processus de vente.

---

## 4. Hébergement et Déploiement (O2Switch / cPanel)

Pour que l'application fonctionne correctement sur O2Switch, des configurations de serveur Web (Apache) via les fichiers `.htaccess` sont requises pour simuler l'architecture SPA + API.

### Configuration du Frontend (React SPA)
L'intégralité du contenu compilé (dossier `dist`) doit être mis à la racine du domaine (`public_html/`).
**Fichier Requis**: `/public_html/.htaccess`
Ce fichier intercepte toutes les requêtes qui ne correspondent pas à de vrais dossiers (images, css) pour servir `index.html`. C'est **indispensable** pour un fonctionnement sans erreur 404 sur les liens directs (`/boutique`, `/jeu`).

### Configuration du Backend API (PHP)
Le code du backend se trouve dans le sous-dossier contenant l'API. Si le dossier `backend` complet est uploadé dans `public_html/api`, une redirection est nécessaire pour pointer vers le Front Controller public.
**Fichier Requis**: `/public_html/api/.htaccess`
Il doit réécrire les requêtes dirigées vers l'API vers le dossier `public/index.php` du backend.

### Gestion CORS (Cross-Origin Resource Sharing)
Si le frontend (`https://alter-exposition.fr`) communique avec le backend via la même racine, le CORS est généralement accepté sans soucis. Les en-têtes sont configurés dans `backend/public/index.php` en fonction de l'`HTTP_ORIGIN`.
