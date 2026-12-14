import i18next from '../../../i18n.js'

/**
 * Resolve the translated name of an item, weapon, enemy or world.
 * Uses nameKey when available, otherwise falls back to name.
 * @param {object} obj instance with { nameKey?, name }
 * @returns {string}
 */
export function getLocalizedName(obj) {
  if (obj && obj.nameKey) return i18next.t(obj.nameKey, { defaultValue: obj.name })
  return obj ? obj.name : ''
}

/**
 * Resolve the translated description of an item or weapon.
 * Uses descriptionKey when available, otherwise falls back to description.
 * @param {object} obj instance with { descriptionKey?, description }
 * @returns {string}
 */
export function getLocalizedDescription(obj) {
  if (obj && obj.descriptionKey) return i18next.t(obj.descriptionKey, { defaultValue: obj.description })
  return obj ? obj.description : ''
}
