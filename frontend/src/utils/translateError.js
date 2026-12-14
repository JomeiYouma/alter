/**
 * translateError(message, t)
 *
 * Translate an error message returned by the PHP back end
 * using the i18n keys of the "errors" section. The PHP messages
 * are matched by pattern, so changing them on the back end breaks this map.
 *
 * Usage:
 *   import { translateError } from '../utils/translateError';
 *   setError(translateError(data.error, t));
 */

// PHP message fragments → i18n keys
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
 * @param {string|undefined} message  Raw error message from the back end
 * @param {Function}         t        i18next translation function
 * @returns {string}                  Translated message
 */
export function translateError(message, t) {
  if (!message) return t('errors.unknown');

  for (const { pattern, key } of ERROR_MAP) {
    if (pattern.test(message)) return t(key);
  }

  // No match: return the original message
  // (handy in dev to spot messages that are not mapped yet)
  return message;
}
