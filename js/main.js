import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';
import {
  ARENA,
  ARENA_MAPS,
  ARENA_MAP_ORDER,
  BARREL,
  CRATE_LIFETIME,
  CRATE_PICKUP_RADIUS,
  CRATE_WEAPON_IDS,
  DIFFICULTY_SETTINGS,
  ECONOMY,
  ENEMY_TYPES,
  NETWORK,
  OPERATOR_SKINS,
  PLAYER,
  SHOP_BOOSTERS,
  STORY_CHAPTERS,
  TERMINAL_MAX_HP,
  WEAPONS,
} from './config.js';
import { audio } from './audio.js';
import { NetworkManager } from './network.js';
import { Arena, STORY_BARREL_SPOTS, STORY_TERMINAL_SPOTS } from './arena.js';
import {
  EffectsPool,
  LobbyOperatorShowcase,
  ReviveBeacon,
  TeammateAvatar,
  WeaponCrate,
  WeaponViewmodel,
  createDataTerminalVisual,
  createEnemyVisual,
  createExplosiveBarrelVisual,
  getSharedAssets,
} from './entities.js';

// ---------- DOM References ----------
const el = {
  canvasContainer: document.getElementById('canvas-container'),
  lobbyOverlay: document.getElementById('lobby-overlay'),
  lobbyTurntableZone: document.getElementById('lobby-turntable-zone'),
  playerName: document.getElementById('player-name'),
  lobbyCrBalance: document.getElementById('lobby-cr-balance'),
  lobbyActiveBoosters: document.getElementById('lobby-active-boosters'),
  btnDiffRecruit: document.getElementById('btn-diff-recruit'),
  btnDiffVeteran: document.getElementById('btn-diff-veteran'),
  btnDiffNightmare: document.getElementById('btn-diff-nightmare'),
  diffSummary: document.getElementById('diff-summary'),
  btnMusicLobby: document.getElementById('btn-music-lobby'),
  btnMusicHud: document.getElementById('btn-music-hud'),
  btnOpenSkins: document.getElementById('btn-open-skins'),
  btnOpenShop: document.getElementById('btn-open-shop'),
  lobbyEquippedSkinName: document.getElementById('lobby-equipped-skin-name'),
  tabModeStory: document.getElementById('tab-mode-story'),
  tabModeHost: document.getElementById('tab-mode-host'),
  tabModeJoin: document.getElementById('tab-mode-join'),
  modeInfoStory: document.getElementById('mode-info-story'),
  modeInfoHost: document.getElementById('mode-info-host'),
  modeInfoJoin: document.getElementById('mode-info-join'),
  btnLobbyPlay: document.getElementById('btn-lobby-play'),
  lobbyPlaySub: document.getElementById('lobby-play-sub'),
  hostRoomBox: document.getElementById('host-room-box'),
  roomCodeDisplay: document.getElementById('room-code-display'),
  btnCopyCode: document.getElementById('btn-copy-code'),
  btnCancelHost: document.getElementById('btn-cancel-host'),
  btnMapPicker: document.getElementById('btn-map-picker'),
  lobbyMapSwatch: document.getElementById('lobby-map-swatch'),
  lobbyMapLabel: document.getElementById('lobby-map-label'),
  mapPickerDrawer: document.getElementById('map-picker-drawer'),
  btnCloseMapPicker: document.getElementById('btn-close-map-picker'),
  mapPickerList: document.getElementById('map-picker-list'),
  rouletteOverlay: document.getElementById('roulette-overlay'),
  rouletteStatus: document.getElementById('roulette-status'),
  rouletteViewport: document.getElementById('roulette-viewport'),
  rouletteTrack: document.getElementById('roulette-track'),
  rouletteSub: document.getElementById('roulette-sub'),
  hostStatus: document.getElementById('host-status'),
  joinCodeInput: document.getElementById('join-code-input'),
  joinStatus: document.getElementById('join-status'),
  lobbyError: document.getElementById('lobby-error'),
  drawerBackdrop: document.getElementById('drawer-backdrop'),
  skinsDrawer: document.getElementById('skins-drawer'),
  btnCloseSkins: document.getElementById('btn-close-skins'),
  skinsList: document.getElementById('skins-list'),
  shopDrawer: document.getElementById('shop-drawer'),
  shopCrBalance: document.getElementById('shop-cr-balance'),
  btnCloseShop: document.getElementById('btn-close-shop'),
  shopFeedback: document.getElementById('shop-feedback'),
  shopSkinsGrid: document.getElementById('shop-skins-grid'),
  shopBoostersGrid: document.getElementById('shop-boosters-grid'),

  pointerOverlay: document.getElementById('pointer-overlay'),
  roleBadge: document.getElementById('role-badge'),
  promptTitle: document.getElementById('prompt-title'),
  promptSubtitle: document.getElementById('prompt-subtitle'),
  btnEngage: document.getElementById('btn-engage'),
  btnMusicPause: document.getElementById('btn-music-pause'),
  btnPauseRestart: document.getElementById('btn-pause-restart'),
  btnPauseQuit: document.getElementById('btn-pause-quit'),
  btnPauseHud: document.getElementById('btn-pause-hud'),

  hud: document.getElementById('hud'),
  damageVignette: document.getElementById('damage-vignette'),
  hudWaveLabel: document.getElementById('hud-wave-label'),
  hudWave: document.getElementById('hud-wave'),
  hudDiffBadge: document.getElementById('hud-diff-badge'),
  hudMapBadge: document.getElementById('hud-map-badge'),
  hudEnemiesLabel: document.getElementById('hud-enemies-label'),
  hudEnemies: document.getElementById('hud-enemies'),
  hudKills: document.getElementById('hud-kills'),
  storyObjectiveBar: document.getElementById('story-objective-bar'),
  storyChapterTitle: document.getElementById('story-chapter-title'),
  storyObjectiveText: document.getElementById('story-objective-text'),
  bossHpBox: document.getElementById('boss-hp-box'),
  bossHpText: document.getElementById('boss-hp-text'),
  bossHpFill: document.getElementById('boss-hp-fill'),
  commsBanner: document.getElementById('comms-banner'),
  commsText: document.getElementById('comms-text'),
  hudBanner: document.getElementById('hud-banner'),
  crosshair: document.getElementById('crosshair'),
  hitMarker: document.getElementById('hit-marker'),
  downedAlert: document.getElementById('downed-alert'),
  downedTimer: document.getElementById('downed-timer'),
  reviveBox: document.getElementById('revive-progress-box'),
  reviveLabel: document.getElementById('revive-label'),
  reviveFill: document.getElementById('revive-bar-fill'),

  teammatePanel: document.getElementById('teammate-panel'),
  tmDot: document.getElementById('tm-dot'),
  tmName: document.getElementById('tm-name'),
  tmStateTag: document.getElementById('tm-state-tag'),
  tmHpFill: document.getElementById('tm-hp-fill'),
  tmHpText: document.getElementById('tm-hp-text'),
  tmKillsText: document.getElementById('tm-kills-text'),

  hudHpText: document.getElementById('hud-hp-text'),
  hudHpFill: document.getElementById('hud-hp-fill'),
  hudDashText: document.getElementById('hud-dash-text'),
  hudDashFill: document.getElementById('hud-dash-fill'),
  hudWeaponName: document.getElementById('hud-weapon-name'),
  hudWeaponTimer: document.getElementById('hud-weapon-timer'),
  hudAmmo: document.getElementById('hud-ammo'),
  hudMag: document.getElementById('hud-mag'),
  hudReloadStatus: document.getElementById('hud-reload-status'),
  hudDisconnect: document.getElementById('hud-disconnect'),
  hudDisconnectMsg: document.getElementById('hud-disconnect-msg'),
  btnBackLobby: document.getElementById('btn-back-lobby'),

  gameoverOverlay: document.getElementById('gameover-overlay'),
  goWave: document.getElementById('go-wave'),
  goDiffBadge: document.getElementById('go-diff-badge'),
  goP1Name: document.getElementById('go-p1-name'),
  goP1Kills: document.getElementById('go-p1-kills'),
  goP2Name: document.getElementById('go-p2-name'),
  goP2Kills: document.getElementById('go-p2-kills'),
  btnPlayAgain: document.getElementById('btn-play-again'),
  goWaitMsg: document.getElementById('go-wait-msg'),

  storyEndOverlay: document.getElementById('story-end-overlay'),
  storyEndBadge: document.getElementById('story-end-badge'),
  storyEndTitle: document.getElementById('story-end-title'),
  storyEndDiff: document.getElementById('story-end-diff'),
  storyEndSub: document.getElementById('story-end-sub'),
  storyStatsGrid: document.getElementById('story-stats-grid'),
  storyTotalTime: document.getElementById('story-total-time'),
  storyTotalKills: document.getElementById('story-total-kills'),
  btnRetryChapter: document.getElementById('btn-retry-chapter'),
  btnStoryMenu: document.getElementById('btn-story-menu'),

  touchControls: document.getElementById('touch-controls'),
  touchLookZone: document.getElementById('touch-look-zone'),
  touchJoystickZone: document.getElementById('touch-joystick-zone'),
  touchJoystick: document.getElementById('touch-joystick'),
  touchJoystickKnob: document.getElementById('touch-joystick-knob'),
  btnTouchDash: document.getElementById('btn-touch-dash'),
  btnTouchReload: document.getElementById('btn-touch-reload'),
  btnTouchJump: document.getElementById('btn-touch-jump'),
  btnTouchFire: document.getElementById('btn-touch-fire'),
};

// ---------- Three.js Core Setup (Strict Hardware Optimization) ----------
const renderer = new THREE.WebGLRenderer({
  antialias: false,
  powerPreference: 'high-performance',
});
renderer.setPixelRatio(1);
renderer.shadowMap.enabled = false;
renderer.setSize(window.innerWidth, window.innerHeight);
el.canvasContainer.appendChild(renderer.domElement);

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 130);
camera.rotation.order = 'YXZ';
scene.add(camera);

const arena = new Arena(scene);
const effects = new EffectsPool(scene);
const reviveBeacon = new ReviveBeacon(scene);
const weaponCrate = new WeaponCrate(scene);
const sharedAssets = getSharedAssets();

// ---------- Persistent Operator Profile, Credits & Skins ----------
let profile = {
  name: 'VANGUARD',
  credits: ECONOMY.STARTING_CR,
  unlockedSkins: ['STANDARD_ISSUE'],
  equippedSkin: 'STANDARD_ISSUE',
  boosters: { RAILGUN_DROP: false, HEAVY_ARMOR: false, RAPID_DROP: false },
};

function loadProfile() {
  try {
    const raw = localStorage.getItem(ECONOMY.STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return;
    if (typeof parsed.name === 'string' && parsed.name.trim()) {
      profile.name = parsed.name.trim().toUpperCase().slice(0, 14);
    }
    if (Number.isFinite(parsed.credits) && parsed.credits >= 0) {
      profile.credits = Math.floor(parsed.credits);
    }
    const unlocked = new Set(['STANDARD_ISSUE']);
    if (Array.isArray(parsed.unlockedSkins)) {
      for (const s of parsed.unlockedSkins) {
        if (OPERATOR_SKINS[s]) unlocked.add(s);
      }
    }
    profile.unlockedSkins = Array.from(unlocked);
    if (parsed.equippedSkin && unlocked.has(parsed.equippedSkin)) {
      profile.equippedSkin = parsed.equippedSkin;
    }
    if (parsed.boosters && typeof parsed.boosters === 'object') {
      for (const key of Object.keys(SHOP_BOOSTERS)) {
        profile.boosters[key] = !!parsed.boosters[key];
      }
    }
  } catch {}
}

function saveProfile() {
  try {
    localStorage.setItem(ECONOMY.STORAGE_KEY, JSON.stringify(profile));
  } catch {}
  syncProfileUI();
}

function syncProfileUI() {
  if (el.lobbyCrBalance) el.lobbyCrBalance.textContent = `${profile.credits}`;
  if (el.shopCrBalance) el.shopCrBalance.textContent = `${profile.credits}`;
  const skin = OPERATOR_SKINS[profile.equippedSkin] || OPERATOR_SKINS.STANDARD_ISSUE;
  if (el.lobbyEquippedSkinName) {
    el.lobbyEquippedSkinName.textContent = skin.name;
    el.lobbyEquippedSkinName.style.borderColor = skin.visorCss;
  }
  if (el.lobbyActiveBoosters) {
    const armed = [];
    if (profile.boosters.HEAVY_ARMOR) armed.push('+25 ARMOR');
    if (profile.boosters.RAILGUN_DROP) armed.push('RAILGUN DROP');
    if (profile.boosters.RAPID_DROP) armed.push('RAPID DROP');
    if (armed.length > 0) {
      el.lobbyActiveBoosters.innerHTML = armed.map((t) => `<span class="booster-chip">${t}</span>`).join('');
      el.lobbyActiveBoosters.classList.remove('hidden');
    } else {
      el.lobbyActiveBoosters.innerHTML = '';
      el.lobbyActiveBoosters.classList.add('hidden');
    }
  }
}

loadProfile();
if (el.playerName) el.playerName.value = profile.name;

const lobbyShowcase = new LobbyOperatorShowcase(scene, profile.equippedSkin);
let viewmodel = new WeaponViewmodel(camera, 0x2563eb, profile.equippedSkin);
viewmodel.root.visible = false;
let teammateAvatar = null;
camera.position.set(0, ARENA.PLATFORM_HEIGHT + 1.54, window.innerWidth < 680 ? 4.85 : 3.95);
camera.lookAt(0, ARENA.PLATFORM_HEIGHT + 1.18, 0);
syncProfileUI();

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(1);
  renderer.setSize(window.innerWidth, window.innerHeight);
});

// ---------- Input State ----------
const isTouchDevice = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
if (isTouchDevice) {
  document.body.classList.add('touch-device');
}

const PITCH_LIMIT = Math.PI / 2.2;
const keys = { w: false, s: false, a: false, d: false };
const localLook = { yaw: 0, pitch: 0 };
let strafeTilt = 0;
let cameraShake = 0;
let mouseDown = false;
let inputSeq = { jump: 0, dash: 0, reload: 0 };
let pointerLocked = false;
const tmpMuzzlePos = new THREE.Vector3();

// Mobile multi-touch state
let joyTouchId = null;
const joyVec = { x: 0, y: 0 };
let lookTouchId = null;
let lookLastX = 0;
let lookLastY = 0;
const fireTouchIds = new Set();
let touchShooting = false;

function isControlActive() {
  return matchPhase === 'playing' && !isPaused && (isTouchDevice || document.pointerLockElement === renderer.domElement);
}

function resetTouchInputs() {
  joyTouchId = null;
  joyVec.x = 0;
  joyVec.y = 0;
  if (el.touchJoystickKnob) {
    el.touchJoystickKnob.style.transform = 'translate(0px, 0px)';
  }
  lookTouchId = null;
  fireTouchIds.clear();
  touchShooting = false;
  el.btnTouchFire?.classList.remove('active');
  el.btnTouchJump?.classList.remove('active');
  el.btnTouchDash?.classList.remove('active');
  el.btnTouchReload?.classList.remove('active');
}

function setTouchOverlayVisible(visible) {
  if (!el.touchControls) return;
  if (isTouchDevice && visible) {
    el.touchControls.classList.remove('hidden');
  } else {
    el.touchControls.classList.add('hidden');
    resetTouchInputs();
  }
}

// ---------- Match & Network State ----------
let gameMode = 'coop'; // 'coop' | 'story'
let lobbyMode = 'story'; // 'story' | 'host' | 'join'
let role = 'host'; // 'host' | 'client'
let localName = 'VANGUARD';
let remoteName = 'ALLY';
let remoteSkinId = 'STANDARD_ISSUE';
let localMatchBoosters = null;
let remoteMatchBoosters = null;
let matchPhase = 'lobby'; // 'lobby' | 'roulette' | 'playing' | 'gameover'
let isPaused = false;
let selectedMapChoice = 'RANDOM'; // 'RANDOM' | mapId
let activeMapId = 'HANGAR_ZERO';
let lobbyParallaxX = 0;
let lobbyParallaxY = 0;
let shopFeedbackTimer = null;
let selectedDifficulty = 'VETERAN';
let activeDifficulty = 'VETERAN';

function getDiff() {
  return DIFFICULTY_SETTINGS[activeDifficulty] || DIFFICULTY_SETTINGS.VETERAN;
}

function applyBadgeElement(node, diffId) {
  if (!node) return;
  const d = DIFFICULTY_SETTINGS[diffId] || DIFFICULTY_SETTINGS.VETERAN;
  node.textContent = `[${d.label}]`;
  node.className = `diff-badge diff-${d.id.toLowerCase()}`;
}

function updateDifficultyBadges(diffId = activeDifficulty) {
  applyBadgeElement(el.hudDiffBadge, diffId);
  applyBadgeElement(el.goDiffBadge, diffId);
  applyBadgeElement(el.storyEndDiff, diffId);
}

function setLobbyDifficulty(diffId) {
  if (!DIFFICULTY_SETTINGS[diffId]) return;
  selectedDifficulty = diffId;
  activeDifficulty = diffId;
  for (const btn of [el.btnDiffRecruit, el.btnDiffVeteran, el.btnDiffNightmare]) {
    btn?.classList.toggle('active', btn.dataset.diff === diffId);
  }
  if (el.diffSummary) {
    el.diffSummary.textContent = DIFFICULTY_SETTINGS[diffId].summary;
  }
  updateDifficultyBadges(diffId);
  audio.setMusicDifficulty(diffId);
}

function updateMusicToggleUI() {
  const enabled = audio.isMusicEnabled();
  const label = enabled ? 'MUSIC: ON' : 'MUSIC: OFF';
  for (const btn of [el.btnMusicLobby, el.btnMusicHud, el.btnMusicPause]) {
    if (!btn) continue;
    btn.textContent = label;
    btn.classList.toggle('muted', !enabled);
  }
}

function configurePauseOverlayUI(initialDeploy = false) {
  updateMusicToggleUI();
  if (gameMode === 'coop') {
    el.roleBadge.textContent = 'TACTICAL MENU — CO-OP LIVE';
    el.roleBadge.className = 'badge badge-amber';
    el.promptTitle.textContent = initialDeploy ? 'DEPLOY TO ARENA' : 'TACTICAL MENU';
    el.promptSubtitle.textContent = initialDeploy
      ? 'Click RESUME to lock cursor and deploy. Match is live!'
      : 'Co-Op match & PeerJS sync remain live in the background.';
    el.btnEngage.textContent = initialDeploy ? 'CLICK TO PLAY' : 'RESUME MATCH';
    el.btnPauseRestart?.classList.toggle('hidden', role !== 'host');
  } else {
    el.roleBadge.textContent = initialDeploy ? 'SOLO CAMPAIGN // STORY MODE' : 'SOLO CAMPAIGN // PAUSED';
    el.roleBadge.className = 'badge';
    el.promptTitle.textContent = initialDeploy ? 'STAGE 1: AMBUSH' : 'PAUSED';
    el.promptSubtitle.textContent = initialDeploy
      ? 'Click RESUME to lock cursor and engage.'
      : 'Simulation frozen — Press RESUME or click canvas to continue.';
    el.btnEngage.textContent = initialDeploy ? 'CLICK TO PLAY' : 'RESUME';
    el.btnPauseRestart?.classList.remove('hidden');
  }
}

function pauseMatch(initialDeploy = false) {
  if (matchPhase !== 'playing') return;
  isPaused = true;
  keys.w = keys.s = keys.a = keys.d = false;
  mouseDown = false;
  resetTouchInputs();
  if (isTouchDevice) setTouchOverlayVisible(false);
  configurePauseOverlayUI(initialDeploy);
  el.pointerOverlay.classList.remove('hidden');
  syncMusicState();
}

function resumeMatch() {
  if (matchPhase !== 'playing') return;
  audio.unlock();
  isPaused = false;
  lastFrameTime = performance.now();
  el.pointerOverlay.classList.add('hidden');
  el.hud.classList.remove('hidden');
  if (isTouchDevice) {
    setTouchOverlayVisible(true);
  } else if (document.pointerLockElement !== renderer.domElement) {
    renderer.domElement.requestPointerLock?.();
  }
  syncMusicState();
}

function handleMusicToggle(e) {
  e?.stopPropagation?.();
  audio.unlock();
  audio.toggleMusicMute();
  updateMusicToggleUI();
}

function syncMusicState(localP = null) {
  audio.setMusicDifficulty(activeDifficulty);
  if (matchPhase === 'lobby') {
    audio.setMusicContext('lobby', false);
    return;
  }
  if (matchPhase === 'gameover') {
    audio.setMusicContext('ended', false);
    return;
  }
  const combatActive = !isPaused && isControlActive();
  if (!combatActive) {
    audio.setMusicContext('paused', false);
    return;
  }
  const activeLocal =
    localP ||
    (gameMode === 'story'
      ? sim.players.host
      : role === 'host'
        ? sim.players.host
        : clientState.players.client);
  const maxHp = activeLocal?.maxHp || getDiff().playerMaxHp;
  const lowHp = !!(activeLocal && activeLocal.hp > 0 && activeLocal.hp < maxHp * 0.3);
  const bossActive = !!(
    gameMode === 'story' &&
    story.chapterIndex === 3 &&
    story.bossId &&
    sim.enemies.has(story.bossId)
  );
  audio.setMusicContext('combat', lowHp || bossActive);
}

function applyPlayerBoosters(p, boosters) {
  if (!p || !boosters) return;
  if (boosters.heavyArmor) {
    p.maxHp += 25;
    p.hp += 25;
  }
  if (boosters.starterWeapon && WEAPONS[boosters.starterWeapon]) {
    const sw = WEAPONS[boosters.starterWeapon];
    p.weaponId = sw.id;
    p.tempWeaponTimer = Math.max(sw.tempDuration, 25.0);
    p.ammo = sw.magSize;
    p.reloading = false;
    p.reloadTimer = 0;
  }
}

function getPendingBoostersSnapshot() {
  return {
    heavyArmor: !!profile.boosters.HEAVY_ARMOR,
    starterWeapon: profile.boosters.RAILGUN_DROP
      ? 'PIERCING_RAILGUN'
      : profile.boosters.RAPID_DROP
        ? 'RAPID_RIFLE'
        : null,
  };
}

function consumeArmedBoosters() {
  const snap = getPendingBoostersSnapshot();
  profile.boosters.HEAVY_ARMOR = false;
  profile.boosters.RAILGUN_DROP = false;
  profile.boosters.RAPID_DROP = false;
  saveProfile();
  return snap;
}

function awardCredits(amount) {
  if (!Number.isFinite(amount) || amount <= 0) return;
  profile.credits += Math.floor(amount);
  saveProfile();
}

function setShopFeedback(msg, isError = false) {
  if (!el.shopFeedback) return;
  if (shopFeedbackTimer) clearTimeout(shopFeedbackTimer);
  el.shopFeedback.textContent = msg;
  el.shopFeedback.classList.toggle('err', isError);
  el.shopFeedback.classList.remove('hidden');
  shopFeedbackTimer = setTimeout(() => {
    el.shopFeedback?.classList.add('hidden');
  }, 2400);
}

function equipSkin(skinId) {
  if (!OPERATOR_SKINS[skinId] || !profile.unlockedSkins.includes(skinId)) return false;
  profile.equippedSkin = skinId;
  lobbyShowcase.setSkin(skinId);
  viewmodel.setSkin(skinId);
  saveProfile();
  renderSkinsDrawer();
  renderShopDrawer();
  audio.playPickup();
  return true;
}

function renderSkinsDrawer() {
  if (!el.skinsList) return;
  el.skinsList.innerHTML = '';
  for (const skin of Object.values(OPERATOR_SKINS)) {
    const owned = profile.unlockedSkins.includes(skin.id);
    const equipped = profile.equippedSkin === skin.id;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `skin-item${equipped ? ' equipped' : ''}${!owned ? ' locked' : ''}`;

    const hexArmor = `#${skin.armor.toString(16).padStart(6, '0')}`;
    const hexTrim = `#${skin.trim.toString(16).padStart(6, '0')}`;
    const hexRifle = `#${skin.rifleAccent.toString(16).padStart(6, '0')}`;
    const statusText = equipped ? 'EQUIPPED' : owned ? 'EQUIP' : `LOCKED · ${skin.cost} CR`;
    const statusCls = equipped ? 'status-equipped' : owned ? 'status-owned' : 'status-locked';

    btn.innerHTML = `
      <div class="skin-item-top">
        <span class="skin-name">${skin.name}</span>
        <span class="skin-status ${statusCls}">${statusText}</span>
      </div>
      <div class="swatch-row">
        <span class="swatch-box" style="background:${hexArmor}"></span>
        <span class="swatch-box" style="background:${hexTrim}"></span>
        <span class="swatch-box" style="background:${skin.visorCss}"></span>
        <span class="swatch-box" style="background:${hexRifle}"></span>
      </div>
      <div class="skin-desc">${skin.desc}</div>
    `;

    btn.addEventListener('click', () => {
      audio.unlock();
      if (owned) {
        equipSkin(skin.id);
      } else {
        openDrawer('shop');
        setShopFeedback(`Unlock ${skin.name} in the Armory Shop for ${skin.cost} CR.`, false);
      }
    });
    el.skinsList.appendChild(btn);
  }
}

function renderShopDrawer() {
  if (!el.shopSkinsGrid || !el.shopBoostersGrid) return;

  el.shopSkinsGrid.innerHTML = '';
  for (const skin of Object.values(OPERATOR_SKINS)) {
    if (skin.unlockedByDefault) continue;
    const owned = profile.unlockedSkins.includes(skin.id);
    const equipped = profile.equippedSkin === skin.id;
    const canAfford = profile.credits >= skin.cost;

    const card = document.createElement('div');
    card.className = 'shop-card';
    const hexArmor = `#${skin.armor.toString(16).padStart(6, '0')}`;

    card.innerHTML = `
      <div class="shop-card-head">
        <span class="shop-card-tag">OPERATOR + RIFLE SKIN</span>
        <span class="shop-card-name">${skin.name}</span>
        <div class="swatch-row">
          <span class="swatch-box" style="background:${hexArmor}"></span>
          <span class="swatch-box" style="background:${skin.visorCss}"></span>
        </div>
        <span class="shop-card-desc">${skin.desc}</span>
      </div>
    `;

    const actionBtn = document.createElement('button');
    actionBtn.type = 'button';
    actionBtn.className = `btn-shop-buy${equipped ? ' equipped' : owned ? ' owned' : ''}`;
    if (equipped) {
      actionBtn.textContent = 'EQUIPPED';
    } else if (owned) {
      actionBtn.textContent = 'EQUIP';
    } else {
      actionBtn.textContent = `BUY · ${skin.cost} CR`;
      if (!canAfford) actionBtn.disabled = true;
    }

    actionBtn.addEventListener('click', () => {
      audio.unlock();
      if (owned) {
        equipSkin(skin.id);
        setShopFeedback(`Equipped ${skin.name}.`);
        return;
      }
      if (profile.credits < skin.cost) {
        audio.playDowned();
        setShopFeedback(`Not enough CR for ${skin.name}!`, true);
        return;
      }
      profile.credits -= skin.cost;
      profile.unlockedSkins.push(skin.id);
      profile.equippedSkin = skin.id;
      lobbyShowcase.setSkin(skin.id);
      viewmodel.setSkin(skin.id);
      saveProfile();
      renderSkinsDrawer();
      renderShopDrawer();
      audio.playRevive();
      setShopFeedback(`Unlocked & Equipped ${skin.name}!`);
    });

    card.appendChild(actionBtn);
    el.shopSkinsGrid.appendChild(card);
  }

  el.shopBoostersGrid.innerHTML = '';
  for (const booster of Object.values(SHOP_BOOSTERS)) {
    const armed = !!profile.boosters[booster.id];
    const canAfford = profile.credits >= booster.cost;

    const card = document.createElement('div');
    card.className = 'shop-card';
    card.innerHTML = `
      <div class="shop-card-head">
        <span class="shop-card-tag">${booster.tag}</span>
        <span class="shop-card-name">${booster.name}</span>
        <span class="shop-card-desc">${booster.desc}</span>
      </div>
    `;

    const actionBtn = document.createElement('button');
    actionBtn.type = 'button';
    actionBtn.className = `btn-shop-buy${armed ? ' owned' : ''}`;
    if (armed) {
      actionBtn.textContent = 'ARMED FOR NEXT MATCH';
      actionBtn.disabled = true;
    } else {
      actionBtn.textContent = `BUY · ${booster.cost} CR`;
      if (!canAfford) actionBtn.disabled = true;
    }

    actionBtn.addEventListener('click', () => {
      audio.unlock();
      if (armed) return;
      if (profile.credits < booster.cost) {
        audio.playDowned();
        setShopFeedback(`Need ${booster.cost} CR for ${booster.name}.`, true);
        return;
      }
      profile.credits -= booster.cost;
      if (booster.weaponId) {
        profile.boosters.RAILGUN_DROP = booster.id === 'RAILGUN_DROP';
        profile.boosters.RAPID_DROP = booster.id === 'RAPID_DROP';
      } else {
        profile.boosters[booster.id] = true;
      }
      saveProfile();
      renderShopDrawer();
      audio.playPickup();
      setShopFeedback(`${booster.name} armed for next match!`);
    });

    card.appendChild(actionBtn);
    el.shopBoostersGrid.appendChild(card);
  }
}

function openDrawer(which) {
  closeDrawers();
  if (which === 'skins') {
    renderSkinsDrawer();
    el.skinsDrawer?.classList.remove('hidden');
  } else if (which === 'shop') {
    renderShopDrawer();
    el.shopDrawer?.classList.remove('hidden');
  } else if (which === 'map') {
    renderMapPickerDrawer();
    el.mapPickerDrawer?.classList.remove('hidden');
  }
  el.drawerBackdrop?.classList.remove('hidden');
}

function closeDrawers() {
  el.skinsDrawer?.classList.add('hidden');
  el.shopDrawer?.classList.add('hidden');
  el.mapPickerDrawer?.classList.add('hidden');
  el.drawerBackdrop?.classList.add('hidden');
}

function syncMapPickerButton() {
  if (!el.lobbyMapLabel || !el.lobbyMapSwatch) return;
  if (selectedMapChoice === 'RANDOM') {
    el.lobbyMapLabel.textContent = 'RANDOM (ROULETTE)';
    el.lobbyMapSwatch.textContent = 'R';
    el.lobbyMapSwatch.className = 'map-picker-swatch swatch-random';
    el.lobbyMapSwatch.style.background = '';
    el.lobbyMapSwatch.style.borderColor = '';
  } else {
    const cfg = ARENA_MAPS[selectedMapChoice] || ARENA_MAPS.HANGAR_ZERO;
    el.lobbyMapLabel.textContent = cfg.name;
    el.lobbyMapSwatch.textContent = cfg.name[0];
    el.lobbyMapSwatch.className = 'map-picker-swatch';
    el.lobbyMapSwatch.style.borderColor = cfg.accentCss;
    el.lobbyMapSwatch.style.color = cfg.accentCss;
  }
}

function renderMapPickerDrawer() {
  if (!el.mapPickerList) return;
  el.mapPickerList.innerHTML = '';

  const options = [
    {
      id: 'RANDOM',
      name: 'RANDOM (ROULETTE)',
      tag: 'DEFAULT',
      desc: 'Spins the 4-sector arena roulette before deployment.',
      accent: '#f59e0b',
    },
    ...ARENA_MAP_ORDER.map((id) => {
      const m = ARENA_MAPS[id];
      return { id: m.id, name: m.name, tag: m.tag, desc: m.subtitle, accent: m.accentCss };
    }),
  ];

  for (const opt of options) {
    const selected = selectedMapChoice === opt.id;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `map-option-card${selected ? ' selected' : ''}`;
    btn.innerHTML = `
      <span class="map-option-bar" style="background:${opt.accent}"></span>
      <div class="map-option-info">
        <div class="map-option-top">
          <span class="map-option-title">${opt.name}</span>
          <span class="map-option-tag">${selected ? 'SELECTED' : opt.tag}</span>
        </div>
        <div class="map-option-desc">${opt.desc}</div>
      </div>
    `;
    btn.addEventListener('click', () => {
      audio.unlock();
      audio.playPickup();
      selectedMapChoice = opt.id;
      syncMapPickerButton();
      closeDrawers();
    });
    el.mapPickerList.appendChild(btn);
  }
}

function setActiveArenaMap(mapId) {
  const cfg = ARENA_MAPS[mapId] || ARENA_MAPS.HANGAR_ZERO;
  activeMapId = cfg.id;
  if (arena.currentMapId !== cfg.id) {
    arena.buildArena(cfg.id);
  }
  if (el.hudMapBadge) {
    el.hudMapBadge.textContent = cfg.name;
    el.hudMapBadge.style.borderColor = cfg.accentCss;
  }
}

const roulette = {
  active: false,
  timer: 0,
  duration: 2.5,
  targetMapId: 'HANGAR_ZERO',
  winnerIndex: 16,
  startX: 0,
  endX: 0,
  centerOffset: 240,
  cardStride: 188,
  lastTickStep: -1,
  lockedPlayed: false,
  isReset: false,
};

function startMapRoulette(targetMapId, isReset = false) {
  const cfg = ARENA_MAPS[targetMapId] || ARENA_MAPS.HANGAR_ZERO;
  const targetIdx = Math.max(0, ARENA_MAP_ORDER.indexOf(cfg.id));

  matchPhase = 'roulette';
  roulette.active = true;
  roulette.timer = 0;
  roulette.targetMapId = cfg.id;
  roulette.isReset = isReset;
  roulette.lastTickStep = -1;
  roulette.lockedPlayed = false;

  if (!isTouchDevice && document.pointerLockElement) document.exitPointerLock();
  setTouchOverlayVisible(false);
  el.pointerOverlay.classList.add('hidden');
  el.gameoverOverlay.classList.add('hidden');
  el.hud.classList.add('hidden');

  // Build 24-card horizontal reel repeating the 4 maps (winner lands at index 16..19)
  const winnerIndex = 16 + targetIdx;
  roulette.winnerIndex = winnerIndex;

  if (el.rouletteTrack) {
    el.rouletteTrack.innerHTML = '';
    for (let i = 0; i < 24; i++) {
      const mCfg = ARENA_MAPS[ARENA_MAP_ORDER[i % ARENA_MAP_ORDER.length]];
      const card = document.createElement('div');
      card.className = 'roulette-card';
      card.dataset.index = String(i);
      card.style.borderTopColor = mCfg.accentCss;
      card.innerHTML = `
        <span class="roulette-card-tag">${mCfg.tag}</span>
        <span class="roulette-card-title">${mCfg.name}</span>
        <span class="roulette-card-sub">${mCfg.subtitle}</span>
      `;
      el.rouletteTrack.appendChild(card);
    }
  }

  if (el.rouletteStatus) {
    el.rouletteStatus.textContent = 'SPINNING SECTOR...';
    el.rouletteStatus.classList.remove('locked');
  }
  if (el.rouletteSub) {
    el.rouletteSub.textContent = isReset ? 'REDEPLOYING — SELECTING NEXT ARENA' : 'HOST-SYNCHRONIZED ARENA GENERATION';
  }
  el.rouletteOverlay?.classList.remove('hidden');

  const vpWidth = el.rouletteViewport?.clientWidth || Math.min(640, window.innerWidth * 0.9);
  roulette.centerOffset = vpWidth * 0.5 - 88;
  roulette.startX = roulette.centerOffset - 1 * roulette.cardStride;
  roulette.endX = roulette.centerOffset - winnerIndex * roulette.cardStride;

  if (el.rouletteTrack) {
    el.rouletteTrack.style.transform = `translate3d(${roulette.startX.toFixed(1)}px, 0, 0)`;
  }
  syncMusicState();
}

function updateMapRoulette(dt) {
  if (!roulette.active) return;
  roulette.timer += dt;

  const spinDur = 1.95;
  const tSpin = Math.min(1, roulette.timer / spinDur);
  const ease = 1 - Math.pow(1 - tSpin, 3);
  const curX = roulette.startX + (roulette.endX - roulette.startX) * ease;

  if (el.rouletteTrack) {
    el.rouletteTrack.style.transform = `translate3d(${curX.toFixed(1)}px, 0, 0)`;
  }

  const step = Math.round((roulette.centerOffset - curX) / roulette.cardStride);
  if (step !== roulette.lastTickStep && tSpin < 1) {
    roulette.lastTickStep = step;
    audio.playRadioBeep(true);
  }

  if (tSpin >= 1 && !roulette.lockedPlayed) {
    roulette.lockedPlayed = true;
    const cfg = ARENA_MAPS[roulette.targetMapId] || ARENA_MAPS.HANGAR_ZERO;
    if (el.rouletteStatus) {
      el.rouletteStatus.textContent = `LOCKED: ${cfg.name}`;
      el.rouletteStatus.classList.add('locked');
    }
    const winCard = el.rouletteTrack?.querySelector(`[data-index="${roulette.winnerIndex}"]`);
    winCard?.classList.add('winner');
    audio.playPickup();
  }

  if (roulette.timer >= roulette.duration) {
    roulette.active = false;
    el.rouletteOverlay?.classList.add('hidden');

    // Build matching 3D arena geometry & AABB colliders before spawning both players
    setActiveArenaMap(roulette.targetMapId);
    resetMatchState();

    const mapName = (ARENA_MAPS[activeMapId] || ARENA_MAPS.HANGAR_ZERO).name;
    if (isTouchDevice) {
      isPaused = false;
      lastFrameTime = performance.now();
      el.pointerOverlay.classList.add('hidden');
      el.hud.classList.remove('hidden');
      setTouchOverlayVisible(true);
      syncMusicState();
    } else {
      el.hud.classList.remove('hidden');
      pauseMatch(true);
      el.promptTitle.textContent = roulette.isReset ? `SECTOR LOCKED: ${mapName}` : `DEPLOY: ${mapName}`;
    }
  }
}

syncMapPickerButton();

function setLobbyMode(mode) {
  if (!['story', 'host', 'join'].includes(mode)) return;
  lobbyMode = mode;
  for (const [m, tab] of [
    ['story', el.tabModeStory],
    ['host', el.tabModeHost],
    ['join', el.tabModeJoin],
  ]) {
    tab?.classList.toggle('active', m === mode);
  }
  el.modeInfoStory?.classList.toggle('hidden', mode !== 'story');
  el.modeInfoHost?.classList.toggle('hidden', mode !== 'host');
  el.modeInfoJoin?.classList.toggle('hidden', mode !== 'join');
  if (el.lobbyPlaySub) {
    el.lobbyPlaySub.textContent =
      mode === 'story'
        ? 'SINGLE PLAYER: STORY MODE'
        : mode === 'host'
          ? 'CREATE 2-PLAYER ROOM'
          : 'CONNECT TO ROOM CODE';
  }
  setLobbyError('');
}

const hostRaycaster = new THREE.Raycaster();
const tmpVec = new THREE.Vector3();
const tmpDir = new THREE.Vector3();
const tmpEuler = new THREE.Euler(0, 0, 0, 'YXZ');

let bannerTimer = 0;
let hitMarkerTimer = 0;
let damageFlashTimer = 0;
let prevLocalHp = PLAYER.MAX_HP;

// Client-only local gun prediction timers for instant 0ms shot audio/viewmodel feel
let clientPredictedFireCd = 0;
let clientReloadElapsed = 0;
let clientPredictedPos = new THREE.Vector3(6, 0, 18);

function createPlayerState(id, name, spawnX, spawnZ) {
  const maxHp = getDiff().playerMaxHp;
  return {
    id,
    name,
    x: spawnX,
    y: 0,
    z: spawnZ,
    vx: 0,
    vy: 0,
    vz: 0,
    yaw: 0,
    pitch: 0,
    grounded: true,
    hp: maxHp,
    maxHp,
    graceTimer: 0,
    downed: false,
    downedTimer: 0,
    reviveProgress: 0,
    dashCooldown: 0,
    dashTimer: 0,
    dashDirX: 0,
    dashDirZ: 0,
    slideVelX: 0,
    slideVelZ: 0,
    weaponId: 'PULSE_RIFLE',
    tempWeaponTimer: 0,
    ammo: WEAPONS.PULSE_RIFLE.magSize,
    reloading: false,
    reloadTimer: 0,
    fireCooldown: 0,
    kills: 0,
    lastJumpSeq: 0,
    lastDashSeq: 0,
    lastReloadSeq: 0,
  };
}

// Host authoritative simulation state
const sim = {
  players: {
    host: createPlayerState('host', 'HOST', -5, 19),
    client: createPlayerState('client', 'CLIENT', 5, 19),
  },
  clientInput: {
    mask: 0,
    ax: 0,
    ay: 0,
    yaw: 0,
    pitch: 0,
    shooting: false,
    jumpSeq: 0,
    dashSeq: 0,
    reloadSeq: 0,
  },
  wave: 1,
  waveState: 'intermission', // 'intermission' | 'active'
  intermissionTimer: 1.8,
  spawnQueue: [],
  spawnTimer: 0,
  nextEnemyId: 1,
  enemies: new Map(), // id -> enemy state + visual
  enemyHitMeshes: [],
  orbs: [],
  crate: {
    active: false,
    x: 0,
    y: ARENA.PLATFORM_HEIGHT,
    z: 0,
    weaponId: 'PLASMA_SHOTGUN',
    timer: 0,
  },
  frameEvents: [],
};

// Client view of remote state (populated by Host snapshots)
const clientState = {
  players: {
    host: createPlayerState('host', 'HOST', -5, 19),
    client: createPlayerState('client', 'CLIENT', 5, 19),
  },
  wave: 1,
  enemiesRemaining: 0,
  enemies: new Map(), // id -> { type, x, y, z, yaw, hp, lockX, lockY, lockZ, locking, visual }
  orbs: [],
  crate: { active: false, x: 0, y: ARENA.PLATFORM_HEIGHT, z: 0, weaponId: 'PLASMA_SHOTGUN' },
};

// Story Mode campaign & comms state
const story = {
  chapterIndex: 0,
  totalTime: 0,
  totalKills: 0,
  chapterKills: 0,
  chapterSpawned: 0,
  spawnTimer: 0,
  heavyTimer: 0,
  crateTimer: 0,
  surviveTimer: 60.0,
  transitionTimer: 0,
  terminals: new Map(), // id -> { id, x, y, z, hp, maxHp, destroyed, visual }
  terminalHitMeshes: [],
  barrels: new Map(), // id -> { id, x, y, z, hp, exploded, visual }
  barrelHitMeshes: [],
  bossId: null,
};

const comms = {
  active: false,
  fullText: '',
  charIndex: 0,
  typeAccum: 0,
  holdTimer: 0,
};

// ---------- Helpers ----------
function showBanner(text, duration = 2.8) {
  el.hudBanner.textContent = text;
  el.hudBanner.classList.remove('hidden');
  bannerTimer = duration;
}

function triggerHitMarker(isCrit = false) {
  hitMarkerTimer = 0.14;
  el.crosshair.classList.add('hit');
  el.hitMarker.classList.add('active');
  el.hitMarker.classList.toggle('crit', isCrit);
  audio.playHitMarker(isCrit);
}

function triggerDamageFlash() {
  damageFlashTimer = 0.22;
  el.damageVignette.classList.add('flash');
  audio.playPlayerHit();
}

function setLobbyError(msg) {
  if (!msg) {
    el.lobbyError.classList.add('hidden');
    el.lobbyError.textContent = '';
  } else {
    el.lobbyError.textContent = msg;
    el.lobbyError.classList.remove('hidden');
  }
}

function rebuildEnemyHitMeshes() {
  sim.enemyHitMeshes.length = 0;
  for (const e of sim.enemies.values()) {
    for (const m of e.visual.hitMeshes) {
      sim.enemyHitMeshes.push(m);
    }
  }
}

function clearAllEnemies(enemyMap) {
  for (const e of enemyMap.values()) {
    scene.remove(e.visual.root);
    if (e.visual.lockLine) {
      scene.remove(e.visual.lockLine);
      e.visual.lockLine.geometry.dispose();
    }
  }
  enemyMap.clear();
}

function clearStoryTerminals() {
  for (const t of story.terminals.values()) {
    scene.remove(t.visual.root);
  }
  story.terminals.clear();
  story.terminalHitMeshes.length = 0;
}

function clearStoryBarrels() {
  for (const b of story.barrels.values()) {
    scene.remove(b.visual.root);
  }
  story.barrels.clear();
  story.barrelHitMeshes.length = 0;
}

function rebuildBarrelHitMeshes() {
  story.barrelHitMeshes.length = 0;
  for (const b of story.barrels.values()) {
    if (!b.exploded) {
      for (const m of b.visual.hitMeshes) story.barrelHitMeshes.push(m);
    }
  }
}

function startRadioComms(text) {
  comms.active = true;
  comms.fullText = text;
  comms.charIndex = 0;
  comms.typeAccum = 0;
  comms.holdTimer = 4.5;
  el.commsText.textContent = '';
  el.commsBanner.classList.remove('hidden');
  audio.playRadioBeep(false);
}

function stopRadioComms() {
  comms.active = false;
  el.commsBanner.classList.add('hidden');
}

function updateRadioComms(dt) {
  if (!comms.active) return;
  if (comms.charIndex < comms.fullText.length) {
    comms.typeAccum += dt * 46;
    const nextIndex = Math.min(comms.fullText.length, Math.floor(comms.typeAccum));
    if (nextIndex > comms.charIndex) {
      if (Math.floor(nextIndex / 4) > Math.floor(comms.charIndex / 4)) {
        audio.playRadioBeep(true);
      }
      comms.charIndex = nextIndex;
      el.commsText.textContent = comms.fullText.slice(0, comms.charIndex);
    }
  } else {
    comms.holdTimer -= dt;
    if (comms.holdTimer <= 0) {
      stopRadioComms();
    }
  }
}

function spawnEnemyVisualInMap(enemyMap, id, type, x, y, z, yaw) {
  const visual = createEnemyVisual(type, id);
  visual.root.position.set(x, y, z);
  visual.root.rotation.y = yaw;
  scene.add(visual.root);
  if (visual.lockLine) {
    scene.add(visual.lockLine);
  }
  return visual;
}

function resetMatchState() {
  clearAllEnemies(sim.enemies);
  clearAllEnemies(clientState.enemies);
  sim.enemyHitMeshes.length = 0;
  sim.orbs.length = 0;
  clientState.orbs.length = 0;
  effects.syncOrbs([]);

  sim.wave = 1;
  sim.waveState = 'intermission';
  sim.intermissionTimer = 1.6;
  sim.spawnQueue.length = 0;
  sim.spawnTimer = 0;
  sim.nextEnemyId = 1;
  sim.crate.active = false;
  sim.frameEvents.length = 0;

  const hName = role === 'host' ? localName : remoteName;
  const cName = role === 'client' ? localName : remoteName;

  const mapCfg = ARENA_MAPS[activeMapId] || ARENA_MAPS.HANGAR_ZERO;
  const hSpawn = mapCfg.spawns.host;
  const cSpawn = mapCfg.spawns.client;

  sim.players.host = createPlayerState('host', hName, hSpawn[0], hSpawn[1]);
  sim.players.client = createPlayerState('client', cName, cSpawn[0], cSpawn[1]);
  if (role === 'host') {
    applyPlayerBoosters(sim.players.host, localMatchBoosters);
    applyPlayerBoosters(sim.players.client, remoteMatchBoosters);
  }
  sim.clientInput = {
    mask: 0,
    ax: 0,
    ay: 0,
    yaw: 0,
    pitch: 0,
    shooting: false,
    jumpSeq: 0,
    dashSeq: 0,
    reloadSeq: 0,
  };

  clientState.players.host = createPlayerState('host', hName, hSpawn[0], hSpawn[1]);
  clientState.players.client = createPlayerState('client', cName, cSpawn[0], cSpawn[1]);
  clientState.wave = 1;
  clientState.enemiesRemaining = 0;
  clientState.crate.active = false;

  localLook.yaw = 0;
  localLook.pitch = 0;
  inputSeq.jump = 0;
  inputSeq.dash = 0;
  inputSeq.reload = 0;
  prevLocalHp = (role === 'host' ? sim.players.host.maxHp : clientState.players.client.maxHp) || getDiff().playerMaxHp;
  updateDifficultyBadges(activeDifficulty);
  audio.resetMusicSequence();
  syncMusicState();

  const mySpawn = role === 'host' ? hSpawn : cSpawn;
  clientPredictedPos.set(mySpawn[0], 0, mySpawn[1]);
  camera.position.set(mySpawn[0], PLAYER.EYE_HEIGHT, mySpawn[1]);

  if (teammateAvatar) {
    const ally = role === 'host' ? sim.players.client : sim.players.host;
    teammateAvatar.setName(ally.name);
    teammateAvatar.snapTo(ally.x, ally.y, ally.z, ally.yaw, ally.pitch);
  }

  matchPhase = 'playing';
  isPaused = false;
  lastFrameTime = performance.now();
  el.gameoverOverlay.classList.add('hidden');
  el.hudDisconnect.classList.add('hidden');
  if (isTouchDevice) {
    el.pointerOverlay.classList.add('hidden');
    el.hud.classList.remove('hidden');
    setTouchOverlayVisible(true);
  }
  showBanner('WAVE 1 INCOMING', 2.2);
}

// ---------- Networking ----------
const net = new NetworkManager({
  onRoomCreated(code) {
    el.roomCodeDisplay.textContent = code;
    el.hostRoomBox.classList.remove('hidden');
    el.hostStatus.textContent = 'Waiting for teammate...';
    if (el.btnLobbyPlay) el.btnLobbyPlay.disabled = false;
    setLobbyError('');
  },

  onConnected(isHostRole) {
    gameMode = 'coop';
    role = isHostRole ? 'host' : 'client';
    if (role === 'host') {
      activeDifficulty = selectedDifficulty;
    }
    localName = (el.playerName.value || 'VANGUARD').trim().toUpperCase().slice(0, 14) || 'VANGUARD';
    profile.name = localName;
    localMatchBoosters = consumeArmedBoosters();
    remoteMatchBoosters = null;
    remoteSkinId = 'STANDARD_ISSUE';

    // Build viewmodel & teammate avatar with equipped skins
    camera.remove(viewmodel.root);
    viewmodel = new WeaponViewmodel(camera, role === 'host' ? 0x2563eb : 0xea580c, profile.equippedSkin);

    if (teammateAvatar) scene.remove(teammateAvatar.root);
    teammateAvatar = new TeammateAvatar(scene, role === 'client', remoteSkinId);

    closeDrawers();
    el.lobbyOverlay.classList.add('hidden');
    el.teammatePanel.classList.remove('hidden');
    el.storyObjectiveBar.classList.add('hidden');
    el.bossHpBox.classList.add('hidden');
    stopRadioComms();
    el.hudWaveLabel.textContent = 'WAVE';
    el.hudEnemiesLabel.textContent = 'HOSTILES';
    el.roleBadge.textContent = role === 'host' ? 'HOST // BLUE UNIT' : 'CLIENT // ORANGE UNIT';
    el.tmDot.style.background = role === 'host' ? 'var(--orange)' : 'var(--cyan)';
    el.tmHpFill.className = `bar-fill ${role === 'host' ? 'fill-orange' : 'fill-cyan'}`;

    if (role === 'host') {
      const targetMap =
        selectedMapChoice === 'RANDOM'
          ? ARENA_MAP_ORDER[Math.floor(Math.random() * ARENA_MAP_ORDER.length)]
          : selectedMapChoice;
      net.sendMatchStart(targetMap, activeDifficulty);
      startMapRoulette(targetMap, false);
    } else {
      matchPhase = 'roulette';
      roulette.active = false;
      el.pointerOverlay.classList.add('hidden');
      el.rouletteOverlay?.classList.remove('hidden');
      if (el.rouletteStatus) {
        el.rouletteStatus.textContent = 'AWAITING HOST MAP...';
        el.rouletteStatus.classList.remove('locked');
      }
      syncMusicState();
    }
  },

  onMessage(msg) {
    if (msg.type === 'hello') {
      remoteName = (msg.name || 'ALLY').trim().toUpperCase().slice(0, 14) || 'ALLY';
      if (msg.skin && OPERATOR_SKINS[msg.skin]) {
        remoteSkinId = msg.skin;
        teammateAvatar?.setSkin(remoteSkinId);
      }
      if (role === 'host') {
        sim.players.client.name = remoteName;
        sim.players.host.name = localName;
        if (msg.boosters && typeof msg.boosters === 'object') {
          remoteMatchBoosters = msg.boosters;
          applyPlayerBoosters(sim.players.client, remoteMatchBoosters);
        }
      } else {
        if (msg.difficulty && DIFFICULTY_SETTINGS[msg.difficulty]) {
          activeDifficulty = msg.difficulty;
          const maxHp = getDiff().playerMaxHp;
          clientState.players.host.maxHp = maxHp;
          clientState.players.client.maxHp = maxHp;
          clientState.players.host.hp = maxHp;
          clientState.players.client.hp = maxHp;
          prevLocalHp = maxHp;
          updateDifficultyBadges(activeDifficulty);
        }
        if (localMatchBoosters?.heavyArmor) {
          clientState.players.client.maxHp += 25;
          clientState.players.client.hp += 25;
          prevLocalHp = clientState.players.client.hp;
        }
        clientState.players.host.name = remoteName;
        clientState.players.client.name = localName;
      }
      if (teammateAvatar) teammateAvatar.setName(remoteName);
      syncMusicState();
      return;
    }

    if (role === 'host' && msg.type === 'input') {
      sim.clientInput.mask = msg.m | 0;
      sim.clientInput.ax = msg.ax || 0;
      sim.clientInput.ay = msg.ay || 0;
      sim.clientInput.yaw = msg.y || 0;
      sim.clientInput.pitch = msg.p || 0;
      sim.clientInput.shooting = !!msg.s;
      sim.clientInput.jumpSeq = msg.j | 0;
      sim.clientInput.dashSeq = msg.d | 0;
      sim.clientInput.reloadSeq = msg.r | 0;
      return;
    }

    if (role === 'client') {
      if (msg.type === 'match_start') {
        if (msg.difficulty && DIFFICULTY_SETTINGS[msg.difficulty]) {
          activeDifficulty = msg.difficulty;
          updateDifficultyBadges(activeDifficulty);
        }
        startMapRoulette(msg.mapId || 'HANGAR_ZERO', !!msg.isReset);
      } else if (msg.type === 'snap') {
        applySnapshotOnClient(msg);
      } else if (msg.type === 'ev') {
        for (const ev of msg.list) handleClientEvent(ev);
      } else if (msg.type === 'reset') {
        if (msg.mapId) setActiveArenaMap(msg.mapId);
        resetMatchState();
        if (!isTouchDevice && !pointerLocked) {
          el.pointerOverlay.classList.remove('hidden');
          el.promptTitle.textContent = 'MISSION RESTARTED';
          el.promptSubtitle.textContent = 'Click below to re-engage.';
        }
      }
    }
  },

  onDisconnected(reason) {
    el.hudDisconnectMsg.textContent = reason || 'Teammate disconnected.';
    el.hudDisconnect.classList.remove('hidden');
    setTouchOverlayVisible(false);
    if (!isTouchDevice && document.pointerLockElement) document.exitPointerLock();
  },

  onError(msg) {
    setLobbyError(msg);
    if (el.btnLobbyPlay) el.btnLobbyPlay.disabled = false;
    el.joinStatus.textContent = '';
  },
});

// ---------- Lobby & UI Events ----------
window.addEventListener(
  'pointerdown',
  () => {
    audio.unlock();
    syncMusicState();
  },
  { once: true }
);

// 360° Showcase Character Turntable Drag + Subtle Parallax
let dragPointerId = null;
let dragLastX = 0;

el.lobbyTurntableZone?.addEventListener('pointerdown', (e) => {
  if (matchPhase !== 'lobby') return;
  audio.unlock();
  dragPointerId = e.pointerId;
  dragLastX = e.clientX;
  el.lobbyTurntableZone.setPointerCapture?.(e.pointerId);
});

el.lobbyTurntableZone?.addEventListener('pointermove', (e) => {
  if (matchPhase !== 'lobby') return;
  if (e.pointerType === 'mouse' && dragPointerId === null) {
    lobbyParallaxX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
    lobbyParallaxY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
  }
  if (dragPointerId !== e.pointerId) return;
  const dx = e.clientX - dragLastX;
  dragLastX = e.clientX;
  lobbyShowcase.rotateBy(dx * 0.012);
});

const stopShowcaseDrag = (e) => {
  if (dragPointerId === e.pointerId) {
    dragPointerId = null;
  }
};
el.lobbyTurntableZone?.addEventListener('pointerup', stopShowcaseDrag);
el.lobbyTurntableZone?.addEventListener('pointercancel', stopShowcaseDrag);

el.playerName?.addEventListener('change', () => {
  profile.name = (el.playerName.value || 'VANGUARD').trim().toUpperCase().slice(0, 14) || 'VANGUARD';
  el.playerName.value = profile.name;
  saveProfile();
});

el.btnOpenSkins?.addEventListener('click', () => {
  audio.unlock();
  openDrawer('skins');
});

el.btnOpenShop?.addEventListener('click', () => {
  audio.unlock();
  openDrawer('shop');
});

el.btnMapPicker?.addEventListener('click', () => {
  audio.unlock();
  openDrawer('map');
});

el.btnCloseSkins?.addEventListener('click', closeDrawers);
el.btnCloseShop?.addEventListener('click', closeDrawers);
el.btnCloseMapPicker?.addEventListener('click', closeDrawers);
el.drawerBackdrop?.addEventListener('click', closeDrawers);

el.btnMusicLobby?.addEventListener('click', handleMusicToggle);
el.btnMusicHud?.addEventListener('click', handleMusicToggle);
el.btnMusicPause?.addEventListener('click', handleMusicToggle);

el.btnPauseHud?.addEventListener('click', (e) => {
  e.stopPropagation();
  audio.unlock();
  if (matchPhase !== 'playing') return;
  if (isPaused) {
    resumeMatch();
  } else {
    if (!isTouchDevice && document.pointerLockElement) document.exitPointerLock();
    pauseMatch(false);
  }
});

for (const btn of [el.btnDiffRecruit, el.btnDiffVeteran, el.btnDiffNightmare]) {
  btn?.addEventListener('click', () => {
    setLobbyDifficulty(btn.dataset.diff);
  });
}

for (const tab of [el.tabModeStory, el.tabModeHost, el.tabModeJoin]) {
  tab?.addEventListener('click', () => {
    setLobbyMode(tab.dataset.mode);
  });
}

el.btnLobbyPlay?.addEventListener('click', () => {
  audio.unlock();
  setLobbyError('');
  closeDrawers();
  localName = (el.playerName.value || 'VANGUARD').trim().toUpperCase().slice(0, 14) || 'VANGUARD';
  profile.name = localName;
  saveProfile();

  if (lobbyMode === 'story') {
    net.destroy();
    activeDifficulty = selectedDifficulty;
    localMatchBoosters = consumeArmedBoosters();
    startStoryCampaign();
    if (!isTouchDevice) {
      renderer.domElement.requestPointerLock?.();
    }
  } else if (lobbyMode === 'host') {
    activeDifficulty = selectedDifficulty;
    if (el.btnLobbyPlay) el.btnLobbyPlay.disabled = true;
    net.hostGame(localName, selectedDifficulty, profile.equippedSkin, getPendingBoostersSnapshot());
  } else if (lobbyMode === 'join') {
    const code = el.joinCodeInput.value.trim().toUpperCase();
    el.joinStatus.textContent = `Connecting to ${code || 'room'}...`;
    if (el.btnLobbyPlay) el.btnLobbyPlay.disabled = true;
    net.joinGame(code, localName, profile.equippedSkin, getPendingBoostersSnapshot());
  }
});

el.btnCancelHost?.addEventListener('click', () => {
  net.destroy();
  el.hostRoomBox?.classList.add('hidden');
  if (el.btnLobbyPlay) el.btnLobbyPlay.disabled = false;
  setLobbyError('');
});

el.btnCopyCode.addEventListener('click', () => {
  const code = el.roomCodeDisplay.textContent;
  if (!code || code === '----') return;
  navigator.clipboard?.writeText(code).catch(() => {});
  el.btnCopyCode.textContent = 'COPIED!';
  setTimeout(() => {
    el.btnCopyCode.textContent = 'COPY';
  }, 1400);
});

el.joinCodeInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') el.btnLobbyPlay?.click();
});

el.btnEngage.addEventListener('click', (e) => {
  e.stopPropagation();
  resumeMatch();
});

el.btnPauseRestart?.addEventListener('click', (e) => {
  e.stopPropagation();
  audio.unlock();
  if (matchPhase !== 'playing') return;
  if (gameMode === 'story') {
    isPaused = false;
    lastFrameTime = performance.now();
    retryCurrentStoryChapter();
    el.pointerOverlay.classList.add('hidden');
    el.hud.classList.remove('hidden');
    if (isTouchDevice) {
      setTouchOverlayVisible(true);
    } else {
      renderer.domElement.requestPointerLock?.();
    }
    syncMusicState();
  } else if (role === 'host') {
    isPaused = false;
    const nextMap =
      selectedMapChoice === 'RANDOM'
        ? ARENA_MAP_ORDER[Math.floor(Math.random() * ARENA_MAP_ORDER.length)]
        : selectedMapChoice;
    net.send({ type: 'match_start', mapId: nextMap, difficulty: activeDifficulty, isReset: true });
    startMapRoulette(nextMap, true);
  }
});

el.btnPauseQuit?.addEventListener('click', (e) => {
  e.stopPropagation();
  returnToMainMenu();
});

el.btnPlayAgain.addEventListener('click', () => {
  if (role !== 'host') return;
  audio.unlock();
  const nextMap =
    selectedMapChoice === 'RANDOM'
      ? ARENA_MAP_ORDER[Math.floor(Math.random() * ARENA_MAP_ORDER.length)]
      : selectedMapChoice;
  net.send({ type: 'match_start', mapId: nextMap, difficulty: activeDifficulty, isReset: true });
  startMapRoulette(nextMap, true);
});

function returnToMainMenu() {
  net.destroy();
  roulette.active = false;
  el.rouletteOverlay?.classList.add('hidden');
  setActiveArenaMap('HANGAR_ZERO');
  if (!isTouchDevice && document.pointerLockElement) document.exitPointerLock();
  setTouchOverlayVisible(false);
  clearAllEnemies(sim.enemies);
  clearAllEnemies(clientState.enemies);
  clearStoryTerminals();
  clearStoryBarrels();
  effects.syncOrbs([]);
  sim.orbs.length = 0;
  clientState.orbs.length = 0;
  sim.crate.active = false;
  clientState.crate.active = false;
  weaponCrate.update(0.016, false, 0, 0, 0, 'PULSE_RIFLE');
  reviveBeacon.update(0.016, false, 0, 0, 0, 0);
  if (teammateAvatar) {
    scene.remove(teammateAvatar.root);
    teammateAvatar = null;
  }

  matchPhase = 'lobby';
  isPaused = false;
  lastFrameTime = performance.now();
  el.hud.classList.add('hidden');
  el.pointerOverlay.classList.add('hidden');
  el.gameoverOverlay.classList.add('hidden');
  el.storyEndOverlay.classList.add('hidden');
  el.hudDisconnect.classList.add('hidden');
  el.bossHpBox.classList.add('hidden');
  el.storyObjectiveBar.classList.add('hidden');
  stopRadioComms();
  el.hostRoomBox.classList.add('hidden');
  el.joinStatus.textContent = '';
  if (el.btnLobbyPlay) el.btnLobbyPlay.disabled = false;
  setLobbyError('');
  closeDrawers();
  lobbyShowcase.resetRotation();
  syncProfileUI();
  el.lobbyOverlay.classList.remove('hidden');
  audio.resetMusicSequence();
  syncMusicState();
}

el.btnBackLobby.addEventListener('click', returnToMainMenu);
el.btnStoryMenu.addEventListener('click', returnToMainMenu);

el.btnRetryChapter.addEventListener('click', () => {
  if (gameMode !== 'story') return;
  audio.unlock();
  retryCurrentStoryChapter();
  if (!isTouchDevice) {
    renderer.domElement.requestPointerLock?.();
  }
});

// ---------- Pointer Lock & Keyboard / Mouse ----------
renderer.domElement.addEventListener('click', () => {
  if (isTouchDevice) return;
  if (matchPhase === 'playing' && document.pointerLockElement !== renderer.domElement) {
    resumeMatch();
  }
});

document.addEventListener('pointerlockchange', () => {
  if (isTouchDevice) return;
  pointerLocked = document.pointerLockElement === renderer.domElement;
  if (matchPhase === 'playing') {
    if (pointerLocked) {
      document.activeElement?.blur?.();
      isPaused = false;
      lastFrameTime = performance.now();
      el.pointerOverlay.classList.add('hidden');
      el.hud.classList.remove('hidden');
    } else {
      pauseMatch(false);
    }
  }
  syncMusicState();
});

window.addEventListener('blur', () => {
  keys.w = keys.s = keys.a = keys.d = false;
  mouseDown = false;
  resetTouchInputs();
  if (matchPhase === 'playing' && !isPaused) {
    pauseMatch(false);
  }
});

window.addEventListener('mousemove', (e) => {
  if (isTouchDevice || isPaused || document.pointerLockElement !== renderer.domElement || matchPhase !== 'playing') return;
  const sens = 0.0022;
  localLook.yaw -= e.movementX * sens;
  localLook.pitch = Math.max(-PITCH_LIMIT, Math.min(PITCH_LIMIT, localLook.pitch - e.movementY * sens));
});

window.addEventListener('mousedown', (e) => {
  if (isTouchDevice || isPaused || e.button !== 0 || document.pointerLockElement !== renderer.domElement || matchPhase !== 'playing') return;
  audio.unlock();
  mouseDown = true;
});

window.addEventListener('mouseup', (e) => {
  if (e.button === 0) mouseDown = false;
});

window.addEventListener('keydown', (e) => {
  if (e.code === 'Escape' && matchPhase === 'lobby') {
    closeDrawers();
    return;
  }
  if ((e.code === 'KeyP' || e.code === 'Escape') && matchPhase === 'playing' && !e.repeat) {
    if (isPaused) {
      resumeMatch();
      return;
    } else if (!isTouchDevice && document.pointerLockElement !== renderer.domElement) {
      pauseMatch(false);
      return;
    }
  }
  if (isTouchDevice || isPaused || matchPhase !== 'playing' || document.pointerLockElement !== renderer.domElement) return;
  if (e.code === 'Space') e.preventDefault();
  if (e.repeat) return;
  switch (e.code) {
    case 'KeyW': keys.w = true; break;
    case 'KeyS': keys.s = true; break;
    case 'KeyA': keys.a = true; break;
    case 'KeyD': keys.d = true; break;
    case 'Space':
      inputSeq.jump++;
      break;
    case 'ShiftLeft':
    case 'ShiftRight':
      inputSeq.dash++;
      break;
    case 'KeyR':
      inputSeq.reload++;
      break;
    case 'KeyM':
      handleMusicToggle();
      break;
  }
});

window.addEventListener('keyup', (e) => {
  switch (e.code) {
    case 'KeyW': keys.w = false; break;
    case 'KeyS': keys.s = false; break;
    case 'KeyA': keys.a = false; break;
    case 'KeyD': keys.d = false; break;
  }
});

// ---------- Mobile Multi-Touch Controls ----------
function updateJoystickFromTouch(clientX, clientY) {
  const rect = el.touchJoystick.getBoundingClientRect();
  const cx = rect.left + rect.width * 0.5;
  const cy = rect.top + rect.height * 0.5;
  const maxR = Math.max(24, rect.width * 0.38);

  let dx = clientX - cx;
  let dy = clientY - cy;
  const dist = Math.hypot(dx, dy);
  if (dist > maxR) {
    dx = (dx / dist) * maxR;
    dy = (dy / dist) * maxR;
  }
  el.touchJoystickKnob.style.transform = `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)`;

  const nx = dx / maxR;
  const ny = -dy / maxR;
  const mag = Math.hypot(nx, ny);
  if (mag < 0.12) {
    joyVec.x = 0;
    joyVec.y = 0;
  } else {
    joyVec.x = nx;
    joyVec.y = ny;
  }
}

el.touchJoystickZone.addEventListener('touchstart', (e) => {
  if (matchPhase !== 'playing') return;
  e.preventDefault();
  audio.unlock();
  if (joyTouchId === null && e.changedTouches.length > 0) {
    const t = e.changedTouches[0];
    joyTouchId = t.identifier;
    updateJoystickFromTouch(t.clientX, t.clientY);
  }
}, { passive: false });

el.touchJoystickZone.addEventListener('touchmove', (e) => {
  if (joyTouchId === null) return;
  for (const t of e.changedTouches) {
    if (t.identifier === joyTouchId) {
      e.preventDefault();
      updateJoystickFromTouch(t.clientX, t.clientY);
      break;
    }
  }
}, { passive: false });

function endJoystickTouch(e) {
  if (joyTouchId === null) return;
  for (const t of e.changedTouches) {
    if (t.identifier === joyTouchId) {
      e.preventDefault();
      joyTouchId = null;
      joyVec.x = 0;
      joyVec.y = 0;
      el.touchJoystickKnob.style.transform = 'translate(0px, 0px)';
      break;
    }
  }
}
el.touchJoystickZone.addEventListener('touchend', endJoystickTouch, { passive: false });
el.touchJoystickZone.addEventListener('touchcancel', endJoystickTouch, { passive: false });

el.touchLookZone.addEventListener('touchstart', (e) => {
  if (matchPhase !== 'playing') return;
  e.preventDefault();
  audio.unlock();
  if (lookTouchId === null && e.changedTouches.length > 0) {
    const t = e.changedTouches[0];
    lookTouchId = t.identifier;
    lookLastX = t.clientX;
    lookLastY = t.clientY;
  }
}, { passive: false });

el.touchLookZone.addEventListener('touchmove', (e) => {
  if (lookTouchId === null || matchPhase !== 'playing') return;
  for (const t of e.changedTouches) {
    if (t.identifier === lookTouchId) {
      e.preventDefault();
      const dx = t.clientX - lookLastX;
      const dy = t.clientY - lookLastY;
      lookLastX = t.clientX;
      lookLastY = t.clientY;
      const touchSens = 0.0044;
      localLook.yaw -= dx * touchSens;
      localLook.pitch = Math.max(-PITCH_LIMIT, Math.min(PITCH_LIMIT, localLook.pitch - dy * touchSens));
      break;
    }
  }
}, { passive: false });

function endLookTouch(e) {
  if (lookTouchId === null) return;
  for (const t of e.changedTouches) {
    if (t.identifier === lookTouchId) {
      e.preventDefault();
      lookTouchId = null;
      break;
    }
  }
}
el.touchLookZone.addEventListener('touchend', endLookTouch, { passive: false });
el.touchLookZone.addEventListener('touchcancel', endLookTouch, { passive: false });

el.btnTouchFire.addEventListener('touchstart', (e) => {
  if (matchPhase !== 'playing') return;
  e.preventDefault();
  e.stopPropagation();
  audio.unlock();
  for (const t of e.changedTouches) fireTouchIds.add(t.identifier);
  touchShooting = fireTouchIds.size > 0;
  el.btnTouchFire.classList.add('active');
}, { passive: false });

function endFireTouch(e) {
  e.preventDefault();
  e.stopPropagation();
  for (const t of e.changedTouches) fireTouchIds.delete(t.identifier);
  touchShooting = fireTouchIds.size > 0;
  if (!touchShooting) el.btnTouchFire.classList.remove('active');
}
el.btnTouchFire.addEventListener('touchend', endFireTouch, { passive: false });
el.btnTouchFire.addEventListener('touchcancel', endFireTouch, { passive: false });

function bindTapActionButton(btn, onTrigger) {
  btn.addEventListener('touchstart', (e) => {
    if (matchPhase !== 'playing') return;
    e.preventDefault();
    e.stopPropagation();
    audio.unlock();
    btn.classList.add('active');
    onTrigger();
  }, { passive: false });
  const release = (e) => {
    e.preventDefault();
    e.stopPropagation();
    btn.classList.remove('active');
  };
  btn.addEventListener('touchend', release, { passive: false });
  btn.addEventListener('touchcancel', release, { passive: false });
}

bindTapActionButton(el.btnTouchJump, () => { inputSeq.jump++; });
bindTapActionButton(el.btnTouchDash, () => { inputSeq.dash++; });
bindTapActionButton(el.btnTouchReload, () => { inputSeq.reload++; });

// ---------- Host Simulation Logic ----------
function getInputMask() {
  if (isTouchDevice) {
    return (
      (joyVec.y > 0.25 ? 1 : 0) |
      (joyVec.y < -0.25 ? 2 : 0) |
      (joyVec.x < -0.25 ? 4 : 0) |
      (joyVec.x > 0.25 ? 8 : 0)
    );
  }
  return (keys.w ? 1 : 0) | (keys.s ? 2 : 0) | (keys.a ? 4 : 0) | (keys.d ? 8 : 0);
}

function buildWaveQueue(wave) {
  const count = Math.max(1, Math.round((4 + wave * 3) * getDiff().spawnCountMult));
  const queue = [];

  if (wave >= 4) {
    const jugCount = 1 + Math.floor((wave - 4) / 2);
    for (let i = 0; i < jugCount; i++) queue.push('juggernaut');
  }

  while (queue.length < count) {
    if (wave >= 2 && Math.random() < Math.min(0.4, 0.22 + wave * 0.03)) {
      queue.push('tripod');
    } else {
      queue.push('stalker');
    }
  }

  // Shuffle queue slightly so heavy units appear dynamically
  for (let i = queue.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = queue[i];
    queue[i] = queue[j];
    queue[j] = tmp;
  }
  return queue;
}

const SPAWN_POINTS = [
  [-24, -24],
  [0, -25],
  [24, -24],
  [-25, 0],
  [25, 0],
  [-24, 24],
  [24, 24],
  [0, 25],
];

function spawnEnemyOnHost(type, fixedPos = null) {
  const cfg = ENEMY_TYPES[type];
  const id = sim.nextEnemyId++;

  let x;
  let z;
  if (fixedPos) {
    x = fixedPos.x;
    z = fixedPos.z;
  } else {
    let best = SPAWN_POINTS[Math.floor(Math.random() * SPAWN_POINTS.length)];
    let bestScore = -1;
    for (const pt of SPAWN_POINTS) {
      const d1 = Math.hypot(pt[0] - sim.players.host.x, pt[1] - sim.players.host.z);
      const d2 =
        gameMode === 'coop'
          ? Math.hypot(pt[0] - sim.players.client.x, pt[1] - sim.players.client.z)
          : d1;
      const score = Math.min(d1, d2) + Math.random() * 6;
      if (score > bestScore) {
        bestScore = score;
        best = pt;
      }
    }
    x = best[0] + (Math.random() - 0.5) * 2.2;
    z = best[1] + (Math.random() - 0.5) * 2.2;
  }

  const diff = getDiff();
  const y = type === 'stalker' ? cfg.hoverHeight : 0;
  const waveScale = gameMode === 'coop' ? (sim.wave - 1) * cfg.hpPerWave : 0;
  const maxHp = Math.round((cfg.baseHp + waveScale) * diff.enemyHpMult);

  const initCd =
    type === 'stalker'
      ? (0.9 + Math.random() * (cfg.fireCooldownMax - 0.9)) * diff.fireCooldownMult
      : (0.5 + Math.random() * 0.5) * diff.fireCooldownMult;

  const visual = spawnEnemyVisualInMap(sim.enemies, id, type, x, y, z, 0);
  sim.enemies.set(id, {
    id,
    type,
    x,
    y,
    z,
    vy: 0,
    yaw: 0,
    hp: maxHp,
    maxHp,
    attackCd: initCd,
    locking: false,
    lockTimer: 0,
    lockX: 0,
    lockY: 0,
    lockZ: 0,
    knockX: 0,
    knockZ: 0,
    flinchTimer: 0,
    telegraphing: false,
    telegraphTimer: 0,
    strafeDir: Math.random() < 0.5 ? -1 : 1,
    strafePhase: Math.random() * Math.PI * 2,
    visual,
  });
  rebuildEnemyHitMeshes();
  return id;
}

function updatePlayerSim(p, input, dt) {
  // Timers
  if (p.graceTimer > 0) p.graceTimer = Math.max(0, p.graceTimer - dt);
  if (p.dashCooldown > 0) p.dashCooldown = Math.max(0, p.dashCooldown - dt);
  if (p.fireCooldown > 0) p.fireCooldown = Math.max(0, p.fireCooldown - dt);

  // Temp weapon expiration
  if (p.weaponId !== 'PULSE_RIFLE') {
    p.tempWeaponTimer -= dt;
    if (p.tempWeaponTimer <= 0) {
      p.weaponId = 'PULSE_RIFLE';
      p.tempWeaponTimer = 0;
      p.ammo = WEAPONS.PULSE_RIFLE.magSize;
      p.reloading = false;
      p.reloadTimer = 0;
    }
  }

  const weapon = WEAPONS[p.weaponId] || WEAPONS.PULSE_RIFLE;

  if (p.downed) {
    p.downedTimer -= dt;
    p.vy -= PLAYER.GRAVITY * dt;
    p.y += p.vy * dt;
    const floorY = arena.getSupportHeight(p.x, p.z, p.y, PLAYER.RADIUS);
    if (p.y <= floorY) {
      p.y = floorY;
      p.vy = 0;
      p.grounded = true;
    }
    p.yaw = input.yaw;
    p.pitch = input.pitch;
    return;
  }

  p.yaw = input.yaw;
  p.pitch = input.pitch;

  // Movement vector from yaw (supports discrete WASD or analog mobile joystick)
  const forwardX = -Math.sin(p.yaw);
  const forwardZ = -Math.cos(p.yaw);
  const rightX = Math.cos(p.yaw);
  const rightZ = -Math.sin(p.yaw);

  let forwardInput = (input.mask & 1 ? 1 : 0) - (input.mask & 2 ? 1 : 0);
  let rightInput = (input.mask & 8 ? 1 : 0) - (input.mask & 4 ? 1 : 0);
  if (input.ax || input.ay) {
    forwardInput = input.ay || 0;
    rightInput = input.ax || 0;
  }

  let moveX = forwardX * forwardInput + rightX * rightInput;
  let moveZ = forwardZ * forwardInput + rightZ * rightInput;
  const rawLen = Math.hypot(moveX, moveZ);
  const moveLen = Math.min(1, Math.hypot(forwardInput, rightInput));
  if (rawLen > 1e-4) {
    moveX = (moveX / rawLen) * moveLen;
    moveZ = (moveZ / rawLen) * moveLen;
  }

  // Sprint / Slide Momentum Trigger (Shift)
  if (input.dashSeq > p.lastDashSeq) {
    p.lastDashSeq = input.dashSeq;
    if (p.dashCooldown <= 0) {
      p.dashCooldown = PLAYER.DASH_COOLDOWN;
      p.dashTimer = 0.24;
      p.dashDirX = moveLen > 0 ? moveX : forwardX;
      p.dashDirZ = moveLen > 0 ? moveZ : forwardZ;
      p.slideVelX = p.dashDirX * PLAYER.DASH_SPEED;
      p.slideVelZ = p.dashDirZ * PLAYER.DASH_SPEED;
      emitEvent({ k: 'dash', who: p.id });
    }
  }

  if (p.dashTimer > 0) {
    p.dashTimer = Math.max(0, p.dashTimer - dt);
  }
  const slideDecay = Math.exp(-dt * 7.2);
  p.slideVelX *= slideDecay;
  p.slideVelZ *= slideDecay;
  if (Math.hypot(p.slideVelX, p.slideVelZ) < 0.25) {
    p.slideVelX = 0;
    p.slideVelZ = 0;
  }

  p.x += (moveX * PLAYER.SPEED + p.slideVelX) * dt;
  p.z += (moveZ * PLAYER.SPEED + p.slideVelZ) * dt;

  // Jump trigger
  if (input.jumpSeq > p.lastJumpSeq) {
    p.lastJumpSeq = input.jumpSeq;
    if (p.grounded) {
      p.vy = PLAYER.JUMP_VELOCITY;
      p.grounded = false;
    }
  }

  // Gravity & Vertical collision
  p.vy -= PLAYER.GRAVITY * dt;
  p.y += p.vy * dt;

  const posTmp = { x: p.x, y: p.y, z: p.z };
  arena.resolveHorizontalCollision(posTmp, PLAYER.RADIUS, PLAYER.BODY_HEIGHT);
  p.x = posTmp.x;
  p.z = posTmp.z;

  const supportY = arena.getSupportHeight(p.x, p.z, p.y, PLAYER.RADIUS);
  if (p.y <= supportY) {
    p.y = supportY;
    p.vy = 0;
    p.grounded = true;
  } else {
    p.grounded = false;
  }

  // Hazard pit check (e.g. Reactor Foundry glowing molten core pit -> 25 damage + edge respawn)
  if (!p.downed && matchPhase === 'playing') {
    const haz = arena.checkHazardZone(p.x, p.y, p.z);
    if (haz && haz.hit) {
      emitEvent({
        k: 'boom',
        x: +p.x.toFixed(2),
        y: 0.45,
        z: +p.z.toFixed(2),
        c: 'orange',
        big: false,
      });
      p.hp = Math.max(0, p.hp - haz.damage);
      if (p.id === role) {
        prevLocalHp = p.hp;
        triggerDamageFlash();
        showBanner(`MOLTEN CORE HAZARD! -${haz.damage} HP`, 1.8);
      }
      if (p.hp <= 0) {
        if (gameMode === 'story') {
          triggerStoryMissionFailed();
          return;
        }
        const diff = getDiff();
        p.downed = true;
        p.downedTimer = diff.downedDuration;
        p.reviveProgress = 0;
        p.reloading = false;
        emitEvent({ k: 'downed', who: p.id });
      }
      p.x = haz.respawnX;
      p.y = haz.respawnY;
      p.z = haz.respawnZ;
      p.vx = 0;
      p.vy = 0;
      p.vz = 0;
      p.grounded = false;
    }
  }

  // Reloading
  if (input.reloadSeq > p.lastReloadSeq) {
    p.lastReloadSeq = input.reloadSeq;
    if (!p.reloading && p.ammo < weapon.magSize) {
      p.reloading = true;
      p.reloadTimer = weapon.reloadTime;
      emitEvent({ k: 'reload', who: p.id, done: false });
    }
  }

  if (p.reloading) {
    p.reloadTimer -= dt;
    if (p.reloadTimer <= 0) {
      p.reloading = false;
      p.reloadTimer = 0;
      p.ammo = weapon.magSize;
      emitEvent({ k: 'reload', who: p.id, done: true });
    }
    return;
  }

  // Auto-reload if empty & trying to shoot
  if (p.ammo <= 0 && input.shooting) {
    p.reloading = true;
    p.reloadTimer = weapon.reloadTime;
    emitEvent({ k: 'reload', who: p.id, done: false });
    return;
  }

  // Firing
  if (input.shooting && p.fireCooldown <= 0 && p.ammo > 0) {
    p.ammo--;
    p.fireCooldown = weapon.fireInterval;
    fireWeaponOnHost(p, weapon);
    if (p.ammo <= 0) {
      p.reloading = true;
      p.reloadTimer = weapon.reloadTime;
      emitEvent({ k: 'reload', who: p.id, done: false });
    }
  }
}

function fireWeaponOnHost(p, weapon) {
  // Ensure enemy, terminal, and barrel transforms are current for exact raycasts
  for (const e of sim.enemies.values()) {
    e.visual.root.updateMatrixWorld(true);
  }
  for (const t of story.terminals.values()) {
    t.visual.root.updateMatrixWorld(true);
  }
  for (const b of story.barrels.values()) {
    if (!b.exploded) b.visual.root.updateMatrixWorld(true);
  }

  const eyeX = p.x;
  const eyeY = p.y + PLAYER.EYE_HEIGHT;
  const eyeZ = p.z;

  // Use actual viewmodel rifle muzzle tip for local shots so glowing laser bolts emerge straight from barrel
  let muzzleStart;
  if (p.id === role && isControlActive()) {
    camera.position.set(p.x, p.y + PLAYER.EYE_HEIGHT, p.z);
    camera.rotation.set(localLook.pitch, localLook.yaw, strafeTilt);
    camera.updateMatrixWorld(true);
    viewmodel.getWorldMuzzlePos(tmpMuzzlePos);
    muzzleStart = { x: tmpMuzzlePos.x, y: tmpMuzzlePos.y, z: tmpMuzzlePos.z };
  } else {
    const rightX = Math.cos(p.yaw);
    const rightZ = -Math.sin(p.yaw);
    const fwdX = -Math.sin(p.yaw);
    const fwdZ = -Math.cos(p.yaw);
    muzzleStart = {
      x: eyeX + rightX * 0.22 + fwdX * 0.45,
      y: eyeY - 0.14,
      z: eyeZ + rightZ * 0.22 + fwdZ * 0.45,
    };
  }

  tmpEuler.set(p.pitch, p.yaw, 0, 'YXZ');

  let anyHit = false;
  let anyCrit = false;

  for (let pellet = 0; pellet < weapon.pellets; pellet++) {
    tmpDir.set(0, 0, -1).applyEuler(tmpEuler);
    if (weapon.spread > 0) {
      tmpDir.x += (Math.random() - 0.5) * weapon.spread;
      tmpDir.y += (Math.random() - 0.5) * weapon.spread;
      tmpDir.z += (Math.random() - 0.5) * weapon.spread;
      tmpDir.normalize();
    }

    tmpVec.set(eyeX, eyeY, eyeZ);
    hostRaycaster.set(tmpVec, tmpDir);
    hostRaycaster.near = 0.05;
    hostRaycaster.far = weapon.range;

    const wallHits = hostRaycaster.intersectObjects(arena.raycastTargets, false);
    const wallDist = wallHits.length > 0 ? wallHits[0].distance : weapon.range;
    let endPoint =
      wallHits.length > 0
        ? wallHits[0].point
        : {
            x: eyeX + tmpDir.x * weapon.range,
            y: eyeY + tmpDir.y * weapon.range,
            z: eyeZ + tmpDir.z * weapon.range,
          };

    const enemyHits = hostRaycaster.intersectObjects(sim.enemyHitMeshes, false);
    const terminalHits =
      gameMode === 'story' && story.terminalHitMeshes.length > 0
        ? hostRaycaster.intersectObjects(story.terminalHitMeshes, false)
        : [];
    const barrelHits =
      gameMode === 'story' && story.barrelHitMeshes.length > 0
        ? hostRaycaster.intersectObjects(story.barrelHitMeshes, false)
        : [];

    if (weapon.piercing) {
      const hitEnemyBest = new Map();
      for (const h of enemyHits) {
        if (h.distance > wallDist) break;
        const eid = h.object.userData.enemyId;
        const isWp = !!h.object.userData.isWeakpoint;
        const prev = hitEnemyBest.get(eid);
        if (!prev || isWp) hitEnemyBest.set(eid, { isWp, point: h.point });
      }
      for (const [eid, info] of hitEnemyBest.entries()) {
        const res = damageEnemyOnHost(eid, weapon.damage, info.isWp, p, info.point, tmpDir.x, tmpDir.z);
        if (res.hit) {
          anyHit = true;
          if (res.crit) anyCrit = true;
        }
      }
      const hitTerminals = new Set();
      for (const h of terminalHits) {
        if (h.distance > wallDist) break;
        const tid = h.object.userData.terminalId;
        if (!hitTerminals.has(tid)) {
          hitTerminals.add(tid);
          if (damageTerminalOnStory(tid, weapon.damage, h.point)) anyHit = true;
        }
      }
      const hitBarrels = new Set();
      for (const h of barrelHits) {
        if (h.distance > wallDist) break;
        const bid = h.object.userData.barrelId;
        if (!hitBarrels.has(bid)) {
          hitBarrels.add(bid);
          if (damageBarrelOnStory(bid, weapon.damage, p, h.point)) anyHit = true;
        }
      }
    } else {
      const eHit = enemyHits.length > 0 && enemyHits[0].distance < wallDist ? enemyHits[0] : null;
      const tHit = terminalHits.length > 0 && terminalHits[0].distance < wallDist ? terminalHits[0] : null;
      const bHit = barrelHits.length > 0 && barrelHits[0].distance < wallDist ? barrelHits[0] : null;

      let closestKind = null;
      let closestHit = null;
      let bestD = wallDist;
      if (eHit && eHit.distance < bestD) { bestD = eHit.distance; closestKind = 'enemy'; closestHit = eHit; }
      if (tHit && tHit.distance < bestD) { bestD = tHit.distance; closestKind = 'terminal'; closestHit = tHit; }
      if (bHit && bHit.distance < bestD) { bestD = bHit.distance; closestKind = 'barrel'; closestHit = bHit; }

      if (closestKind === 'enemy') {
        endPoint = closestHit.point;
        const eid = closestHit.object.userData.enemyId;
        const isWp = !!closestHit.object.userData.isWeakpoint;
        const res = damageEnemyOnHost(eid, weapon.damage, isWp, p, closestHit.point, tmpDir.x, tmpDir.z);
        if (res.hit) {
          anyHit = true;
          if (res.crit) anyCrit = true;
        }
      } else if (closestKind === 'terminal') {
        endPoint = closestHit.point;
        if (damageTerminalOnStory(closestHit.object.userData.terminalId, weapon.damage, closestHit.point)) {
          anyHit = true;
        }
      } else if (closestKind === 'barrel') {
        endPoint = closestHit.point;
        if (damageBarrelOnStory(closestHit.object.userData.barrelId, weapon.damage, p, closestHit.point)) {
          anyHit = true;
        }
      }
    }

    emitEvent({
      k: 'shot',
      who: p.id,
      w: weapon.id,
      sx: +muzzleStart.x.toFixed(2),
      sy: +muzzleStart.y.toFixed(2),
      sz: +muzzleStart.z.toFixed(2),
      ex: +endPoint.x.toFixed(2),
      ey: +endPoint.y.toFixed(2),
      ez: +endPoint.z.toFixed(2),
    });
  }

  if (anyHit) {
    emitEvent({ k: 'hit', who: p.id, crit: anyCrit });
  }
}

function damageBarrelOnStory(bid, damage, attacker, hitPoint) {
  const b = story.barrels.get(bid);
  if (!b || b.exploded) return false;
  b.hp -= damage;
  b.visual.flashTimer = 0.06;
  b.visual.body.material = sharedAssets.flashMat;
  if (hitPoint) {
    effects.spawnExplosion(hitPoint.x, hitPoint.y, hitPoint.z, 'orange', 4, 5);
  }
  if (b.hp <= 0) {
    detonateBarrelOnStory(b, attacker);
  }
  return true;
}

function detonateBarrelOnStory(b, attacker) {
  if (b.exploded) return;
  b.exploded = true;
  scene.remove(b.visual.root);
  rebuildBarrelHitMeshes();

  // Big AoE blast visual + audio + camera shake
  effects.spawnExplosion(b.x, b.y + 0.7, b.z, 'orange', 20, 12);
  effects.spawnExplosion(b.x, b.y + 0.9, b.z, 'cyan', 12, 10);
  effects.spawnExplosion(b.x, b.y + 0.6, b.z, 'red', 10, 9);
  audio.playExplosion(true);
  cameraShake = Math.max(cameraShake, 0.25);

  // AoE damage to nearby enemies
  const enemyIds = Array.from(sim.enemies.keys());
  for (const eid of enemyIds) {
    const e = sim.enemies.get(eid);
    if (!e) continue;
    const dx = e.x - b.x;
    const dy = e.y - b.y;
    const dz = e.z - b.z;
    const dist = Math.hypot(dx, dy, dz);
    if (dist <= BARREL.RADIUS) {
      const falloff = 1 - 0.45 * (dist / BARREL.RADIUS);
      const nx = dist > 0.01 ? dx / dist : 0;
      const nz = dist > 0.01 ? dz / dist : 0;
      damageEnemyOnHost(eid, BARREL.DAMAGE * falloff, false, attacker, { x: e.x, y: e.y + 1, z: e.z }, nx, nz);
    }
  }

  // Chain-detonate nearby barrels
  for (const other of story.barrels.values()) {
    if (!other.exploded) {
      const d = Math.hypot(other.x - b.x, other.y - b.y, other.z - b.z);
      if (d <= 6.2) {
        detonateBarrelOnStory(other, attacker);
      }
    }
  }
}

function damageTerminalOnStory(tid, damage, hitPoint) {
  const t = story.terminals.get(tid);
  if (!t || t.destroyed) return false;

  t.hp -= damage;
  t.visual.flashTimer = 0.065;
  t.visual.base.material = sharedAssets.flashMat;

  if (t.hp <= 0) {
    t.hp = 0;
    t.destroyed = true;
    t.visual.screen.material = sharedAssets.terminalGreenMat;
    t.visual.beacon.material = sharedAssets.terminalGreenMat;
    effects.spawnExplosion(t.x, t.y + 1.5, t.z, 'green', 16, 9);
    effects.spawnExplosion(t.x, t.y + 1.5, t.z, 'cyan', 10, 8);
    audio.playExplosion(false);
    audio.playPickup();
  } else if (hitPoint) {
    effects.spawnExplosion(hitPoint.x, hitPoint.y, hitPoint.z, 'red', 5, 5.5);
  }
  return true;
}

function damageEnemyOnHost(eid, baseDamage, isWeakpoint, attacker, hitPoint, rayDirX = 0, rayDirZ = 0) {
  const e = sim.enemies.get(eid);
  if (!e) return { hit: false, crit: false };

  const hasWeakpoint = e.type === 'juggernaut' || e.type === 'warden';
  const mult = hasWeakpoint && isWeakpoint ? ENEMY_TYPES[e.type].weakpointMultiplier : 1;
  const dmg = baseDamage * mult;
  e.hp -= dmg;

  // Directional hit-flinch & knockback impulse
  e.visual.flashTimer = 0.08;
  e.visual.flashTarget.material = sharedAssets.flashMat;
  e.flinchTimer = 0.12;
  const kbForce = e.type === 'stalker' ? 5.8 : e.type === 'tripod' ? 3.4 : e.type === 'juggernaut' ? 1.5 : 0.7;
  e.knockX += rayDirX * kbForce;
  e.knockZ += rayDirZ * kbForce;

  if (e.hp <= 0) {
    attacker.kills++;
    if (gameMode === 'story') {
      story.chapterKills++;
      story.totalKills++;
    }
    const colorKey = e.type === 'stalker' ? 'red' : e.type === 'tripod' ? 'purple' : e.type === 'warden' ? 'red' : 'orange';
    const isBig = e.type === 'juggernaut' || e.type === 'warden';
    emitEvent({
      k: 'boom',
      x: +e.x.toFixed(2),
      y: +(e.y + (e.type === 'warden' ? 3.0 : 1.2)).toFixed(2),
      z: +e.z.toFixed(2),
      c: colorKey,
      big: isBig,
    });
    scene.remove(e.visual.root);
    if (e.visual.lockLine) {
      scene.remove(e.visual.lockLine);
      e.visual.lockLine.geometry.dispose();
    }
    sim.enemies.delete(eid);
    rebuildEnemyHitMeshes();
  } else if (hitPoint) {
    emitEvent({
      k: 'spark',
      x: +hitPoint.x.toFixed(2),
      y: +hitPoint.y.toFixed(2),
      z: +hitPoint.z.toFixed(2),
      c: mult > 1 ? 'cyan' : 'orange',
    });
  }

  return { hit: true, crit: mult > 1 };
}

function applyDamageToPlayer(p, amount) {
  if (p.downed || matchPhase !== 'playing' || p.graceTimer > 0) return;
  const diff = getDiff();
  const scaledDamage = Math.max(1, Math.round(amount * diff.enemyDamageMult));
  p.graceTimer = PLAYER.DAMAGE_GRACE_DURATION;
  p.hp = Math.max(0, p.hp - scaledDamage);
  if (p.id === role) {
    prevLocalHp = p.hp;
    triggerDamageFlash();
  }
  if (p.hp <= 0) {
    if (gameMode === 'story') {
      triggerStoryMissionFailed();
      return;
    }
    p.downed = true;
    p.downedTimer = diff.downedDuration;
    p.reviveProgress = 0;
    p.reloading = false;
    emitEvent({ k: 'downed', who: p.id });
  }
}

function hasLineOfSight(ax, ay, az, bx, by, bz) {
  tmpVec.set(ax, ay, az);
  tmpDir.set(bx - ax, by - ay, bz - az);
  const dist = tmpDir.length();
  if (dist < 0.01) return true;
  tmpDir.divideScalar(dist);
  hostRaycaster.set(tmpVec, tmpDir);
  hostRaycaster.near = 0.1;
  hostRaycaster.far = dist - 0.3;
  const hits = hostRaycaster.intersectObjects(arena.raycastTargets, false);
  return hits.length === 0;
}

function updateEnemiesOnHost(dt, timeSec) {
  const livingTargets = [];
  if (!sim.players.host.downed) livingTargets.push(sim.players.host);
  if (gameMode === 'coop' && !sim.players.client.downed) livingTargets.push(sim.players.client);
  if (livingTargets.length === 0) return;

  const minSep = ENEMY_TYPES.stalker.minSeparation;
  const enemyList = Array.from(sim.enemies.values());

  for (const e of enemyList) {
    const cfg = ENEMY_TYPES[e.type];

    // Hit flash & directional flinch recovery + knockback decay
    if (e.visual.flashTimer > 0) {
      e.visual.flashTimer -= dt;
      if (e.visual.flashTimer <= 0) {
        e.visual.flashTarget.material = e.visual.baseFlashMat;
      }
    }
    if (e.flinchTimer > 0) {
      e.flinchTimer = Math.max(0, e.flinchTimer - dt);
    }
    e.visual.root.rotation.x = e.flinchTimer > 0 ? 0.18 * (e.flinchTimer / 0.12) : 0;

    if (Math.abs(e.knockX) > 0.02 || Math.abs(e.knockZ) > 0.02) {
      e.x += e.knockX * dt;
      e.z += e.knockZ * dt;
      const kbDecay = Math.exp(-dt * 12);
      e.knockX *= kbDecay;
      e.knockZ *= kbDecay;
    }

    // Boid separation force from all other active enemies (prevents clumping)
    let sepX = 0;
    let sepZ = 0;
    for (const other of enemyList) {
      if (other.id === e.id) continue;
      const sdx = e.x - other.x;
      const sdz = e.z - other.z;
      const distSq = sdx * sdx + sdz * sdz;
      const reqSep = Math.max(minSep, cfg.radius + ENEMY_TYPES[other.type].radius + 1.2);
      if (distSq < reqSep * reqSep) {
        const dist = Math.sqrt(distSq);
        if (dist > 0.001) {
          const strength = (reqSep - dist) / reqSep;
          sepX += (sdx / dist) * strength;
          sepZ += (sdz / dist) * strength;
        } else {
          const ang = (e.id * 1.7) % (Math.PI * 2);
          sepX += Math.cos(ang);
          sepZ += Math.sin(ang);
        }
      }
    }

    // Nearest living player
    let target = livingTargets[0];
    let bestDistSq = (target.x - e.x) ** 2 + (target.z - e.z) ** 2;
    for (let i = 1; i < livingTargets.length; i++) {
      const cand = livingTargets[i];
      const dSq = (cand.x - e.x) ** 2 + (cand.z - e.z) ** 2;
      if (dSq < bestDistSq) {
        bestDistSq = dSq;
        target = cand;
      }
    }

    const dx = target.x - e.x;
    const dz = target.z - e.z;
    const horizDist = Math.max(0.001, Math.hypot(dx, dz));
    const dirX = dx / horizDist;
    const dirZ = dz / horizDist;

    e.yaw = Math.atan2(-dx, -dz);
    e.attackCd = Math.max(0, e.attackCd - dt);

    if (e.type === 'stalker') {
      // Stand-off combat (preferred 10-16, stop approach <= 12, backpedal < 8) + side orbit + separation
      const perpX = -dirZ;
      const perpZ = dirX;
      const targetChestY = target.y + 1.25;
      const los = hasLineOfSight(e.x, e.y, e.z, target.x, targetChestY, target.z);

      let moveX = sepX * 6.5;
      let moveZ = sepZ * 6.5;

      if (horizDist > cfg.stopApproachDist || !los) {
        // Approach until within 12 units (with slight lateral weave)
        const weave = Math.sin(timeSec * 2.2 + e.strafePhase) * 0.35;
        moveX += (dirX + perpX * weave) * cfg.speed;
        moveZ += (dirZ + perpZ * weave) * cfg.speed;
      } else if (horizDist < cfg.backpedalDist) {
        // Actively backpedal away if closer than 8 units + gentle strafe
        moveX += (-dirX * 0.9 + perpX * e.strafeDir * 0.55) * cfg.speed;
        moveZ += (-dirZ * 0.9 + perpZ * e.strafeDir * 0.55) * cfg.speed;
      } else {
        // Inside 8-12+ combat sweet spot: stop closing in, strafe sideways in an orbit
        const orbitOsc = Math.sin(timeSec * 1.1 + e.strafePhase) >= 0 ? e.strafeDir : -e.strafeDir;
        moveX += perpX * orbitOsc * cfg.speed * 0.85;
        moveZ += perpZ * orbitOsc * cfg.speed * 0.85;
      }

      e.x += moveX * dt;
      e.z += moveZ * dt;

      const posTmp = { x: e.x, y: Math.max(0, e.y - 0.8), z: e.z };
      arena.resolveHorizontalCollision(posTmp, cfg.radius, 1.2);
      e.x = posTmp.x;
      e.z = posTmp.z;

      const ground = arena.getSupportHeight(e.x, e.z, Math.max(target.y + 0.5, e.y), cfg.radius);
      const targetHoverY = Math.max(ground, target.y) + cfg.hoverHeight + Math.sin(timeSec * 3.8 + e.id) * 0.24;
      e.y += (targetHoverY - e.y) * Math.min(1, dt * 5);

      // Ranged plasma blaster with 0.35s bright orange/white telegraph
      if (e.telegraphing) {
        e.telegraphTimer -= dt;
        if (e.visual.flashTimer <= 0) {
          e.visual.flashTarget.material = sharedAssets.stalkerTelegraphMat;
          if (e.visual.ringMesh) e.visual.ringMesh.material = sharedAssets.flashMat;
        }
        if (e.telegraphTimer <= 0) {
          e.telegraphing = false;
          if (e.visual.flashTimer <= 0) {
            e.visual.flashTarget.material = e.visual.baseFlashMat;
          }
          if (e.visual.ringMesh) e.visual.ringMesh.material = sharedAssets.stalkerCoreMat;
          e.attackCd =
            (cfg.fireCooldownMin + Math.random() * (cfg.fireCooldownMax - cfg.fireCooldownMin)) *
            getDiff().fireCooldownMult;
          // Fire dodgeable red energy bolt toward player's current position at moment of firing
          spawnEnemyOrb(
            e.x,
            e.y,
            e.z,
            target.x,
            targetChestY,
            target.z,
            cfg.boltSpeed * getDiff().orbSpeedMult,
            cfg.boltDamage,
            'stalker'
          );
        }
      } else {
        if (e.visual.flashTimer <= 0) {
          e.visual.flashTarget.material = e.visual.baseFlashMat;
        }
        if (e.visual.ringMesh) e.visual.ringMesh.material = sharedAssets.stalkerCoreMat;

        if (e.attackCd <= 0 && horizDist <= 28 && los) {
          e.telegraphing = true;
          e.telegraphTimer = cfg.telegraphDuration;
        }
      }

      e.visual.root.position.set(e.x, e.y, e.z);
      e.visual.root.rotation.y = e.yaw;
      const lateralDot = moveX * perpX + moveZ * perpZ;
      const targetBank = Math.max(-0.34, Math.min(0.34, -lateralDot * 0.045));
      e.visual.root.rotation.z += (targetBank - e.visual.root.rotation.z) * Math.min(1, dt * 8);
      if (e.visual.rotorMeshes) {
        for (const r of e.visual.rotorMeshes) r.rotation.z += dt * 18;
      }
    } else if (e.type === 'tripod') {
      const eyeY = e.y + 1.72;
      const muzzleX = e.x - Math.sin(e.yaw) * 1.36;
      const muzzleZ = e.z - Math.cos(e.yaw) * 1.36;
      const targetChestY = target.y + 1.25;
      const los = hasLineOfSight(muzzleX, eyeY, muzzleZ, target.x, targetChestY, target.z);

      if (e.locking) {
        e.lockTimer -= dt;
        e.lockX = target.x;
        e.lockY = targetChestY;
        e.lockZ = target.z;
        if (!los || target.downed) {
          e.locking = false;
        } else if (e.lockTimer <= 0) {
          e.locking = false;
          e.attackCd = cfg.fireCooldown * getDiff().fireCooldownMult;
          spawnEnemyOrb(
            muzzleX,
            eyeY,
            muzzleZ,
            target.x,
            targetChestY,
            target.z,
            cfg.orbSpeed * getDiff().orbSpeedMult,
            cfg.orbDamage,
            'tripod'
          );
        }
      } else {
        // Maintain mid-range distance + separation
        if (horizDist > cfg.preferredMaxDist || !los) {
          e.x += (dirX * cfg.speed + sepX * 3.2) * dt;
          e.z += (dirZ * cfg.speed + sepZ * 3.2) * dt;
        } else if (horizDist < cfg.preferredMinDist) {
          e.x += (-dirX * cfg.speed * 0.7 + sepX * 3.2) * dt;
          e.z += (-dirZ * cfg.speed * 0.7 + sepZ * 3.2) * dt;
        } else {
          e.x += sepX * 3.2 * dt;
          e.z += sepZ * 3.2 * dt;
        }

        const posTmp = { x: e.x, y: e.y, z: e.z };
        arena.resolveHorizontalCollision(posTmp, cfg.radius, cfg.hitHeight);
        e.x = posTmp.x;
        e.z = posTmp.z;

        const floorY = arena.getSupportHeight(e.x, e.z, e.y, cfg.radius);
        e.vy -= PLAYER.GRAVITY * dt;
        e.y += e.vy * dt;
        if (e.y <= floorY) {
          e.y = floorY;
          e.vy = 0;
        }

        if (los && horizDist <= 28 && e.attackCd <= 0) {
          e.locking = true;
          e.lockTimer = cfg.lockDuration;
          e.lockX = target.x;
          e.lockY = targetChestY;
          e.lockZ = target.z;
        }
      }

      e.visual.root.position.set(e.x, e.y, e.z);
      e.visual.root.rotation.y = e.yaw;
      if (e.visual.gyroMesh) {
        e.visual.gyroMesh.rotation.y += dt * 3.6;
      }
      if (e.visual.lockLine) {
        e.visual.lockLine.visible = e.locking;
        if (e.locking) {
          const posAttr = e.visual.lockLine.geometry.attributes.position;
          posAttr.setXYZ(0, muzzleX, eyeY, muzzleZ);
          posAttr.setXYZ(1, e.lockX, e.lockY, e.lockZ);
          posAttr.needsUpdate = true;
        }
      }
    } else {
      // Juggernaut Mech or Warden Prime Boss
      const isBoss = e.type === 'warden';
      e.x += (dirX * cfg.speed + sepX * 2.0) * dt;
      e.z += (dirZ * cfg.speed + sepZ * 2.0) * dt;

      const posTmp = { x: e.x, y: e.y, z: e.z };
      arena.resolveHorizontalCollision(posTmp, cfg.radius, cfg.hitHeight);
      e.x = posTmp.x;
      e.z = posTmp.z;

      const floorY = arena.getSupportHeight(e.x, e.z, e.y, cfg.radius);
      e.vy -= PLAYER.GRAVITY * dt;
      e.y += e.vy * dt;
      if (e.y <= floorY) {
        e.y = floorY;
        e.vy = 0;
      }

      const gunY = e.y + (isBoss ? 6.1 : 1.85);
      const targetY = target.y + 1.25;
      const meleeDist = isBoss ? 3.2 : 2.35;
      const fireRange = isBoss ? 40 : 28;
      if (horizDist <= meleeDist && e.attackCd <= 0) {
        e.attackCd = 1.2 * getDiff().fireCooldownMult;
        applyDamageToPlayer(target, cfg.meleeDamage);
      } else if (isBoss) {
        // Boss shoulder cannons: telegraphed dodgeable energy wave fan
        if (e.telegraphing) {
          e.telegraphTimer -= dt;
          if (e.telegraphTimer <= 0) {
            e.telegraphing = false;
            e.attackCd = cfg.fireCooldown * getDiff().fireCooldownMult;
            const rx = Math.cos(e.yaw);
            const rz = -Math.sin(e.yaw);
            const aimYaw = Math.atan2(-(target.x - e.x), -(target.z - e.z));
            const fanAngles = [-0.34, -0.17, 0, 0.17, 0.34];
            for (const offset of fanAngles) {
              const ang = aimYaw + offset;
              const side = offset <= 0 ? -1 : 1;
              const sx = e.x + rx * side * 2.45;
              const sz = e.z + rz * side * 2.45;
              const tx = sx - Math.sin(ang) * 18;
              const tz = sz - Math.cos(ang) * 18;
              spawnEnemyOrb(
                sx,
                gunY,
                sz,
                tx,
                targetY,
                tz,
                cfg.orbSpeed * getDiff().orbSpeedMult,
                cfg.orbDamage,
                'warden'
              );
            }
          }
        } else if (
          horizDist <= fireRange &&
          e.attackCd <= 0 &&
          hasLineOfSight(e.x, gunY, e.z, target.x, targetY, target.z)
        ) {
          e.telegraphing = true;
          e.telegraphTimer = cfg.telegraphDuration || 0.55;
          audio.playRadioBeep(false);
          effects.spawnExplosion(e.x, gunY, e.z, 'red', 6, 4);
        }
      } else if (
        horizDist <= fireRange &&
        e.attackCd <= 0 &&
        hasLineOfSight(e.x, gunY, e.z, target.x, targetY, target.z)
      ) {
        e.attackCd = cfg.fireCooldown * getDiff().fireCooldownMult;
        spawnEnemyOrb(e.x, gunY, e.z, target.x, targetY, target.z, cfg.orbSpeed * getDiff().orbSpeedMult, cfg.orbDamage, 'jug');
      }

      e.visual.root.position.set(e.x, e.y, e.z);
      e.visual.root.rotation.y = e.yaw;
    }
  }
}

function spawnEnemyOrb(sx, sy, sz, tx, ty, tz, speed, damage, kind) {
  const dx = tx - sx;
  const dy = ty - sy;
  const dz = tz - sz;
  const len = Math.max(0.001, Math.hypot(dx, dy, dz));
  sim.orbs.push({
    x: sx,
    y: sy,
    z: sz,
    vx: (dx / len) * speed,
    vy: (dy / len) * speed,
    vz: (dz / len) * speed,
    damage,
    kind,
    life: 4.0,
  });
  emitEvent({ k: 'enemy_shot' });
}

function updateOrbsOnHost(dt) {
  for (let i = sim.orbs.length - 1; i >= 0; i--) {
    const o = sim.orbs[i];
    o.life -= dt;
    if (o.life <= 0) {
      sim.orbs.splice(i, 1);
      continue;
    }

    const stepX = o.vx * dt;
    const stepY = o.vy * dt;
    const stepZ = o.vz * dt;
    const stepLen = Math.hypot(stepX, stepY, stepZ);

    // Check wall/cover obstruction
    tmpVec.set(o.x, o.y, o.z);
    tmpDir.set(stepX / stepLen, stepY / stepLen, stepZ / stepLen);
    hostRaycaster.set(tmpVec, tmpDir);
    hostRaycaster.near = 0;
    hostRaycaster.far = stepLen + 0.25;
    const hits = hostRaycaster.intersectObjects(arena.raycastTargets, false);
    if (hits.length > 0) {
      const sparkColor =
        o.kind === 'warden' || o.kind === 'stalker'
          ? 'red'
          : o.kind === 'jug'
            ? 'orange'
            : 'purple';
      emitEvent({ k: 'spark', x: +o.x.toFixed(2), y: +o.y.toFixed(2), z: +o.z.toFixed(2), c: sparkColor });
      sim.orbs.splice(i, 1);
      continue;
    }

    o.x += stepX;
    o.y += stepY;
    o.z += stepZ;

    // Check player hit
    let hitPlayer = false;
    const targets = gameMode === 'coop' ? [sim.players.host, sim.players.client] : [sim.players.host];
    for (const p of targets) {
      if (p.downed) continue;
      const horiz = Math.hypot(o.x - p.x, o.z - p.z);
      if (horiz < PLAYER.RADIUS + 0.38 && o.y >= p.y && o.y <= p.y + PLAYER.BODY_HEIGHT) {
        applyDamageToPlayer(p, o.damage);
        emitEvent({ k: 'spark', x: +o.x.toFixed(2), y: +o.y.toFixed(2), z: +o.z.toFixed(2), c: 'red' });
        hitPlayer = true;
        break;
      }
    }
    if (hitPlayer) {
      sim.orbs.splice(i, 1);
    }
  }
}

function updateCoopReviveAndGameOver(dt) {
  const h = sim.players.host;
  const c = sim.players.client;

  if ((h.downed && c.downed) || (h.downed && h.downedTimer <= 0) || (c.downed && c.downedTimer <= 0)) {
    triggerGameOverOnHost();
    return;
  }

  const checkRevive = (downedP, aliveP) => {
    if (!downedP.downed || aliveP.downed) {
      downedP.reviveProgress = 0;
      return;
    }
    const horizDist = Math.hypot(aliveP.x - downedP.x, aliveP.z - downedP.z);
    const vertDist = Math.abs(aliveP.y - downedP.y);
    if (horizDist <= PLAYER.REVIVE_RADIUS && vertDist <= 2.6) {
      downedP.reviveProgress += dt / PLAYER.REVIVE_DURATION;
      if (downedP.reviveProgress >= 1) {
        downedP.downed = false;
        downedP.downedTimer = 0;
        downedP.reviveProgress = 0;
        downedP.hp = Math.round((downedP.maxHp || getDiff().playerMaxHp) * PLAYER.REVIVE_HP_RATIO);
        emitEvent({ k: 'revive', who: downedP.id, name: downedP.name });
      }
    } else {
      downedP.reviveProgress = Math.max(0, downedP.reviveProgress - dt * 0.5);
    }
  };

  checkRevive(h, c);
  checkRevive(c, h);
}

function triggerGameOverOnHost() {
  matchPhase = 'gameover';
  isPaused = false;
  syncMusicState();
  setTouchOverlayVisible(false);
  if (!isTouchDevice && document.pointerLockElement) document.exitPointerLock();
  emitEvent({
    k: 'gameover',
    wave: sim.wave,
    hk: sim.players.host.kills,
    ck: sim.players.client.kills,
    df: activeDifficulty,
  });
  showGameOverModal(sim.wave, sim.players.host.name, sim.players.host.kills, sim.players.client.name, sim.players.client.kills);
}

function spawnCenterWeaponCrate(forcedWeaponId = null) {
  const crateWeapon = forcedWeaponId || CRATE_WEAPON_IDS[Math.floor(Math.random() * CRATE_WEAPON_IDS.length)];
  sim.crate.active = true;
  sim.crate.x = 0;
  sim.crate.y = arena.crateSpawnY ?? ARENA.PLATFORM_HEIGHT;
  sim.crate.z = 0;
  sim.crate.weaponId = crateWeapon;
  sim.crate.timer = CRATE_LIFETIME;
  return crateWeapon;
}

function updateCratePickup(dt) {
  if (!sim.crate.active) return;
  sim.crate.timer -= dt;
  if (sim.crate.timer <= 0) {
    sim.crate.active = false;
    return;
  }
  const players = gameMode === 'coop' ? [sim.players.host, sim.players.client] : [sim.players.host];
  for (const p of players) {
    if (p.downed) continue;
    const d = Math.hypot(p.x - sim.crate.x, p.z - sim.crate.z);
    if (d <= CRATE_PICKUP_RADIUS && Math.abs(p.y - sim.crate.y) <= 2.2) {
      const w = WEAPONS[sim.crate.weaponId];
      p.weaponId = w.id;
      p.tempWeaponTimer = w.tempDuration;
      p.ammo = w.magSize;
      p.reloading = false;
      p.reloadTimer = 0;
      sim.crate.active = false;
      emitEvent({ k: 'pickup', who: p.id, name: p.name, w: w.id });
      break;
    }
  }
}

function updateWavesAndCrateOnHost(dt) {
  updateCratePickup(dt);

  if (sim.waveState === 'intermission') {
    sim.intermissionTimer -= dt;
    if (sim.intermissionTimer <= 0) {
      sim.waveState = 'active';
      sim.spawnQueue = buildWaveQueue(sim.wave);
      sim.spawnTimer = 0;
      emitEvent({ k: 'wave', wave: sim.wave });
    }
    return;
  }

  // Active wave spawning
  if (sim.spawnQueue.length > 0) {
    sim.spawnTimer -= dt;
    if (sim.spawnTimer <= 0) {
      const nextType = sim.spawnQueue.shift();
      spawnEnemyOnHost(nextType);
      sim.spawnTimer = 0.55;
    }
  } else if (sim.enemies.size === 0) {
    // Wave cleared!
    const diff = getDiff();
    for (const p of [sim.players.host, sim.players.client]) {
      if (!p.downed) {
        const maxHp = p.maxHp || diff.playerMaxHp;
        p.hp = Math.min(maxHp, p.hp + diff.clearHeal);
      }
    }
    const crateWeapon = spawnCenterWeaponCrate();

    emitEvent({ k: 'wave_clear', wave: sim.wave, w: crateWeapon, heal: diff.clearHeal });
    sim.wave++;
    sim.waveState = 'intermission';
    sim.intermissionTimer = 4.5;
  }
}

// ---------- Single-Player Story Mode ----------
function startStoryCampaign() {
  gameMode = 'story';
  role = 'host';
  setActiveArenaMap('HANGAR_ZERO');

  camera.remove(viewmodel.root);
  viewmodel = new WeaponViewmodel(camera, 0x2563eb, profile.equippedSkin);
  if (teammateAvatar) {
    scene.remove(teammateAvatar.root);
    teammateAvatar = null;
  }

  story.chapterIndex = 0;
  story.totalTime = 0;
  story.totalKills = 0;

  sim.players.host = createPlayerState('host', localName, 0, 19);
  applyPlayerBoosters(sim.players.host, localMatchBoosters);
  localLook.yaw = 0;
  localLook.pitch = 0;
  inputSeq.jump = 0;
  inputSeq.dash = 0;
  inputSeq.reload = 0;
  prevLocalHp = sim.players.host.maxHp || getDiff().playerMaxHp;
  updateDifficultyBadges(activeDifficulty);
  audio.resetMusicSequence();
  syncMusicState();

  el.lobbyOverlay.classList.add('hidden');
  el.storyEndOverlay.classList.add('hidden');
  el.gameoverOverlay.classList.add('hidden');
  el.teammatePanel.classList.add('hidden');
  el.hudDisconnect.classList.add('hidden');
  el.storyObjectiveBar.classList.remove('hidden');
  el.hudWaveLabel.textContent = 'CHAPTER';
  el.hudEnemiesLabel.textContent = 'HOSTILES';

  el.roleBadge.textContent = 'SOLO CAMPAIGN // STORY MODE';
  el.promptTitle.textContent = 'STAGE 1: AMBUSH';
  el.promptSubtitle.textContent = 'Click anywhere to lock cursor and engage.';
  el.btnEngage.textContent = 'CLICK TO PLAY';
  if (isTouchDevice) {
    isPaused = false;
    lastFrameTime = performance.now();
    el.pointerOverlay.classList.add('hidden');
    el.hud.classList.remove('hidden');
    setTouchOverlayVisible(true);
  } else {
    el.hud.classList.remove('hidden');
    pauseMatch(true);
  }

  initStoryChapter(0);
}

function spawnStoryBarrels(onlyCenter = false) {
  clearStoryBarrels();
  STORY_BARREL_SPOTS.forEach((spot, idx) => {
    if (onlyCenter && !spot.stage1Center) return;
    const bid = idx + 1;
    const visual = createExplosiveBarrelVisual(bid, spot.x, spot.y, spot.z);
    scene.add(visual.root);
    story.barrels.set(bid, {
      id: bid,
      x: spot.x,
      y: spot.y,
      z: spot.z,
      hp: BARREL.HP,
      exploded: false,
      visual,
    });
  });
  rebuildBarrelHitMeshes();
}

function initStoryChapter(index) {
  clearAllEnemies(sim.enemies);
  clearStoryTerminals();
  clearStoryBarrels();
  sim.enemyHitMeshes.length = 0;
  sim.orbs.length = 0;
  effects.syncOrbs([]);
  sim.crate.active = false;
  weaponCrate.update(0.016, false, 0, 0, 0, 'PULSE_RIFLE');
  reviveBeacon.update(0.016, false, 0, 0, 0, 0);

  story.chapterIndex = index;
  story.chapterKills = 0;
  story.chapterSpawned = 0;
  story.spawnTimer = 0.25;
  story.heavyTimer = 10.0;
  story.crateTimer = 15.0;
  story.surviveTimer = STORY_CHAPTERS[index].surviveSeconds || 45.0;
  story.transitionTimer = 0;
  story.bossId = null;

  const ch = STORY_CHAPTERS[index];
  el.storyChapterTitle.textContent = `STAGE ${ch.id} // ${ch.name}`;
  el.bossHpBox.classList.toggle('hidden', index !== 3);

  // Spawn explosive red barrels in every stage
  spawnStoryBarrels(false);

  if (index === 0) {
    // Stage 1: AMBUSH — Immediate action with 8 fast Hover-Stalkers + 2 center barrels
    for (let i = 0; i < 6; i++) {
      spawnEnemyOnHost('stalker');
      story.chapterSpawned++;
    }
    story.spawnTimer = 1.4;
  } else if (index === 1) {
    // Stage 2: OVERRIDE — 3 shielded Data Cores guarded by laser-aiming Sentinel Tripods
    STORY_TERMINAL_SPOTS.forEach((spot, i) => {
      const tid = i + 1;
      const visual = createDataTerminalVisual(tid, spot.x, spot.y, spot.z);
      scene.add(visual.root);
      story.terminals.set(tid, {
        id: tid,
        x: spot.x,
        y: spot.y,
        z: spot.z,
        hp: TERMINAL_MAX_HP,
        maxHp: TERMINAL_MAX_HP,
        destroyed: false,
        visual,
      });
      for (const m of visual.hitMeshes) story.terminalHitMeshes.push(m);
    });
    spawnEnemyOnHost('tripod');
    spawnEnemyOnHost('tripod');
    story.spawnTimer = 2.8;
  } else if (index === 2) {
    // Stage 3: REACTOR HOLD — 45s survival hold + immediate PIERCING RAILGUN crate in center
    spawnCenterWeaponCrate('PIERCING_RAILGUN');
    spawnEnemyOnHost('stalker');
    spawnEnemyOnHost('stalker');
    spawnEnemyOnHost('tripod');
    story.spawnTimer = 1.6;
  } else if (index === 3) {
    // Stage 4: BOSS: WARDEN PRIME
    story.bossId = spawnEnemyOnHost('warden', { x: 0, z: -21 });
    spawnCenterWeaponCrate('RAPID_RIFLE');
  }

  matchPhase = 'playing';
  startRadioComms(ch.comms);
  showBanner(`STAGE ${ch.id}: ${ch.name}`, 2.4);
}

function retryCurrentStoryChapter() {
  isPaused = false;
  lastFrameTime = performance.now();
  sim.players.host = createPlayerState('host', localName, 0, 19);
  localLook.yaw = 0;
  localLook.pitch = 0;
  inputSeq.jump = 0;
  inputSeq.dash = 0;
  inputSeq.reload = 0;
  prevLocalHp = getDiff().playerMaxHp;
  updateDifficultyBadges(activeDifficulty);
  audio.resetMusicSequence();
  syncMusicState();
  el.storyEndOverlay.classList.add('hidden');
  if (isTouchDevice) {
    el.pointerOverlay.classList.add('hidden');
    el.hud.classList.remove('hidden');
    setTouchOverlayVisible(true);
  }
  initStoryChapter(story.chapterIndex);
}

function completeCurrentStoryChapter() {
  const ch = STORY_CHAPTERS[story.chapterIndex];
  clearAllEnemies(sim.enemies);
  clearStoryTerminals();
  clearStoryBarrels();
  sim.enemyHitMeshes.length = 0;
  sim.orbs.length = 0;
  effects.syncOrbs([]);
  sim.crate.active = false;
  el.bossHpBox.classList.add('hidden');

  awardCredits(ECONOMY.STORY_CHAPTER_CR);

  if (story.chapterIndex >= STORY_CHAPTERS.length - 1) {
    triggerStoryMissionComplete();
    return;
  }

  const diff = getDiff();
  const p = sim.players.host;
  const maxHp = p.maxHp || diff.playerMaxHp;
  p.hp = Math.min(maxHp, p.hp + diff.clearHeal);
  audio.playRevive();
  showBanner(`STAGE ${ch.id} COMPLETE! +${diff.clearHeal} HP · +${ECONOMY.STORY_CHAPTER_CR} CR`, 2.8);
  story.transitionTimer = 2.4;
}

function triggerStoryMissionFailed() {
  matchPhase = 'gameover';
  isPaused = false;
  syncMusicState();
  setTouchOverlayVisible(false);
  if (!isTouchDevice && document.pointerLockElement) document.exitPointerLock();
  audio.playDowned();
  stopRadioComms();
  el.bossHpBox.classList.add('hidden');

  const ch = STORY_CHAPTERS[story.chapterIndex];
  el.storyEndBadge.textContent = 'SIGNAL LOST';
  el.storyEndBadge.className = 'badge badge-red';
  el.storyEndTitle.textContent = 'MISSION FAILED';
  el.storyEndSub.textContent = `Fallen in Chapter ${ch.id}: ${ch.name}`;
  el.storyStatsGrid.classList.add('hidden');
  el.btnRetryChapter.classList.remove('hidden');
  updateDifficultyBadges(activeDifficulty);
  el.pointerOverlay.classList.add('hidden');
  el.storyEndOverlay.classList.remove('hidden');
}

function triggerStoryMissionComplete() {
  matchPhase = 'gameover';
  isPaused = false;
  syncMusicState();
  setTouchOverlayVisible(false);
  if (!isTouchDevice && document.pointerLockElement) document.exitPointerLock();
  audio.playRevive();
  stopRadioComms();
  el.bossHpBox.classList.add('hidden');

  const mins = Math.floor(story.totalTime / 60);
  const secs = Math.floor(story.totalTime % 60);
  el.storyTotalTime.textContent = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  el.storyTotalKills.textContent = `${story.totalKills}`;

  el.storyEndBadge.textContent = 'OPERATION COMPLETE';
  el.storyEndBadge.className = 'badge badge-green';
  el.storyEndTitle.textContent = 'MISSION COMPLETE';
  el.storyEndSub.textContent = 'Warden Prime neutralized. Hangar Zero secured.';
  el.storyStatsGrid.classList.remove('hidden');
  el.btnRetryChapter.classList.add('hidden');
  updateDifficultyBadges(activeDifficulty);
  el.pointerOverlay.classList.add('hidden');
  el.storyEndOverlay.classList.remove('hidden');
}

function updateStoryMode(dt) {
  story.totalTime += dt;
  updateCratePickup(dt);

  // Update explosive barrel hit-flash recovery
  for (const b of story.barrels.values()) {
    if (!b.exploded && b.visual.flashTimer > 0) {
      b.visual.flashTimer -= dt;
      if (b.visual.flashTimer <= 0) {
        b.visual.body.material = sharedAssets.barrelRedMat;
      }
    }
  }

  if (story.transitionTimer > 0) {
    story.transitionTimer -= dt;
    if (story.transitionTimer <= 0) {
      initStoryChapter(story.chapterIndex + 1);
    }
    return;
  }

  const chIdx = story.chapterIndex;
  if (chIdx === 0) {
    // Stage 1: AMBUSH — Hover-Stalkers + explosive center barrels
    const diff = getDiff();
    const target = Math.max(1, Math.round(STORY_CHAPTERS[0].targetKills * diff.spawnCountMult));
    const maxActive = Math.round(8 * diff.spawnCountMult);
    if (story.chapterKills >= target) {
      completeCurrentStoryChapter();
      return;
    }
    if (story.chapterSpawned < target && sim.enemies.size < maxActive) {
      story.spawnTimer -= dt;
      if (story.spawnTimer <= 0) {
        spawnEnemyOnHost('stalker');
        story.chapterSpawned++;
        story.spawnTimer = 0.65 / diff.spawnCountMult;
      }
    }
    el.storyObjectiveText.textContent = `Hover-Stalkers Cleared: ${story.chapterKills} / ${target}`;
  } else if (chIdx === 1) {
    // Stage 2: OVERRIDE — 3 shielded Data Cores guarded by Sentinel Tripods
    let destroyedCount = 0;
    for (const t of story.terminals.values()) {
      t.visual.beacon.rotation.y += dt * 2.8;
      if (!t.destroyed) {
        t.visual.screen.rotation.y += dt * 3.2;
        t.visual.screen.rotation.x += dt * 1.4;
      }
      if (t.visual.flashTimer > 0) {
        t.visual.flashTimer -= dt;
        if (t.visual.flashTimer <= 0) {
          t.visual.base.material = sharedAssets.terminalBodyMat;
        }
      }
      if (t.destroyed) destroyedCount++;
    }
    el.storyObjectiveText.textContent = `Data Cores Shattered: ${destroyedCount} / ${story.terminals.size}`;

    if (destroyedCount >= story.terminals.size) {
      completeCurrentStoryChapter();
      return;
    }

    if (sim.enemies.size < Math.round(5 * getDiff().spawnCountMult)) {
      story.spawnTimer -= dt;
      if (story.spawnTimer <= 0) {
        const type = Math.random() < 0.7 ? 'tripod' : 'stalker';
        spawnEnemyOnHost(type);
        story.spawnTimer = 2.6 / getDiff().spawnCountMult;
      }
    }
  } else if (chIdx === 2) {
    // Stage 3: REACTOR HOLD — 45s survival hold with PIERCING RAILGUN crate
    story.surviveTimer = Math.max(0, story.surviveTimer - dt);
    el.storyObjectiveText.textContent = `Reactor Hold Countdown: ${story.surviveTimer.toFixed(1)}s`;

    if (story.surviveTimer <= 0) {
      completeCurrentStoryChapter();
      return;
    }

    const maxHoldEnemies = Math.round(7 * getDiff().spawnCountMult);
    if (sim.enemies.size < maxHoldEnemies) {
      story.spawnTimer -= dt;
      if (story.spawnTimer <= 0) {
        const roll = Math.random();
        const type = roll < 0.6 ? 'stalker' : 'tripod';
        spawnEnemyOnHost(type);
        story.spawnTimer = 1.45 / getDiff().spawnCountMult;
      }
    }
    story.heavyTimer -= dt;
    if (story.heavyTimer <= 0 && sim.enemies.size < maxHoldEnemies) {
      spawnEnemyOnHost('juggernaut');
      story.heavyTimer = 14.0 / getDiff().spawnCountMult;
    }

    if (!sim.crate.active) {
      story.crateTimer -= dt;
      if (story.crateTimer <= 0) {
        spawnCenterWeaponCrate('PIERCING_RAILGUN');
        showBanner('PIERCING RAILGUN CRATE READY IN CENTER!', 2.2);
        story.crateTimer = 15.0;
      }
    }
  } else if (chIdx === 3) {
    // Stage 4: BOSS: WARDEN PRIME
    const boss = story.bossId ? sim.enemies.get(story.bossId) : null;
    if (!boss) {
      el.bossHpBox.classList.add('hidden');
      completeCurrentStoryChapter();
      return;
    }
    const bossPct = Math.max(0, Math.min(100, (boss.hp / boss.maxHp) * 100));
    el.bossHpFill.style.width = `${bossPct}%`;
    el.bossHpText.textContent = `${Math.max(0, Math.ceil(boss.hp))} / ${boss.maxHp}`;
    el.storyObjectiveText.textContent = 'Defeat WARDEN PRIME — Aim for Glowing Chest Core (2.5x CRIT)';

    if (sim.enemies.size < 3) {
      story.spawnTimer -= dt;
      if (story.spawnTimer <= 0) {
        spawnEnemyOnHost('stalker');
        story.spawnTimer = 8.5;
      }
    }
    if (!sim.crate.active) {
      story.crateTimer -= dt;
      if (story.crateTimer <= 0) {
        spawnCenterWeaponCrate();
        showBanner('WEAPON CRATE DROPPED IN CENTER!', 2.2);
        story.crateTimer = 18.0;
      }
    }
  }
}

function emitEvent(ev) {
  if (gameMode === 'coop') {
    sim.frameEvents.push(ev);
  }
  handleLocalEvent(ev);
}

function handleClientEvent(ev) {
  if (ev.k === 'gameover') {
    if (ev.df && DIFFICULTY_SETTINGS[ev.df]) {
      activeDifficulty = ev.df;
    }
    matchPhase = 'gameover';
    isPaused = false;
    syncMusicState();
    setTouchOverlayVisible(false);
    if (!isTouchDevice && document.pointerLockElement) document.exitPointerLock();
    showGameOverModal(
      ev.wave,
      clientState.players.host.name,
      ev.hk,
      clientState.players.client.name,
      ev.ck
    );
    return;
  }
  handleLocalEvent(ev);
}

function handleLocalEvent(ev) {
  switch (ev.k) {
    case 'shot': {
      effects.spawnTracer({ x: ev.sx, y: ev.sy, z: ev.sz }, { x: ev.ex, y: ev.ey, z: ev.ez }, ev.w);
      if (ev.who === role) {
        // Host plays own shot here; Client already predicted shot audio/viewmodel if pointer locked
        if (role === 'host') {
          const weapon = WEAPONS[ev.w] || WEAPONS.PULSE_RIFLE;
          viewmodel.triggerShot(weapon.color);
          audio.playShot(ev.w, 1.0);
        }
      } else {
        audio.playShot(ev.w, 0.55);
      }
      break;
    }
    case 'hit': {
      if (ev.who === role) {
        triggerHitMarker(ev.crit);
      }
      break;
    }
    case 'dash': {
      audio.playDash();
      break;
    }
    case 'reload': {
      if (ev.who === role) audio.playReload(ev.done);
      break;
    }
    case 'boom': {
      // Bright orange + cyan particle bursts on enemy explosion
      effects.spawnExplosion(ev.x, ev.y, ev.z, 'orange', ev.big ? 16 : 9, ev.big ? 12 : 9);
      effects.spawnExplosion(ev.x, ev.y, ev.z, 'cyan', ev.big ? 12 : 7, ev.big ? 10 : 8);
      audio.playExplosion(ev.big);
      break;
    }
    case 'spark': {
      effects.spawnExplosion(ev.x, ev.y, ev.z, ev.c, 4, 5.5);
      break;
    }
    case 'enemy_shot': {
      audio.playEnemyShot();
      break;
    }
    case 'downed': {
      audio.playDowned();
      const whoName = ev.who === role ? 'YOU ARE DOWNED!' : `${remoteName} IS DOWNED!`;
      showBanner(whoName, 3.0);
      break;
    }
    case 'revive': {
      audio.playRevive();
      showBanner(`${ev.name} REVIVED!`, 2.4);
      break;
    }
    case 'pickup': {
      audio.playPickup();
      const wName = WEAPONS[ev.w]?.name || ev.w;
      showBanner(`${ev.name} EQUIPPED ${wName}!`, 2.6);
      break;
    }
    case 'wave': {
      showBanner(`WAVE ${ev.wave} INCOMING`, 2.4);
      break;
    }
    case 'wave_clear': {
      audio.playPickup();
      awardCredits(ECONOMY.WAVE_CLEAR_CR);
      const healAmt = ev.heal || getDiff().clearHeal;
      showBanner(`WAVE ${ev.wave} CLEARED! +${healAmt} HP · +${ECONOMY.WAVE_CLEAR_CR} CR — WEAPON CRATE IN CENTER!`, 3.6);
      break;
    }
  }
}

// ---------- Snapshot Serialization & Client Interpolation ----------
function packPlayer(p) {
  return [
    +p.x.toFixed(2),
    +p.y.toFixed(2),
    +p.z.toFixed(2),
    +p.yaw.toFixed(3),
    +p.pitch.toFixed(3),
    Math.round(p.hp),
    p.downed ? 1 : 0,
    +p.downedTimer.toFixed(1),
    +p.reviveProgress.toFixed(2),
    +p.dashCooldown.toFixed(2),
    p.weaponId,
    +p.tempWeaponTimer.toFixed(1),
    p.ammo,
    p.reloading ? 1 : 0,
    p.kills,
  ];
}

function unpackPlayer(target, arr) {
  target.x = arr[0];
  target.y = arr[1];
  target.z = arr[2];
  target.yaw = arr[3];
  target.pitch = arr[4];
  target.hp = arr[5];
  target.downed = !!arr[6];
  target.downedTimer = arr[7];
  target.reviveProgress = arr[8];
  target.dashCooldown = arr[9];
  target.weaponId = arr[10];
  target.tempWeaponTimer = arr[11];
  target.ammo = arr[12];
  target.reloading = !!arr[13];
  target.kills = arr[14];
}

function sendSnapshotFromHost() {
  const enemiesArr = [];
  for (const e of sim.enemies.values()) {
    enemiesArr.push([
      e.id,
      e.type === 'stalker' ? 0 : e.type === 'tripod' ? 1 : 2,
      +e.x.toFixed(2),
      +e.y.toFixed(2),
      +e.z.toFixed(2),
      +e.yaw.toFixed(2),
      (e.locking || e.telegraphing) ? 1 : 0,
      +e.lockX.toFixed(2),
      +e.lockY.toFixed(2),
      +e.lockZ.toFixed(2),
    ]);
  }

  const orbsArr = sim.orbs.map((o) => [
    +o.x.toFixed(2),
    +o.y.toFixed(2),
    +o.z.toFixed(2),
    o.kind === 'stalker' ? 2 : o.kind === 'jug' ? 1 : 0,
  ]);

  net.send({
    type: 'snap',
    m: activeMapId,
    df: activeDifficulty,
    hm: sim.players.host.maxHp,
    cm: sim.players.client.maxHp,
    w: sim.wave,
    er: sim.enemies.size + sim.spawnQueue.length,
    h: packPlayer(sim.players.host),
    c: packPlayer(sim.players.client),
    e: enemiesArr,
    o: orbsArr,
    cr: sim.crate.active ? [sim.crate.weaponId, +sim.crate.x.toFixed(1), +sim.crate.y.toFixed(1), +sim.crate.z.toFixed(1)] : null,
  });
}

function applySnapshotOnClient(snap) {
  if (snap.m && ARENA_MAPS[snap.m] && arena.currentMapId !== snap.m && matchPhase === 'playing') {
    setActiveArenaMap(snap.m);
  }
  if (snap.df && DIFFICULTY_SETTINGS[snap.df] && snap.df !== activeDifficulty) {
    activeDifficulty = snap.df;
    updateDifficultyBadges(activeDifficulty);
  }
  const baseMax = getDiff().playerMaxHp;
  clientState.players.host.maxHp = snap.hm || baseMax;
  clientState.players.client.maxHp = snap.cm || baseMax;
  clientState.wave = snap.w;
  clientState.enemiesRemaining = snap.er;
  unpackPlayer(clientState.players.host, snap.h);
  unpackPlayer(clientState.players.client, snap.c);

  // Sync enemies
  const activeIds = new Set();
  const typeNames = ['stalker', 'tripod', 'juggernaut'];
  for (const arr of snap.e) {
    const id = arr[0];
    const type = typeNames[arr[1]];
    activeIds.add(id);

    let entry = clientState.enemies.get(id);
    if (!entry) {
      const visual = spawnEnemyVisualInMap(clientState.enemies, id, type, arr[2], arr[3], arr[4], arr[5]);
      entry = {
        id,
        type,
        x: arr[2],
        y: arr[3],
        z: arr[4],
        yaw: arr[5],
        locking: !!arr[6],
        lockX: arr[7],
        lockY: arr[8],
        lockZ: arr[9],
        visual,
      };
      clientState.enemies.set(id, entry);
    } else {
      entry.x = arr[2];
      entry.y = arr[3];
      entry.z = arr[4];
      entry.yaw = arr[5];
      entry.locking = !!arr[6];
      entry.lockX = arr[7];
      entry.lockY = arr[8];
      entry.lockZ = arr[9];
    }
  }

  for (const [id, entry] of clientState.enemies.entries()) {
    if (!activeIds.has(id)) {
      scene.remove(entry.visual.root);
      if (entry.visual.lockLine) {
        scene.remove(entry.visual.lockLine);
        entry.visual.lockLine.geometry.dispose();
      }
      clientState.enemies.delete(id);
    }
  }

  clientState.orbs = snap.o.map((arr) => ({
    x: arr[0],
    y: arr[1],
    z: arr[2],
    kind: arr[3] === 2 ? 'stalker' : arr[3] === 1 ? 'jug' : 'tripod',
  }));

  if (snap.cr) {
    clientState.crate.active = true;
    clientState.crate.weaponId = snap.cr[0];
    clientState.crate.x = snap.cr[1];
    clientState.crate.y = snap.cr[2];
    clientState.crate.z = snap.cr[3];
  } else {
    clientState.crate.active = false;
  }
}

// ---------- HUD & Modal Updates ----------
function showGameOverModal(wave, p1Name, p1Kills, p2Name, p2Kills) {
  el.goWave.textContent = wave;
  el.goP1Name.textContent = p1Name;
  el.goP1Kills.textContent = `${p1Kills} KILLS`;
  el.goP2Name.textContent = p2Name;
  el.goP2Kills.textContent = `${p2Kills} KILLS`;

  if (role === 'host') {
    el.btnPlayAgain.classList.remove('hidden');
    el.goWaitMsg.classList.add('hidden');
  } else {
    el.btnPlayAgain.classList.add('hidden');
    el.goWaitMsg.classList.remove('hidden');
  }

  updateDifficultyBadges(activeDifficulty);
  el.pointerOverlay.classList.add('hidden');
  el.gameoverOverlay.classList.remove('hidden');
}

function updateHUD(localP, allyP, wave, enemiesRemaining) {
  // Damage flash detection
  if (localP.hp < prevLocalHp) {
    triggerDamageFlash();
  }
  prevLocalHp = localP.hp;

  el.hudWave.textContent = wave;
  el.hudEnemies.textContent = enemiesRemaining;
  el.hudKills.textContent = localP.kills;

  // Player HP
  const localMaxHp = localP.maxHp || getDiff().playerMaxHp;
  const hpPct = Math.max(0, Math.min(100, (localP.hp / localMaxHp) * 100));
  el.hudHpText.textContent = `${Math.ceil(localP.hp)} / ${localMaxHp}`;
  el.hudHpFill.style.width = `${hpPct}%`;
  el.hudHpFill.className = `bar-fill ${hpPct > 50 ? 'fill-green' : hpPct > 25 ? 'fill-orange' : 'fill-red'}`;

  // Dash Bar
  const dashRatio = 1 - Math.min(1, localP.dashCooldown / PLAYER.DASH_COOLDOWN);
  el.hudDashFill.style.width = `${dashRatio * 100}%`;
  el.hudDashText.textContent = localP.dashCooldown <= 0.05 ? 'READY' : `${localP.dashCooldown.toFixed(1)}s`;

  // Weapon & Ammo
  const w = WEAPONS[localP.weaponId] || WEAPONS.PULSE_RIFLE;
  el.hudWeaponName.textContent = w.name;
  el.hudWeaponName.style.color = `#${w.color.toString(16).padStart(6, '0')}`;
  el.hudAmmo.textContent = localP.ammo;
  el.hudMag.textContent = w.magSize;
  el.hudReloadStatus.classList.toggle('hidden', !localP.reloading);

  if (localP.weaponId !== 'PULSE_RIFLE' && localP.tempWeaponTimer > 0) {
    el.hudWeaponTimer.classList.remove('hidden');
    el.hudWeaponTimer.textContent = `${localP.tempWeaponTimer.toFixed(1)}s`;
  } else {
    el.hudWeaponTimer.classList.add('hidden');
  }

  // Teammate Panel
  el.tmName.textContent = allyP.name;
  const allyMaxHp = allyP.maxHp || getDiff().playerMaxHp;
  const allyPct = Math.max(0, Math.min(100, (allyP.hp / allyMaxHp) * 100));
  el.tmHpFill.style.width = `${allyPct}%`;
  el.tmHpText.textContent = allyP.downed ? `DOWNED (${allyP.downedTimer.toFixed(1)}s)` : `${Math.ceil(allyP.hp)} HP`;
  el.tmKillsText.textContent = `${allyP.kills} KILLS`;
  el.tmStateTag.classList.toggle('hidden', !allyP.downed);

  // Downed Alert & Revive Bar
  if (localP.downed) {
    el.downedAlert.classList.remove('hidden');
    el.downedTimer.textContent = `${Math.max(0, localP.downedTimer).toFixed(1)}s`;
  } else {
    el.downedAlert.classList.add('hidden');
  }

  const activeRevive = localP.downed ? localP.reviveProgress : allyP.downed ? allyP.reviveProgress : 0;
  if (activeRevive > 0.01) {
    el.reviveBox.classList.remove('hidden');
    el.reviveLabel.textContent = localP.downed ? 'BEING REVIVED...' : 'REVIVING TEAMMATE...';
    el.reviveFill.style.width = `${Math.min(100, activeRevive * 100)}%`;
  } else {
    el.reviveBox.classList.add('hidden');
  }
}

// ---------- Main Loop (60 FPS Sim / 30 Hz Snapshot) ----------
let lastFrameTime = performance.now();
let snapshotAccum = 0;
let inputAccum = 0;
let prevJumpSeq = 0;
let prevDashSeq = 0;
let prevReloadSeq = 0;
let prevShooting = false;

function animate(now) {
  requestAnimationFrame(animate);
  const rawDt = (now - lastFrameTime) / 1000;
  lastFrameTime = now;
  const dt = Math.min(NETWORK.MAX_SIM_DT, Math.max(0.001, rawDt));
  const timeSec = now * 0.001;

  // True Simulation Freeze when paused in Single-Player: halt all sim, AI, projectiles & timers while rendering frozen frame
  if (matchPhase === 'playing' && isPaused && gameMode === 'story') {
    viewmodel.root.visible = true;
    syncMusicState();
    renderer.render(scene, camera);
    return;
  }

  // UI Timers & Arena Dust Motes
  arena.updateAtmosphere(dt);
  updateRadioComms(dt);
  if (cameraShake > 0) {
    cameraShake = Math.max(0, cameraShake - dt * 1.4);
  }
  const controlActive = isControlActive();
  const strafeAxis = isTouchDevice ? -joyVec.x : (keys.a ? 1 : 0) - (keys.d ? 1 : 0);
  const targetTilt = controlActive ? strafeAxis * 0.032 : 0;
  strafeTilt += (targetTilt - strafeTilt) * Math.min(1, dt * 12);
  if (bannerTimer > 0) {
    bannerTimer -= dt;
    if (bannerTimer <= 0) el.hudBanner.classList.add('hidden');
  }
  if (hitMarkerTimer > 0) {
    hitMarkerTimer -= dt;
    if (hitMarkerTimer <= 0) {
      el.crosshair.classList.remove('hit');
      el.hitMarker.classList.remove('active');
    }
  }
  if (damageFlashTimer > 0) {
    damageFlashTimer -= dt;
    if (damageFlashTimer <= 0) el.damageVignette.classList.remove('flash');
  }

  if (matchPhase === 'playing') {
    lobbyShowcase.setVisible(false);
    const activeMask = controlActive ? getInputMask() : 0;
    const activeAx = controlActive && isTouchDevice ? joyVec.x : 0;
    const activeAy = controlActive && isTouchDevice ? joyVec.y : 0;
    const activeShoot = controlActive && (isTouchDevice ? touchShooting : mouseDown);
    const isMovingHoriz = (activeMask & 15) !== 0 || Math.hypot(activeAx, activeAy) > 0.15;

    if (gameMode === 'story') {
      const soloInput = {
        mask: activeMask,
        ax: activeAx,
        ay: activeAy,
        yaw: localLook.yaw,
        pitch: localLook.pitch,
        shooting: activeShoot,
        jumpSeq: inputSeq.jump,
        dashSeq: inputSeq.dash,
        reloadSeq: inputSeq.reload,
      };
      updatePlayerSim(sim.players.host, soloInput, dt);
      updateEnemiesOnHost(dt, timeSec);
      updateOrbsOnHost(dt);
      updateStoryMode(dt);

      const lp = sim.players.host;
      const slideDip = lp.dashTimer > 0 ? -0.28 : 0;
      const shakeX = cameraShake > 0 ? (Math.random() - 0.5) * cameraShake * 0.6 : 0;
      const shakeY = cameraShake > 0 ? (Math.random() - 0.5) * cameraShake * 0.6 : 0;
      camera.position.set(lp.x + shakeX, lp.y + PLAYER.EYE_HEIGHT + slideDip + shakeY, lp.z);
      camera.rotation.set(localLook.pitch, localLook.yaw, strafeTilt);

      const desiredFov = lp.dashTimer > 0 ? 81 : 75;
      if (Math.abs(camera.fov - desiredFov) > 0.05) {
        camera.fov += (desiredFov - camera.fov) * Math.min(1, dt * 14);
        camera.updateProjectionMatrix();
      }

      const moveSpeed = lp.grounded && isMovingHoriz ? PLAYER.SPEED : 0;
      const w = WEAPONS[lp.weaponId] || WEAPONS.PULSE_RIFLE;
      const reloadProg = lp.reloading ? 1 - lp.reloadTimer / w.reloadTime : 0;
      viewmodel.update(dt, moveSpeed, lp.grounded, lp.reloading, reloadProg, w.color, false);

      weaponCrate.update(dt, sim.crate.active, sim.crate.x, sim.crate.y, sim.crate.z, sim.crate.weaponId);
      effects.syncOrbs(sim.orbs);
      updateHUD(lp, sim.players.client, story.chapterIndex + 1, sim.enemies.size);
      syncMusicState(lp);
    } else if (role === 'host') {
      // 1. Update Host & Client players
      const hostInput = {
        mask: activeMask,
        ax: activeAx,
        ay: activeAy,
        yaw: localLook.yaw,
        pitch: localLook.pitch,
        shooting: activeShoot,
        jumpSeq: inputSeq.jump,
        dashSeq: inputSeq.dash,
        reloadSeq: inputSeq.reload,
      };
      updatePlayerSim(sim.players.host, hostInput, dt);
      updatePlayerSim(sim.players.client, sim.clientInput, dt);

      // 2. Enemies, Orbs, Co-Op Revive, Waves
      updateEnemiesOnHost(dt, timeSec);
      updateOrbsOnHost(dt);
      updateCoopReviveAndGameOver(dt);
      updateWavesAndCrateOnHost(dt);

      // 3. Flush immediate events & 30 Hz state snapshots
      if (sim.frameEvents.length > 0) {
        net.send({ type: 'ev', list: sim.frameEvents });
        sim.frameEvents.length = 0;
      }
      snapshotAccum += dt;
      if (snapshotAccum >= NETWORK.SNAPSHOT_INTERVAL) {
        snapshotAccum -= NETWORK.SNAPSHOT_INTERVAL;
        sendSnapshotFromHost();
      }

      // 4. Local Camera, Viewmodel, Teammate, Crate, Beacon, Orbs
      const lp = sim.players.host;
      const ally = sim.players.client;

      const targetEyeY = lp.downed ? PLAYER.DOWNED_EYE_HEIGHT : PLAYER.EYE_HEIGHT;
      const slideDip = !lp.downed && lp.dashTimer > 0 ? -0.28 : 0;
      camera.position.set(lp.x, lp.y + targetEyeY + slideDip, lp.z);
      camera.rotation.set(localLook.pitch, localLook.yaw, strafeTilt);
      const desiredFov = !lp.downed && lp.dashTimer > 0 ? 81 : 75;
      if (Math.abs(camera.fov - desiredFov) > 0.05) {
        camera.fov += (desiredFov - camera.fov) * Math.min(1, dt * 14);
        camera.updateProjectionMatrix();
      }

      const moveSpeed = lp.grounded && isMovingHoriz ? PLAYER.SPEED : 0;
      const w = WEAPONS[lp.weaponId] || WEAPONS.PULSE_RIFLE;
      const reloadProg = lp.reloading ? 1 - lp.reloadTimer / w.reloadTime : 0;
      viewmodel.update(dt, moveSpeed, lp.grounded, lp.reloading, reloadProg, w.color, lp.downed);

      teammateAvatar?.update(dt, ally, false);

      const downedPlayer = lp.downed ? lp : ally.downed ? ally : null;
      reviveBeacon.update(
        dt,
        !!downedPlayer,
        downedPlayer?.x || 0,
        downedPlayer?.y || 0,
        downedPlayer?.z || 0,
        downedPlayer?.reviveProgress || 0
      );

      weaponCrate.update(dt, sim.crate.active, sim.crate.x, sim.crate.y, sim.crate.z, sim.crate.weaponId);
      effects.syncOrbs(sim.orbs);
      updateHUD(lp, ally, sim.wave, sim.enemies.size + sim.spawnQueue.length);
      syncMusicState(lp);
    } else {
      // CLIENT MODE: Stream inputs & interpolate authoritative snapshot
      const shootingNow = activeShoot;
      const edgeChanged =
        inputSeq.jump !== prevJumpSeq ||
        inputSeq.dash !== prevDashSeq ||
        inputSeq.reload !== prevReloadSeq ||
        shootingNow !== prevShooting;

      inputAccum += dt;
      if (edgeChanged || inputAccum >= NETWORK.INPUT_INTERVAL) {
        inputAccum = 0;
        prevJumpSeq = inputSeq.jump;
        prevDashSeq = inputSeq.dash;
        prevReloadSeq = inputSeq.reload;
        prevShooting = shootingNow;

        net.send({
          type: 'input',
          m: activeMask,
          ax: +activeAx.toFixed(2),
          ay: +activeAy.toFixed(2),
          y: +localLook.yaw.toFixed(3),
          p: +localLook.pitch.toFixed(3),
          s: shootingNow ? 1 : 0,
          j: inputSeq.jump,
          d: inputSeq.dash,
          r: inputSeq.reload,
        });
      }

      // Local responsiveness prediction for Dash/Reload/Shot audio + viewmodel
      const lp = clientState.players.client;
      const ally = clientState.players.host;
      const lw = WEAPONS[lp.weaponId] || WEAPONS.PULSE_RIFLE;

      if (clientPredictedFireCd > 0) clientPredictedFireCd -= dt;
      if (shootingNow && !lp.downed && !lp.reloading && lp.ammo > 0 && clientPredictedFireCd <= 0) {
        clientPredictedFireCd = lw.fireInterval;
        viewmodel.triggerShot(lw.color);
        audio.playShot(lw.id, 1.0);
      }

      // Smoothly interpolate client camera position toward Host's authoritative client pos
      const distSnap = Math.hypot(
        lp.x - clientPredictedPos.x,
        lp.y - clientPredictedPos.y,
        lp.z - clientPredictedPos.z
      );
      if (distSnap > 4.0) {
        clientPredictedPos.set(lp.x, lp.y, lp.z);
      } else {
        const lerpAlpha = Math.min(1, dt * 20);
        clientPredictedPos.x += (lp.x - clientPredictedPos.x) * lerpAlpha;
        clientPredictedPos.y += (lp.y - clientPredictedPos.y) * lerpAlpha;
        clientPredictedPos.z += (lp.z - clientPredictedPos.z) * lerpAlpha;
      }

      const eyeY = lp.downed ? PLAYER.DOWNED_EYE_HEIGHT : PLAYER.EYE_HEIGHT;
      camera.position.set(clientPredictedPos.x, clientPredictedPos.y + eyeY, clientPredictedPos.z);
      camera.rotation.set(localLook.pitch, localLook.yaw, strafeTilt);

      const moveSpeed = isMovingHoriz ? PLAYER.SPEED : 0;
      if (lp.reloading) {
        clientReloadElapsed = Math.min(lw.reloadTime, clientReloadElapsed + dt);
      } else {
        clientReloadElapsed = 0;
      }
      const clientReloadProg = lp.reloading ? clientReloadElapsed / lw.reloadTime : 0;
      viewmodel.update(dt, moveSpeed, true, lp.reloading, clientReloadProg, lw.color, lp.downed);

      teammateAvatar?.update(dt, ally, false);

      // Interpolate remote enemies
      const enemyAlpha = Math.min(1, dt * 16);
      for (const e of clientState.enemies.values()) {
        const r = e.visual.root;
        r.position.x += (e.x - r.position.x) * enemyAlpha;
        r.position.y += (e.y - r.position.y) * enemyAlpha;
        r.position.z += (e.z - r.position.z) * enemyAlpha;
        if (e.type === 'stalker') {
          r.rotation.y = e.yaw;
          r.rotation.z = Math.sin(timeSec * 2.5 + e.id) * 0.14;
          if (e.visual.rotorMeshes) {
            for (const rot of e.visual.rotorMeshes) rot.rotation.z += dt * 18;
          }
          e.visual.flashTarget.material = e.locking ? sharedAssets.stalkerTelegraphMat : e.visual.baseFlashMat;
          if (e.visual.ringMesh) {
            e.visual.ringMesh.material = e.locking ? sharedAssets.flashMat : sharedAssets.stalkerCoreMat;
          }
        } else {
          r.rotation.y = e.yaw;
          if (e.visual.gyroMesh) {
            e.visual.gyroMesh.rotation.y += dt * 3.6;
          }
        }
        if (e.visual.lockLine) {
          e.visual.lockLine.visible = e.locking;
          if (e.locking) {
            const posAttr = e.visual.lockLine.geometry.attributes.position;
            posAttr.setXYZ(0, r.position.x - Math.sin(e.yaw) * 1.36, r.position.y + 1.72, r.position.z - Math.cos(e.yaw) * 1.36);
            posAttr.setXYZ(1, e.lockX, e.lockY, e.lockZ);
            posAttr.needsUpdate = true;
          }
        }
      }

      const downedPlayer = lp.downed ? lp : ally.downed ? ally : null;
      reviveBeacon.update(
        dt,
        !!downedPlayer,
        downedPlayer?.x || 0,
        downedPlayer?.y || 0,
        downedPlayer?.z || 0,
        downedPlayer?.reviveProgress || 0
      );

      weaponCrate.update(
        dt,
        clientState.crate.active,
        clientState.crate.x,
        clientState.crate.y,
        clientState.crate.z,
        clientState.crate.weaponId
      );
      effects.syncOrbs(clientState.orbs);
      updateHUD(lp, ally, clientState.wave, clientState.enemiesRemaining);
      syncMusicState(lp);
    }
  } else if (matchPhase === 'lobby') {
    // Brawl-style Live 3D Character Showcase facing the central hangar pedestal
    syncMusicState();
    viewmodel.root.visible = false;
    lobbyShowcase.setVisible(true);
    lobbyShowcase.update(dt, timeSec);
    const dist = window.innerWidth < 680 ? 4.85 : 3.95;
    const targetCamX = lobbyParallaxX * 0.28;
    const targetCamY = ARENA.PLATFORM_HEIGHT + 1.54 - lobbyParallaxY * 0.1;
    camera.position.x += (targetCamX - camera.position.x) * Math.min(1, dt * 8);
    camera.position.y += (targetCamY - camera.position.y) * Math.min(1, dt * 8);
    camera.position.z += (dist - camera.position.z) * Math.min(1, dt * 8);
    camera.lookAt(0, ARENA.PLATFORM_HEIGHT + 1.18, 0);
  } else if (matchPhase === 'roulette') {
    // Stumble-style animated Map Roulette before match drop
    viewmodel.root.visible = false;
    lobbyShowcase.setVisible(false);
    updateMapRoulette(dt);
    syncMusicState();
    const angle = timeSec * 0.25;
    camera.position.set(Math.sin(angle) * 20, 10.5, Math.cos(angle) * 20);
    camera.lookAt(0, 1.5, 0);
  } else {
    // Slow scenic orbit in gameover / victory background
    viewmodel.root.visible = false;
    lobbyShowcase.setVisible(false);
    syncMusicState();
    const angle = timeSec * 0.14;
    camera.position.set(Math.sin(angle) * 24, 11.5, Math.cos(angle) * 24);
    camera.lookAt(0, 2, 0);
  }

  effects.update(dt);
  renderer.render(scene, camera);
}

requestAnimationFrame(animate);
