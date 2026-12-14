/**
 * Player (Ourself): the player's vehicle.
 *
 * Properties:
 *  - acceleration     : acceleration (Microchip), controls responsiveness
 *  - weapons          : equipped weapons (all fire together on click / hold)
 *  - shieldForce      : consumable shield points (max 4), absorb damage before HP
 *  - healthPoints     : current HP
 *  - maxHealth        : max HP
 *  - contactDamage    : damage dealt on contact (Spikes)
 *  - maxSpeed         : global max speed (Engine), forward speed multiplier
 *  - maxSideSpeed     : max lateral speed (Sterwheel), left/right multiplier
 *  - maxBrakeSpeed    : max braking speed (Sterwheel), backward multiplier
 *  - immunityTime     : invulnerability time after a hit (ms)
 *  - width            : sprite width (px)
 *  - height           : sprite height (px)
 *  - png              : { full, damaged, destroyed }, sprite paths
 */
export default class Player {
  constructor({
    acceleration = 1,
    weapons = [],
    shieldForce = 0,
    healthPoints = 10,
    maxHealth = 10,
    contactDamage = 0,
    maxSpeed = 200,
    maxSideSpeed = 150,
    maxBrakeSpeed = 100,
    immunityTime = 1000,
    talismanCount = 0,
    width = 48,
    height = 48,
    png = { full: null, damaged: null, destroyed: null },
    turboBars = 4,
    turboBarDuration = 0.5,
    turboRechargeTime = 5.0,
  } = {}) {
    this.acceleration = acceleration
    this.weapons = [...weapons]
    this.shieldForce = shieldForce
    this.maxShield = 4
    this.healthPoints = healthPoints
    this.maxHealth = maxHealth
    this.contactDamage = contactDamage
    this.maxSpeed = maxSpeed
    this.maxSideSpeed = maxSideSpeed
    this.maxBrakeSpeed = maxBrakeSpeed
    this.immunityTime = immunityTime
    this.talismanCount = talismanCount
    this.maxTalisman = 10
    this.width = width
    this.height = height
    this.png = { ...png }
    this.turboBars = turboBars
    this.turboBarDuration = turboBarDuration
    this.turboRechargeTime = turboRechargeTime

    // Runtime state (managed by the engine)
    this.x = 0
    this.y = 0
    this.isImmune = false
  }

  get isAlive() {
    return this.healthPoints > 0
  }

  get healthPercent() {
    return this.maxHealth > 0 ? this.healthPoints / this.maxHealth : 0
  }

  get shieldPercent() {
    return this.maxShield > 0 ? this.shieldForce / this.maxShield : 0
  }

  takeDamage(amount) {
    if (this.isImmune) return false
    let remaining = amount
    // Shield absorbs damage first
    if (this.shieldForce > 0) {
      const absorbed = Math.min(this.shieldForce, remaining)
      this.shieldForce -= absorbed
      remaining -= absorbed
    }
    // Remaining damage hits HP
    if (remaining > 0) {
      this.healthPoints = Math.max(0, this.healthPoints - remaining)
    }
    return this.healthPoints <= 0
  }

  heal(amount) {
    this.healthPoints = Math.min(this.maxHealth, this.healthPoints + amount)
  }

  addShield(amount) {
    this.shieldForce = Math.min(this.maxShield, this.shieldForce + amount)
  }

  equipWeapon(weapon) {
    this.weapons.push(weapon)
  }

  removeWeapon(index) {
    this.weapons.splice(index, 1)
  }
}
