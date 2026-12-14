export const MAX_PLAYERS = 10;

export const SQUAD_COLORS = [
  '#38bdf8', // Slot 1 - Cyan (Host)
  '#f59e0b', // Slot 2 - Amber
  '#22c55e', // Slot 3 - Emerald
  '#ef4444', // Slot 4 - Crimson
  '#a855f7', // Slot 5 - Violet
  '#ec4899', // Slot 6 - Magenta
  '#14b8a6', // Slot 7 - Teal
  '#eab308', // Slot 8 - Gold
  '#6366f1', // Slot 9 - Indigo
  '#fb923c', // Slot 10 - Tangerine
];

export const PLAYER_SPAWN_OFFSETS = [
  [-10, 17.5],
  [-5, 17.5],
  [0, 17.5],
  [5, 17.5],
  [10, 17.5],
  [-10, 23.5],
  [-5, 23.5],
  [0, 23.5],
  [5, 23.5],
  [10, 23.5],
];

export const ARENA = {
  SIZE: 60,
  HALF: 30,
  WALL_HEIGHT: 9,
  PLATFORM_HEIGHT: 2.6,
};

export const ARENA_MAP_ORDER = [
  'HANGAR_ZERO',
  'REACTOR_FOUNDRY',
  'ARCTIC_OUTPOST',
  'SKYBRIDGE_PLATFORM',
];

export const ARENA_MAPS = {
  HANGAR_ZERO: {
    id: 'HANGAR_ZERO',
    name: 'HANGAR ZERO',
    subtitle: 'Classic Aerospace Facility',
    tag: 'CLASSIC FACILITY',
    accentCss: '#38bdf8',
    skyHex: 0xcbd5e1,
    fogDensity: 0.008,
    crateY: ARENA.PLATFORM_HEIGHT,
    spawns: { host: [-5, 19], client: [5, 19] },
  },
  REACTOR_FOUNDRY: {
    id: 'REACTOR_FOUNDRY',
    name: 'REACTOR FOUNDRY',
    subtitle: 'Smelter Yard & Molten Core Pit',
    tag: 'HAZARD CORE',
    accentCss: '#f59e0b',
    skyHex: 0xd9b38c,
    fogDensity: 0.0085,
    crateY: ARENA.PLATFORM_HEIGHT,
    spawns: { host: [-5, 20], client: [5, 20] },
  },
  ARCTIC_OUTPOST: {
    id: 'ARCTIC_OUTPOST',
    name: 'ARCTIC OUTPOST',
    subtitle: 'Snowy Research Compound',
    tag: 'WIDE SIGHTLINES',
    accentCss: '#60a5fa',
    skyHex: 0xdbeafe,
    fogDensity: 0.0075,
    crateY: 0,
    spawns: { host: [-5, 21], client: [5, 21] },
  },
  SKYBRIDGE_PLATFORM: {
    id: 'SKYBRIDGE_PLATFORM',
    name: 'SKYBRIDGE PLATFORM',
    subtitle: 'High-Altitude Rooftop Helipad',
    tag: 'SNIPER TOWER',
    accentCss: '#22c55e',
    skyHex: 0xbae6fd,
    fogDensity: 0.0065,
    crateY: 2.8,
    spawns: { host: [-5, 20], client: [5, 20] },
  },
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
  DAMAGE_GRACE_DURATION: 0.4,
  DOWNED_DURATION: 15.0,
  REVIVE_DURATION: 2.5,
  REVIVE_RADIUS: 3.5,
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
    backpedalDist: 8.0,
    preferredMinDist: 10.0,
    stopApproachDist: 12.0,
    preferredMaxDist: 16.0,
    minSeparation: 3.5,
    fireCooldownMin: 1.8,
    fireCooldownMax: 2.5,
    telegraphDuration: 0.35,
    boltSpeed: 22.0,
    boltDamage: 8,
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

export const DIFFICULTY_SETTINGS = {
  RECRUIT: {
    id: 'RECRUIT',
    label: 'RECRUIT',
    enemyHpMult: 0.75,
    enemyDamageMult: 0.65,
    fireCooldownMult: 1.35,
    orbSpeedMult: 0.8,
    spawnCountMult: 1.0,
    playerMaxHp: 125,
    clearHeal: 40,
    downedDuration: 15.0,
    summary: 'RECRUIT — 0.75x enemy HP, 0.65x damage, 1.35x slower fire, 125 max HP, +40 HP heal',
  },
  VETERAN: {
    id: 'VETERAN',
    label: 'VETERAN',
    enemyHpMult: 1.0,
    enemyDamageMult: 1.0,
    fireCooldownMult: 1.0,
    orbSpeedMult: 1.0,
    spawnCountMult: 1.0,
    playerMaxHp: 100,
    clearHeal: 25,
    downedDuration: 15.0,
    summary: 'VETERAN — Standard enemy HP, damage & fire rate',
  },
  NIGHTMARE: {
    id: 'NIGHTMARE',
    label: 'NIGHTMARE',
    enemyHpMult: 1.4,
    enemyDamageMult: 1.5,
    fireCooldownMult: 0.75,
    orbSpeedMult: 1.25,
    spawnCountMult: 1.25,
    playerMaxHp: 100,
    clearHeal: 15,
    downedDuration: 10.0,
    summary: 'NIGHTMARE — 1.4x enemy HP, 1.5x damage, +25% spawns, 10s downed timer',
  },
};

export const ECONOMY = {
  STORAGE_KEY: 'protocol_zero_profile_v1',
  STARTING_CR: 500,
  WAVE_CLEAR_CR: 50,
  STORY_CHAPTER_CR: 150,
};

export const OPERATOR_SKINS = {
  STANDARD_ISSUE: {
    id: 'STANDARD_ISSUE',
    name: 'STANDARD ISSUE',
    cost: 0,
    unlockedByDefault: true,
    desc: 'Matte slate armor, cobalt visor, gunmetal rifle.',
    armor: 0x334155,
    trim: 0x1e293b,
    rig: 0x64748b,
    visor: 0x2563eb,
    visorCss: '#2563eb',
    rifleBody: 0x27272a,
    rifleAccent: 0xa8a29e,
  },
  RANGER_OLIVE: {
    id: 'RANGER_OLIVE',
    name: 'RANGER OLIVE',
    cost: 300,
    unlockedByDefault: false,
    desc: 'Military olive-drab armor, tan chest rig, amber visor.',
    armor: 0x4d5d42,
    trim: 0x2f3b28,
    rig: 0xb49a78,
    visor: 0xf59e0b,
    visorCss: '#f59e0b',
    rifleBody: 0x3d4736,
    rifleAccent: 0xb49a78,
  },
  ARCTIC_RECON: {
    id: 'ARCTIC_RECON',
    name: 'ARCTIC RECON',
    cost: 500,
    unlockedByDefault: false,
    desc: 'Off-white snow composite armor, charcoal trim, ice-blue visor.',
    armor: 0xe2e8f0,
    trim: 0x334155,
    rig: 0x94a3b8,
    visor: 0x38bdf8,
    visorCss: '#38bdf8',
    rifleBody: 0xcbd5e1,
    rifleAccent: 0x38bdf8,
  },
  HAZARD_STRIKER: {
    id: 'HAZARD_STRIKER',
    name: 'HAZARD STRIKER',
    cost: 750,
    unlockedByDefault: false,
    desc: 'Safety-amber and dark steel armor, crimson visor.',
    armor: 0xd97706,
    trim: 0x1e293b,
    rig: 0x475569,
    visor: 0xef4444,
    visorCss: '#ef4444',
    rifleBody: 0x1e293b,
    rifleAccent: 0xd97706,
  },
  SHADOW_OPS: {
    id: 'SHADOW_OPS',
    name: 'SHADOW OPS',
    cost: 1000,
    unlockedByDefault: false,
    desc: 'Stealth carbon-black armor, titanium accents, emerald visor.',
    armor: 0x111827,
    trim: 0x090d14,
    rig: 0x64748b,
    visor: 0x22c55e,
    visorCss: '#22c55e',
    rifleBody: 0x18181b,
    rifleAccent: 0x22c55e,
  },
  GOLD_COMMANDER: {
    id: 'GOLD_COMMANDER',
    name: 'GOLD COMMANDER',
    cost: 1500,
    unlockedByDefault: false,
    vipExclusive: true,
    desc: 'VIP Command gold plating, obsidian trim, solar-gold optics.',
    armor: 0xca8a04,
    trim: 0x111827,
    rig: 0x475569,
    visor: 0xfacc15,
    visorCss: '#facc15',
    rifleBody: 0x1c1917,
    rifleAccent: 0xfacc15,
  },
};

export const SHOP_BOOSTERS = {
  RAILGUN_DROP: {
    id: 'RAILGUN_DROP',
    name: 'RAILGUN DROP',
    cost: 150,
    tag: '1-MATCH LOADOUT',
    desc: 'Start your next match armed with a PIERCING RAILGUN.',
    weaponId: 'PIERCING_RAILGUN',
  },
  HEAVY_ARMOR: {
    id: 'HEAVY_ARMOR',
    name: 'HEAVY ARMOR +25 HP',
    cost: 120,
    tag: '1-MATCH BOOSTER',
    desc: 'Adds +25 Bonus Max HP & armor plating for your next match.',
    bonusHp: 25,
  },
  RAPID_DROP: {
    id: 'RAPID_DROP',
    name: 'RAPID RIFLE DROP',
    cost: 100,
    tag: '1-MATCH LOADOUT',
    desc: 'Start your next match armed with an overcharged RAPID RIFLE.',
    weaponId: 'RAPID_RIFLE',
  },
};

export const DAILY_SPIN_KEY = 'pz_lastDailySpin';

export const DAILY_SPIN_REWARDS = [
  { id: 'CR_50', label: '50 CR', shortLabel: '50 CR', type: 'credits', amount: 50, weight: 24, color: '#1e293b', rarity: 'COMMON' },
  { id: 'CR_100', label: '100 CR', shortLabel: '100 CR', type: 'credits', amount: 100, weight: 20, color: '#334155', rarity: 'COMMON' },
  { id: 'CR_150', label: '150 CR', shortLabel: '150 CR', type: 'credits', amount: 150, weight: 14, color: '#2563eb', rarity: 'UNCOMMON' },
  { id: 'BOOSTER_ARMOR', label: 'ARMOR +25 HP', shortLabel: '+25 HP', type: 'booster', boosterId: 'HEAVY_ARMOR', fallbackCr: 250, weight: 10, color: '#16a34a', rarity: 'PERK' },
  { id: 'CR_200', label: '200 CR', shortLabel: '200 CR', type: 'credits', amount: 200, weight: 12, color: '#334155', rarity: 'UNCOMMON' },
  { id: 'BOOSTER_RAILGUN', label: 'RAILGUN DROP', shortLabel: 'RAILGUN', type: 'booster', boosterId: 'RAILGUN_DROP', fallbackCr: 250, weight: 8, color: '#2563eb', rarity: 'PERK' },
  { id: 'CR_300', label: '300 CR', shortLabel: '300 CR', type: 'credits', amount: 300, weight: 8, color: '#16a34a', rarity: 'RARE' },
  { id: 'CR_500', label: '500 CR', shortLabel: '500 CR', type: 'credits', amount: 500, weight: 4, color: '#d97706', rarity: 'JACKPOT' },
];

export const NETWORK = {
  ROOM_PREFIX: 'PROTOCOL-ZERO-',
  CODE_CHARS: 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789',
  CODE_LENGTH: 4,
  SNAPSHOT_INTERVAL: 1 / 20, // 20 Hz batched snapshots (50ms)
  INPUT_INTERVAL: 1 / 20,    // 20 Hz compact client input/state (50ms)
  MAX_SIM_DT: 0.05,
};
