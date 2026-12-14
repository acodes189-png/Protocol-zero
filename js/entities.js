import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';
import { ARENA, ENEMY_TYPES, OPERATOR_SKINS, PLAYER, WEAPONS } from './config.js';

export function getOperatorSkin(skinId) {
  return OPERATOR_SKINS[skinId] || OPERATOR_SKINS.STANDARD_ISSUE;
}

// Shared geometries & materials cache (zero per-spawn allocations)
let shared = null;

export function getSharedAssets() {
  if (shared) return shared;

  shared = {
    // Hit flash
    flashMat: new THREE.MeshBasicMaterial({ color: 0xffffff }),

    // Stalker Quad-Thruster Recon Drone (brushed white/grey composite + charcoal pods + crimson eye)
    stalkerChassisGeo: new THREE.BoxGeometry(0.68, 0.28, 0.88),
    stalkerCowlGeo: new THREE.BoxGeometry(0.46, 0.14, 0.56),
    stalkerWingGeo: new THREE.BoxGeometry(0.55, 0.08, 0.26),
    stalkerPodGeo: new THREE.CylinderGeometry(0.14, 0.16, 0.18, 6),
    stalkerRotorGeo: new THREE.TorusGeometry(0.24, 0.035, 4, 8),
    stalkerLensGeo: new THREE.CylinderGeometry(0.11, 0.11, 0.1, 8),
    stalkerMat: new THREE.MeshLambertMaterial({ color: 0xf1f5f9 }),
    stalkerAccentMat: new THREE.MeshLambertMaterial({ color: 0x1e293b }),
    stalkerCoreMat: new THREE.MeshBasicMaterial({ color: 0xdc2626 }),
    stalkerRotorMat: new THREE.MeshBasicMaterial({ color: 0x475569 }),
    stalkerTelegraphMat: new THREE.MeshBasicMaterial({ color: 0xf59e0b }),

    // Sentinel Tripod Walker (desert-tan + gunmetal plating + subtle red targeting laser)
    tripodBodyGeo: new THREE.CylinderGeometry(0.48, 0.6, 0.62, 8),
    tripodGyroGeo: new THREE.OctahedronGeometry(0.28, 0),
    tripodFinGeo: new THREE.BoxGeometry(0.08, 0.42, 0.48),
    tripodBarrelGeo: new THREE.CylinderGeometry(0.065, 0.08, 1.15, 6),
    tripodEmitterGeo: new THREE.CylinderGeometry(0.09, 0.09, 0.1, 8),
    tripodHipGeo: new THREE.BoxGeometry(0.18, 0.68, 0.18),
    tripodKneeGeo: new THREE.BoxGeometry(0.22, 0.22, 0.22),
    tripodShinGeo: new THREE.BoxGeometry(0.14, 0.96, 0.14),
    tripodFootGeo: new THREE.BoxGeometry(0.28, 0.1, 0.34),
    tripodMat: new THREE.MeshLambertMaterial({ color: 0xb49a78 }),
    tripodTrimMat: new THREE.MeshLambertMaterial({ color: 0x334155 }),
    tripodEyeMat: new THREE.MeshBasicMaterial({ color: 0xdc2626 }),
    tripodLineMat: new THREE.LineBasicMaterial({ color: 0xdc2626 }),

    // Juggernaut & Warden Prime Mech (charcoal-steel + hazard-amber + glowing amber/orange core)
    jugTorsoGeo: new THREE.BoxGeometry(1.7, 1.35, 1.08),
    jugChestPlateGeo: new THREE.BoxGeometry(1.55, 0.38, 0.22),
    jugHeadGeo: new THREE.BoxGeometry(0.58, 0.42, 0.56),
    jugVisorGeo: new THREE.BoxGeometry(0.44, 0.1, 0.06),
    jugPauldronGeo: new THREE.BoxGeometry(0.62, 0.68, 0.98),
    jugForearmGeo: new THREE.BoxGeometry(0.38, 0.38, 0.85),
    jugRotaryGeo: new THREE.CylinderGeometry(0.13, 0.15, 0.82, 6),
    jugMuzzleGeo: new THREE.CylinderGeometry(0.14, 0.14, 0.08, 8),
    jugThighGeo: new THREE.BoxGeometry(0.48, 0.62, 0.52),
    jugGreaveGeo: new THREE.BoxGeometry(0.58, 0.74, 0.62),
    jugBootGeo: new THREE.BoxGeometry(0.64, 0.2, 0.78),
    jugCavityGeo: new THREE.BoxGeometry(0.86, 0.62, 0.16),
    jugCoreGeo: new THREE.BoxGeometry(0.68, 0.48, 0.18),
    jugCageBarGeo: new THREE.BoxGeometry(0.86, 0.06, 0.06),
    jugMat: new THREE.MeshLambertMaterial({ color: 0x1f2937 }),
    jugDarkMat: new THREE.MeshLambertMaterial({ color: 0x1e293b }),
    jugSteelMat: new THREE.MeshLambertMaterial({ color: 0x475569 }),
    jugAmberMat: new THREE.MeshLambertMaterial({ color: 0xd97706 }),
    jugCoreMat: new THREE.MeshBasicMaterial({ color: 0xf97316 }),

    // Warden Prime Boss (charcoal-steel + hazard-amber + crimson shoulder accents)
    wardenMat: new THREE.MeshLambertMaterial({ color: 0x1f2937 }),
    wardenGoldMat: new THREE.MeshLambertMaterial({ color: 0xd97706 }),
    wardenShoulderGeo: new THREE.BoxGeometry(0.44, 0.44, 1.05),
    wardenCannonGlowMat: new THREE.MeshBasicMaterial({ color: 0xf59e0b }),

    // Shielded Data Cores (Stage 2)
    corePedestalGeo: new THREE.BoxGeometry(1.12, 0.28, 1.12),
    coreStrutGeo: new THREE.BoxGeometry(0.13, 1.9, 0.13),
    coreCrystalGeo: new THREE.OctahedronGeometry(0.46, 0),
    coreBeaconGeo: new THREE.OctahedronGeometry(0.24, 0),
    terminalBodyMat: new THREE.MeshLambertMaterial({ color: 0x1a2536 }),
    terminalRedMat: new THREE.MeshBasicMaterial({ color: 0xff2a4b }),
    terminalGreenMat: new THREE.MeshBasicMaterial({ color: 0x22e58a }),

    // Explosive Red Barrels
    barrelBodyGeo: new THREE.CylinderGeometry(0.42, 0.42, 1.25, 10),
    barrelBandGeo: new THREE.CylinderGeometry(0.435, 0.435, 0.22, 10),
    barrelRimGeo: new THREE.CylinderGeometry(0.44, 0.44, 0.08, 10),
    barrelRedMat: new THREE.MeshLambertMaterial({ color: 0xd91c2b }),
    barrelBandMat: new THREE.MeshBasicMaterial({ color: 0xffd166 }),

    // Projectiles & FX
    tracerGeo: new THREE.CylinderGeometry(0.048, 0.048, 1, 5),
    railTracerGeo: new THREE.CylinderGeometry(0.11, 0.11, 1, 6),
    orbGeo: new THREE.SphereGeometry(0.28, 8, 6),
    orbTripodMat: new THREE.MeshBasicMaterial({ color: 0xd946ef }),
    orbJugMat: new THREE.MeshBasicMaterial({ color: 0xff6b00 }),
    orbWardenMat: new THREE.MeshBasicMaterial({ color: 0xff2244 }),
    orbStalkerMat: new THREE.MeshBasicMaterial({ color: 0xff2035 }),
    particleGeo: new THREE.BoxGeometry(0.18, 0.18, 0.18),
    particleMats: {
      red: new THREE.MeshBasicMaterial({ color: 0xff355e }),
      purple: new THREE.MeshBasicMaterial({ color: 0xc084fc }),
      orange: new THREE.MeshBasicMaterial({ color: 0xff9f1c }),
      cyan: new THREE.MeshBasicMaterial({ color: 0x00f0ff }),
      green: new THREE.MeshBasicMaterial({ color: 0x22e58a }),
    },
    tracerMats: {
      PULSE_RIFLE: new THREE.MeshBasicMaterial({ color: 0x00f0ff }),
      PLASMA_SHOTGUN: new THREE.MeshBasicMaterial({ color: 0xff6b2b }),
      RAPID_RIFLE: new THREE.MeshBasicMaterial({ color: 0x22e58a }),
      PIERCING_RAILGUN: new THREE.MeshBasicMaterial({ color: 0xd946ef }),
    },
  };
  shared.tracerGeo.rotateX(Math.PI / 2);
  shared.railTracerGeo.rotateX(Math.PI / 2);
  shared.stalkerRotorGeo.rotateX(Math.PI / 2);
  shared.stalkerLensGeo.rotateX(Math.PI / 2);
  shared.tripodBarrelGeo.rotateX(Math.PI / 2);
  shared.tripodEmitterGeo.rotateX(Math.PI / 2);
  shared.jugRotaryGeo.rotateX(Math.PI / 2);
  shared.jugMuzzleGeo.rotateX(Math.PI / 2);
  return shared;
}

function buildTacticalCarbine(bodyMat, darkMat, steelMat, accentMat, reticleMat) {
  const group = new THREE.Group();

  // Bullpup / Carbine receiver & buttpad
  const receiver = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.1, 0.42), bodyMat);
  const buttpad = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.13, 0.08), darkMat);
  buttpad.position.set(0, -0.02, 0.22);

  // Pistol grip & angled foregrip
  const pistolGrip = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.11, 0.055), darkMat);
  pistolGrip.position.set(0, -0.09, 0.04);
  pistolGrip.rotation.x = 0.25;

  const foregrip = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.085, 0.045), darkMat);
  foregrip.position.set(0, -0.075, -0.24);
  foregrip.rotation.x = -0.35;

  // Box magazine
  const magazine = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.13, 0.075), steelMat);
  magazine.position.set(0, -0.1, 0.13);
  magazine.rotation.x = 0.14;

  // Vented barrel shroud + fluted barrel + muzzle brake
  const shroud = new THREE.Mesh(new THREE.BoxGeometry(0.082, 0.068, 0.26), darkMat);
  shroud.position.set(0, 0.022, -0.26);
  const barrel = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.032, 0.24), steelMat);
  barrel.position.set(0, 0.022, -0.44);
  const muzzle = new THREE.Mesh(new THREE.BoxGeometry(0.044, 0.044, 0.055), darkMat);
  muzzle.position.set(0, 0.022, -0.56);

  // Accent status strip along shroud
  const strip = new THREE.Mesh(new THREE.BoxGeometry(0.086, 0.014, 0.22), accentMat);
  strip.position.set(0, 0.026, -0.25);

  // Top Picatinny rail
  const rail = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.016, 0.44), steelMat);
  rail.position.set(0, 0.062, -0.08);

  // Holographic reflex sight frame + tiny glowing green reticle dot
  const opticBase = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.014, 0.09), darkMat);
  opticBase.position.set(0, 0.076, -0.03);
  const opticLeft = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.038, 0.07), darkMat);
  opticLeft.position.set(-0.02, 0.1, -0.03);
  const opticRight = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.038, 0.07), darkMat);
  opticRight.position.set(0.02, 0.1, -0.03);
  const opticTop = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.008, 0.07), darkMat);
  opticTop.position.set(0, 0.12, -0.03);
  const reticleDot = new THREE.Mesh(new THREE.BoxGeometry(0.005, 0.005, 0.005), reticleMat);
  reticleDot.position.set(0, 0.1, -0.03);

  // Animated bolt/slide on right side of receiver
  const boltSlide = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.028, 0.11), steelMat);
  boltSlide.position.set(0.04, 0.025, -0.04);

  group.add(
    receiver,
    buttpad,
    pistolGrip,
    foregrip,
    magazine,
    shroud,
    barrel,
    muzzle,
    strip,
    rail,
    opticBase,
    opticLeft,
    opticRight,
    opticTop,
    reticleDot,
    boltSlide
  );
  return { group, boltSlide };
}

export class WeaponViewmodel {
  constructor(camera, accentColor, skinId = 'STANDARD_ISSUE') {
    this.root = new THREE.Group();
    this.gun = new THREE.Group();
    this.root.add(this.gun);
    camera.add(this.root);

    this.basePos = new THREE.Vector3(0.27, -0.23, -0.44);
    this.gun.position.copy(this.basePos);

    const skin = getOperatorSkin(skinId);
    this.bodyMat = new THREE.MeshLambertMaterial({ color: skin.rifleBody });
    this.darkMat = new THREE.MeshLambertMaterial({ color: skin.trim });
    this.polymerMat = new THREE.MeshLambertMaterial({ color: skin.rifleAccent });
    this.reticleMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
    this.accentMat = new THREE.MeshBasicMaterial({ color: accentColor });

    const carbine = buildTacticalCarbine(
      this.bodyMat,
      this.darkMat,
      this.polymerMat,
      this.accentMat,
      this.reticleMat
    );
    this.gun.add(carbine.group);
    this.boltSlide = carbine.boltSlide;
    this.boltBaseZ = -0.04;

    // Muzzle flash
    const flashMat = new THREE.MeshBasicMaterial({
      color: 0xfef08a,
      transparent: true,
      opacity: 0.9,
    });
    this.muzzleFlash = new THREE.Mesh(new THREE.OctahedronGeometry(0.055, 0), flashMat);
    this.muzzleFlash.position.set(0, 0.022, -0.6);
    this.muzzleFlash.visible = false;
    this.gun.add(this.muzzleFlash);

    this.bobTimer = 0;
    this.recoil = 0;
    this.flashTimer = 0;
  }

  setSkin(skinId) {
    const skin = getOperatorSkin(skinId);
    this.bodyMat.color.setHex(skin.rifleBody);
    this.darkMat.color.setHex(skin.trim);
    this.polymerMat.color.setHex(skin.rifleAccent);
  }

  getWorldMuzzlePos(outVec) {
    this.muzzleFlash.updateWorldMatrix(true, false);
    return this.muzzleFlash.getWorldPosition(outVec);
  }

  triggerShot(colorHex) {
    this.recoil = 1.0;
    this.flashTimer = 0.045;
    this.muzzleFlash.visible = true;
    this.muzzleFlash.rotation.z = Math.random() * Math.PI;
    this.muzzleFlash.material.color.setHex(colorHex || 0xfef08a);
  }

  update(dt, moveSpeed, grounded, reloading, reloadProgress, weaponColorHex, hidden = false) {
    this.root.visible = !hidden;
    if (hidden) return;

    this.accentMat.color.setHex(weaponColorHex);

    if (this.flashTimer > 0) {
      this.flashTimer -= dt;
      if (this.flashTimer <= 0) this.muzzleFlash.visible = false;
    }

    this.recoil = Math.max(0, this.recoil - dt * 9.0);
    if (this.boltSlide) {
      this.boltSlide.position.z = this.boltBaseZ + this.recoil * 0.075;
    }

    if (grounded && moveSpeed > 0.4) {
      this.bobTimer += dt * (7.5 + moveSpeed * 0.35);
    } else {
      this.bobTimer += dt * 1.4;
    }

    const bobScale = grounded && moveSpeed > 0.4 ? 0.013 : 0.002;
    const bobX = Math.cos(this.bobTimer) * bobScale;
    const bobY = Math.abs(Math.sin(this.bobTimer)) * bobScale * 1.2;

    this.gun.position.set(
      this.basePos.x + bobX,
      this.basePos.y - bobY,
      this.basePos.z + this.recoil * 0.06
    );

    let targetPitch = this.recoil * 0.12;
    let targetRoll = 0;
    if (reloading) {
      const wave = Math.sin(reloadProgress * Math.PI);
      targetPitch -= wave * 0.7;
      targetRoll = wave * 0.35;
    }
    this.gun.rotation.set(targetPitch, 0, targetRoll);
  }
}

function createOverheadSprite() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 84;
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: true });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(2.2, 0.72, 1);
  return { sprite, canvas, ctx, tex };
}

function redrawOverheadCanvas(ctx, tex, name, hpRatio, downed, dead, accentCss) {
  ctx.clearRect(0, 0, 256, 84);

  // Nametag plate
  ctx.fillStyle = '#0f1216';
  ctx.fillRect(16, 8, 224, 38);
  ctx.strokeStyle = accentCss || '#38bdf8';
  ctx.lineWidth = 3;
  ctx.strokeRect(16, 8, 224, 38);

  ctx.fillStyle = dead ? '#94a3b8' : '#e2e8f0';
  ctx.font = 'bold 21px Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText((name || 'ALLY').slice(0, 14), 128, 28);

  // Health bar track underneath
  ctx.fillStyle = '#0f1216';
  ctx.fillRect(28, 52, 200, 16);
  ctx.strokeStyle = '#2a313c';
  ctx.lineWidth = 2;
  ctx.strokeRect(28, 52, 200, 16);

  if (dead) {
    ctx.fillStyle = '#ef4444';
    ctx.font = 'bold 11px Consolas, monospace';
    ctx.fillText('KIA', 128, 60);
  } else if (downed) {
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(30, 54, 196, 12);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 10px Consolas, monospace';
    ctx.fillText('DOWNED', 128, 60);
  } else {
    const ratio = Math.max(0, Math.min(1, hpRatio));
    const fillColor = ratio > 0.5 ? '#22c55e' : ratio > 0.25 ? '#f59e0b' : '#ef4444';
    ctx.fillStyle = fillColor;
    ctx.fillRect(30, 54, Math.round(196 * ratio), 12);
  }

  tex.needsUpdate = true;
}

function buildArticulatedOperatorMesh(skin) {
  const mats = {
    armorMat: new THREE.MeshLambertMaterial({ color: skin.armor }),
    darkMat: new THREE.MeshLambertMaterial({ color: skin.trim }),
    steelMat: new THREE.MeshLambertMaterial({ color: skin.rig }),
    accentMat: new THREE.MeshBasicMaterial({ color: skin.visor }),
    rifleBodyMat: new THREE.MeshLambertMaterial({ color: skin.rifleBody }),
    rifleAccentMat: new THREE.MeshLambertMaterial({ color: skin.rifleAccent }),
    reticleMat: new THREE.MeshBasicMaterial({ color: 0x22c55e }),
  };

  const bodyPivot = new THREE.Group();

  // Articulated Legs with Knee Guards & Boots
  const thighGeo = new THREE.BoxGeometry(0.22, 0.42, 0.24);
  const shinGeo = new THREE.BoxGeometry(0.2, 0.4, 0.22);
  const bootGeo = new THREE.BoxGeometry(0.23, 0.12, 0.3);

  const buildLeg = (xOff) => {
    const pivot = new THREE.Group();
    pivot.position.set(xOff, 0.84, 0);
    const thigh = new THREE.Mesh(thighGeo, mats.armorMat);
    thigh.position.y = -0.21;
    const shin = new THREE.Mesh(shinGeo, mats.darkMat);
    shin.position.y = -0.58;
    const boot = new THREE.Mesh(bootGeo, mats.steelMat);
    boot.position.set(0, -0.78, -0.03);
    pivot.add(thigh, shin, boot);
    return pivot;
  };

  const leftLegPivot = buildLeg(-0.17);
  const rightLegPivot = buildLeg(0.17);
  bodyPivot.add(leftLegPivot, rightLegPivot);

  // Chest Rig, Pouches, Shoulder Pads & Backpack (grouped on upperBody for breathing animation)
  const upperBodyPivot = new THREE.Group();
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.72, 0.36), mats.armorMat);
  torso.position.y = 1.2;
  const chestRig = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.38, 0.4), mats.darkMat);
  chestRig.position.y = 1.24;
  const chestStripe = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 0.42), mats.accentMat);
  chestStripe.position.y = 1.32;
  const pouchL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 0.1), mats.steelMat);
  pouchL.position.set(-0.16, 1.06, -0.21);
  const pouchR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 0.1), mats.steelMat);
  pouchR.position.set(0.16, 1.06, -0.21);
  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.5, 0.2), mats.darkMat);
  pack.position.set(0, 1.22, 0.26);
  const padGeo = new THREE.BoxGeometry(0.22, 0.22, 0.28);
  const padL = new THREE.Mesh(padGeo, mats.accentMat);
  padL.position.set(-0.4, 1.46, 0);
  const padR = new THREE.Mesh(padGeo, mats.accentMat);
  padR.position.set(0.4, 1.46, 0);
  upperBodyPivot.add(torso, chestRig, chestStripe, pouchL, pouchR, pack, padL, padR);

  // Tactical Helmet + Colored Visor
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 1.72, 0);
  const helmet = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.36, 0.4), mats.armorMat);
  const brim = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.06, 0.42), mats.darkMat);
  brim.position.set(0, 0.12, -0.02);
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.11, 0.06), mats.accentMat);
  visor.position.set(0, 0.02, -0.2);
  headPivot.add(helmet, brim, visor);
  upperBodyPivot.add(headPivot);

  // Articulated Weapon Arms + Multi-part Carbine
  const weaponPivot = new THREE.Group();
  weaponPivot.position.set(0.36, 1.36, -0.05);
  const armR = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.15, 0.48), mats.armorMat);
  armR.position.set(0, -0.04, -0.18);
  const armL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.46), mats.armorMat);
  armL.position.set(-0.46, -0.05, -0.24);
  armL.rotation.y = -0.58;

  const carbine = buildTacticalCarbine(
    mats.rifleBodyMat,
    mats.darkMat,
    mats.rifleAccentMat,
    mats.accentMat,
    mats.reticleMat
  );
  carbine.group.position.set(-0.1, 0.02, -0.44);
  carbine.group.scale.setScalar(1.25);

  weaponPivot.add(armR, armL, carbine.group);
  upperBodyPivot.add(weaponPivot);
  bodyPivot.add(upperBodyPivot);

  return {
    mats,
    bodyPivot,
    upperBodyPivot,
    leftLegPivot,
    rightLegPivot,
    headPivot,
    weaponPivot,
  };
}

function applySkinToOperatorMats(mats, skinId) {
  const skin = getOperatorSkin(skinId);
  mats.armorMat.color.setHex(skin.armor);
  mats.darkMat.color.setHex(skin.trim);
  mats.steelMat.color.setHex(skin.rig);
  mats.accentMat.color.setHex(skin.visor);
  mats.rifleBodyMat.color.setHex(skin.rifleBody);
  mats.rifleAccentMat.color.setHex(skin.rifleAccent);
}

export class LobbyOperatorShowcase {
  constructor(scene, skinId = 'STANDARD_ISSUE') {
    this.root = new THREE.Group();
    this.root.position.set(0, ARENA.PLATFORM_HEIGHT, 0);
    scene.add(this.root);

    this.turntable = new THREE.Group();
    this.root.add(this.turntable);

    // Lightweight Industrial Showcase Pedestal (pure MeshLambertMaterial & MeshBasicMaterial)
    const baseMat = new THREE.MeshLambertMaterial({ color: 0x334155 });
    const deckMat = new THREE.MeshLambertMaterial({ color: 0x1e293b });
    const steelMat = new THREE.MeshLambertMaterial({ color: 0x64748b });
    this.trimMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });

    const basePedestal = new THREE.Mesh(new THREE.CylinderGeometry(1.38, 1.54, 0.18, 8), baseMat);
    basePedestal.position.y = 0.09;
    const deck = new THREE.Mesh(new THREE.CylinderGeometry(1.14, 1.24, 0.1, 16), deckMat);
    deck.position.y = 0.23;
    const trimRing = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.025, 4, 24), this.trimMat);
    trimRing.rotation.x = Math.PI / 2;
    trimRing.position.y = 0.28;
    this.turntable.add(basePedestal, deck, trimRing);

    const boltGeo = new THREE.BoxGeometry(0.14, 0.06, 0.14);
    for (let i = 0; i < 4; i++) {
      const ang = (i * Math.PI) / 2 + Math.PI / 4;
      const bolt = new THREE.Mesh(boltGeo, steelMat);
      bolt.position.set(Math.cos(ang) * 1.28, 0.2, Math.sin(ang) * 1.28);
      bolt.rotation.y = ang;
      this.turntable.add(bolt);
    }

    // Articulated 3D Operator standing on pedestal facing +Z (buildArticulatedOperatorMesh faces -Z, so rotate Y by PI)
    const skin = getOperatorSkin(skinId);
    this.currentSkinId = skin.id;
    this.rig = buildArticulatedOperatorMesh(skin);
    this.trimMat.color.setHex(skin.visor);

    this.operatorWrap = new THREE.Group();
    this.operatorWrap.position.y = 0.28;
    this.operatorWrap.rotation.y = Math.PI;
    this.operatorWrap.add(this.rig.bodyPivot);

    // Confident showcase stance
    this.rig.leftLegPivot.position.x = -0.21;
    this.rig.rightLegPivot.position.x = 0.21;
    this.rig.leftLegPivot.rotation.z = 0.05;
    this.rig.rightLegPivot.rotation.z = -0.05;
    this.rig.weaponPivot.position.set(0.32, 1.33, -0.04);
    this.rig.weaponPivot.rotation.set(0.14, 0.36, -0.06);

    this.turntable.add(this.operatorWrap);
    this.yaw = 0.18;
    this.targetYaw = 0.18;
  }

  setVisible(visible) {
    this.root.visible = !!visible;
  }

  setSkin(skinId) {
    const skin = getOperatorSkin(skinId);
    this.currentSkinId = skin.id;
    applySkinToOperatorMats(this.rig.mats, skinId);
    this.trimMat.color.setHex(skin.visor);
  }

  getSkinId() {
    return this.currentSkinId;
  }

  rotateBy(deltaYaw) {
    this.targetYaw += deltaYaw;
  }

  resetRotation() {
    this.targetYaw = 0.18;
  }

  update(dt, timeSec) {
    if (!this.root.visible) return;
    this.yaw += (this.targetYaw - this.yaw) * Math.min(1, dt * 12);
    this.turntable.rotation.y = this.yaw;

    // Subtle idle breathing & ready micro-motion
    const breath = Math.sin(timeSec * 2.1);
    this.rig.upperBodyPivot.position.y = breath * 0.016;
    this.rig.weaponPivot.position.y = 1.33 + Math.sin(timeSec * 2.1 - 0.5) * 0.014;
    this.rig.weaponPivot.rotation.x = 0.14 + breath * 0.02;
    this.rig.headPivot.rotation.y = Math.sin(timeSec * 0.85) * 0.11;
    this.rig.headPivot.rotation.x = Math.sin(timeSec * 1.4) * 0.025;
  }
}

export class TeammateAvatar {
  constructor(scene, isHostTeammate, skinId = 'STANDARD_ISSUE', accentCssOverride = null) {
    this.scene = scene;
    this.root = new THREE.Group();
    scene.add(this.root);

    const accentCss = accentCssOverride || (isHostTeammate ? '#2563eb' : '#ea580c');
    const skin = getOperatorSkin(skinId);
    const built = buildArticulatedOperatorMesh(skin);

    this.mats = built.mats;
    this.currentSkinId = skin.id;
    this.bodyPivot = built.bodyPivot;
    this.leftLegPivot = built.leftLegPivot;
    this.rightLegPivot = built.rightLegPivot;
    this.headPivot = built.headPivot;
    this.weaponPivot = built.weaponPivot;
    this.root.add(this.bodyPivot);

    // Floating Overhead Name Tag + Live Health Bar
    this.accentCss = accentCss;
    this.currentName = 'ALLY';
    this._overheadKey = '';
    const oh = createOverheadSprite();
    this.nameSprite = oh.sprite;
    this.overheadCtx = oh.ctx;
    this.overheadTex = oh.tex;
    this.nameSprite.position.set(0, 2.38, 0);
    this.root.add(this.nameSprite);
    this._syncOverhead(1.0, false, false);

    this.targetPos = new THREE.Vector3();
    this.targetYaw = 0;
    this.targetPitch = 0;
    this.walkCycle = 0;
    this.prevPos = new THREE.Vector3();
  }

  _syncOverhead(hpRatio, downed, dead) {
    const pct = Math.max(0, Math.min(100, Math.round(hpRatio * 100)));
    const key = `${this.currentName}|${this.accentCss}|${pct}|${downed ? 1 : 0}|${dead ? 1 : 0}`;
    if (key === this._overheadKey) return;
    this._overheadKey = key;
    redrawOverheadCanvas(this.overheadCtx, this.overheadTex, this.currentName, hpRatio, downed, dead, this.accentCss);
  }

  setAccentCss(css) {
    if (!css || css === this.accentCss) return;
    this.accentCss = css;
    this._overheadKey = '';
  }

  setSkin(skinId) {
    if (!skinId || skinId === this.currentSkinId) return;
    this.currentSkinId = skinId;
    applySkinToOperatorMats(this.mats, skinId);
  }

  setName(name) {
    const clean = (name || 'ALLY').slice(0, 14);
    if (clean === this.currentName) return;
    this.currentName = clean;
    this._overheadKey = '';
  }

  dispose() {
    this.scene?.remove(this.root);
    this.root.traverse((obj) => {
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) {
        if (obj.material.map) obj.material.map.dispose();
        obj.material.dispose();
      }
    });
  }

  snapTo(x, y, z, yaw, pitch) {
    this.root.position.set(x, y, z);
    this.prevPos.set(x, y, z);
    this.targetPos.set(x, y, z);
    this.root.rotation.y = yaw;
    this.targetYaw = yaw;
    this.targetPitch = pitch;
  }

  update(dt, targetState, immediate = false) {
    if (!targetState) return;
    this.targetPos.set(targetState.x, targetState.y, targetState.z);
    this.targetYaw = targetState.yaw;
    this.targetPitch = targetState.pitch;

    if (immediate) {
      this.root.position.copy(this.targetPos);
      this.root.rotation.y = this.targetYaw;
    } else {
      const alpha = Math.min(1, dt * 18);
      this.root.position.lerp(this.targetPos, alpha);
      // Shortest angle lerp for yaw
      let diff = this.targetYaw - this.root.rotation.y;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.root.rotation.y += diff * alpha;
    }

    const dx = this.root.position.x - this.prevPos.x;
    const dz = this.root.position.z - this.prevPos.z;
    const speed = Math.hypot(dx, dz) / Math.max(dt, 0.001);
    this.prevPos.copy(this.root.position);

    const maxHp = targetState.maxHp || 100;
    this._syncOverhead((targetState.hp || 0) / maxHp, !!targetState.downed, !!targetState.dead);

    if (targetState.downed || targetState.dead) {
      // Collapse pose near floor
      this.bodyPivot.position.y = -0.35;
      this.bodyPivot.rotation.x = -Math.PI * 0.42;
      this.leftLegPivot.rotation.x = 0;
      this.rightLegPivot.rotation.x = 0;
      this.nameSprite.position.y = 1.65;
    } else {
      this.bodyPivot.position.y = 0;
      this.bodyPivot.rotation.x = 0;
      this.nameSprite.position.y = 2.38;

      if (speed > 0.6) {
        this.walkCycle += dt * Math.min(14, speed * 1.3);
        const swing = Math.sin(this.walkCycle) * 0.65;
        this.leftLegPivot.rotation.x = swing;
        this.rightLegPivot.rotation.x = -swing;
      } else {
        this.leftLegPivot.rotation.x *= Math.max(0, 1 - dt * 10);
        this.rightLegPivot.rotation.x *= Math.max(0, 1 - dt * 10);
      }
    }

    this.headPivot.rotation.x = this.targetPitch * 0.6;
    this.weaponPivot.rotation.x = this.targetPitch;
  }
}

export class ReviveBeacon {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    this.group.visible = false;
    scene.add(this.group);

    const cylGeo = new THREE.CylinderGeometry(PLAYER.REVIVE_RADIUS, PLAYER.REVIVE_RADIUS, 3.6, 20, 1, true);
    this.cylMat = new THREE.MeshBasicMaterial({
      color: 0x00f0ff,
      transparent: true,
      opacity: 0.24,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    this.cylinder = new THREE.Mesh(cylGeo, this.cylMat);
    this.cylinder.position.y = 1.8;

    const ringGeo = new THREE.RingGeometry(PLAYER.REVIVE_RADIUS - 0.16, PLAYER.REVIVE_RADIUS, 24);
    ringGeo.rotateX(-Math.PI / 2);
    this.ringMat = new THREE.MeshBasicMaterial({
      color: 0x00f0ff,
      transparent: true,
      opacity: 0.75,
      side: THREE.DoubleSide,
    });
    this.ring = new THREE.Mesh(ringGeo, this.ringMat);
    this.ring.position.y = 0.04;

    this.group.add(this.cylinder, this.ring);
    this.pulse = 0;
  }

  update(dt, active, x, y, z, reviveProgress) {
    this.group.visible = active;
    if (!active) {
      this.group.scale.y = 0.05;
      return;
    }
    this.group.position.set(x, y, z);
    this.group.scale.y = Math.min(1, this.group.scale.y + dt * 4.5);
    this.pulse += dt * 4.2;

    if (reviveProgress > 0) {
      this.cylMat.color.setHex(0x22e58a);
      this.ringMat.color.setHex(0x22e58a);
      this.cylMat.opacity = 0.26 + reviveProgress * 0.28;
    } else {
      this.cylMat.color.setHex(0x00f0ff);
      this.ringMat.color.setHex(0x00f0ff);
      this.cylMat.opacity = 0.18 + Math.sin(this.pulse) * 0.06;
    }
  }

  dispose() {
    this.scene?.remove(this.group);
    this.cylinder.geometry.dispose();
    this.cylMat.dispose();
    this.ring.geometry.dispose();
    this.ringMat.dispose();
  }
}

export class WeaponCrate {
  constructor(scene) {
    this.group = new THREE.Group();
    this.group.visible = false;
    scene.add(this.group);

    const frameMat = new THREE.MeshLambertMaterial({ color: 0x1d2b3a });
    this.coreMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff });

    const box = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.75, 0.95), frameMat);
    const core = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.28, 1.02), this.coreMat);
    const ringGeo = new THREE.TorusGeometry(0.95, 0.045, 4, 16);
    ringGeo.rotateX(Math.PI / 2);
    this.ring = new THREE.Mesh(ringGeo, this.coreMat);
    this.ring.position.y = -0.35;

    this.group.add(box, core, this.ring);
    this.spin = 0;
  }

  update(dt, active, x, y, z, weaponId) {
    this.group.visible = active;
    if (!active) return;

    const w = WEAPONS[weaponId] || WEAPONS.PLASMA_SHOTGUN;
    this.coreMat.color.setHex(w.color);
    this.spin += dt * 2.1;
    this.group.position.set(x, y + 0.65 + Math.sin(this.spin * 1.5) * 0.16, z);
    this.group.rotation.y = this.spin;
  }
}

export function createEnemyVisual(type, id) {
  const assets = getSharedAssets();
  const root = new THREE.Group();
  const hitMeshes = [];
  let flashTarget = null;
  let baseFlashMat = null;
  let lockLine = null;
  let weakpointMesh = null;
  let ringMesh = null;
  let gyroMesh = null;
  let rotorMeshes = null;

  if (type === 'stalker') {
    // Sleek Quad-Thruster Recon Drone
    const chassis = new THREE.Mesh(assets.stalkerChassisGeo, assets.stalkerMat);
    chassis.userData = { enemyId: id, isWeakpoint: false };

    const cowl = new THREE.Mesh(assets.stalkerCowlGeo, assets.stalkerAccentMat);
    cowl.position.set(0, 0.16, 0.02);
    cowl.userData = { enemyId: id, isWeakpoint: false };

    // Front glowing red optic camera lens
    const optic = new THREE.Mesh(assets.stalkerLensGeo, assets.stalkerCoreMat);
    optic.position.set(0, 0.02, -0.46);
    optic.userData = { enemyId: id, isWeakpoint: false };

    // Angled side wing-pods
    const wingL = new THREE.Mesh(assets.stalkerWingGeo, assets.stalkerMat);
    wingL.position.set(-0.52, 0.04, 0);
    wingL.rotation.z = 0.22;
    wingL.userData = { enemyId: id, isWeakpoint: false };

    const wingR = new THREE.Mesh(assets.stalkerWingGeo, assets.stalkerMat);
    wingR.position.set(0.52, 0.04, 0);
    wingR.rotation.z = -0.22;
    wingR.userData = { enemyId: id, isWeakpoint: false };

    root.add(chassis, cowl, optic, wingL, wingR);
    hitMeshes.push(chassis, cowl, wingL, wingR);

    // Four thruster nacelles with spinning rotor rings
    rotorMeshes = [];
    const podCoords = [
      [-0.72, 0.12, -0.36],
      [0.72, 0.12, -0.36],
      [-0.72, 0.12, 0.36],
      [0.72, 0.12, 0.36],
    ];
    for (const [px, py, pz] of podCoords) {
      const pod = new THREE.Mesh(assets.stalkerPodGeo, assets.stalkerAccentMat);
      pod.position.set(px, py, pz);
      pod.userData = { enemyId: id, isWeakpoint: false };
      const rotor = new THREE.Mesh(assets.stalkerRotorGeo, assets.stalkerRotorMat);
      rotor.position.set(px, py + 0.09, pz);
      root.add(pod, rotor);
      hitMeshes.push(pod);
      rotorMeshes.push(rotor);
    }

    ringMesh = optic;
    flashTarget = chassis;
    baseFlashMat = assets.stalkerMat;
  } else if (type === 'tripod') {
    // Tri-legged Tactical Turret Walker
    const housing = new THREE.Mesh(assets.tripodBodyGeo, assets.tripodMat);
    housing.position.y = 1.65;
    housing.userData = { enemyId: id, isWeakpoint: false };

    // Rotating central gyro-core
    gyroMesh = new THREE.Mesh(assets.tripodGyroGeo, assets.tripodEyeMat);
    gyroMesh.position.y = 2.15;
    gyroMesh.userData = { enemyId: id, isWeakpoint: false };

    // Dual side stabilizer fins
    const finL = new THREE.Mesh(assets.tripodFinGeo, assets.tripodTrimMat);
    finL.position.set(-0.56, 1.85, 0.05);
    finL.rotation.z = 0.18;
    finL.userData = { enemyId: id, isWeakpoint: false };

    const finR = new THREE.Mesh(assets.tripodFinGeo, assets.tripodTrimMat);
    finR.position.set(0.56, 1.85, 0.05);
    finR.rotation.z = -0.18;
    finR.userData = { enemyId: id, isWeakpoint: false };

    // Long sniper barrel + visible laser emitter lens
    const barrel = new THREE.Mesh(assets.tripodBarrelGeo, assets.jugDarkMat);
    barrel.position.set(0, 1.72, -0.78);
    barrel.userData = { enemyId: id, isWeakpoint: false };

    const emitter = new THREE.Mesh(assets.tripodEmitterGeo, assets.tripodEyeMat);
    emitter.position.set(0, 1.72, -1.36);

    root.add(housing, gyroMesh, finL, finR, barrel, emitter);
    hitMeshes.push(housing, gyroMesh, finL, finR, barrel);

    // Three articulated angled legs (hip + knee + shin + foot pad)
    for (let i = 0; i < 3; i++) {
      const ang = (i * Math.PI * 2) / 3;
      const legGroup = new THREE.Group();
      legGroup.rotation.y = ang;

      const hip = new THREE.Mesh(assets.tripodHipGeo, assets.tripodTrimMat);
      hip.position.set(0, 1.38, 0.56);
      hip.rotation.x = 0.58;
      hip.userData = { enemyId: id, isWeakpoint: false };

      const knee = new THREE.Mesh(assets.tripodKneeGeo, assets.tripodMat);
      knee.position.set(0, 1.05, 0.85);
      knee.userData = { enemyId: id, isWeakpoint: false };

      const shin = new THREE.Mesh(assets.tripodShinGeo, assets.jugDarkMat);
      shin.position.set(0, 0.54, 0.78);
      shin.rotation.x = -0.16;
      shin.userData = { enemyId: id, isWeakpoint: false };

      const foot = new THREE.Mesh(assets.tripodFootGeo, assets.tripodTrimMat);
      foot.position.set(0, 0.06, 0.72);
      foot.userData = { enemyId: id, isWeakpoint: false };

      legGroup.add(hip, knee, shin, foot);
      root.add(legGroup);
      hitMeshes.push(hip, knee, shin, foot);
    }

    const lineGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 1.72, 0),
      new THREE.Vector3(0, 1.72, -10),
    ]);
    lockLine = new THREE.Line(lineGeo, assets.tripodLineMat);
    lockLine.visible = false;
    lockLine.frustumCulled = false;

    flashTarget = housing;
    baseFlashMat = assets.tripodMat;
  } else {
    // Broad-Shouldered Bipedal Combat Mech (charcoal-steel + hazard-amber + amber/orange core)
    const isBoss = type === 'warden';
    const armorMat = isBoss ? assets.wardenMat : assets.jugMat;
    const pauldronMat = assets.jugAmberMat;

    const torso = new THREE.Mesh(assets.jugTorsoGeo, armorMat);
    torso.position.y = 2.02;
    torso.userData = { enemyId: id, isWeakpoint: false };

    const upperChest = new THREE.Mesh(assets.jugChestPlateGeo, pauldronMat);
    upperChest.position.set(0, 2.52, -0.46);
    upperChest.userData = { enemyId: id, isWeakpoint: false };

    const head = new THREE.Mesh(assets.jugHeadGeo, isBoss ? assets.wardenGoldMat : assets.jugDarkMat);
    head.position.set(0, 2.92, -0.05);
    head.userData = { enemyId: id, isWeakpoint: false };

    const visor = new THREE.Mesh(assets.jugVisorGeo, assets.wardenCannonGlowMat);
    visor.position.set(0, 2.93, -0.34);

    const leftPauldron = new THREE.Mesh(assets.jugPauldronGeo, pauldronMat);
    leftPauldron.position.set(-1.14, 2.42, 0);
    leftPauldron.rotation.z = 0.14;
    leftPauldron.userData = { enemyId: id, isWeakpoint: false };

    const rightPauldron = new THREE.Mesh(assets.jugPauldronGeo, pauldronMat);
    rightPauldron.position.set(1.14, 2.42, 0);
    rightPauldron.rotation.z = -0.14;
    rightPauldron.userData = { enemyId: id, isWeakpoint: false };

    // Twin Forearm-Mounted Rotary/Plasma Cannons
    const leftForearm = new THREE.Mesh(assets.jugForearmGeo, assets.jugDarkMat);
    leftForearm.position.set(-1.18, 1.72, -0.25);
    leftForearm.userData = { enemyId: id, isWeakpoint: false };
    const leftRotary = new THREE.Mesh(assets.jugRotaryGeo, assets.jugSteelMat);
    leftRotary.position.set(-1.18, 1.72, -0.78);
    leftRotary.userData = { enemyId: id, isWeakpoint: false };
    const leftMuzzle = new THREE.Mesh(assets.jugMuzzleGeo, assets.jugCoreMat);
    leftMuzzle.position.set(-1.18, 1.72, -1.2);

    const rightForearm = new THREE.Mesh(assets.jugForearmGeo, assets.jugDarkMat);
    rightForearm.position.set(1.18, 1.72, -0.25);
    rightForearm.userData = { enemyId: id, isWeakpoint: false };
    const rightRotary = new THREE.Mesh(assets.jugRotaryGeo, assets.jugSteelMat);
    rightRotary.position.set(1.18, 1.72, -0.78);
    rightRotary.userData = { enemyId: id, isWeakpoint: false };
    const rightMuzzle = new THREE.Mesh(assets.jugMuzzleGeo, assets.jugCoreMat);
    rightMuzzle.position.set(1.18, 1.72, -1.2);

    // Armored Leg Greaves (Thigh + Greave + Boot)
    const buildMechLeg = (lx) => {
      const thigh = new THREE.Mesh(assets.jugThighGeo, assets.jugDarkMat);
      thigh.position.set(lx, 1.05, 0);
      thigh.userData = { enemyId: id, isWeakpoint: false };
      const greave = new THREE.Mesh(assets.jugGreaveGeo, armorMat);
      greave.position.set(lx, 0.5, -0.04);
      greave.userData = { enemyId: id, isWeakpoint: false };
      const boot = new THREE.Mesh(assets.jugBootGeo, assets.jugSteelMat);
      boot.position.set(lx, 0.1, -0.08);
      boot.userData = { enemyId: id, isWeakpoint: false };
      root.add(thigh, greave, boot);
      hitMeshes.push(thigh, greave, boot);
    };
    buildMechLeg(-0.5);
    buildMechLeg(0.5);

    // Recessed Glowing Chest Reactor Core behind protective cage bars
    const cavity = new THREE.Mesh(assets.jugCavityGeo, assets.jugDarkMat);
    cavity.position.set(0, 1.96, -0.5);
    cavity.userData = { enemyId: id, isWeakpoint: true };

    weakpointMesh = new THREE.Mesh(assets.jugCoreGeo, assets.jugCoreMat);
    weakpointMesh.position.set(0, 1.96, -0.54);
    weakpointMesh.userData = { enemyId: id, isWeakpoint: true };

    const barTop = new THREE.Mesh(assets.jugCageBarGeo, assets.jugSteelMat);
    barTop.position.set(0, 2.1, -0.64);
    barTop.userData = { enemyId: id, isWeakpoint: true };
    const barBot = new THREE.Mesh(assets.jugCageBarGeo, assets.jugSteelMat);
    barBot.position.set(0, 1.82, -0.64);
    barBot.userData = { enemyId: id, isWeakpoint: true };

    root.add(
      torso,
      upperChest,
      head,
      visor,
      leftPauldron,
      rightPauldron,
      leftForearm,
      leftRotary,
      leftMuzzle,
      rightForearm,
      rightRotary,
      rightMuzzle,
      cavity,
      weakpointMesh,
      barTop,
      barBot
    );
    if (isBoss) {
      // Twin shoulder plasma cannons
      const leftCannon = new THREE.Mesh(assets.wardenShoulderGeo, assets.jugDarkMat);
      leftCannon.position.set(-1.18, 2.94, -0.35);
      leftCannon.userData = { enemyId: id, isWeakpoint: false };
      const rightCannon = new THREE.Mesh(assets.wardenShoulderGeo, assets.jugDarkMat);
      rightCannon.position.set(1.18, 2.94, -0.35);
      rightCannon.userData = { enemyId: id, isWeakpoint: false };
      const leftGlow = new THREE.Mesh(assets.coreBeaconGeo, assets.wardenCannonGlowMat);
      leftGlow.position.set(-1.18, 2.94, -0.92);
      const rightGlow = new THREE.Mesh(assets.coreBeaconGeo, assets.wardenCannonGlowMat);
      rightGlow.position.set(1.18, 2.94, -0.92);
      root.add(leftCannon, rightCannon, leftGlow, rightGlow);
      hitMeshes.push(leftCannon, rightCannon);
      root.scale.setScalar(ENEMY_TYPES.warden.scale || 2.2);
    }
    hitMeshes.push(
      weakpointMesh,
      cavity,
      barTop,
      barBot,
      torso,
      upperChest,
      head,
      leftPauldron,
      rightPauldron,
      leftForearm,
      leftRotary,
      rightForearm,
      rightRotary
    );

    flashTarget = torso;
    baseFlashMat = armorMat;
  }

  return {
    root,
    hitMeshes,
    flashTarget,
    baseFlashMat,
    lockLine,
    weakpointMesh,
    ringMesh,
    gyroMesh,
    rotorMeshes,
    flashTimer: 0,
  };
}

export function createDataTerminalVisual(id, x, y, z) {
  const assets = getSharedAssets();
  const root = new THREE.Group();
  root.position.set(x, y, z);

  const pedestal = new THREE.Mesh(assets.corePedestalGeo, assets.terminalBodyMat);
  pedestal.position.y = 0.14;
  pedestal.userData = { terminalId: id };

  const topCap = new THREE.Mesh(assets.corePedestalGeo, assets.terminalBodyMat);
  topCap.position.y = 2.18;
  topCap.userData = { terminalId: id };

  const hitMeshes = [pedestal, topCap];
  const strutOffsets = [
    [-0.46, -0.46],
    [0.46, -0.46],
    [-0.46, 0.46],
    [0.46, 0.46],
  ];
  for (const [sx, sz] of strutOffsets) {
    const strut = new THREE.Mesh(assets.coreStrutGeo, assets.terminalBodyMat);
    strut.position.set(sx, 1.16, sz);
    strut.userData = { terminalId: id };
    root.add(strut);
    hitMeshes.push(strut);
  }

  // Rotating glowing crystal inside the open cage
  const crystal = new THREE.Mesh(assets.coreCrystalGeo, assets.terminalRedMat);
  crystal.position.y = 1.16;
  crystal.userData = { terminalId: id };

  const beacon = new THREE.Mesh(assets.coreBeaconGeo, assets.terminalRedMat);
  beacon.position.y = 2.62;
  beacon.userData = { terminalId: id };

  root.add(pedestal, topCap, crystal, beacon);
  hitMeshes.push(crystal, beacon);
  return {
    root,
    base: pedestal,
    screen: crystal,
    beacon,
    hitMeshes,
    flashTimer: 0,
  };
}

export function createExplosiveBarrelVisual(id, x, y, z) {
  const assets = getSharedAssets();
  const root = new THREE.Group();
  root.position.set(x, y, z);

  const body = new THREE.Mesh(assets.barrelBodyGeo, assets.barrelRedMat);
  body.position.y = 0.625;
  body.userData = { barrelId: id };

  const band = new THREE.Mesh(assets.barrelBandGeo, assets.barrelBandMat);
  band.position.y = 0.72;
  band.userData = { barrelId: id };

  const rim = new THREE.Mesh(assets.barrelRimGeo, assets.jugDarkMat);
  rim.position.y = 1.22;
  rim.userData = { barrelId: id };

  root.add(body, band, rim);
  return {
    root,
    body,
    hitMeshes: [body, band, rim],
    flashTimer: 0,
  };
}

export class EffectsPool {
  constructor(scene) {
    this.scene = scene;
    const assets = getSharedAssets();

    // Tracer Pool
    this.tracers = [];
    for (let i = 0; i < 32; i++) {
      const mesh = new THREE.Mesh(assets.tracerGeo, assets.tracerMats.PULSE_RIFLE);
      mesh.visible = false;
      scene.add(mesh);
      this.tracers.push({ mesh, life: 0, maxLife: 0.08 });
    }
    this.tracerCursor = 0;

    // Particle Pool
    this.particles = [];
    for (let i = 0; i < 84; i++) {
      const mesh = new THREE.Mesh(assets.particleGeo, assets.particleMats.red);
      mesh.visible = false;
      scene.add(mesh);
      this.particles.push({
        mesh,
        vel: new THREE.Vector3(),
        life: 0,
        maxLife: 0.5,
      });
    }
    this.particleCursor = 0;

    // Visual-only Enemy Plasma Orbs (keyed by orb ID or synced array)
    this.orbMeshes = [];
    for (let i = 0; i < 32; i++) {
      const mesh = new THREE.Mesh(assets.orbGeo, assets.orbTripodMat);
      mesh.visible = false;
      scene.add(mesh);
      this.orbMeshes.push(mesh);
    }

    this._tmpMid = new THREE.Vector3();
    this._tmpTarget = new THREE.Vector3();
  }

  spawnTracer(start, end, weaponId = 'PULSE_RIFLE') {
    const assets = getSharedAssets();
    const slot = this.tracers[this.tracerCursor];
    this.tracerCursor = (this.tracerCursor + 1) % this.tracers.length;

    const dx = end.x - start.x;
    const dy = end.y - start.y;
    const dz = end.z - start.z;
    const len = Math.max(0.1, Math.hypot(dx, dy, dz));

    const m = slot.mesh;
    m.geometry = weaponId === 'PIERCING_RAILGUN' ? assets.railTracerGeo : assets.tracerGeo;
    m.material = assets.tracerMats[weaponId] || assets.tracerMats.PULSE_RIFLE;

    this._tmpMid.set((start.x + end.x) * 0.5, (start.y + end.y) * 0.5, (start.z + end.z) * 0.5);
    this._tmpTarget.set(end.x, end.y, end.z);
    m.position.copy(this._tmpMid);
    m.lookAt(this._tmpTarget);
    m.scale.set(1, 1, len);
    m.visible = true;

    slot.maxLife = weaponId === 'PIERCING_RAILGUN' ? 0.25 : 0.11;
    slot.life = slot.maxLife;
  }

  spawnExplosion(x, y, z, colorKey = 'red', count = 10, speed = 8) {
    const assets = getSharedAssets();
    const mat = assets.particleMats[colorKey] || assets.particleMats.red;
    for (let i = 0; i < count; i++) {
      const p = this.particles[this.particleCursor];
      this.particleCursor = (this.particleCursor + 1) % this.particles.length;

      p.mesh.material = mat;
      p.mesh.position.set(x, y, z);
      p.mesh.scale.setScalar(1);
      p.mesh.visible = true;

      const theta = Math.random() * Math.PI * 2;
      const phi = (Math.random() - 0.2) * Math.PI;
      const s = speed * (0.4 + Math.random() * 0.8);
      p.vel.set(Math.cos(theta) * Math.cos(phi) * s, Math.abs(Math.sin(phi)) * s + 2.5, Math.sin(theta) * Math.cos(phi) * s);
      p.maxLife = 0.32 + Math.random() * 0.28;
      p.life = p.maxLife;
    }
  }

  syncOrbs(orbs) {
    const assets = getSharedAssets();
    const count = Math.min(orbs.length, this.orbMeshes.length);
    for (let i = 0; i < this.orbMeshes.length; i++) {
      const m = this.orbMeshes[i];
      if (i < count) {
        const o = orbs[i];
        m.visible = true;
        m.position.set(o.x, o.y, o.z);
        m.material =
          o.kind === 'warden'
            ? assets.orbWardenMat
            : o.kind === 'jug'
              ? assets.orbJugMat
              : o.kind === 'stalker'
                ? assets.orbStalkerMat
                : assets.orbTripodMat;
        m.scale.setScalar(o.kind === 'warden' ? 1.45 : o.kind === 'jug' ? 1.25 : o.kind === 'stalker' ? 0.8 : 1.0);
      } else {
        m.visible = false;
      }
    }
  }

  update(dt) {
    for (const t of this.tracers) {
      if (!t.mesh.visible) continue;
      t.life -= dt;
      if (t.life <= 0) {
        t.mesh.visible = false;
      } else {
        const ratio = t.life / t.maxLife;
        t.mesh.scale.x = ratio;
        t.mesh.scale.y = ratio;
      }
    }

    for (const p of this.particles) {
      if (!p.mesh.visible) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.mesh.visible = false;
      } else {
        p.vel.y -= 18 * dt;
        p.mesh.position.x += p.vel.x * dt;
        p.mesh.position.y += p.vel.y * dt;
        p.mesh.position.z += p.vel.z * dt;
        if (p.mesh.position.y < 0.08) {
          p.mesh.position.y = 0.08;
          p.vel.y *= -0.35;
        }
        const s = p.life / p.maxLife;
        p.mesh.scale.setScalar(s);
      }
    }
  }
}
