/**
 * ═══════════════════════════════════════════════════════════════
 *  LEVELS: standalone level list (the game itself plays world1.js)
 * ═══════════════════════════════════════════════════════════════
 *
 *  Each entry creates a Level instance.
 *  The `enemies` field holds the waves (Enemy objects).
 *
 *  Available properties:
 *
 *  | Property           | Type     | Description                                                   |
 *  |--------------------|----------|---------------------------------------------------------------|
 *  | levelNo            | number   | Level number                                                  |
 *  | type               | string   | "bonus" / "attack" / "boss"                                   |
 *  | enemies            | array    | Enemies: [{ timeOfEntry, positionOfEntry, type, …}]           |
 *  | amountOfItems      | number   | Number of items that spawn                                    |
 *  | amountOfObstacles  | number   | Number of obstacles                                           |
 *  | rarity             | string   | Minimum rarity of drops                                       |
 *
 *  Each `enemies` entry may contain:
 *    - timeOfEntry      : seconds since the start of the level
 *    - positionOfEntry  : X position (px) or "random"
 *    - rotationOfEntry  : initial rotation (degrees)
 *    - type             : index in the enemyTypes array, or an inline EnemyType object
 */
import Level from '../classes/Level.js'

const levels = [
  // ── Example (copy and adapt) ──────────────────────────────
  new Level({
    levelNo: 1,
    type: 'attack',
    enemies: [
      { timeOfEntry: 0, positionOfEntry: 'random', rotationOfEntry: 0, type: 0 },
      { timeOfEntry: 1, positionOfEntry: 'random', rotationOfEntry: 0, type: 0 },
      { timeOfEntry: 2, positionOfEntry: 200, rotationOfEntry: 0, type: 0 },
      { timeOfEntry: 3, positionOfEntry: 'random', rotationOfEntry: 0, type: 0 },
    ],
    amountOfItems: 1000,
    amountOfObstacles: 2,
    rarity: 'common',
  }),

  // new Level({
  //   levelNo: 2,
  //   type: 'boss',
  //   enemies: [
  //     { timeOfEntry: 0, positionOfEntry: 'random', rotationOfEntry: 0, type: 0 },
  //     { timeOfEntry: 5, positionOfEntry: 450, rotationOfEntry: 0, type: 2 },  // boss
  //   ],
  //   amountOfItems: 3,
  //   amountOfObstacles: 5,
  //   rarity: 'rare',
  // }),
]

export default levels
