/**
 * Level: definition of one level.
 *
 * Properties:
 *  - levelNo           : level number
 *  - type              : "bonus" | "attack" | "boss"
 *  - enemies           : enemies of the level (Enemy objects or configs)
 *  - amountOfItems     : number of items that will spawn
 *  - amountOfObstacles : number of obstacles that will spawn
 *  - rarity            : minimum rarity of drops / spawns ("common", "rare", "epic", "legendary")
 */
export default class Level {
  /** @type {"bonus"|"attack"|"boss"} */
  static TYPES = ['bonus', 'attack', 'boss']

  constructor({
    levelNo = 1,
    type = 'attack',
    enemies = [],
    amountOfItems = 0,
    amountOfObstacles = 0,
    rarity = 'common',
  } = {}) {
    this.levelNo = levelNo
    this.type = type
    this.enemies = [...enemies]
    this.amountOfItems = amountOfItems
    this.amountOfObstacles = amountOfObstacles
    this.rarity = rarity
  }

  get isBonus() { return this.type === 'bonus' }
  get isAttack() { return this.type === 'attack' }
  get isBoss() { return this.type === 'boss' }
  get enemyCount() { return this.enemies.length }
}
