/**
 * Enemy: a concrete enemy instance in game (a spawn).
 *
 * Properties:
 *  - timeOfEntry      : spawn time in seconds (t + x from the start of the level)
 *  - positionOfEntry  : spawn X position (px) or "random"
 *  - life             : current HP (copied from the type on creation)
 *  - rotationOfEntry  : initial rotation (degrees)
 *  - type             : reference to an EnemyType (template)
 *
 * Type properties (movementSpeed, shieldForce, weapon, etc.) are exposed
 * through convenience getters.
 */
import EnemyType from './EnemyType.js'

export default class Enemy {
  constructor({
    timeOfEntry = 0,
    positionOfEntry = 'random',
    life = null,
    rotationOfEntry = 0,
    type = null,
  } = {}) {
    /** @type {EnemyType} */
    this.type = type instanceof EnemyType ? type : new EnemyType(type ?? {})

    this.timeOfEntry = timeOfEntry
    this.positionOfEntry = positionOfEntry
    this.life = life ?? this.type.life
    this.rotationOfEntry = rotationOfEntry

    // Current in-game position (updated by the engine)
    this.x = 0
    this.y = 0
  }

  // ── Shortcuts to the type ─────────────────────────────────
  get movementSpeed() { return this.type.movementSpeed }
  get shieldForce() { return this.type.shieldForce }
  get weapon() { return this.type.weapon }
  get movementPattern() { return this.type.movementPattern }
  get isIgnoringPlayer() { return this.type.isIgnoringPlayer }
  get contactDamage() { return this.type.contactDamage }
  get immunityTime() { return this.type.immunityTime }
  get isBoss() { return this.type.isBoss }
  get width() { return this.type.width }
  get height() { return this.type.height }
  get png() { return this.type.png }

  get isAlive() {
    return this.life > 0
  }

  takeDamage(amount) {
    const effective = Math.max(0, amount - this.shieldForce)
    this.life = Math.max(0, this.life - effective)
    return this.life <= 0
  }
}
