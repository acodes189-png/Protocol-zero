import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';
import { ENEMY_TYPES, PLAYER, WEAPONS } from './config.js';

// Shared geometries & materials cache (zero per-spawn allocations)
let shared = null;

export function getSharedAssets() {
  if (shared) return shared;

  shared = {
    // Hit flash
    flashMat: new THREE.MeshBasicMaterial({ color: 0xffffff }),

    // Stalker
    stalkerGeo: new THREE.OctahedronGeometry(0.62, 0),
    stalkerRingGeo: new THREE.TorusGeometry(0.76, 0.05, 4, 8),
    stalkerMat: new THREE.MeshLambertMaterial({ color: 0xe62042 }),
    stalkerCoreMat: new THREE.MeshBasicMaterial({ color: 0xffd166 }),

    // Tripod
    tripodBodyGeo: new THREE.CylinderGeometry(0.45, 0.56, 0.85, 6),
    tripodHeadGeo: new THREE.SphereGeometry(0.32, 8, 6),
    tripodLegGeo: new THREE.BoxGeometry(0.14, 1.45, 0.14),
    tripodMat: new THREE.MeshLambertMaterial({ color: 0x7b2cbf }),
    tripodEyeMat: new THREE.MeshBasicMaterial({ color: 0xff355e }),
    tripodLineMat: new THREE.LineBasicMaterial({ color: 0xff2244 }),

    // Juggernaut
    jugTorsoGeo: new THREE.BoxGeometry(1.65, 1.45, 1.05),
    jugHeadGeo: new THREE.BoxGeometry(0.62, 0.45, 0.55),
    jugPauldronGeo: new THREE.BoxGeometry(0.55, 0.68, 0.92),
    jugArmGeo: new THREE.BoxGeometry(0.34, 0.34, 1.15),
    jugLegGeo: new THREE.BoxGeometry(0.52, 1.25, 0.58),
    jugCoreGeo: new THREE.BoxGeometry(0.72, 0.54, 0.24),
    jugMat: new THREE.MeshLambertMaterial({ color: 0xd96200 }),
    jugDarkMat: new THREE.MeshLambertMaterial({ color: 0x2c3442 }),
    jugCoreMat: new THREE.MeshBasicMaterial({ color: 0x00f5ff }),

    // Warden Prime Boss (dark crimson + gold)
    wardenMat: new THREE.MeshLambertMaterial({ color: 0x7d0d20 }),
    wardenGoldMat: new THREE.MeshLambertMaterial({ color: 0xd9a420 }),

    // Data Terminals (Chapter 2)
    terminalBaseGeo: new THREE.BoxGeometry(0.85, 2.1, 0.85),
    terminalScreenGeo: new THREE.BoxGeometry(0.92, 0.72, 0.92),
    terminalBeaconGeo: new THREE.OctahedronGeometry(0.28, 0),
    terminalBodyMat: new THREE.MeshLambertMaterial({ color: 0x1b2638 }),
    terminalRedMat: new THREE.MeshBasicMaterial({ color: 0xff2a4b }),
    terminalGreenMat: new THREE.MeshBasicMaterial({ color: 0x22e58a }),

    // Projectiles & FX
    tracerGeo: new THREE.CylinderGeometry(0.03, 0.03, 1, 5),
    railTracerGeo: new THREE.CylinderGeometry(0.085, 0.085, 1, 6),
    orbGeo: new THREE.SphereGeometry(0.28, 8, 6),
    orbTripodMat: new THREE.MeshBasicMaterial({ color: 0xd946ef }),
    orbJugMat: new THREE.MeshBasicMaterial({ color: 0xff6b00 }),
    orbWardenMat: new THREE.MeshBasicMaterial({ color: 0xff2244 }),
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
  return shared;
}

export class WeaponViewmodel {
  constructor(camera, accentColor) {
    this.root = new THREE.Group();
    this.gun = new THREE.Group();
    this.root.add(this.gun);
    camera.add(this.root);

    this.basePos = new THREE.Vector3(0.28, -0.24, -0.46);
    this.gun.position.copy(this.basePos);

    const bodyMat = new THREE.MeshLambertMaterial({ color: 0x1c2533 });
    const darkMat = new THREE.MeshLambertMaterial({ color: 0x101620 });
    this.accentMat = new THREE.MeshBasicMaterial({ color: accentColor });

    const receiver = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.11, 0.44), bodyMat);
    const barrel = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.05, 0.28), darkMat);
    barrel.position.set(0, 0.015, -0.3);
    const shroud = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.04, 0.34), darkMat);
    shroud.position.set(0, 0.06, -0.05);
    const strip = new THREE.Mesh(new THREE.BoxGeometry(0.094, 0.018, 0.34), this.accentMat);
    strip.position.set(0, 0.032, -0.08);
    const optic = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.035, 0.08), darkMat);
    optic.position.set(0, 0.095, 0.04);

    this.gun.add(receiver, barrel, shroud, strip, optic);

    // Muzzle flash
    const flashMat = new THREE.MeshBasicMaterial({
      color: 0xfff08a,
      transparent: true,
      opacity: 0.9,
    });
    this.muzzleFlash = new THREE.Mesh(new THREE.OctahedronGeometry(0.065, 0), flashMat);
    this.muzzleFlash.position.set(0, 0.015, -0.48);
    this.muzzleFlash.visible = false;
    this.gun.add(this.muzzleFlash);

    this.bobTimer = 0;
    this.recoil = 0;
    this.flashTimer = 0;
  }

  triggerShot(colorHex) {
    this.recoil = 1.0;
    this.flashTimer = 0.045;
    this.muzzleFlash.visible = true;
    this.muzzleFlash.rotation.z = Math.random() * Math.PI;
    this.muzzleFlash.material.color.setHex(colorHex || 0xfff08a);
  }

  update(dt, moveSpeed, grounded, reloading, reloadProgress, weaponColorHex, hidden = false) {
    this.root.visible = !hidden;
    if (hidden) return;

    this.accentMat.color.setHex(weaponColorHex);

    if (this.flashTimer > 0) {
      this.flashTimer -= dt;
      if (this.flashTimer <= 0) this.muzzleFlash.visible = false;
    }

    this.recoil = Math.max(0, this.recoil - dt * 8.5);

    if (grounded && moveSpeed > 0.4) {
      this.bobTimer += dt * (7.5 + moveSpeed * 0.35);
    } else {
      this.bobTimer += dt * 1.4;
    }

    const bobScale = grounded && moveSpeed > 0.4 ? 0.014 : 0.0025;
    const bobX = Math.cos(this.bobTimer) * bobScale;
    const bobY = Math.abs(Math.sin(this.bobTimer)) * bobScale * 1.2;

    this.gun.position.set(
      this.basePos.x + bobX,
      this.basePos.y - bobY,
      this.basePos.z + this.recoil * 0.065
    );

    let targetPitch = this.recoil * 0.14;
    let targetRoll = 0;
    if (reloading) {
      const wave = Math.sin(reloadProgress * Math.PI);
      targetPitch -= wave * 0.7;
      targetRoll = wave * 0.35;
    }
    this.gun.rotation.set(targetPitch, 0, targetRoll);
  }
}

function makeNameSprite(name, accentCss) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, 256, 64);
  ctx.fillStyle = 'rgba(6, 12, 22, 0.72)';
  ctx.fillRect(16, 12, 224, 40);
  ctx.strokeStyle = accentCss;
  ctx.lineWidth = 3;
  ctx.strokeRect(16, 12, 224, 40);

  ctx.fillStyle = '#e6f4ff';
  ctx.font = 'bold 24px Consolas, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText((name || 'ALLY').slice(0, 14), 128, 33);

  const tex = new THREE.CanvasTexture(canvas);
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: true });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(2.1, 0.52, 1);
  return sprite;
}

export class TeammateAvatar {
  constructor(scene, isHostTeammate) {
    this.root = new THREE.Group();
    scene.add(this.root);

    const accentHex = isHostTeammate ? 0x00f0ff : 0xff7b00;
    const accentCss = isHostTeammate ? '#00f0ff' : '#ff7b00';

    const armorMat = new THREE.MeshLambertMaterial({ color: 0x253245 });
    const darkMat = new THREE.MeshLambertMaterial({ color: 0x141b26 });
    const accentMat = new THREE.MeshBasicMaterial({ color: accentHex });

    this.bodyPivot = new THREE.Group();
    this.root.add(this.bodyPivot);

    // Legs
    const legGeo = new THREE.BoxGeometry(0.24, 0.78, 0.26);
    this.leftLegPivot = new THREE.Group();
    this.leftLegPivot.position.set(-0.17, 0.78, 0);
    const leftLeg = new THREE.Mesh(legGeo, darkMat);
    leftLeg.position.y = -0.39;
    this.leftLegPivot.add(leftLeg);

    this.rightLegPivot = new THREE.Group();
    this.rightLegPivot.position.set(0.17, 0.78, 0);
    const rightLeg = new THREE.Mesh(legGeo, darkMat);
    rightLeg.position.y = -0.39;
    this.rightLegPivot.add(rightLeg);

    this.bodyPivot.add(this.leftLegPivot, this.rightLegPivot);

    // Torso & Backpack
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.72, 0.36), armorMat);
    torso.position.y = 1.15;
    const chestStripe = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.14, 0.38), accentMat);
    chestStripe.position.y = 1.24;
    const pack = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.48, 0.18), darkMat);
    pack.position.set(0, 1.18, 0.25);
    this.bodyPivot.add(torso, chestStripe, pack);

    // Head + Visor
    this.headPivot = new THREE.Group();
    this.headPivot.position.set(0, 1.68, 0);
    const helmet = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.36, 0.38), armorMat);
    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, 0.06), accentMat);
    visor.position.set(0, 0.02, -0.19);
    this.headPivot.add(helmet, visor);
    this.bodyPivot.add(this.headPivot);

    // Weapon Arm Pivot
    this.weaponPivot = new THREE.Group();
    this.weaponPivot.position.set(0.36, 1.32, -0.05);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.52), armorMat);
    arm.position.set(0, -0.04, -0.2);
    const gun = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, 0.58), darkMat);
    gun.position.set(-0.08, 0.02, -0.45);
    const gunStrip = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.03, 0.35), accentMat);
    gunStrip.position.set(-0.08, 0.05, -0.46);
    this.weaponPivot.add(arm, gun, gunStrip);
    this.bodyPivot.add(this.weaponPivot);

    // Floating Name Tag
    this.accentCss = accentCss;
    this.currentName = '';
    this.nameSprite = makeNameSprite('ALLY', accentCss);
    this.nameSprite.position.set(0, 2.32, 0);
    this.root.add(this.nameSprite);

    this.targetPos = new THREE.Vector3();
    this.targetYaw = 0;
    this.targetPitch = 0;
    this.walkCycle = 0;
    this.prevPos = new THREE.Vector3();
  }

  setName(name) {
    const clean = (name || 'ALLY').slice(0, 14);
    if (clean === this.currentName) return;
    this.currentName = clean;
    this.root.remove(this.nameSprite);
    this.nameSprite.material.map.dispose();
    this.nameSprite.material.dispose();
    this.nameSprite = makeNameSprite(clean, this.accentCss);
    this.nameSprite.position.set(0, 2.32, 0);
    this.root.add(this.nameSprite);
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

    if (targetState.downed) {
      // Collapse pose near floor
      this.bodyPivot.position.y = -0.35;
      this.bodyPivot.rotation.x = -Math.PI * 0.42;
      this.leftLegPivot.rotation.x = 0;
      this.rightLegPivot.rotation.x = 0;
      this.nameSprite.position.y = 1.6;
    } else {
      this.bodyPivot.position.y = 0;
      this.bodyPivot.rotation.x = 0;
      this.nameSprite.position.y = 2.32;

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

  if (type === 'stalker') {
    const body = new THREE.Mesh(assets.stalkerGeo, assets.stalkerMat);
    body.userData = { enemyId: id, isWeakpoint: false };
    const ring = new THREE.Mesh(assets.stalkerRingGeo, assets.stalkerCoreMat);
    ring.rotation.x = Math.PI / 2;
    root.add(body, ring);
    hitMeshes.push(body);
    flashTarget = body;
    baseFlashMat = assets.stalkerMat;
  } else if (type === 'tripod') {
    const body = new THREE.Mesh(assets.tripodBodyGeo, assets.tripodMat);
    body.position.y = 1.45;
    body.userData = { enemyId: id, isWeakpoint: false };

    const head = new THREE.Mesh(assets.tripodHeadGeo, assets.tripodMat);
    head.position.y = 2.05;
    head.userData = { enemyId: id, isWeakpoint: false };

    const eye = new THREE.Mesh(assets.tripodHeadGeo, assets.tripodEyeMat);
    eye.scale.set(0.48, 0.48, 0.48);
    eye.position.set(0, 2.05, -0.22);

    root.add(body, head, eye);
    hitMeshes.push(body, head);

    for (let i = 0; i < 3; i++) {
      const ang = (i * Math.PI * 2) / 3;
      const leg = new THREE.Mesh(assets.tripodLegGeo, assets.jugDarkMat);
      leg.position.set(Math.sin(ang) * 0.56, 0.68, Math.cos(ang) * 0.56);
      leg.rotation.z = -Math.sin(ang) * 0.25;
      leg.rotation.x = Math.cos(ang) * 0.25;
      leg.userData = { enemyId: id, isWeakpoint: false };
      root.add(leg);
      hitMeshes.push(leg);
    }

    const lineGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 2.05, 0),
      new THREE.Vector3(0, 2.05, -10),
    ]);
    lockLine = new THREE.Line(lineGeo, assets.tripodLineMat);
    lockLine.visible = false;
    lockLine.frustumCulled = false;

    flashTarget = body;
    baseFlashMat = assets.tripodMat;
  } else {
    // Juggernaut Mech or Warden Prime Boss
    const isBoss = type === 'warden';
    const armorMat = isBoss ? assets.wardenMat : assets.jugMat;
    const pauldronMat = isBoss ? assets.wardenGoldMat : assets.jugMat;

    const torso = new THREE.Mesh(assets.jugTorsoGeo, armorMat);
    torso.position.y = 1.95;
    torso.userData = { enemyId: id, isWeakpoint: false };

    const head = new THREE.Mesh(assets.jugHeadGeo, isBoss ? assets.wardenGoldMat : assets.jugDarkMat);
    head.position.set(0, 2.9, -0.05);
    head.userData = { enemyId: id, isWeakpoint: false };

    const leftPauldron = new THREE.Mesh(assets.jugPauldronGeo, pauldronMat);
    leftPauldron.position.set(-1.1, 2.35, 0);
    leftPauldron.userData = { enemyId: id, isWeakpoint: false };

    const rightPauldron = new THREE.Mesh(assets.jugPauldronGeo, pauldronMat);
    rightPauldron.position.set(1.1, 2.35, 0);
    rightPauldron.userData = { enemyId: id, isWeakpoint: false };

    const leftArm = new THREE.Mesh(assets.jugArmGeo, assets.jugDarkMat);
    leftArm.position.set(-1.12, 1.75, -0.35);
    leftArm.userData = { enemyId: id, isWeakpoint: false };

    const rightArm = new THREE.Mesh(assets.jugArmGeo, assets.jugDarkMat);
    rightArm.position.set(1.12, 1.75, -0.35);
    rightArm.userData = { enemyId: id, isWeakpoint: false };

    const leftLeg = new THREE.Mesh(assets.jugLegGeo, assets.jugDarkMat);
    leftLeg.position.set(-0.48, 0.62, 0);
    leftLeg.userData = { enemyId: id, isWeakpoint: false };

    const rightLeg = new THREE.Mesh(assets.jugLegGeo, assets.jugDarkMat);
    rightLeg.position.set(0.48, 0.62, 0);
    rightLeg.userData = { enemyId: id, isWeakpoint: false };

    // Glowing chest core weakpoint (2x damage)
    weakpointMesh = new THREE.Mesh(assets.jugCoreGeo, assets.jugCoreMat);
    weakpointMesh.position.set(0, 1.95, -0.52);
    weakpointMesh.userData = { enemyId: id, isWeakpoint: true };

    root.add(
      torso,
      head,
      leftPauldron,
      rightPauldron,
      leftArm,
      rightArm,
      leftLeg,
      rightLeg,
      weakpointMesh
    );
    if (isBoss) {
      root.scale.setScalar(ENEMY_TYPES.warden.scale || 2.2);
    }
    hitMeshes.push(weakpointMesh, torso, head, leftPauldron, rightPauldron, leftArm, rightArm, leftLeg, rightLeg);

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
    flashTimer: 0,
  };
}

export function createDataTerminalVisual(id, x, y, z) {
  const assets = getSharedAssets();
  const root = new THREE.Group();
  root.position.set(x, y, z);

  const base = new THREE.Mesh(assets.terminalBaseGeo, assets.terminalBodyMat);
  base.position.y = 1.05;
  base.userData = { terminalId: id };

  const screen = new THREE.Mesh(assets.terminalScreenGeo, assets.terminalRedMat);
  screen.position.y = 1.35;
  screen.userData = { terminalId: id };

  const beacon = new THREE.Mesh(assets.terminalBeaconGeo, assets.terminalRedMat);
  beacon.position.y = 2.55;
  beacon.userData = { terminalId: id };

  root.add(base, screen, beacon);
  return {
    root,
    base,
    screen,
    beacon,
    hitMeshes: [base, screen, beacon],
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

    slot.maxLife = weaponId === 'PIERCING_RAILGUN' ? 0.22 : 0.08;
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
              : assets.orbTripodMat;
        m.scale.setScalar(o.kind === 'warden' ? 1.45 : o.kind === 'jug' ? 1.25 : 1.0);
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
