/**
 * ═══════════════════════════════════════════════════════════════
 *  PLAYER: default stats of the player's vehicle
 * ═══════════════════════════════════════════════════════════════
 *
 *  Initial player configuration at the start of a run.
 *
 *  | Property       | Type     | Description                                           |
 *  |----------------|----------|-------------------------------------------------------|
 *  | acceleration   | number   | Responsiveness (Microchip)                            |
 *  | weapons        | array    | Indexes of the equipped weapons (see weapons.js)      |
 *  | shieldForce    | number   | Damage reduction (Bodywork)                           |
 *  | healthPoints   | number   | Starting HP                                           |
 *  | maxHealth      | number   | Max HP                                                |
 *  | contactDamage  | number   | Contact damage (Spikes)                               |
 *  | maxSpeed       | number   | Max forward speed (Engine)                            |
 *  | maxSideSpeed   | number   | Max lateral speed (Sterwheel)                         |
 *  | maxBrakeSpeed  | number   | Max braking speed (Sterwheel)                         |
 *  | immunityTime   | number   | Invulnerability time (ms)                             |
 *  | width          | number   | Sprite width (px)                                     |
 *  | height         | number   | Sprite height (px)                                    |
 *  | png            | object   | { full, damaged, destroyed }                          |
 */
import Player from '../classes/Player.js'

const defaultPlayer = new Player({
  acceleration: 1,
  weapons: [0],             // weapon index in weapons.js
  shieldForce: 0,
  healthPoints: 10,
  maxHealth: 10,
  contactDamage: 0,
  maxSpeed: 200,
  maxSideSpeed: 150,
  maxBrakeSpeed: 100,
  immunityTime: 1000,
  width: 48,
  height: 48,
  png: { full: null, damaged: null, destroyed: null },
})

export default defaultPlayer
