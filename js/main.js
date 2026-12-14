import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';
import {
  ARENA,
  ARENA_MAPS,
  ARENA_MAP_ORDER,
  BARREL,
  CRATE_LIFETIME,
  CRATE_PICKUP_RADIUS,
  CRATE_WEAPON_IDS,
  DAILY_SPIN_KEY,
  DAILY_SPIN_REWARDS,
  DIFFICULTY_SETTINGS,
  ECONOMY,
  ENEMY_TYPES,
  MAX_PLAYERS,
  NETWORK,
  OPERATOR_SKINS,
  PLAYER,
  PLAYER_SPAWN_OFFSETS,
  SHOP_BOOSTERS,
  SQUAD_COLORS,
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
  shopSpinBadge: document.getElementById('shop-spin-badge'),
  lobbyEquippedSkinName: document.getElementById('lobby-equipped-skin-name'),
  lobbyPreviewBadge: document.getElementById('lobby-preview-badge'),
  lobbyPreviewTitle: document.getElementById('lobby-preview-title'),
  lobbyPreviewState: document.getElementById('lobby-preview-state'),
  tabModeStory: document.getElementById('tab-mode-story'),
  tabModeHost: document.getElementById('tab-mode-host'),
  tabModeJoin: document.getElementById('tab-mode-join'),
  modeInfoStory: document.getElementById('mode-info-story'),
  modeInfoHost: document.getElementById('mode-info-host'),
  modeInfoJoin: document.getElementById('mode-info-join'),
  btnLobbyPlay: document.getElementById('btn-lobby-play'),
  lobbyPlayMain: document.getElementById('lobby-play-main'),
  lobbyPlaySub: document.getElementById('lobby-play-sub'),
  squadRosterPanel: document.getElementById('squad-roster-panel'),
  squadCountBadge: document.getElementById('squad-count-badge'),
  squadRosterGrid: document.getElementById('squad-roster-grid'),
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
  skinsFooterName: document.getElementById('skins-footer-name'),
  skinsFooterStatus: document.getElementById('skins-footer-status'),
  btnSkinsAction: document.getElementById('btn-skins-action'),
  shopDrawer: document.getElementById('shop-drawer'),
  shopCrBalance: document.getElementById('shop-cr-balance'),
  btnCloseShop: document.getElementById('btn-close-shop'),
  shopFeedback: document.getElementById('shop-feedback'),
  dailySpinStatus: document.getElementById('daily-spin-status'),
  spinWheelRotor: document.getElementById('spin-wheel-rotor'),
  btnDailySpin: document.getElementById('btn-daily-spin'),
  dailySpinResult: document.getElementById('daily-spin-result'),
  shopSkinsGrid: document.getElementById('shop-skins-grid'),
  shopBoostersGrid: document.getElementById('shop-boosters-grid'),
  shopFooterName: document.getElementById('shop-footer-name'),
  shopFooterStatus: document.getElementById('shop-footer-status'),
  btnShopAction: document.getElementById('btn-shop-action'),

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
  hudSquadAlive: document.getElementById('hud-squad-alive'),
  hudSquadList: document.getElementById('hud-squad-list'),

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
  goRewardRow: document.getElementById('go-reward-row'),
  goRewardVal: document.getElementById('go-reward-val'),
  goDiffBadge: document.getElementById('go-diff-badge'),
  goScoreboard: document.getElementById('go-scoreboard'),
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
  storyRewardRow: document.getElementById('story-reward-row'),
  storyRewardVal: document.getElementById('story-reward-val'),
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
const weaponCrate = new WeaponCrate(scene);
const sharedAssets = getSharedAssets();
const remotePlayers = new Map(); // peerId -> TeammateAvatar
const reviveBeacons = new Map(); // peerId -> ReviveBeacon

// ---------- Persistent Operator Profile, Credits & Skins ----------
let profile = {
  name: 'VANGUARD',
  credits: ECONOMY.STARTING_CR,
  unlockedSkins: ['STANDARD_ISSUE'],
  equippedSkin: 'STANDARD_ISSUE',
  boosters: { RAILGUN_DROP: false, HEAVY_ARMOR: false, RAPID_DROP: false },
};
let previewedSkinId = 'STANDARD_ISSUE';
let activeDrawer = null;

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
  updatePreviewBadgeUI();
  renderDrawerActionFooter();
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
previewedSkinId = profile.equippedSkin;
if (el.playerName) el.playerName.value = profile.name;

const lobbyShowcase = new LobbyOperatorShowcase(scene, profile.equippedSkin);
let viewmodel = new WeaponViewmodel(camera, 0x2563eb, profile.equippedSkin);
viewmodel.root.visible = false;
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
let hostRoomOpen = false;
let clientWaitingInLobby = false;
let role = 'host'; // 'host' | 'client'
let localName = 'VANGUARD';
let localMatchBoosters = null;
let matchPhase = 'lobby'; // 'lobby' | 'roulette' | 'playing' | 'gameover'
let isPaused = false;
let selectedMapChoice = 'RANDOM'; // 'RANDOM' | mapId
let activeMapId = 'HANGAR_ZERO';
let lobbyParallaxX = 0;
let lobbyParallaxY = 0;
let shopFeedbackTimer = null;
let selectedDifficulty = 'VETERAN';
let activeDifficulty = 'VETERAN';

function getLocalPlayerId() {
  if (gameMode === 'story' || role === 'host') return 'host';
  return net.selfId || 'client';
}

function getLocalPlayer() {
  const id = getLocalPlayerId();
  return role === 'host' || gameMode === 'story' ? sim.players.get(id) : clientState.players.get(id);
}

function clearRemotePlayers() {
  for (const av of remotePlayers.values()) {
    av.dispose();
  }
  remotePlayers.clear();
}

function clearReviveBeacons() {
  for (const b of reviveBeacons.values()) {
    b.dispose();
  }
  reviveBeacons.clear();
}

function syncRemotePlayerAvatars(dt, playersMap, localId) {
  for (const [id, p] of playersMap.entries()) {
    if (id === localId) {
      if (remotePlayers.has(id)) {
        remotePlayers.get(id).dispose();
        remotePlayers.delete(id);
      }
      continue;
    }
    let av = remotePlayers.get(id);
    if (!av) {
      av = new TeammateAvatar(scene, id === 'host', p.skinId || 'STANDARD_ISSUE', p.color || SQUAD_COLORS[0]);
      av.snapTo(p.x, p.y, p.z, p.yaw, p.pitch);
      remotePlayers.set(id, av);
    }
    av.setName(p.name);
    av.setSkin(p.skinId || 'STANDARD_ISSUE');
    if (p.color) av.setAccentCss(p.color);
    av.update(dt, p, false);
  }
  for (const [id, av] of remotePlayers.entries()) {
    if (!playersMap.has(id)) {
      av.dispose();
      remotePlayers.delete(id);
    }
  }
}

function syncReviveBeacons(dt, playersMap) {
  for (const [id, p] of playersMap.entries()) {
    if (p.downed && !p.dead) {
      let beacon = reviveBeacons.get(id);
      if (!beacon) {
        beacon = new ReviveBeacon(scene);
        reviveBeacons.set(id, beacon);
      }
      beacon.update(dt, true, p.x, p.y, p.z, p.reviveProgress || 0);
    } else if (reviveBeacons.has(id)) {
      reviveBeacons.get(id).dispose();
      reviveBeacons.delete(id);
    }
  }
  for (const [id, beacon] of reviveBeacons.entries()) {
    if (!playersMap.has(id)) {
      beacon.dispose();
      reviveBeacons.delete(id);
    }
  }
}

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
  if (hostRoomOpen) net.updateLocalLobbyInfo(null, null, diffId);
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
  const activeLocal = localP || getLocalPlayer();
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

const CURRENCY_FALLBACK_ATTR =
  'onerror="this.style.display=\'none\';if(this.nextElementSibling)this.nextElementSibling.classList.remove(\'hidden\');"';

function currencyIconHtml(large = false) {
  const iconCls = large ? 'currency-icon currency-icon-lg' : 'currency-icon';
  const fbCls = large ? 'currency-fallback currency-fallback-lg hidden' : 'currency-fallback hidden';
  return `<img src="./assets/currency-icon.png" class="${iconCls}" alt="Currency" ${CURRENCY_FALLBACK_ATTR} /><span class="${fbCls}" aria-hidden="true">$</span>`;
}

function currencyAmountHtml(amount, prefix = '', large = false) {
  return `<span class="currency-inline">${currencyIconHtml(large)}<span>${prefix}${amount}</span></span>`;
}

let matchEarnedCredits = 0;

function awardCredits(amount) {
  if (!Number.isFinite(amount) || amount <= 0) return;
  const floored = Math.floor(amount);
  profile.credits += floored;
  if (matchPhase === 'playing') {
    matchEarnedCredits += floored;
  }
  saveProfile();
}

function setShopFeedback(msg, isError = false, isHtml = false) {
  if (!el.shopFeedback) return;
  if (shopFeedbackTimer) clearTimeout(shopFeedbackTimer);
  if (isHtml) {
    el.shopFeedback.innerHTML = msg;
  } else {
    el.shopFeedback.textContent = msg;
  }
  el.shopFeedback.classList.toggle('err', isError);
  el.shopFeedback.classList.remove('hidden');
  shopFeedbackTimer = setTimeout(() => {
    el.shopFeedback?.classList.add('hidden');
  }, 2400);
}

function getSwatchHtml(skin) {
  const hexArmor = `#${skin.armor.toString(16).padStart(6, '0')}`;
  const hexTrim = `#${skin.trim.toString(16).padStart(6, '0')}`;
  return `<span class="swatch-row-inline" title="Armor / Trim / Visor"><span class="swatch-bar" style="background:${hexArmor}"></span><span class="swatch-bar" style="background:${hexTrim}"></span><span class="swatch-bar" style="background:${skin.visorCss}"></span></span>`;
}

function updatePreviewBadgeUI() {
  if (!el.lobbyPreviewBadge || !el.lobbyPreviewTitle || !el.lobbyPreviewState) return;
  const isInspecting = activeDrawer === 'skins' || activeDrawer === 'shop';
  if (!isInspecting) {
    el.lobbyPreviewBadge.classList.add('hidden');
    el.lobbyEquippedSkinName?.classList.remove('hidden');
    return;
  }

  const skin = OPERATOR_SKINS[previewedSkinId] || OPERATOR_SKINS.STANDARD_ISSUE;
  const owned = profile.unlockedSkins.includes(skin.id);
  const equipped = profile.equippedSkin === skin.id;

  el.lobbyPreviewTitle.textContent = `PREVIEWING: ${skin.name}`;
  el.lobbyPreviewBadge.style.borderLeftColor = skin.visorCss;

  if (equipped) {
    el.lobbyPreviewState.textContent = 'EQUIPPED';
    el.lobbyPreviewState.className = 'preview-state';
  } else if (owned) {
    el.lobbyPreviewState.textContent = 'OWNED';
    el.lobbyPreviewState.className = 'preview-state state-owned';
  } else if (skin.vipExclusive) {
    el.lobbyPreviewState.innerHTML = `VIP EXCLUSIVE — ${currencyAmountHtml(skin.cost)}`;
    el.lobbyPreviewState.className = 'preview-state state-vip';
  } else {
    el.lobbyPreviewState.innerHTML = `LOCKED — ${currencyAmountHtml(skin.cost)}`;
    el.lobbyPreviewState.className = 'preview-state state-locked';
  }

  el.lobbyPreviewBadge.classList.remove('hidden');
  el.lobbyEquippedSkinName?.classList.add('hidden');
}

function renderSingleActionFooter(nameEl, statusEl, actionBtn) {
  if (!nameEl || !statusEl || !actionBtn) return;
  const skin = OPERATOR_SKINS[previewedSkinId] || OPERATOR_SKINS.STANDARD_ISSUE;
  const owned = profile.unlockedSkins.includes(skin.id);
  const equipped = profile.equippedSkin === skin.id;
  const canAfford = profile.credits >= skin.cost;

  nameEl.textContent = skin.name;
  if (equipped) {
    statusEl.textContent = 'ACTIVE LOADOUT SKIN';
    actionBtn.textContent = 'EQUIPPED';
    actionBtn.className = 'btn-preview-action action-equipped';
    actionBtn.disabled = true;
  } else if (owned) {
    statusEl.textContent = 'OWNED · READY TO EQUIP';
    actionBtn.textContent = 'EQUIP';
    actionBtn.className = 'btn-preview-action action-equip';
    actionBtn.disabled = false;
  } else {
    if (canAfford) {
      statusEl.textContent = skin.vipExclusive ? 'VIP EXCLUSIVE · READY' : 'AVAILABLE FOR UNLOCK';
    } else {
      statusEl.innerHTML = `NEED ${currencyAmountHtml(skin.cost)}`;
    }
    actionBtn.innerHTML = `BUY &amp; EQUIP ${currencyAmountHtml(skin.cost)}`;
    actionBtn.className = 'btn-preview-action';
    actionBtn.disabled = !canAfford;
  }
}

function renderDrawerActionFooter() {
  renderSingleActionFooter(el.skinsFooterName, el.skinsFooterStatus, el.btnSkinsAction);
  renderSingleActionFooter(el.shopFooterName, el.shopFooterStatus, el.btnShopAction);
}

function previewSkin(skinId) {
  const skin = OPERATOR_SKINS[skinId] || OPERATOR_SKINS.STANDARD_ISSUE;
  previewedSkinId = skin.id;
  lobbyShowcase.setSkin(skin.id);
  updatePreviewBadgeUI();
  renderDrawerActionFooter();
  if (activeDrawer === 'skins') renderSkinsDrawer();
  if (activeDrawer === 'shop') renderShopDrawer();
}

function equipSkin(skinId) {
  if (!OPERATOR_SKINS[skinId] || !profile.unlockedSkins.includes(skinId)) return false;
  profile.equippedSkin = skinId;
  previewedSkinId = skinId;
  lobbyShowcase.setSkin(skinId);
  viewmodel.setSkin(skinId);
  saveProfile();
  renderSkinsDrawer();
  renderShopDrawer();
  audio.playPickup();
  if (hostRoomOpen || clientWaitingInLobby) {
    net.updateLocalLobbyInfo(profile.name, profile.equippedSkin);
  }
  return true;
}

function purchaseAndEquipSkin(skinId) {
  const skin = OPERATOR_SKINS[skinId];
  if (!skin) return false;
  if (profile.unlockedSkins.includes(skin.id)) {
    return equipSkin(skin.id);
  }
  if (profile.credits < skin.cost) {
    audio.playDowned();
    setShopFeedback(`Need ${currencyAmountHtml(skin.cost)} for ${skin.name}.`, true, true);
    return false;
  }
  profile.credits -= skin.cost;
  profile.unlockedSkins.push(skin.id);
  profile.equippedSkin = skin.id;
  previewedSkinId = skin.id;
  lobbyShowcase.setSkin(skin.id);
  viewmodel.setSkin(skin.id);
  saveProfile();
  renderSkinsDrawer();
  renderShopDrawer();
  audio.playRevive();
  if (hostRoomOpen || clientWaitingInLobby) {
    net.updateLocalLobbyInfo(profile.name, profile.equippedSkin);
  }
  setShopFeedback(`Unlocked & Equipped ${skin.name}!`);
  return true;
}

function handlePreviewAction() {
  audio.unlock();
  const skin = OPERATOR_SKINS[previewedSkinId];
  if (!skin) return;
  if (profile.unlockedSkins.includes(skin.id)) {
    if (profile.equippedSkin !== skin.id) {
      equipSkin(skin.id);
      if (activeDrawer === 'shop') setShopFeedback(`Equipped ${skin.name}.`);
    }
    return;
  }
  purchaseAndEquipSkin(skin.id);
}

function renderSkinsDrawer() {
  if (!el.skinsList) return;
  el.skinsList.innerHTML = '';
  for (const skin of Object.values(OPERATOR_SKINS)) {
    const owned = profile.unlockedSkins.includes(skin.id);
    const equipped = profile.equippedSkin === skin.id;
    const isPreview = previewedSkinId === skin.id;

    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `skin-item${equipped ? ' equipped' : ''}${!owned ? ' locked' : ''}${isPreview ? ' previewing' : ''}`;

    const statusText = equipped
      ? 'EQUIPPED'
      : owned
      ? 'OWNED'
      : skin.vipExclusive
      ? `VIP · ${currencyAmountHtml(skin.cost)}`
      : `LOCKED · ${currencyAmountHtml(skin.cost)}`;
    const statusCls = equipped ? 'status-equipped' : owned ? 'status-owned' : 'status-locked';

    btn.innerHTML = `
      <div class="skin-item-top">
        <div class="skin-name-row">
          <span class="skin-name">${skin.name}</span>
          ${getSwatchHtml(skin)}
        </div>
        <span class="skin-status ${statusCls}">${statusText}</span>
      </div>
      <div class="skin-desc">${skin.desc}</div>
    `;

    btn.addEventListener('click', () => {
      audio.unlock();
      audio.playSpinTick();
      previewSkin(skin.id);
    });
    el.skinsList.appendChild(btn);
  }
  renderDrawerActionFooter();
}

function renderShopDrawer() {
  if (!el.shopSkinsGrid || !el.shopBoostersGrid) return;

  el.shopSkinsGrid.innerHTML = '';
  for (const skin of Object.values(OPERATOR_SKINS)) {
    if (skin.unlockedByDefault) continue;
    const owned = profile.unlockedSkins.includes(skin.id);
    const equipped = profile.equippedSkin === skin.id;
    const isPreview = previewedSkinId === skin.id;
    const canAfford = profile.credits >= skin.cost;

    const card = document.createElement('div');
    card.className = `shop-card${isPreview ? ' previewing' : ''}`;

    card.innerHTML = `
      <div class="shop-card-head">
        <span class="shop-card-tag">${skin.vipExclusive ? 'VIP EXCLUSIVE SKIN' : 'OPERATOR + RIFLE SKIN'}</span>
        <div class="shop-card-name-row">
          <span class="shop-card-name">${skin.name}</span>
          ${getSwatchHtml(skin)}
        </div>
        <span class="shop-card-desc">${skin.desc}</span>
      </div>
    `;

    card.addEventListener('click', () => {
      audio.unlock();
      audio.playSpinTick();
      previewSkin(skin.id);
    });

    const actionBtn = document.createElement('button');
    actionBtn.type = 'button';
    actionBtn.className = `btn-shop-buy${equipped ? ' equipped' : owned ? ' owned' : ''}`;
    if (equipped) {
      actionBtn.textContent = 'EQUIPPED';
    } else if (owned) {
      actionBtn.textContent = 'EQUIP';
    } else {
      actionBtn.innerHTML = `BUY ${currencyAmountHtml(skin.cost)}`;
      if (!canAfford) actionBtn.disabled = true;
    }

    actionBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      audio.unlock();
      if (owned) {
        equipSkin(skin.id);
        setShopFeedback(`Equipped ${skin.name}.`);
        return;
      }
      purchaseAndEquipSkin(skin.id);
    });

    card.appendChild(actionBtn);
    el.shopSkinsGrid.appendChild(card);
  }
  renderDrawerActionFooter();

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
      actionBtn.innerHTML = `BUY ${currencyAmountHtml(booster.cost)}`;
      if (!canAfford) actionBtn.disabled = true;
    }

    actionBtn.addEventListener('click', () => {
      audio.unlock();
      if (armed) return;
      if (profile.credits < booster.cost) {
        audio.playDowned();
        setShopFeedback(`Need ${currencyAmountHtml(booster.cost)} for ${booster.name}.`, true, true);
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

// ---------- Daily Supply Spin Wheel ----------
const dailySpinState = {
  spinning: false,
  currentDeg: 0,
  lastPegStep: 0,
  rafId: null,
};

function getLastDailySpinTs() {
  try {
    const raw = localStorage.getItem(DAILY_SPIN_KEY);
    const parsed = parseInt(raw || '0', 10);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

function isDailySpinReady() {
  const lastTs = getLastDailySpinTs();
  if (!lastTs) return true;
  const now = new Date();
  if (new Date(lastTs).toDateString() !== now.toDateString()) return true;
  if (now.getTime() - lastTs >= 86400000) return true;
  return false;
}

function formatDailyCountdown() {
  const now = new Date();
  const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 0);
  const totalSec = Math.max(0, Math.floor((nextMidnight.getTime() - now.getTime()) / 1000));
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function updateDailySpinUI() {
  const ready = isDailySpinReady();
  el.shopSpinBadge?.classList.toggle('hidden', !ready || dailySpinState.spinning);

  if (el.btnDailySpin) {
    if (dailySpinState.spinning) {
      el.btnDailySpin.disabled = true;
      el.btnDailySpin.textContent = 'SPINNING...';
    } else if (ready) {
      el.btnDailySpin.disabled = false;
      el.btnDailySpin.textContent = 'SPIN FREE';
    } else {
      el.btnDailySpin.disabled = true;
      el.btnDailySpin.textContent = `RESETS IN ${formatDailyCountdown()}`;
    }
  }

  if (el.dailySpinStatus) {
    if (dailySpinState.spinning) {
      el.dailySpinStatus.textContent = 'SPINNING';
      el.dailySpinStatus.classList.remove('cooldown');
    } else if (ready) {
      el.dailySpinStatus.textContent = 'FREE READY';
      el.dailySpinStatus.classList.remove('cooldown');
    } else {
      el.dailySpinStatus.textContent = 'CLAIMED TODAY';
      el.dailySpinStatus.classList.add('cooldown');
    }
  }
}

function buildDailySpinWheelSVG() {
  if (!el.spinWheelRotor) return;
  const count = DAILY_SPIN_REWARDS.length;
  const sliceDeg = 360 / count;
  const cx = 100;
  const cy = 100;
  const rOuter = 96;
  const rPeg = 90;
  const rText = 60;

  let paths = '';
  let pegs = '';
  let labels = '';

  for (let i = 0; i < count; i++) {
    const reward = DAILY_SPIN_REWARDS[i];
    const startAngleDeg = i * sliceDeg - sliceDeg / 2 - 90;
    const endAngleDeg = startAngleDeg + sliceDeg;
    const startRad = (startAngleDeg * Math.PI) / 180;
    const endRad = (endAngleDeg * Math.PI) / 180;

    const x1 = cx + rOuter * Math.cos(startRad);
    const y1 = cy + rOuter * Math.sin(startRad);
    const x2 = cx + rOuter * Math.cos(endRad);
    const y2 = cy + rOuter * Math.sin(endRad);

    paths += `<path d="M ${cx} ${cy} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${rOuter} ${rOuter} 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z" fill="${reward.color}" stroke="#0f1216" stroke-width="1.8" />`;

    // Rim peg at segment boundary
    const px = cx + rPeg * Math.cos(startRad);
    const py = cy + rPeg * Math.sin(startRad);
    pegs += `<circle cx="${px.toFixed(2)}" cy="${py.toFixed(2)}" r="2.8" fill="#e2e8f0" stroke="#0f1216" stroke-width="1" />`;

    // Radial label + currency icon centered inside segment
    const midDeg = i * sliceDeg;
    const midRad = ((midDeg - 90) * Math.PI) / 180;
    if (reward.type === 'credits') {
      const iconR = 73;
      const ix = cx + iconR * Math.cos(midRad);
      const iy = cy + iconR * Math.sin(midRad);
      labels += `<image href="./assets/currency-icon.png" x="${(ix - 7).toFixed(2)}" y="${(iy - 7).toFixed(2)}" width="14" height="14" transform="rotate(${midDeg} ${ix.toFixed(2)} ${iy.toFixed(2)})" />`;
      const tx = cx + 52 * Math.cos(midRad);
      const ty = cy + 52 * Math.sin(midRad);
      labels += `<text x="${tx.toFixed(2)}" y="${ty.toFixed(2)}" fill="#f8fafc" font-family="Consolas, monospace" font-size="9.5" font-weight="800" text-anchor="middle" dominant-baseline="middle" transform="rotate(${midDeg} ${tx.toFixed(2)} ${ty.toFixed(2)})">${reward.shortLabel}</text>`;
    } else {
      const lx = cx + rText * Math.cos(midRad);
      const ly = cy + rText * Math.sin(midRad);
      labels += `<text x="${lx.toFixed(2)}" y="${ly.toFixed(2)}" fill="#f8fafc" font-family="Consolas, monospace" font-size="9.5" font-weight="800" text-anchor="middle" dominant-baseline="middle" transform="rotate(${midDeg} ${lx.toFixed(2)} ${ly.toFixed(2)})">${reward.shortLabel}</text>`;
    }
  }

  el.spinWheelRotor.innerHTML = `
    <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
      ${paths}
      ${pegs}
      ${labels}
      <circle cx="100" cy="100" r="20" fill="#0f1216" stroke="#f59e0b" stroke-width="2.5" />
      <text x="100" y="101" fill="#f59e0b" font-family="Consolas, monospace" font-size="9" font-weight="900" text-anchor="middle" dominant-baseline="middle">ZERO</text>
    </svg>
  `;
}

function pickWeightedDailyRewardIndex() {
  let total = 0;
  for (const r of DAILY_SPIN_REWARDS) total += r.weight;
  let roll = Math.random() * total;
  for (let i = 0; i < DAILY_SPIN_REWARDS.length; i++) {
    roll -= DAILY_SPIN_REWARDS[i].weight;
    if (roll <= 0) return i;
  }
  return 0;
}

function grantDailySpinReward(reward) {
  let messageHtml = '';
  if (reward.type === 'credits') {
    awardCredits(reward.amount);
    if (reward.amount >= 300) audio.playRevive();
    else audio.playPickup();
    messageHtml = `SUPPLY DROP CLAIMED: ${currencyAmountHtml(reward.amount, '+', true)}!`;
  } else if (reward.type === 'booster') {
    if (profile.boosters[reward.boosterId]) {
      awardCredits(reward.fallbackCr);
      audio.playPickup();
      messageHtml = `${reward.label} ALREADY ARMED — ${currencyAmountHtml(reward.fallbackCr, '+', true)}!`;
    } else {
      if (reward.boosterId === 'RAILGUN_DROP') {
        profile.boosters.RAILGUN_DROP = true;
        profile.boosters.RAPID_DROP = false;
      } else {
        profile.boosters[reward.boosterId] = true;
      }
      saveProfile();
      audio.playRevive();
      messageHtml = `PERK UNLOCKED: ${reward.label} ARMED!`;
    }
  }

  if (el.dailySpinResult) {
    el.dailySpinResult.innerHTML = messageHtml;
    el.dailySpinResult.classList.remove('hidden');
  }
  setShopFeedback(messageHtml, false, true);
  renderShopDrawer();
}

function spinDailySupplyWheel() {
  if (dailySpinState.spinning || !isDailySpinReady()) return;
  audio.unlock();

  // Persist timestamp immediately so daily claim is locked cleanly
  try {
    localStorage.setItem(DAILY_SPIN_KEY, String(Date.now()));
  } catch {}

  const targetIdx = pickWeightedDailyRewardIndex();
  const reward = DAILY_SPIN_REWARDS[targetIdx];
  const sliceDeg = 360 / DAILY_SPIN_REWARDS.length; // 45 deg

  const startAngle = dailySpinState.currentDeg;
  const baseMod = ((startAngle % 360) + 360) % 360;
  const desiredMod = ((360 - targetIdx * sliceDeg) % 360 + 360) % 360;
  let deltaMod = (desiredMod - baseMod + 360) % 360;
  if (deltaMod < 60) deltaMod += 360;

  const extraRevs = (4 + Math.floor(Math.random() * 2)) * 360; // 4-5 full revolutions
  const jitter = (Math.random() - 0.5) * (sliceDeg * 0.48); // stays inside winning slice
  const endAngle = startAngle + extraRevs + deltaMod + jitter;

  dailySpinState.spinning = true;
  dailySpinState.lastPegStep = Math.floor((startAngle + sliceDeg * 0.5) / sliceDeg);
  el.dailySpinResult?.classList.add('hidden');
  updateDailySpinUI();

  const durationMs = 3500;
  const startTime = performance.now();

  const stepFrame = (now) => {
    const t = Math.min(1, (now - startTime) / durationMs);
    const ease = 1 - Math.pow(1 - t, 3); // Smooth ease-out cubic
    const cur = startAngle + (endAngle - startAngle) * ease;
    dailySpinState.currentDeg = cur;

    if (el.spinWheelRotor) {
      el.spinWheelRotor.style.transform = `rotate(${cur.toFixed(2)}deg)`;
    }

    const pegStep = Math.floor((cur + sliceDeg * 0.5) / sliceDeg);
    if (pegStep > dailySpinState.lastPegStep) {
      dailySpinState.lastPegStep = pegStep;
      audio.playSpinTick();
    }

    if (t < 1) {
      dailySpinState.rafId = requestAnimationFrame(stepFrame);
    } else {
      dailySpinState.spinning = false;
      dailySpinState.rafId = null;
      grantDailySpinReward(reward);
      updateDailySpinUI();
    }
  };

  dailySpinState.rafId = requestAnimationFrame(stepFrame);
}

buildDailySpinWheelSVG();
updateDailySpinUI();
setInterval(() => {
  if (matchPhase === 'lobby') {
    updateDailySpinUI();
  }
}, 1000);

function openDrawer(which) {
  closeDrawers();
  activeDrawer = which;
  previewedSkinId = profile.equippedSkin;
  if (which === 'skins') {
    el.drawerBackdrop?.classList.add('transparent-preview');
    renderSkinsDrawer();
    el.skinsDrawer?.classList.remove('hidden');
  } else if (which === 'shop') {
    el.drawerBackdrop?.classList.add('transparent-preview');
    updateDailySpinUI();
    renderShopDrawer();
    el.shopDrawer?.classList.remove('hidden');
  } else if (which === 'map') {
    el.drawerBackdrop?.classList.remove('transparent-preview');
    renderMapPickerDrawer();
    el.mapPickerDrawer?.classList.remove('hidden');
  }
  updatePreviewBadgeUI();
  el.drawerBackdrop?.classList.remove('hidden');
}

function closeDrawers() {
  activeDrawer = null;
  previewedSkinId = profile.equippedSkin;
  lobbyShowcase.setSkin(profile.equippedSkin);
  el.skinsDrawer?.classList.add('hidden');
  el.shopDrawer?.classList.add('hidden');
  el.mapPickerDrawer?.classList.add('hidden');
  el.drawerBackdrop?.classList.remove('transparent-preview');
  el.drawerBackdrop?.classList.add('hidden');
  updatePreviewBadgeUI();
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
  updateLobbyActionButton();
  setLobbyError('');
}

function updateLobbyActionButton() {
  const showRoster = (lobbyMode === 'host' && hostRoomOpen) || (lobbyMode === 'join' && clientWaitingInLobby);
  el.squadRosterPanel?.classList.toggle('hidden', !showRoster);

  if (!el.btnLobbyPlay || !el.lobbyPlayMain || !el.lobbyPlaySub) return;

  if (lobbyMode === 'story') {
    el.btnLobbyPlay.disabled = false;
    el.lobbyPlayMain.textContent = 'PLAY';
    el.lobbyPlaySub.textContent = 'SINGLE PLAYER: STORY MODE';
  } else if (lobbyMode === 'host') {
    el.btnLobbyPlay.disabled = false;
    if (hostRoomOpen) {
      const count = net.getPlayerCount();
      el.lobbyPlayMain.textContent = 'LAUNCH MATCH';
      el.lobbyPlaySub.textContent = `DEPLOY ${count} / ${MAX_PLAYERS} OPERATORS`;
    } else {
      el.lobbyPlayMain.textContent = 'CREATE SQUAD';
      el.lobbyPlaySub.textContent = `OPEN UP TO ${MAX_PLAYERS}-PLAYER ROOM`;
    }
  } else if (lobbyMode === 'join') {
    if (clientWaitingInLobby) {
      el.btnLobbyPlay.disabled = true;
      el.lobbyPlayMain.textContent = 'READY';
      el.lobbyPlaySub.textContent = 'WAITING FOR HOST TO LAUNCH';
    } else {
      el.btnLobbyPlay.disabled = false;
      el.lobbyPlayMain.textContent = 'JOIN SQUAD';
      el.lobbyPlaySub.textContent = 'CONNECT TO 4-CHAR ROOM CODE';
    }
  }
}

function renderSquadRoster(players = []) {
  if (!el.squadRosterGrid) return;
  const list = Array.isArray(players) ? players : [];
  if (el.squadCountBadge) {
    el.squadCountBadge.textContent = `${list.length} / ${MAX_PLAYERS}`;
  }
  const bySlot = new Map();
  for (const p of list) {
    bySlot.set(p.slot, p);
  }

  el.squadRosterGrid.innerHTML = '';
  for (let slot = 1; slot <= MAX_PLAYERS; slot++) {
    const p = bySlot.get(slot);
    const cell = document.createElement('div');
    if (p) {
      const skin = OPERATOR_SKINS[p.skin] || OPERATOR_SKINS.STANDARD_ISSUE;
      cell.className = 'roster-slot filled';
      cell.style.borderLeft = `3px solid ${p.color || SQUAD_COLORS[slot - 1]}`;
      cell.innerHTML = `
        <span class="roster-num">${String(slot).padStart(2, '0')}</span>
        <span class="roster-skin-dot" style="background:${skin.visorCss}"></span>
        <span class="roster-name">${p.name || `UNIT-${slot}`}</span>
        <span class="roster-badge${p.isHost ? '' : ' vip'}">${p.isHost ? 'HOST' : 'VIP'}</span>
      `;
    } else {
      cell.className = 'roster-slot empty';
      cell.innerHTML = `
        <span class="roster-num">${String(slot).padStart(2, '0')}</span>
        <span class="roster-name">-- OPEN --</span>
      `;
    }
    el.squadRosterGrid.appendChild(cell);
  }
  updateLobbyActionButton();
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

function createPlayerState(id, name, spawnX, spawnZ, slot = 1, skinId = 'STANDARD_ISSUE', color = SQUAD_COLORS[0]) {
  const maxHp = getDiff().playerMaxHp;
  return {
    id,
    name,
    slot,
    skinId,
    color,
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
    dead: false,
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

function getSpawnForSlot(slot = 1) {
  const idx = Math.max(0, (slot - 1) % PLAYER_SPAWN_OFFSETS.length);
  return PLAYER_SPAWN_OFFSETS[idx];
}

// Host authoritative simulation state
const sim = {
  players: new Map(), // id -> PlayerState
  clientInputs: new Map(), // peerId -> latest input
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

sim.players.set('host', createPlayerState('host', 'HOST', -10, 17.5, 1, 'STANDARD_ISSUE', SQUAD_COLORS[0]));

// Client view of remote state (populated by Host 20 Hz batched snapshots)
const clientState = {
  players: new Map(), // id -> PlayerState
  wave: 1,
  enemiesRemaining: 0,
  enemies: new Map(),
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
function showBanner(text, duration = 2.8, isHtml = false) {
  if (isHtml) {
    el.hudBanner.innerHTML = text;
  } else {
    el.hudBanner.textContent = text;
  }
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
  clearRemotePlayers();
  clearReviveBeacons();
  sim.enemyHitMeshes.length = 0;
  sim.orbs.length = 0;
  clientState.orbs.length = 0;
  effects.syncOrbs([]);

  matchEarnedCredits = 0;
  sim.wave = 1;
  sim.waveState = 'intermission';
  sim.intermissionTimer = 1.6;
  sim.spawnQueue.length = 0;
  sim.spawnTimer = 0;
  sim.nextEnemyId = 1;
  sim.crate.active = false;
  sim.frameEvents.length = 0;

  sim.players.clear();
  sim.clientInputs.clear();
  clientState.players.clear();

  const rosterList = net.getRosterList();
  const entries =
    rosterList.length > 0
      ? rosterList
      : [
          {
            id: 'host',
            slot: 1,
            isHost: true,
            name: localName,
            skin: profile.equippedSkin,
            color: SQUAD_COLORS[0],
          },
        ];

  for (const r of entries) {
    const sp = getSpawnForSlot(r.slot);
    const pHost = createPlayerState(r.id, r.name, sp[0], sp[1], r.slot, r.skin || 'STANDARD_ISSUE', r.color || SQUAD_COLORS[0]);
    sim.players.set(r.id, pHost);

    const pCli = createPlayerState(r.id, r.name, sp[0], sp[1], r.slot, r.skin || 'STANDARD_ISSUE', r.color || SQUAD_COLORS[0]);
    clientState.players.set(r.id, pCli);

    if (r.id !== 'host') {
      sim.clientInputs.set(r.id, {
        mask: 0,
        ax: 0,
        ay: 0,
        yaw: 0,
        pitch: 0,
        shooting: false,
        jumpSeq: 0,
        dashSeq: 0,
        reloadSeq: 0,
      });
    }
  }

  if (role === 'host') {
    const hostP = sim.players.get('host');
    applyPlayerBoosters(hostP, localMatchBoosters);
    for (const [pid, rec] of net.connections.entries()) {
      const cp = sim.players.get(pid);
      if (cp && rec.boosters) {
        applyPlayerBoosters(cp, rec.boosters);
      }
    }
  } else {
    const selfP = clientState.players.get(getLocalPlayerId());
    if (selfP && localMatchBoosters?.heavyArmor) {
      selfP.maxHp += 25;
      selfP.hp += 25;
    }
  }

  clientState.wave = 1;
  clientState.enemiesRemaining = 0;
  clientState.crate.active = false;

  localLook.yaw = 0;
  localLook.pitch = 0;
  inputSeq.jump = 0;
  inputSeq.dash = 0;
  inputSeq.reload = 0;

  const lp = getLocalPlayer();
  prevLocalHp = lp?.maxHp || getDiff().playerMaxHp;
  updateDifficultyBadges(activeDifficulty);
  audio.resetMusicSequence();
  syncMusicState();

  const mySp = lp ? [lp.x, lp.z] : getSpawnForSlot(net.mySlot || 1);
  clientPredictedPos.set(mySp[0], 0, mySp[1]);
  camera.position.set(mySp[0], PLAYER.EYE_HEIGHT, mySp[1]);

  syncRemotePlayerAvatars(0.016, role === 'host' ? sim.players : clientState.players, getLocalPlayerId());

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

// ---------- Networking (10-Player Star Topology) ----------
const net = new NetworkManager({
  getWelcomeState() {
    return {
      mapId: activeMapId,
      wave: sim.wave,
      phase: matchPhase,
    };
  },

  onRoomCreated(code) {
    hostRoomOpen = true;
    el.roomCodeDisplay.textContent = code;
    el.hostRoomBox.classList.remove('hidden');
    el.hostStatus.textContent = `Squad Open (1/${MAX_PLAYERS}) — Launch anytime or share code`;
    renderSquadRoster(net.getRosterList());
    setLobbyError('');
  },

  onRosterChanged(players) {
    renderSquadRoster(players);
    if (hostRoomOpen && el.hostStatus) {
      el.hostStatus.textContent = `Squad Open (${players.length}/${MAX_PLAYERS}) — Launch anytime`;
    }
  },

  onPeerJoined(rec) {
    if (matchPhase === 'playing' && gameMode === 'coop' && role === 'host') {
      const sp = getSpawnForSlot(rec.slot);
      const np = createPlayerState(rec.peerId, rec.name, sp[0], sp[1], rec.slot, rec.skin, rec.color);
      if (rec.boosters) applyPlayerBoosters(np, rec.boosters);
      sim.players.set(rec.peerId, np);
      sim.clientInputs.set(rec.peerId, {
        mask: 0, ax: 0, ay: 0, yaw: 0, pitch: 0,
        shooting: false, jumpSeq: 0, dashSeq: 0, reloadSeq: 0,
      });
      showBanner(`${rec.name} JOINED THE SQUAD`, 2.2);
    }
  },

  onPeerLeft(peerId, rec) {
    sim.players.delete(peerId);
    sim.clientInputs.delete(peerId);
    if (remotePlayers.has(peerId)) {
      remotePlayers.get(peerId).dispose();
      remotePlayers.delete(peerId);
    }
    if (reviveBeacons.has(peerId)) {
      reviveBeacons.get(peerId).dispose();
      reviveBeacons.delete(peerId);
    }
    if (matchPhase === 'playing' && gameMode === 'coop') {
      showBanner(`${rec?.name || 'TEAMMATE'} DISCONNECTED`, 2.2);
    }
  },

  onWelcome(msg) {
    gameMode = 'coop';
    role = 'client';
    localName = (el.playerName.value || 'VANGUARD').trim().toUpperCase().slice(0, 14) || 'VANGUARD';
    profile.name = localName;
    if (msg.difficulty && DIFFICULTY_SETTINGS[msg.difficulty]) {
      activeDifficulty = msg.difficulty;
      updateDifficultyBadges(activeDifficulty);
    }

    el.teammatePanel.classList.remove('hidden');
    el.storyObjectiveBar.classList.add('hidden');
    el.bossHpBox.classList.add('hidden');
    stopRadioComms();
    el.hudWaveLabel.textContent = 'WAVE';
    el.hudEnemiesLabel.textContent = 'HOSTILES';

    camera.remove(viewmodel.root);
    viewmodel = new WeaponViewmodel(camera, 0xea580c, profile.equippedSkin);
    viewmodel.root.visible = false;

    if (msg.phase === 'lobby') {
      clientWaitingInLobby = true;
      el.joinStatus.textContent = 'Connected! Waiting for Host to launch...';
      renderSquadRoster(msg.players || []);
    } else {
      // Mid-match or roulette join
      clientWaitingInLobby = false;
      localMatchBoosters = consumeArmedBoosters();
      closeDrawers();
      el.lobbyOverlay.classList.add('hidden');
      if (msg.mapId) setActiveArenaMap(msg.mapId);
      if (msg.phase === 'roulette') {
        startMapRoulette(msg.mapId || 'HANGAR_ZERO', false);
      } else {
        resetMatchState();
        if (!isTouchDevice) pauseMatch(true);
      }
    }
  },

  onMessage(msg, senderId) {
    if (msg.type === 'hello' && role === 'host') {
      const p = sim.players.get(senderId);
      if (p) {
        if (msg.name) p.name = msg.name.trim().toUpperCase().slice(0, 14) || p.name;
        if (msg.skin && OPERATOR_SKINS[msg.skin]) p.skinId = msg.skin;
        if (msg.boosters && typeof msg.boosters === 'object') applyPlayerBoosters(p, msg.boosters);
      }
      return;
    }

    if (role === 'host' && msg.type === 'input') {
      const inp = sim.clientInputs.get(senderId) || {
        mask: 0, ax: 0, ay: 0, yaw: 0, pitch: 0,
        shooting: false, jumpSeq: 0, dashSeq: 0, reloadSeq: 0,
      };
      inp.mask = msg.m | 0;
      inp.ax = msg.ax || 0;
      inp.ay = msg.ay || 0;
      inp.yaw = msg.yaw ?? msg.y ?? 0;
      inp.pitch = msg.pitch ?? msg.p ?? 0;
      inp.shooting = !!(msg.isFiring ?? msg.s);
      inp.jumpSeq = msg.j | 0;
      inp.dashSeq = msg.d | 0;
      inp.reloadSeq = msg.r | 0;
      sim.clientInputs.set(senderId, inp);

      const cp = sim.players.get(senderId);
      if (cp && msg.skin && OPERATOR_SKINS[msg.skin]) {
        cp.skinId = msg.skin;
      }
      return;
    }

    if (role === 'client') {
      if (msg.type === 'match_start') {
        clientWaitingInLobby = false;
        localMatchBoosters = consumeArmedBoosters();
        closeDrawers();
        el.lobbyOverlay.classList.add('hidden');
        el.teammatePanel.classList.remove('hidden');
        el.storyObjectiveBar.classList.add('hidden');
        el.bossHpBox.classList.add('hidden');
        stopRadioComms();
        el.hudWaveLabel.textContent = 'WAVE';
        el.hudEnemiesLabel.textContent = 'HOSTILES';
        camera.remove(viewmodel.root);
        viewmodel = new WeaponViewmodel(camera, 0xea580c, profile.equippedSkin);
        viewmodel.root.visible = false;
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
          pauseMatch(true);
        }
      }
    }
  },

  onDisconnected(reason) {
    clientWaitingInLobby = false;
    hostRoomOpen = false;
    el.hudDisconnectMsg.textContent = reason || 'Host disconnected from squad.';
    el.hudDisconnect.classList.remove('hidden');
    setTouchOverlayVisible(false);
    if (!isTouchDevice && document.pointerLockElement) document.exitPointerLock();
  },

  onError(msg) {
    clientWaitingInLobby = false;
    hostRoomOpen = false;
    setLobbyError(msg);
    el.joinStatus.textContent = '';
    updateLobbyActionButton();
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
  if (hostRoomOpen || clientWaitingInLobby) {
    net.updateLocalLobbyInfo(profile.name, profile.equippedSkin);
  }
});

el.btnOpenSkins?.addEventListener('click', () => {
  audio.unlock();
  openDrawer('skins');
});

el.btnOpenShop?.addEventListener('click', () => {
  audio.unlock();
  openDrawer('shop');
});

el.btnDailySpin?.addEventListener('click', () => {
  spinDailySupplyWheel();
});

el.btnMapPicker?.addEventListener('click', () => {
  audio.unlock();
  openDrawer('map');
});

el.btnCloseSkins?.addEventListener('click', closeDrawers);
el.btnCloseShop?.addEventListener('click', closeDrawers);
el.btnCloseMapPicker?.addEventListener('click', closeDrawers);
el.drawerBackdrop?.addEventListener('click', closeDrawers);
el.btnSkinsAction?.addEventListener('click', handlePreviewAction);
el.btnShopAction?.addEventListener('click', handlePreviewAction);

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
    hostRoomOpen = false;
    clientWaitingInLobby = false;
    activeDifficulty = selectedDifficulty;
    localMatchBoosters = consumeArmedBoosters();
    startStoryCampaign();
    if (!isTouchDevice) {
      renderer.domElement.requestPointerLock?.();
    }
  } else if (lobbyMode === 'host') {
    activeDifficulty = selectedDifficulty;
    if (!hostRoomOpen) {
      if (el.btnLobbyPlay) el.btnLobbyPlay.disabled = true;
      net.hostGame(localName, selectedDifficulty, profile.equippedSkin, getPendingBoostersSnapshot());
    } else {
      // Host clicks LAUNCH MATCH anytime with 1..10 players
      gameMode = 'coop';
      role = 'host';
      localMatchBoosters = consumeArmedBoosters();
      camera.remove(viewmodel.root);
      viewmodel = new WeaponViewmodel(camera, 0x2563eb, profile.equippedSkin);
      viewmodel.root.visible = false;
      el.lobbyOverlay.classList.add('hidden');
      el.teammatePanel.classList.remove('hidden');
      el.storyObjectiveBar.classList.add('hidden');
      el.bossHpBox.classList.add('hidden');
      stopRadioComms();
      el.hudWaveLabel.textContent = 'WAVE';
      el.hudEnemiesLabel.textContent = 'HOSTILES';

      const targetMap =
        selectedMapChoice === 'RANDOM'
          ? ARENA_MAP_ORDER[Math.floor(Math.random() * ARENA_MAP_ORDER.length)]
          : selectedMapChoice;
      net.sendMatchStart(targetMap, activeDifficulty, false);
      startMapRoulette(targetMap, false);
    }
  } else if (lobbyMode === 'join') {
    if (clientWaitingInLobby) return;
    const code = el.joinCodeInput.value.trim().toUpperCase();
    el.joinStatus.textContent = `Connecting to ${code || 'room'}...`;
    if (el.btnLobbyPlay) el.btnLobbyPlay.disabled = true;
    net.joinGame(code, localName, profile.equippedSkin, getPendingBoostersSnapshot());
  }
});

el.btnCancelHost?.addEventListener('click', () => {
  net.destroy();
  hostRoomOpen = false;
  clientWaitingInLobby = false;
  el.hostRoomBox?.classList.add('hidden');
  updateLobbyActionButton();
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
  hostRoomOpen = false;
  clientWaitingInLobby = false;
  roulette.active = false;
  el.rouletteOverlay?.classList.add('hidden');
  setActiveArenaMap('HANGAR_ZERO');
  if (!isTouchDevice && document.pointerLockElement) document.exitPointerLock();
  setTouchOverlayVisible(false);
  clearAllEnemies(sim.enemies);
  clearAllEnemies(clientState.enemies);
  clearRemotePlayers();
  clearReviveBeacons();
  clearStoryTerminals();
  clearStoryBarrels();
  effects.syncOrbs([]);
  sim.orbs.length = 0;
  clientState.orbs.length = 0;
  sim.crate.active = false;
  clientState.crate.active = false;
  weaponCrate.update(0.016, false, 0, 0, 0, 'PULSE_RIFLE');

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
  setLobbyError('');
  closeDrawers();
  lobbyShowcase.resetRotation();
  syncProfileUI();
  updateLobbyActionButton();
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

function getPlayerScale() {
  if (gameMode === 'story') return 1;
  const activePlayers = Math.max(1, sim.players.size);
  return 1 + (activePlayers - 1) * 0.35;
}

function buildWaveQueue(wave) {
  const playerScale = getPlayerScale();
  const count = Math.min(48, Math.max(1, Math.round((4 + wave * 3) * getDiff().spawnCountMult * playerScale)));
  const queue = [];

  if (wave >= 4) {
    const jugCount = Math.min(6, Math.round((1 + Math.floor((wave - 4) / 2)) * Math.min(2.2, playerScale)));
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
    const activePlayers = Array.from(sim.players.values());
    let best = SPAWN_POINTS[Math.floor(Math.random() * SPAWN_POINTS.length)];
    let bestScore = -1;
    for (const pt of SPAWN_POINTS) {
      let minDist = Infinity;
      for (const pl of activePlayers) {
        const d = Math.hypot(pt[0] - pl.x, pt[1] - pl.z);
        if (d < minDist) minDist = d;
      }
      const score = (Number.isFinite(minDist) ? minDist : 20) + Math.random() * 6;
      if (score > bestScore) {
        bestScore = score;
        best = pt;
      }
    }
    x = best[0] + (Math.random() - 0.5) * 2.2;
    z = best[1] + (Math.random() - 0.5) * 2.2;
  }

  const diff = getDiff();
  const playerScale = getPlayerScale();
  const y = type === 'stalker' ? cfg.hoverHeight : 0;
  const waveScale = gameMode === 'coop' ? (sim.wave - 1) * cfg.hpPerWave : 0;
  const maxHp = Math.round((cfg.baseHp + waveScale) * diff.enemyHpMult * playerScale);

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

  if (p.downed || p.dead) {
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
      if (p.id === getLocalPlayerId()) {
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
        emitEvent({ k: 'downed', who: p.id, name: p.name });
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
  if (p.id === getLocalPlayerId() && isControlActive()) {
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
  if (p.downed || p.dead || matchPhase !== 'playing' || p.graceTimer > 0) return;
  const diff = getDiff();
  const scaledDamage = Math.max(1, Math.round(amount * diff.enemyDamageMult));
  p.graceTimer = PLAYER.DAMAGE_GRACE_DURATION;
  p.hp = Math.max(0, p.hp - scaledDamage);
  if (p.id === getLocalPlayerId()) {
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
    emitEvent({ k: 'downed', who: p.id, name: p.name });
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
  for (const pl of sim.players.values()) {
    if (!pl.downed && !pl.dead) livingTargets.push(pl);
  }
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

    // Check player hit across all active players
    let hitPlayer = false;
    for (const p of sim.players.values()) {
      if (p.downed || p.dead) continue;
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
  const allPlayers = Array.from(sim.players.values());
  if (allPlayers.length === 0) return;

  const standing = allPlayers.filter((p) => !p.downed && !p.dead);
  // Only trigger Squad Wiped / Game Over when ALL connected players are simultaneously downed or dead
  if (standing.length === 0) {
    triggerGameOverOnHost();
    return;
  }

  for (const downedP of allPlayers) {
    if (!downedP.downed || downedP.dead) {
      downedP.reviveProgress = 0;
      continue;
    }

    let helperInRadius = false;
    for (const aliveP of standing) {
      const horizDist = Math.hypot(aliveP.x - downedP.x, aliveP.z - downedP.z);
      const vertDist = Math.abs(aliveP.y - downedP.y);
      if (horizDist <= PLAYER.REVIVE_RADIUS && vertDist <= 2.6) {
        helperInRadius = true;
        break;
      }
    }

    if (helperInRadius) {
      downedP.reviveProgress += dt / PLAYER.REVIVE_DURATION;
      if (downedP.reviveProgress >= 1) {
        downedP.downed = false;
        downedP.dead = false;
        downedP.downedTimer = 0;
        downedP.reviveProgress = 0;
        downedP.hp = Math.round((downedP.maxHp || getDiff().playerMaxHp) * PLAYER.REVIVE_HP_RATIO);
        emitEvent({ k: 'revive', who: downedP.id, name: downedP.name });
      }
    } else {
      downedP.downedTimer -= dt;
      downedP.reviveProgress = Math.max(0, downedP.reviveProgress - dt * 0.5);
      if (downedP.downedTimer <= 0) {
        downedP.downed = false;
        downedP.dead = true;
        downedP.downedTimer = 0;
        downedP.reviveProgress = 0;
        emitEvent({ k: 'kia', who: downedP.id, name: downedP.name });
      }
    }
  }
}

function buildScoreboardList(playersMap) {
  return Array.from(playersMap.values())
    .map((p) => ({
      id: p.id,
      name: p.name,
      kills: p.kills,
      slot: p.slot || 1,
      color: p.color || SQUAD_COLORS[0],
      isHost: p.id === 'host',
    }))
    .sort((a, b) => b.kills - a.kills);
}

function triggerGameOverOnHost() {
  matchPhase = 'gameover';
  isPaused = false;
  syncMusicState();
  setTouchOverlayVisible(false);
  if (!isTouchDevice && document.pointerLockElement) document.exitPointerLock();
  const scores = buildScoreboardList(sim.players);
  emitEvent({
    k: 'gameover',
    wave: sim.wave,
    df: activeDifficulty,
    scores,
  });
  showGameOverModal(sim.wave, scores);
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
  for (const p of sim.players.values()) {
    if (p.downed || p.dead) continue;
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

  // Active wave spawning (cap concurrent active enemies for smooth 60 FPS with 1-10 players)
  const maxConcurrent = Math.min(24, 10 + Math.max(1, sim.players.size) * 2);
  if (sim.spawnQueue.length > 0 && sim.enemies.size < maxConcurrent) {
    sim.spawnTimer -= dt;
    if (sim.spawnTimer <= 0) {
      const nextType = sim.spawnQueue.shift();
      spawnEnemyOnHost(nextType);
      sim.spawnTimer = 0.55;
    }
  } else if (sim.spawnQueue.length === 0 && sim.enemies.size === 0) {
    // Wave cleared! Revive fallen/downed squadmates and heal standing players
    const diff = getDiff();
    for (const p of sim.players.values()) {
      const maxHp = p.maxHp || diff.playerMaxHp;
      if (p.downed || p.dead) {
        p.downed = false;
        p.dead = false;
        p.downedTimer = 0;
        p.reviveProgress = 0;
        p.hp = Math.round(maxHp * PLAYER.REVIVE_HP_RATIO);
      } else {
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
  clearRemotePlayers();
  clearReviveBeacons();

  camera.remove(viewmodel.root);
  viewmodel = new WeaponViewmodel(camera, 0x2563eb, profile.equippedSkin);

  matchEarnedCredits = 0;
  story.chapterIndex = 0;
  story.totalTime = 0;
  story.totalKills = 0;

  sim.players.clear();
  sim.clientInputs.clear();
  const hostP = createPlayerState('host', localName, 0, 19, 1, profile.equippedSkin, SQUAD_COLORS[0]);
  applyPlayerBoosters(hostP, localMatchBoosters);
  sim.players.set('host', hostP);
  localLook.yaw = 0;
  localLook.pitch = 0;
  inputSeq.jump = 0;
  inputSeq.dash = 0;
  inputSeq.reload = 0;
  prevLocalHp = hostP.maxHp || getDiff().playerMaxHp;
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
  clearReviveBeacons();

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
  const hostP = createPlayerState('host', localName, 0, 19, 1, profile.equippedSkin, SQUAD_COLORS[0]);
  sim.players.set('host', hostP);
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
  const p = sim.players.get('host');
  const maxHp = p.maxHp || diff.playerMaxHp;
  p.hp = Math.min(maxHp, p.hp + diff.clearHeal);
  audio.playRevive();
  showBanner(`STAGE ${ch.id} COMPLETE! +${diff.clearHeal} HP · ${currencyAmountHtml(ECONOMY.STORY_CHAPTER_CR, '+')}`, 2.8, true);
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
  if (el.storyRewardRow && el.storyRewardVal) {
    el.storyRewardVal.innerHTML = currencyAmountHtml(matchEarnedCredits, '+');
    el.storyRewardRow.classList.toggle('hidden', matchEarnedCredits <= 0);
  }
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
  if (el.storyRewardRow && el.storyRewardVal) {
    el.storyRewardVal.innerHTML = currencyAmountHtml(matchEarnedCredits, '+');
    el.storyRewardRow.classList.remove('hidden');
  }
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
    const scores = Array.isArray(ev.scores) ? ev.scores : buildScoreboardList(clientState.players);
    showGameOverModal(ev.wave, scores);
    return;
  }
  handleLocalEvent(ev);
}

function handleLocalEvent(ev) {
  const localId = getLocalPlayerId();
  switch (ev.k) {
    case 'shot': {
      effects.spawnTracer({ x: ev.sx, y: ev.sy, z: ev.sz }, { x: ev.ex, y: ev.ey, z: ev.ez }, ev.w);
      if (ev.who === localId) {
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
      if (ev.who === localId) {
        triggerHitMarker(ev.crit);
      }
      break;
    }
    case 'dash': {
      audio.playDash();
      break;
    }
    case 'reload': {
      if (ev.who === localId) audio.playReload(ev.done);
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
      const whoName = ev.who === localId ? 'YOU ARE DOWNED!' : `${ev.name || 'TEAMMATE'} IS DOWNED!`;
      showBanner(whoName, 3.0);
      break;
    }
    case 'kia': {
      audio.playDowned();
      const whoName = ev.who === localId ? 'YOU BLED OUT!' : `${ev.name || 'TEAMMATE'} IS KIA!`;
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
      showBanner(`WAVE ${ev.wave} CLEARED! +${healAmt} HP · ${currencyAmountHtml(ECONOMY.WAVE_CLEAR_CR, '+')} — WEAPON CRATE IN CENTER!`, 3.6, true);
      break;
    }
  }
}

// ---------- Snapshot Serialization & Client Interpolation (20 Hz Batched) ----------
function packPlayerDictEntry(p) {
  return {
    x: +p.x.toFixed(2),
    y: +p.y.toFixed(2),
    z: +p.z.toFixed(2),
    yaw: +p.yaw.toFixed(3),
    pitch: +p.pitch.toFixed(3),
    hp: Math.round(p.hp),
    maxHp: Math.round(p.maxHp || getDiff().playerMaxHp),
    dn: p.downed ? 1 : 0,
    kd: p.dead ? 1 : 0,
    dt: +p.downedTimer.toFixed(1),
    rp: +p.reviveProgress.toFixed(2),
    dc: +p.dashCooldown.toFixed(2),
    w: p.weaponId,
    tt: +p.tempWeaponTimer.toFixed(1),
    a: p.ammo,
    rl: p.reloading ? 1 : 0,
    k: p.kills,
    n: p.name,
    sk: p.skinId || 'STANDARD_ISSUE',
    sl: p.slot || 1,
    cl: p.color || SQUAD_COLORS[0],
  };
}

function applyPlayerDictEntry(target, d) {
  target.x = d.x;
  target.y = d.y;
  target.z = d.z;
  target.yaw = d.yaw;
  target.pitch = d.pitch;
  target.hp = d.hp;
  target.maxHp = d.maxHp || getDiff().playerMaxHp;
  target.downed = !!d.dn;
  target.dead = !!d.kd;
  target.downedTimer = d.dt;
  target.reviveProgress = d.rp;
  target.dashCooldown = d.dc;
  target.weaponId = d.w;
  target.tempWeaponTimer = d.tt;
  target.ammo = d.a;
  target.reloading = !!d.rl;
  target.kills = d.k;
  if (d.n) target.name = d.n;
  if (d.sk) target.skinId = d.sk;
  if (d.sl) target.slot = d.sl;
  if (d.cl) target.color = d.cl;
}

function sendSnapshotFromHost() {
  const playersDict = {};
  for (const [id, p] of sim.players.entries()) {
    playersDict[id] = packPlayerDictEntry(p);
  }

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

  net.broadcast({
    type: 'snap',
    m: activeMapId,
    df: activeDifficulty,
    w: sim.wave,
    er: sim.enemies.size + sim.spawnQueue.length,
    p: playersDict,
    e: enemiesArr,
    o: orbsArr,
    br: [],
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
  clientState.wave = snap.w;
  clientState.enemiesRemaining = snap.er;

  if (snap.p && typeof snap.p === 'object') {
    const activeIds = new Set(Object.keys(snap.p));
    for (const [id, d] of Object.entries(snap.p)) {
      let target = clientState.players.get(id);
      if (!target) {
        target = createPlayerState(id, d.n || 'ALLY', d.x, d.z, d.sl || 1, d.sk || 'STANDARD_ISSUE', d.cl || SQUAD_COLORS[0]);
        clientState.players.set(id, target);
      }
      applyPlayerDictEntry(target, d);
    }
    for (const id of clientState.players.keys()) {
      if (!activeIds.has(id)) {
        clientState.players.delete(id);
      }
    }
  }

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
function showGameOverModal(wave, scores = []) {
  el.goWave.textContent = wave;
  if (el.goRewardRow && el.goRewardVal) {
    el.goRewardVal.innerHTML = currencyAmountHtml(matchEarnedCredits, '+');
    el.goRewardRow.classList.remove('hidden');
  }
  if (el.goScoreboard) {
    el.goScoreboard.innerHTML = '';
    for (const s of scores) {
      const card = document.createElement('div');
      card.className = 'go-player';
      card.style.borderLeft = `3px solid ${s.color || SQUAD_COLORS[0]}`;
      card.innerHTML = `
        <span class="go-name" style="color:${s.color || '#38bdf8'}">${s.isHost ? '[HOST] ' : ''}${s.name}</span>
        <span class="go-kills">${s.kills} KILLS</span>
      `;
      el.goScoreboard.appendChild(card);
    }
  }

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

function updateHUD(localP, playersMap, wave, enemiesRemaining) {
  if (!localP) return;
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

  // Multi-Player Squad Status Panel (Co-Op)
  const localId = localP.id;
  const squadAll = playersMap ? Array.from(playersMap.values()) : [localP];
  const aliveTotal = squadAll.filter((pl) => !pl.downed && !pl.dead).length;
  if (el.hudSquadAlive) {
    el.hudSquadAlive.textContent = `${aliveTotal}/${squadAll.length} ALIVE`;
    el.hudSquadAlive.style.color = aliveTotal > 0 ? 'var(--green)' : 'var(--red)';
  }

  if (el.hudSquadList && gameMode === 'coop') {
    const teammates = squadAll
      .filter((pl) => pl.id !== localId)
      .sort((a, b) => (b.downed ? 1 : 0) - (a.downed ? 1 : 0) || (a.slot || 1) - (b.slot || 1));
    el.hudSquadList.innerHTML = '';
    for (const tm of teammates) {
      const tmMax = tm.maxHp || getDiff().playerMaxHp;
      const pct = Math.max(0, Math.min(100, (tm.hp / tmMax) * 100));
      const row = document.createElement('div');
      row.className = 'squad-hud-row';
      const statusHtml = tm.dead
        ? '<span class="tm-tag">KIA</span>'
        : tm.downed
          ? `<span class="tm-tag">${tm.downedTimer.toFixed(0)}s</span>`
          : `<span class="squad-hud-kills">${tm.kills}K</span>`;
      const fillCls = tm.downed || tm.dead ? 'fill-red' : pct > 50 ? 'fill-green' : pct > 25 ? 'fill-orange' : 'fill-red';
      row.innerHTML = `
        <div class="squad-hud-top">
          <span class="tm-dot" style="background:${tm.color || SQUAD_COLORS[0]}"></span>
          <span class="squad-hud-name">${tm.name}</span>
          ${statusHtml}
        </div>
        <div class="bar-track tm-track">
          <div class="bar-fill ${fillCls}" style="width:${pct}%"></div>
        </div>
      `;
      el.hudSquadList.appendChild(row);
    }
  }

  // Downed Alert & Shared Revive Bar
  if (localP.downed || localP.dead) {
    el.downedAlert.classList.remove('hidden');
    el.downedTimer.textContent = localP.dead ? 'KIA — NEXT WAVE' : `${Math.max(0, localP.downedTimer).toFixed(1)}s`;
  } else {
    el.downedAlert.classList.add('hidden');
  }

  let activeRevive = localP.downed ? localP.reviveProgress : 0;
  let reviveWho = '';
  if (!localP.downed && !localP.dead && playersMap) {
    for (const other of playersMap.values()) {
      if (other.id === localId || !other.downed || other.dead) continue;
      if (
        other.reviveProgress > activeRevive &&
        Math.hypot(other.x - localP.x, other.z - localP.z) <= PLAYER.REVIVE_RADIUS + 0.5
      ) {
        activeRevive = other.reviveProgress;
        reviveWho = other.name;
      }
    }
  }
  if (activeRevive > 0.01) {
    el.reviveBox.classList.remove('hidden');
    el.reviveLabel.textContent = localP.downed ? 'BEING REVIVED...' : `REVIVING ${reviveWho}...`;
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
      const lp = sim.players.get('host');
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
      updatePlayerSim(lp, soloInput, dt);
      updateEnemiesOnHost(dt, timeSec);
      updateOrbsOnHost(dt);
      updateStoryMode(dt);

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
      updateHUD(lp, sim.players, story.chapterIndex + 1, sim.enemies.size);
      syncMusicState(lp);
    } else if (role === 'host') {
      // 1. Update Host & up to 9 Clients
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
      const lp = sim.players.get('host');
      if (lp) updatePlayerSim(lp, hostInput, dt);
      for (const [id, pl] of sim.players.entries()) {
        if (id === 'host') continue;
        const inp = sim.clientInputs.get(id);
        if (inp) updatePlayerSim(pl, inp, dt);
      }

      // 2. Enemies, Orbs, Multi-Player Co-Op Revives, Waves
      updateEnemiesOnHost(dt, timeSec);
      updateOrbsOnHost(dt);
      updateCoopReviveAndGameOver(dt);
      updateWavesAndCrateOnHost(dt);

      // 3. Flush immediate events & 20 Hz batched snapshots
      if (sim.frameEvents.length > 0) {
        net.broadcast({ type: 'ev', list: sim.frameEvents });
        sim.frameEvents.length = 0;
      }
      snapshotAccum += dt;
      if (snapshotAccum >= NETWORK.SNAPSHOT_INTERVAL) {
        snapshotAccum -= NETWORK.SNAPSHOT_INTERVAL;
        sendSnapshotFromHost();
      }

      // 4. Local Camera, Viewmodel, Remote Avatars, Multi-Beacons, Crate, Orbs
      if (lp) {
        const targetEyeY = lp.downed || lp.dead ? PLAYER.DOWNED_EYE_HEIGHT : PLAYER.EYE_HEIGHT;
        const slideDip = !lp.downed && !lp.dead && lp.dashTimer > 0 ? -0.28 : 0;
        camera.position.set(lp.x, lp.y + targetEyeY + slideDip, lp.z);
        camera.rotation.set(localLook.pitch, localLook.yaw, strafeTilt);
        const desiredFov = !lp.downed && !lp.dead && lp.dashTimer > 0 ? 81 : 75;
        if (Math.abs(camera.fov - desiredFov) > 0.05) {
          camera.fov += (desiredFov - camera.fov) * Math.min(1, dt * 14);
          camera.updateProjectionMatrix();
        }

        const moveSpeed = lp.grounded && isMovingHoriz ? PLAYER.SPEED : 0;
        const w = WEAPONS[lp.weaponId] || WEAPONS.PULSE_RIFLE;
        const reloadProg = lp.reloading ? 1 - lp.reloadTimer / w.reloadTime : 0;
        viewmodel.update(dt, moveSpeed, lp.grounded, lp.reloading, reloadProg, w.color, lp.downed || lp.dead);
      }

      syncRemotePlayerAvatars(dt, sim.players, 'host');
      syncReviveBeacons(dt, sim.players);

      weaponCrate.update(dt, sim.crate.active, sim.crate.x, sim.crate.y, sim.crate.z, sim.crate.weaponId);
      effects.syncOrbs(sim.orbs);
      updateHUD(lp, sim.players, sim.wave, sim.enemies.size + sim.spawnQueue.length);
      syncMusicState(lp);
    } else {
      // CLIENT MODE: Stream compact 20 Hz inputs/state & interpolate batched snapshots
      const myId = getLocalPlayerId();
      const lp = clientState.players.get(myId) || clientState.players.get('host');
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
          yaw: +localLook.yaw.toFixed(3),
          pitch: +localLook.pitch.toFixed(3),
          skin: profile.equippedSkin,
          isFiring: shootingNow ? 1 : 0,
          isDowned: lp?.downed ? 1 : 0,
          hp: lp ? Math.round(lp.hp) : 100,
          pos: [+clientPredictedPos.x.toFixed(2), +clientPredictedPos.y.toFixed(2), +clientPredictedPos.z.toFixed(2)],
          j: inputSeq.jump,
          d: inputSeq.dash,
          r: inputSeq.reload,
        });
      }

      if (lp) {
        const lw = WEAPONS[lp.weaponId] || WEAPONS.PULSE_RIFLE;
        if (clientPredictedFireCd > 0) clientPredictedFireCd -= dt;
        if (shootingNow && !lp.downed && !lp.dead && !lp.reloading && lp.ammo > 0 && clientPredictedFireCd <= 0) {
          clientPredictedFireCd = lw.fireInterval;
          viewmodel.triggerShot(lw.color);
          audio.playShot(lw.id, 1.0);
        }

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

        const eyeY = lp.downed || lp.dead ? PLAYER.DOWNED_EYE_HEIGHT : PLAYER.EYE_HEIGHT;
        camera.position.set(clientPredictedPos.x, clientPredictedPos.y + eyeY, clientPredictedPos.z);
        camera.rotation.set(localLook.pitch, localLook.yaw, strafeTilt);

        const moveSpeed = isMovingHoriz ? PLAYER.SPEED : 0;
        if (lp.reloading) {
          clientReloadElapsed = Math.min(lw.reloadTime, clientReloadElapsed + dt);
        } else {
          clientReloadElapsed = 0;
        }
        const clientReloadProg = lp.reloading ? clientReloadElapsed / lw.reloadTime : 0;
        viewmodel.update(dt, moveSpeed, true, lp.reloading, clientReloadProg, lw.color, lp.downed || lp.dead);
      }

      syncRemotePlayerAvatars(dt, clientState.players, myId);
      syncReviveBeacons(dt, clientState.players);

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

      weaponCrate.update(
        dt,
        clientState.crate.active,
        clientState.crate.x,
        clientState.crate.y,
        clientState.crate.z,
        clientState.crate.weaponId
      );
      effects.syncOrbs(clientState.orbs);
      updateHUD(lp, clientState.players, clientState.wave, clientState.enemiesRemaining);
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
