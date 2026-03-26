/**
 * translateError(message, t)
 *
 * Traduit un message d'erreur renvoyé par le back-end PHP
 * en utilisant les clés i18n de la section "errors".
 *
 * Usage :
 *   import { translateError } from '../utils/translateError';
 *   setError(translateError(data.error, t));
 */

// Correspondances entre fragments de messages PHP et clés i18n
const ERROR_MAP = [
  { pattern: /invalid credentials/i,              key: 'errors.invalid_credentials' },
  { pattern: /identifiants incorrects/i,          key: 'errors.invalid_credentials' },
  { pattern: /email already exists/i,             key: 'errors.email_exists' },
  { pattern: /email.*exist/i,                     key: 'errors.email_exists' },
  { pattern: /token manquant/i,                   key: 'errors.token_missing' },
  { pattern: /token.*expiré/i,                    key: 'errors.token_expired' },
  { pattern: /token expiré/i,                     key: 'errors.token_expired' },
  { pattern: /token.*invalide/i,                  key: 'errors.token_invalid' },
  { pattern: /token malformé/i,                   key: 'errors.token_invalid' },
  { pattern: /signature.*invalide/i,              key: 'errors.token_invalid' },
  { pattern: /accès refusé/i,                     key: 'errors.access_denied' },
  { pattern: /non autorisé/i,                     key: 'errors.access_denied' },
  { pattern: /introuvable/i,                      key: 'errors.not_found' },
  { pattern: /not found/i,                        key: 'errors.not_found' },
  { pattern: /contacter le serveur/i,             key: 'errors.server' },
  { pattern: /unable to reach/i,                  key: 'errors.server' },
  { pattern: /requis|required|obligatoire/i,      key: 'errors.validation' },
  { pattern: /invalide|invalid/i,                 key: 'errors.validation' },
];

/**
 * @param {string|undefined} message  Message d'erreur brut du back-end
 * @param {Function}         t        Fonction de traduction i18next
 * @returns {string}                  Message traduit
 */
export function translateError(message, t) {
  if (!message) return t('errors.unknown');

  for (const { pattern, key } of ERROR_MAP) {
    if (pattern.test(message)) return t(key);
  }

  // Si aucune correspondance, on retourne le message original
  // (utile en dev pour voir les nouveaux messages non mappés)
  return message;
}
