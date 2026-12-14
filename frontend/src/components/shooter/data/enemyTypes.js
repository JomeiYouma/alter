/**
 * ENEMY TYPES: enemy blueprints
 */
import EnemyType from '../classes/EnemyType.js'
import { enemyPngs } from './enemyPngs.js'

const enemyTypes = [
  // [0] Scout - small and fast
  new EnemyType({
    movementSpeed: 100,
    shieldForce: 0,
    life: 2,
    baseLife: 2,
    weapon: null,
    movementPattern: 'straight',
    isIgnoringPlayer: true,
    contactDamage: 1,
    immunityTime: 0,
    isBoss: false,
    width: 28,
    height: 28,
      png: enemyPngs.punkmoto,
  }),

  // [1] Soldier - medium, zigzag
  new EnemyType({
    movementSpeed: 65,
    shieldForce: 0,
    life: 4,
    baseLife: 4,
    weapon: 3,
    movementPattern: 'zigzag',
    isIgnoringPlayer: false,
    contactDamage: 2,
    immunityTime: 0,
    isBoss: false,
    width: 36,
    height: 36,
      png: enemyPngs.armedcar,
  }),

  // [2] Tank - slow, armoured
  new EnemyType({
    movementSpeed: 40,
    shieldForce: 0 ,
    life: 10,
    baseLife: 10,
    weapon: 4,
    movementPattern: 'straight',
    isIgnoringPlayer: false,
    contactDamage: 3,
    immunityTime: 200,
    isBoss: false,
    width: 44,
    height: 44,
      png: enemyPngs.tank,
  }),

  // [3] Boss - large, health bar
  new EnemyType({
    movementSpeed: 25,
    shieldForce: 0,
    life: 400,
    baseLife: 800,
    weapon: 5,
    movementPattern: 'sine',
    isIgnoringPlayer: false,
    contactDamage: 5,
    immunityTime: 300,
    isBoss: true,
    width: 72,
    height: 72,
      png: enemyPngs.helicopter,
  }),

  // [4] Scout rider - fast, short burst, tight zigzag
  new EnemyType({
    movementSpeed: 120,
    shieldForce: 0,
    life: 3,
    baseLife: 3,
    weapon: 9,
    movementPattern: 'zigzag',
    isIgnoringPlayer: true,
    contactDamage: 1,
    immunityTime: 0,
    isBoss: false,
    width: 26,
    height: 26,
      png: enemyPngs.punkmoto,
  }),

  // [5] Bomber - slow, cone fire, tough
  new EnemyType({
    movementSpeed: 35,
    shieldForce: 0,
    life: 12,
    baseLife: 12,
    weapon: 10,
    movementPattern: 'straight',
    isIgnoringPlayer: false,
    contactDamage: 3,
    immunityTime: 100,
    isBoss: false,
    width: 42,
    height: 42,
      png: enemyPngs.armedcar,
  }),

  // [6] Sniper - static at the top, powerful shot
  new EnemyType({
    movementSpeed: 20,
    shieldForce: 0,
    life: 5,
    baseLife: 5,
    weapon: 11,
    movementPattern: 'sine',
    isIgnoringPlayer: false,
    contactDamage: 2,
    immunityTime: 0,
    isBoss: false,
    width: 32,
    height: 32,
      png: enemyPngs.tank,
  }),

  // [7] Turret - tough, rotating salvo
  new EnemyType({
    movementSpeed: 30,
    shieldForce: 0,
    life: 20,
    baseLife: 20,
    weapon: 12,
    movementPattern: 'straight',
    isIgnoringPlayer: false,
    contactDamage: 2,
    immunityTime: 150,
    isBoss: false,
    width: 40,
    height: 40,
      png: enemyPngs.helicopter,
  }),
]

export default enemyTypes
