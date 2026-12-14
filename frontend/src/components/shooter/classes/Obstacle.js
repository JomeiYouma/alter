/**
 * Obstacle: static or drifting object on the field.
 *
 * Properties:
 *  - destructionType : "breakThrough" | "passThrough"
 *      • breakThrough → can be destroyed
 *      • passThrough  → cannot be destroyed, bullets pass through
 *  - damage          : damage dealt on contact
 *  - rarity          : rarity ("common", "rare", "epic", "legendary")
 *  - png             : { full, damaged, destroyed }, sprite paths
 *  - width           : width (px)
 *  - height          : height (px)
 */
export default class Obstacle {
  /** @type {"breakThrough"|"passThrough"} */
  static DESTRUCTION_TYPES = ['breakThrough', 'passThrough']

  constructor({
    destructionType = 'breakThrough',
    damage = 0,
    rarity = 'common',
    pngVariants = [ { full: null, damaged: null, destroyed: null } ],
    width = 32,
    height = 32,
  } = {}) {
    this.destructionType = destructionType
    this.damage = damage
    this.rarity = rarity
    this.pngVariants = [...pngVariants]
    this.width = width
    this.height = height
  }

  get isBreakable() {
    return this.destructionType === 'breakThrough'
  }

  get isPassThrough() {
    return this.destructionType === 'passThrough'
  }
}
