# Projet ALTER - Interface d'Exposition Interactive

Site web de présentation de l'exposition Alter ayant comme sujet "Akira : comment décrire une société en observant sa technologie". 
Ce projet interactif intègre une visite virtuelle 3D, une billetterie, une boutique en ligne et un mini-jeu.

##  Hébergement et Déploiement

Le site a vocation à être hébergé chez un hébergeur professionnel comme **o2switch**.
- **Domaine** : Le projet utilise un nom de domaine propre ou un sous-domaine dédié (alter-exposition.fr).
- **Sécurité** : Le site est entièrement sécurisé en **HTTPS** grâce à l'installation d'un certificat SSL **Let’s Encrypt**.

###  Procédure de mise en ligne (Déploiement production)

1. **Frontend (App React)** :
   - Ouvrir un terminal dans le dossier `/frontend`.
   - Exécuter la commande `npm install` puis `npm run build`.
   - Transférer tout le contenu généré situé dans le dossier `/dist` à la racine de l'hébergement distant (ex: dans `public_html/`).
2. **Backend (API PHP)** :
   - Transférer le code du dossier `/backend` vers un sous-dossier, par exemple `public_html/api/` sur le serveur.
   - Depuis le panel de l'hébergeur (cPanel), créer une base de données MySQL et son utilisateur associé (avec tous les privilèges).
   - Importer le fichier `.sql` contenant la structure et les données (voir section Restauration).
   - Mettre à jour le fichier `public_html/api/.env` pour configurer les identifiants de la base de données en production et l'URL de l'application Front (`FRONT_URL`).
3. **Routage (Apache)** :
   - Placer le fichier `.htaccess` (situé à la racine du projet source) à la racine de votre hébergement (`public_html/.htaccess`). Ce fichier centralise le routage en redirigeant le trafic de l'API vers PHP et en laissant React gérer les routes Front.

---

##  Instructions pour Hébergement en Local (Développement)

1. **Prérequis** : Disposer de Node.js, d'un environnement PHP 8.0+ et MySQL (via XAMPP, WAMP, MAMP, ou Docker par exemple).
2. **Base de données** :
   - Ouvrir phpMyAdmin (accessible dans ce cas via `http://localhost/phpmyadmin`).
   - Créer une base de données nommée `alter_db`.
   - Importer le fichier SQL du projet.
3. **Backend** :
   - S'assurer que l'ensemble du projet se trouve dans un dossier servi par votre serveur local (ex: `C:/xampp/htdocs/alter`).
   - Dans le dossier `/backend`, créer ou vérifier le fichier `.env` avec les identifiants de la base de données locale (ex: `root` et mot de passe vide sous XAMPP).
4. **Frontend** :
   - Ouvrir un terminal dans le répertoire `/frontend`.
   - Exécuter `npm install`.
   - Lancer le serveur de développement avec `npm run dev`. Vos modifications Front s'actualiseront en direct, et les appels API seront dirigés vers votre backend local.

---

##  Frameworks et Librairies

### Frontend
- **React 18 & Vite** : Utilisé pour structurer le site en Single Page Application (SPA). React permet une création modulaire et dynamique des interfaces, et Vite offre un environnement de développement rapide.
- **react-router-dom** : Permet la navigation instantanée sans rechargement de page pour une expérience fluide.
- **react-i18next** : Intégré pour gérer le multilinguisme (Français/Anglais) de manière propre.
- **Spline & Three.js** : Librairies 3D utilisées pour intégrer les décors immersifs et les expériences interactives du jeu au sein des pages web.
- **gifuct-js** : Librairie indispensable utilisée conjointement avec le jeu en Canvas 2D/3D pour parser, extraire les frames et animer correctement les spritesheets au format GIF complexes (explosions, animations des ennemis).
- **GSAP (GreenSock)** : Intégré pour gérer des animations d'interface poussées et ultra-fluides, synchronisées avec le reste de l'expérience interactive.
- **Bootstrap Icons** : Utilisé pour fournir une iconographie claire, moderne et vectorielle sur l'ensemble de l'interface.

### Backend
- **PHP (Architecture MVC Custom)** : Pour construire une API REST légère en PHP natif, facilement déployable sur un hébergement standard.
- **MySQL** : Base de données relationnelle robuste qui permet de structurer efficacement nos données (relations Utilisateurs/Commandes/Produits).
- **JWT (JSON Web Tokens)** : Utilisé pour sécuriser les échanges (requêtes HTTP) entre le Frontend (React) et le Backend (API PHP), garantissant une authentification stateless.

---

##  Règles Opquast Sélectionnées

Conformément aux exigences du projet, voici le lien vers les deux listes de règles de qualité web (Opquast) que nous avons choisi :

- https://docs.google.com/document/d/1y4VHPvm4qiaNInDvegVanA7cMyVMnttLqYBWSkk0u_8/edit?usp=sharing

---

##  Identifiants Administrateur

Un compte avec tous les droits (rôle admin) est déjà présent dans la base de données pour permettre la démonstration du panneau de contrôle et des fonctionnalités privées :

- **Login / Email** : `contact.alter.exposition@gmail.com`
- **Mot de passe** : `alterexpo`
