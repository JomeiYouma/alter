import Home from '../pages/Home';
import Legal from '../pages/Legal';
import Login from '../pages/Login';
import Register from '../pages/Register';
import ReservationBillets from '../pages/ReservationBillets';
import Panier from '../pages/Panier';
import ForgotPassword from '../pages/ForgotPassword';
import ResetPassword from '../pages/ResetPassword';
import Confirmation from '../pages/Confirmation';
import Profil from '../pages/Profil';
import Boutique from '../pages/Boutique';
import Admin from '../pages/Admin';
import Paiement from '../pages/Paiement';
import Jeu from '../pages/Jeu';
import Informations from '../pages/Informations';
import Sitemap from '../pages/Sitemap';
import Lexique from '../pages/Lexique';
import NotFound from '../pages/NotFound';

export const APP_ROUTES = [
  {
    path: '/',
    component: Home,
    label: "L'exposition",
    section: 'Exposition',
    contentType: 'core',
    includeInSitemap: true,
  },
  {
    path: '/informations',
    component: Informations,
    label: 'Informations pratiques',
    section: 'Exposition',
    contentType: 'core',
    includeInSitemap: true,
  },
  {
    path: '/lexique',
    component: Lexique,
    label: 'Lexique',
    section: 'Informations',
    contentType: 'core',
    includeInSitemap: true,
  },
  {
    path: '/reservation/billets',
    component: ReservationBillets,
    label: 'Reservation billets',
    section: 'Visite',
    contentType: 'core',
    includeInSitemap: true,
  },
  {
    path: '/boutique',
    component: Boutique,
    label: 'Boutique',
    section: 'Visite',
    contentType: 'catalog',
    includeInSitemap: true,
  },
  {
    path: '/jeu',
    component: Jeu,
    label: 'Jeu',
    section: 'Visite',
    contentType: 'core',
    includeInSitemap: true,
  },
  {
    path: '/panier',
    component: Panier,
    label: 'Panier',
    section: 'Compte et achat',
    contentType: 'transaction',
    includeInSitemap: true,
  },
  {
    path: '/paiement',
    component: Paiement,
    label: 'Paiement',
    section: 'Compte et achat',
    contentType: 'transaction',
    includeInSitemap: true,
  },
  {
    path: '/confirmation',
    component: Confirmation,
    label: 'Confirmation',
    section: 'Compte et achat',
    contentType: 'transaction',
    includeInSitemap: true,
  },
  {
    path: '/login',
    component: Login,
    label: 'Connexion',
    section: 'Compte et achat',
    contentType: 'account',
    includeInSitemap: true,
  },
  {
    path: '/register',
    component: Register,
    label: 'Inscription',
    section: 'Compte et achat',
    contentType: 'account',
    includeInSitemap: true,
  },
  {
    path: '/mot-de-passe-oublie',
    component: ForgotPassword,
    label: 'Mot de passe oublie',
    section: 'Compte et achat',
    contentType: 'account',
    includeInSitemap: true,
  },
  {
    path: '/reset-password',
    component: ResetPassword,
    label: 'Reinitialiser le mot de passe',
    section: 'Compte et achat',
    contentType: 'account',
    includeInSitemap: true,
  },
  {
    path: '/profil',
    component: Profil,
    label: 'Profil',
    section: 'Compte et achat',
    contentType: 'account',
    includeInSitemap: true,
  },
  {
    path: '/legal',
    component: Legal,
    label: 'Mentions legales',
    section: 'Informations legales',
    contentType: 'legal',
    includeInSitemap: true,
  },
  {
    path: '/plan-du-site',
    component: Sitemap,
    label: 'Plan du site',
    section: 'Informations',
    contentType: 'legal',
    includeInSitemap: true,
  },
  {
    path: '/admin',
    component: Admin,
    label: 'Administration',
    section: 'Administration',
    contentType: 'admin',
    includeInSitemap: false,
  },
];

export const DEFAULT_SITEMAP_EXCLUDED_TYPES = ['admin'];

export function generateSitemapTree(excludedTypes = DEFAULT_SITEMAP_EXCLUDED_TYPES) {
  const blockedTypes = new Set(excludedTypes);
  const grouped = {};

  APP_ROUTES.forEach((route) => {
    if (!route.includeInSitemap) return;
    if (blockedTypes.has(route.contentType)) return;

    if (!grouped[route.section]) {
      grouped[route.section] = [];
    }

    grouped[route.section].push({
      path: route.path,
      label: route.label,
      contentType: route.contentType,
    });
  });

  return grouped;
}
