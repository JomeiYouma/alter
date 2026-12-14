/**
 * EnemyType: definition of an enemy type (template / blueprint).
 *
 * Properties:
 *  - movementSpeed    : movement speed (px/s)
 *  - shieldForce      : shield strength (reduces damage taken)
 *  - life             : max HP
 *  - baseLife         : base HP (before per-level scaling)
 *  - weapon           : Weapon ID or instance
 *  - movementPattern  : movement pattern ("straight", "zigzag", "sine", "circle", etc.)
 *  - isIgnoringPlayer : true if the enemy ignores the player's position
 *  - contactDamage    : damage dealt on contact with the player
 *  - immunityTime     : invulnerability time after being hit (ms)
 *  - isBoss           : true → shows a boss health bar
 *  - width            : sprite width (px)
 *  - height           : sprite height (px)
 *  - png              : { full, damaged, destroyed }, sprite paths
 */
export default class EnemyType {
  constructor({
    movementSpeed = 80,
    shieldForce = 0,
    life = 3,
    baseLife = 3,
    weapon = null,
    movementPattern = 'straight',
    isIgnoringPlayer = false,
    contactDamage = 1,
    immunityTime = 0,
    isBoss = false,
    width = 32,
    height = 32,
    png = { full: null, damaged: null, destroyed: null },
  } = {}) {
    this.movementSpeed = movementSpeed
    this.shieldForce = shieldForce
    this.life = life
    this.baseLife = baseLife
    this.weapon = weapon
    this.movementPattern = movementPattern
    this.isIgnoringPlayer = isIgnoringPlayer
    this.contactDamage = contactDamage
    this.immunityTime = immunityTime
    this.isBoss = isBoss
    this.width = width
    this.height = height
    this.png = { ...png }
  }

  /** Effective HP = baseLife (the `life` field may be overridden by scaling). */
  get effectiveLife() {
    return this.life ?? this.baseLife
  }
}
