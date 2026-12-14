/**
 * Item: a pickup that changes the player's stats.
 *
 * Properties:
 *  - name        : item name
 *  - description : description
 *  - type        : "add" | "replace" | "weaponStat"
 *      • add        → adds the value to a player stat (e.g. +5 HP)
 *      • replace    → replaces the value (e.g. switches weapon)
 *      • weaponStat → adds the value to a stat of the equipped weapon
 *  - usedVar     : name of the affected variable on the player or the weapon
 *                  (e.g. "maxHealth", "maxSpeed", "weapons", "bulletsSize", …)
 *  - amount      : change amount (e.g. +5, -4)
 *  - rarity      : rarity ("common", "rare", "epic", "legendary")
 *  - png         : path to the item image
 */
import { REPLACE_ALL_WEAPONS, WEAPON_MODIFIERS_SHARED, BOUNCE_HEADED_APPLY_ALL_WEAPONS } from '../config.js'

export default class Item {
  /** @type {"add"|"replace"|"weaponStat"} */
  static TYPES = ['add', 'replace', 'weaponStat']

  constructor({
    name = '',
    nameKey = '',
    description = '',
    descriptionKey = '',
    type = 'add',
    usedVar = '',
    amount = 0,
    rarity = 'common',
    png = null,
  } = {}) {
    this.name = name
    this.nameKey = nameKey
    this.description = description
    this.descriptionKey = descriptionKey
    this.type = type
    this.usedVar = usedVar
    this.amount = amount
    this.rarity = rarity
    this.png = png
  }

  /**
   * Apply the item to a target (Player).
   * @param {import('./Player').default} target
   * @param {Array} [weaponsTable] global weapons table (needed for type 'weaponStat')
   * @param {Function} [resetWeaponFn] resets a weapon to its default stats
   */
  applyTo(target, weaponsTable, resetWeaponFn) {
    // Replace one random weapon in the arsenal with a random new weapon from the pool
    if (this.type === 'replaceRandomWeapon') {
      if (!target.weapons.length) return
      const pool = this.amount
        .filter(i => !target.weapons.includes(i))
        .filter(i => !weaponsTable || !weaponsTable[i] || weaponsTable[i].rarity !== 'divine')
      if (pool.length === 0) return
      const slot = Math.floor(Math.random() * target.weapons.length)
      const oldIdx = target.weapons[slot]
      const newIdx = pool[Math.floor(Math.random() * pool.length)]
      target.weapons[slot] = newIdx
      if (!WEAPON_MODIFIERS_SHARED && resetWeaponFn && oldIdx !== newIdx) {
        resetWeaponFn(oldIdx)
      }
      return
    }

    // Add a random weapon to the arsenal
    if (this.type === 'addRandomWeapon') {
      const pool = this.amount
        .filter(i => !target.weapons.includes(i))
        .filter(i => !weaponsTable || !weaponsTable[i] || weaponsTable[i].rarity !== 'divine')
      if (pool.length === 0) return
      target.weapons.push(pool[Math.floor(Math.random() * pool.length)])
      return
    }

    // Special handling for weapon replacement
    if (this.type === 'replace' && this.usedVar === 'weapons') {
      const oldWeapons = [...target.weapons]
      const newIdx = Array.isArray(this.amount) ? this.amount[0] : this.amount
      if (REPLACE_ALL_WEAPONS) {
        target.weapons = Array.isArray(this.amount) ? [...this.amount] : [this.amount]
      } else {
        target.weapons[0] = newIdx
      }
      if (!WEAPON_MODIFIERS_SHARED && resetWeaponFn) {
        for (const wIdx of oldWeapons) {
          if (!target.weapons.includes(wIdx)) resetWeaponFn(wIdx)
        }
      }
      return
    }

    // Special handling for weapon stat modification
    if (this.type === 'weaponStat') {
      if (!weaponsTable || !target.weapons.length) return

      // bounce & headed follow their own config flag
      const isBounceOrHeaded = this.usedVar === 'bounce' || this.usedVar === 'headed'
      const applyToAll = WEAPON_MODIFIERS_SHARED || (isBounceOrHeaded && BOUNCE_HEADED_APPLY_ALL_WEAPONS)

      const applyToWeapon = (w) => {
        if (!w || !(this.usedVar in w)) return
        if (typeof w[this.usedVar] === 'boolean') {
          w[this.usedVar] = !!this.amount
        } else {
          w[this.usedVar] += this.amount
        }
      }

      if (applyToAll) {
        for (const idx of target.weapons) applyToWeapon(weaponsTable[idx])
      } else {
        // Apply to one random weapon
        const idx = target.weapons[Math.floor(Math.random() * target.weapons.length)]
        applyToWeapon(weaponsTable[idx])
      }
      return
    }

    if (!(this.usedVar in target)) {
      console.warn(`Item "${this.name}": propriété "${this.usedVar}" introuvable sur la cible.`)
      return
    }

    if (this.type === 'add') {
      target[this.usedVar] += this.amount
    } else if (this.type === 'replace') {
      target[this.usedVar] = this.amount
    }
  }
}
