/**
 * Weapon: a player or enemy weapon.
 *
 * Properties:
 *  - name                : weapon name
 *  - description         : weapon description
 *  - damage              : damage per bullet
 *  - bulletShootRotation : bullet rotations (e.g. [0] = 1 straight bullet,
 *                          [0, 0] = 2 straight bullets, [-30, 30] = 2 bullets in a cone)
 *  - bulletsSize         : bullet size (radius in px)
 *  - bulletsPerSalve     : bullets per salvo
 *  - salveDuration       : salvo duration (ms)
 *  - cooldownTime        : cooldown between two salvos (ms)
 *  - salveRotationStep   : extra rotation per shot within a salvo
 *                          (0 = always the same direction, 5 = +5° per shot)
 *  - rarity              : rarity (e.g. "common", "rare", "epic", "legendary")
 *  - png                 : path to the weapon image
 *  - bulletGif           : path to the animated bullet GIF
 */
export default class Weapon {
  constructor({
    name = '',
    description = '',
    damage = 1,
    bulletShootRotation = [0],
    bulletsSize = 5,
    bulletsPerSalve = 1,
    salveDuration = 0,
    cooldownTime = 500,
    salveRotationStep = 0,
    rarity = 'common',
    png = null,
    bulletGif = null,
    headed = false,
    bounce = 0,
  } = {}) {
    this.name = name
    this.description = description
    this.damage = damage
    this.bulletShootRotation = bulletShootRotation
    this.bulletsSize = bulletsSize
    this.bulletsPerSalve = bulletsPerSalve
    this.salveDuration = salveDuration
    this.cooldownTime = cooldownTime
    this.salveRotationStep = salveRotationStep
    this.rarity = rarity
    this.png = png
    this.bulletGif = bulletGif
    this.headed = headed
    this.bounce = bounce
  }

  /** Number of bullets fired at once (length of the rotations array). */
  get bulletCount() {
    return this.bulletShootRotation.length
  }

  /** Theoretical DPS (ignoring salvo rotation). */
  get dps() {
    const cycleTime = (this.salveDuration + this.cooldownTime) / 1000
    if (cycleTime <= 0) return 0
    return (this.damage * this.bulletsPerSalve * this.bulletCount) / cycleTime
  }
}
