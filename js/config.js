export const ARENA = {
  SIZE: 60,
  HALF: 30,
  WALL_HEIGHT: 9,
  PLATFORM_HEIGHT: 2.6,
};

export const PLAYER = {
  RADIUS: 0.48,
  EYE_HEIGHT: 1.7,
  DOWNED_EYE_HEIGHT: 0.45,
  BODY_HEIGHT: 1.85,
  SPEED: 9.5,
  JUMP_VELOCITY: 8.8,
  GRAVITY: 22.0,
  DASH_SPEED: 24.0,
  DASH_DURATION: 0.16,
  DASH_COOLDOWN: 3.0,
  MAX_HP: 100,
  DOWNED_DURATION: 15.0,
  REVIVE_DURATION: 2.5,
  REVIVE_RADIUS: 2.8,
  REVIVE_HP_RATIO: 0.5,
  WAVE_HEAL_HP: 25,
};

export const WEAPONS = {
  PULSE_RIFLE: {
    id: 'PULSE_RIFLE',
    name: 'PULSE RIFLE',
    magSize: 24,
    reloadTime: 1.2,
    fireInterval: 0.115,
    damage: 22,
    pellets: 1,
    spread: 0.008,
    range: 95,
    piercing: false,
    color: 0x00f0ff,
    tempDuration: 0,
  },
  PLASMA_SHOTGUN: {
    id: 'PLASMA_SHOTGUN',
    name: 'PLASMA SHOTGUN',
    magSize: 8,
    reloadTime: 1.0,
    fireInterval: 0.55,
    damage: 16,
    pellets: 7,
    spread: 0.072,
    range: 42,
    piercing: false,
    color: 0xff6b2b,
    tempDuration: 22.0,
  },
  RAPID_RIFLE: {
    id: 'RAPID_RIFLE',
    name: 'RAPID RIFLE',
    magSize: 48,
    reloadTime: 0.95,
    fireInterval: 0.06,
    damage: 15,
    pellets: 1,
    spread: 0.02,
    range: 95,
    piercing: false,
    color: 0x22e58a,
    tempDuration: 20.0,
  },
  PIERCING_RAILGUN: {
    id: 'PIERCING_RAILGUN',
    name: 'PIERCING RAILGUN',
    magSize: 6,
    reloadTime: 1.15,
    fireInterval: 0.62,
    damage: 88,
    pellets: 1,
    spread: 0.0,
    range: 120,
    piercing: true,
    color: 0xd946ef,
    tempDuration: 20.0,
  },
};

export const CRATE_WEAPON_IDS = [
  'PLASMA_SHOTGUN',
  'RAPID_RIFLE',
  'PIERCING_RAILGUN',
];

export const CRATE_LIFETIME = 15.0;
export const CRATE_PICKUP_RADIUS = 1.9;

export const ENEMY_TYPES = {
  stalker: {
    id: 'stalker',
    name: 'Hover-Stalker',
    baseHp: 56,
    hpPerWave: 8,
    speed: 7.4,
    hoverHeight: 1.55,
    radius: 0.65,
    hitHeight: 1.2,
    damage: 14,
    attackRange: 2.0,
    attackCooldown: 0.85,
    color: 0xff2a4b,
  },
  tripod: {
    id: 'tripod',
    name: 'Sentinel Tripod',
    baseHp: 115,
    hpPerWave: 16,
    speed: 4.1,
    radius: 0.9,
    hitHeight: 2.3,
    preferredMinDist: 13.0,
    preferredMaxDist: 22.0,
    lockDuration: 1.0,
    fireCooldown: 2.4,
    orbSpeed: 18.5,
    orbDamage: 18,
    color: 0x9b5de5,
  },
  juggernaut: {
    id: 'juggernaut',
    name: 'Juggernaut Mech',
    baseHp: 340,
    hpPerWave: 45,
    speed: 2.65,
    radius: 1.35,
    hitHeight: 3.3,
    weakpointMultiplier: 2.0,
    fireCooldown: 1.9,
    orbSpeed: 15.5,
    orbDamage: 22,
    meleeDamage: 26,
    color: 0xff7b00,
  },
  warden: {
    id: 'warden',
    name: 'WARDEN PRIME',
    baseHp: 1400,
    hpPerWave: 0,
    speed: 2.55,
    scale: 2.2,
    radius: 2.15,
    hitHeight: 7.0,
    weakpointMultiplier: 2.5,
    fireCooldown: 2.1,
    telegraphDuration: 0.55,
    orbSpeed: 18.0,
    orbDamage: 16,
    meleeDamage: 32,
    color: 0xa1122b,
  },
};

export const STORY_CHAPTER_HEAL = 50;
export const TERMINAL_MAX_HP = 100;
export const BARREL = {
  HP: 35,
  RADIUS: 8.0,
  DAMAGE: 135,
};

export const STORY_CHAPTERS = [
  {
    id: 1,
    name: 'AMBUSH',
    objective: 'Clear 8 Hover-Stalkers',
    comms: 'Command: Ambush! 8 Hover-Stalkers closing fast—shoot the red barrels in the center to wipe them out!',
    targetKills: 8,
  },
  {
    id: 2,
    name: 'OVERRIDE',
    objective: 'Destroy 3 shielded Data Cores',
    comms: 'Command: Override active! Shatter the 3 glowing Data Cores inside the pillar cages—watch the Sentinel lasers!',
  },
  {
    id: 3,
    name: 'REACTOR HOLD',
    objective: 'Survive 45s Reactor Hold',
    comms: 'Command: 45 seconds until core purge! Grab the Piercing Railgun in the center and snipe through the horde!',
    surviveSeconds: 45.0,
  },
  {
    id: 4,
    name: 'BOSS: WARDEN PRIME',
    objective: 'Defeat WARDEN PRIME',
    comms: 'Command: WARDEN PRIME deployed! Dodge its shoulder energy waves and hit the glowing chest core for 2.5x crit!',
  },
];

export const NETWORK = {
  ROOM_PREFIX: 'PROTOCOL-ZERO-',
  CODE_CHARS: 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789',
  CODE_LENGTH: 4,
  SNAPSHOT_INTERVAL: 1 / 30,
  INPUT_INTERVAL: 1 / 35,
  MAX_SIM_DT: 0.05,
};
