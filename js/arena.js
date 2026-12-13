import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';
import { ARENA, ARENA_MAPS } from './config.js';

export const STORY_TERMINAL_SPOTS = [
  { x: -6, y: ARENA.PLATFORM_HEIGHT, z: -3.6 },
  { x: 6, y: ARENA.PLATFORM_HEIGHT, z: 3.6 },
  { x: 0, y: 0, z: -19.5 },
];

export const STORY_BARREL_SPOTS = [
  // Two right in the central ambush lane
  { x: -2.0, y: 0, z: 5.8, stage1Center: true },
  { x: 2.0, y: 0, z: 5.8, stage1Center: true },
  // Elevated platform barrels
  { x: -6.0, y: ARENA.PLATFORM_HEIGHT, z: 2.6, stage1Center: false },
  { x: 6.0, y: ARENA.PLATFORM_HEIGHT, z: -2.6, stage1Center: false },
  // Midfield flank barrels
  { x: -11.0, y: 0, z: -5.0, stage1Center: false },
  { x: 11.0, y: 0, z: -5.0, stage1Center: false },
];

function configureTex(canvas, repeatX, repeatY, nearest = false) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (nearest) {
    tex.magFilter = THREE.NearestFilter;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
  } else {
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    tex.magFilter = THREE.LinearFilter;
  }
  return tex;
}

function createConcreteFloorTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Light concrete slab base (#cbd5e1 / #94a3b8 checkerboard slabs)
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(0, 0, 512, 512);
  ctx.fillStyle = '#b8c4d2';
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillRect(256, 256, 256, 256);

  // Subtle brushed wear & aggregate speckles
  for (let i = 0; i < 1600; i++) {
    const x = (i * 73) % 512;
    const y = (i * 197) % 512;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.14)' : 'rgba(51,65,85,0.09)';
    ctx.fillRect(x, y, 2, 2);
  }
  ctx.fillStyle = 'rgba(100, 116, 139, 0.08)';
  for (let y = 18; y < 512; y += 36) {
    ctx.fillRect(0, y, 512, 2);
  }

  // Expansion joint lines
  ctx.strokeStyle = '#64748b';
  ctx.lineWidth = 4;
  ctx.strokeRect(0, 0, 512, 512);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(256, 0);
  ctx.lineTo(256, 512);
  ctx.moveTo(0, 256);
  ctx.lineTo(512, 256);
  ctx.stroke();

  // Muted industrial safety yellow / charcoal walkway stencil markings
  ctx.fillStyle = 'rgba(51, 65, 85, 0.22)';
  ctx.fillRect(108, 12, 40, 10);
  ctx.fillRect(364, 490, 40, 10);
  ctx.fillStyle = 'rgba(202, 138, 4, 0.35)';
  ctx.fillRect(18, 248, 54, 4);
  ctx.fillRect(440, 260, 54, 4);

  // Corner anchor plates
  ctx.fillStyle = '#64748b';
  for (const bx of [14, 240, 270, 494]) {
    for (const by of [14, 240, 270, 494]) {
      ctx.fillRect(bx, by, 5, 5);
    }
  }

  return configureTex(canvas, 15, 15);
}

function createHazardTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#334155';
  ctx.fillRect(0, 0, 128, 128);

  ctx.fillStyle = '#d97706';
  for (let i = -128; i < 256; i += 32) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 16, 0);
    ctx.lineTo(i - 48, 128);
    ctx.lineTo(i - 64, 128);
    ctx.closePath();
    ctx.fill();
  }

  return configureTex(canvas, 8, 1);
}

function createRibbedWallTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  // Off-white and light-grey painted steel wall panels (#e2e8f0 / #cbd5e1)
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(0, 0, 256, 256);

  for (let x = 0; x < 256; x += 64) {
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(x, 0, 32, 256);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(x, 0, 3, 256);
  }

  // Horizontal panel seam + rivets
  ctx.fillStyle = '#64748b';
  ctx.fillRect(0, 124, 256, 5);
  ctx.fillStyle = '#475569';
  for (let x = 14; x < 256; x += 32) {
    ctx.fillRect(x, 114, 4, 4);
    ctx.fillRect(x, 136, 4, 4);
  }

  // Dark slate lower wainscoting band (#334155)
  ctx.fillStyle = '#334155';
  ctx.fillRect(0, 196, 256, 60);
  ctx.fillStyle = '#d97706';
  ctx.fillRect(0, 192, 256, 4);

  return configureTex(canvas, 10, 1);
}

function createConcreteBarricadeTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  // Matte slate-grey concrete (#64748b)
  ctx.fillStyle = '#64748b';
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 800; i++) {
    const x = (i * 53) % 256;
    const y = (i * 131) % 256;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(15,23,42,0.1)';
    ctx.fillRect(x, y, 2, 2);
  }

  // Reinforced bevel + painted stencil markings
  ctx.fillStyle = '#475569';
  ctx.fillRect(0, 0, 256, 22);
  ctx.fillRect(0, 234, 256, 22);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(24, 52, 64, 10);
  ctx.fillRect(102, 52, 18, 10);
  ctx.fillStyle = '#d97706';
  ctx.fillRect(0, 32, 256, 8);

  return configureTex(canvas, 1, 1);
}

function createMilitaryCrateTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  // Olive-drab military crate (#57664c)
  ctx.fillStyle = '#57664c';
  ctx.fillRect(0, 0, 256, 256);

  // Recessed wooden/composite crate frame & cross-brace
  ctx.strokeStyle = '#3f4b37';
  ctx.lineWidth = 18;
  ctx.strokeRect(9, 9, 238, 238);
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(18, 18);
  ctx.lineTo(238, 238);
  ctx.stroke();

  // Stencil markings
  ctx.fillStyle = 'rgba(241, 245, 249, 0.55)';
  ctx.fillRect(36, 44, 56, 10);
  ctx.fillRect(36, 62, 34, 8);

  return configureTex(canvas, 1, 1);
}

function createContainerTexture(baseHex, stripeHex) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  // Corrugated steel vertical ribs + weathered scuffs
  for (let x = 0; x < 256; x += 16) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
    ctx.fillRect(x, 16, 6, 224);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.fillRect(x + 6, 16, 3, 224);
  }

  // Top & bottom frame rails
  ctx.fillStyle = 'rgba(30, 41, 59, 0.65)';
  ctx.fillRect(0, 0, 256, 18);
  ctx.fillRect(0, 238, 256, 18);

  // Painted stencil identification stripe
  ctx.fillStyle = stripeHex;
  ctx.fillRect(0, 108, 256, 22);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.45)';
  ctx.fillRect(24, 114, 48, 10);
  ctx.fillRect(180, 114, 48, 10);

  return configureTex(canvas, 1, 1);
}

function createGratingFloorTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#1e293b';
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 4;
  for (let i = -256; i < 512; i += 24) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 256, 256);
    ctx.moveTo(i + 256, 0);
    ctx.lineTo(i, 256);
    ctx.stroke();
  }

  ctx.strokeStyle = '#0f172a';
  ctx.lineWidth = 6;
  ctx.strokeRect(0, 0, 256, 256);

  ctx.fillStyle = 'rgba(245, 158, 11, 0.25)';
  ctx.fillRect(10, 10, 236, 4);
  ctx.fillRect(10, 242, 236, 4);

  return configureTex(canvas, 16, 16);
}

function createLavaCoreTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#dc2626';
  ctx.fillRect(0, 0, 256, 256);

  ctx.fillStyle = '#f97316';
  for (let y = 0; y < 256; y += 32) {
    for (let x = 0; x < 256; x += 32) {
      if ((x + y) % 64 === 0) {
        ctx.fillRect(x + 4, y + 4, 24, 24);
      }
    }
  }
  ctx.fillStyle = '#fde047';
  for (let i = 0; i < 60; i++) {
    const x = (i * 59) % 240;
    const y = (i * 107) % 240;
    ctx.fillRect(x, y, 10, 6);
  }
  ctx.fillStyle = 'rgba(124, 45, 18, 0.55)';
  for (let i = 0; i < 40; i++) {
    const x = (i * 83) % 220;
    const y = (i * 47) % 220;
    ctx.fillRect(x, y, 22, 8);
  }

  return configureTex(canvas, 3, 3);
}

function createSnowGroundTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#f1f5f9';
  ctx.fillRect(0, 0, 512, 512);

  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(0, 0, 256, 256);
  ctx.fillRect(256, 256, 256, 256);

  for (let i = 0; i < 1200; i++) {
    const x = (i * 89) % 512;
    const y = (i * 173) % 512;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.65)' : 'rgba(148,163,184,0.2)';
    ctx.fillRect(x, y, 3, 2);
  }

  ctx.strokeStyle = '#bae6fd';
  ctx.lineWidth = 3;
  ctx.strokeRect(0, 0, 512, 512);
  ctx.beginPath();
  ctx.moveTo(0, 256);
  ctx.lineTo(512, 256);
  ctx.moveTo(256, 0);
  ctx.lineTo(256, 512);
  ctx.stroke();

  return configureTex(canvas, 14, 14);
}

function createHelipadFloorTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#475569';
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 4;
  for (let i = 0; i < 512; i += 128) {
    ctx.strokeRect(i, 0, 128, 512);
    ctx.strokeRect(0, i, 512, 128);
  }

  for (let i = 0; i < 1000; i++) {
    const x = (i * 67) % 512;
    const y = (i * 139) % 512;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(15,23,42,0.12)';
    ctx.fillRect(x, y, 2, 2);
  }

  ctx.fillStyle = '#eab308';
  ctx.fillRect(0, 248, 512, 6);
  ctx.fillRect(248, 0, 6, 512);

  return configureTex(canvas, 10, 10);
}

function createRampGeometry(minX, maxX, minZ, maxZ, yMinX, yMaxX) {
  // Triangular wedge prism with flat base at y = 0
  const vertices = new Float32Array([
    // Top sloped face (2 triangles)
    minX, yMinX, minZ,
    minX, yMinX, maxZ,
    maxX, yMaxX, maxZ,

    minX, yMinX, minZ,
    maxX, yMaxX, maxZ,
    maxX, yMaxX, minZ,

    // Side -Z
    minX, 0, minZ,
    minX, yMinX, minZ,
    maxX, yMaxX, minZ,

    minX, 0, minZ,
    maxX, yMaxX, minZ,
    maxX, 0, minZ,

    // Side +Z
    minX, 0, maxZ,
    maxX, yMaxX, maxZ,
    minX, yMinX, maxZ,

    minX, 0, maxZ,
    maxX, 0, maxZ,
    maxX, yMaxX, maxZ,

    // Tall end cap (either minX or maxX whichever is > 0)
    ...(yMaxX > yMinX
      ? [
          maxX, 0, minZ,
          maxX, yMaxX, minZ,
          maxX, yMaxX, maxZ,
          maxX, 0, minZ,
          maxX, yMaxX, maxZ,
          maxX, 0, maxZ,
        ]
      : [
          minX, 0, maxZ,
          minX, yMinX, maxZ,
          minX, yMinX, minZ,
          minX, 0, maxZ,
          minX, yMinX, minZ,
          minX, 0, minZ,
        ]),
  ]);

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
  geom.computeVertexNormals();
  return geom;
}

function createRampGeometryZ(minX, maxX, minZ, maxZ, yMinZ, yMaxZ) {
  const vertices = new Float32Array([
    // Top sloped face
    minX, yMinZ, minZ,
    minX, yMaxZ, maxZ,
    maxX, yMaxZ, maxZ,

    minX, yMinZ, minZ,
    maxX, yMaxZ, maxZ,
    maxX, yMinZ, minZ,

    // Side -X
    minX, 0, minZ,
    minX, 0, maxZ,
    minX, yMaxZ, maxZ,

    minX, 0, minZ,
    minX, yMaxZ, maxZ,
    minX, yMinZ, minZ,

    // Side +X
    maxX, 0, minZ,
    maxX, yMaxZ, maxZ,
    maxX, 0, maxZ,

    maxX, 0, minZ,
    maxX, yMinZ, minZ,
    maxX, yMaxZ, maxZ,

    // Tall end cap
    ...(yMaxZ > yMinZ
      ? [
          minX, 0, maxZ,
          maxX, 0, maxZ,
          maxX, yMaxZ, maxZ,
          minX, 0, maxZ,
          maxX, yMaxZ, maxZ,
          minX, yMaxZ, maxZ,
        ]
      : [
          minX, 0, minZ,
          maxX, yMinZ, minZ,
          maxX, 0, minZ,
          minX, 0, minZ,
          minX, yMinZ, minZ,
          maxX, yMinZ, minZ,
        ]),
  ]);

  const geom = new THREE.BufferGeometry();
  geom.setAttribute('position', new THREE.BufferAttribute(vertices, 3));
  geom.computeVertexNormals();
  return geom;
}

export class Arena {
  constructor(scene) {
    this.scene = scene;
    this.colliders = [];
    this.ramps = [];
    this.raycastTargets = [];
    this.hazards = [];
    this.radarDishes = [];
    this.lavaMeshes = [];
    this.motes = null;
    this.moteTime = 0;
    this.currentMapId = 'HANGAR_ZERO';
    this.crateSpawnY = ARENA.PLATFORM_HEIGHT;
    this.group = new THREE.Group();
    scene.add(this.group);

    this._initLights();
    this.buildArena('HANGAR_ZERO');
  }

  _initLights() {
    this.hemiLight = new THREE.HemisphereLight(0xf8fafc, 0x64748b, 1.1);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfff7ed, 0.9);
    this.sunLight.position.set(18, 32, 14);
    this.scene.add(this.sunLight);

    this.coolFill = new THREE.DirectionalLight(0xdbeafe, 0.4);
    this.coolFill.position.set(-20, 18, -16);
    this.scene.add(this.coolFill);
  }

  _clearArena() {
    this.colliders.length = 0;
    this.ramps.length = 0;
    this.raycastTargets.length = 0;
    this.hazards.length = 0;
    this.radarDishes.length = 0;
    this.lavaMeshes.length = 0;
    this.motes = null;

    const disposedGeos = new Set();
    const disposedMats = new Set();
    const disposedTex = new Set();

    while (this.group.children.length > 0) {
      const child = this.group.children[0];
      this.group.remove(child);
      child.traverse?.((obj) => {
        if (obj.geometry && !disposedGeos.has(obj.geometry)) {
          disposedGeos.add(obj.geometry);
          obj.geometry.dispose();
        }
        if (obj.material) {
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          for (const m of mats) {
            if (!m || disposedMats.has(m)) continue;
            disposedMats.add(m);
            if (m.map && !disposedTex.has(m.map)) {
              disposedTex.add(m.map);
              m.map.dispose();
            }
            m.dispose();
          }
        }
      });
    }
  }

  buildArena(mapId = 'HANGAR_ZERO') {
    const cfg = ARENA_MAPS[mapId] || ARENA_MAPS.HANGAR_ZERO;
    this.currentMapId = cfg.id;
    this.crateSpawnY = cfg.crateY;
    this._clearArena();

    this.scene.background = new THREE.Color(cfg.skyHex);
    this.scene.fog = new THREE.FogExp2(cfg.skyHex, cfg.fogDensity);

    if (cfg.id === 'REACTOR_FOUNDRY') {
      this.hemiLight.color.setHex(0xfef3c7);
      this.hemiLight.groundColor.setHex(0x78350f);
      this.hemiLight.intensity = 1.05;
      this.sunLight.color.setHex(0xffedd5);
      this.sunLight.intensity = 0.95;
      this.coolFill.color.setHex(0xfdba74);
      this.coolFill.intensity = 0.42;
      this._buildReactorFoundry();
      this._buildAtmosphere(0xfbbf24);
    } else if (cfg.id === 'ARCTIC_OUTPOST') {
      this.hemiLight.color.setHex(0xf8fafc);
      this.hemiLight.groundColor.setHex(0x94a3b8);
      this.hemiLight.intensity = 1.15;
      this.sunLight.color.setHex(0xf8fafc);
      this.sunLight.intensity = 0.88;
      this.coolFill.color.setHex(0xbfdbfe);
      this.coolFill.intensity = 0.5;
      this._buildArcticOutpost();
      this._buildAtmosphere(0xffffff);
    } else if (cfg.id === 'SKYBRIDGE_PLATFORM') {
      this.hemiLight.color.setHex(0xffffff);
      this.hemiLight.groundColor.setHex(0x64748b);
      this.hemiLight.intensity = 1.18;
      this.sunLight.color.setHex(0xfffbeb);
      this.sunLight.intensity = 0.95;
      this.coolFill.color.setHex(0xbae6fd);
      this.coolFill.intensity = 0.45;
      this._buildSkybridgePlatform();
      this._buildAtmosphere(0xe0f2fe);
    } else {
      this.hemiLight.color.setHex(0xf8fafc);
      this.hemiLight.groundColor.setHex(0x64748b);
      this.hemiLight.intensity = 1.1;
      this.sunLight.color.setHex(0xfff7ed);
      this.sunLight.intensity = 0.9;
      this.coolFill.color.setHex(0xdbeafe);
      this.coolFill.intensity = 0.4;
      this._buildHangarZero();
      this._buildAtmosphere(0xf8fafc);
    }
  }

  _addBox(cx, cy, cz, w, h, d, mat, registerCollider = true) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(cx, cy, cz);
    this.group.add(mesh);
    this.raycastTargets.push(mesh);
    if (registerCollider) {
      this.colliders.push({
        minX: cx - w * 0.5,
        maxX: cx + w * 0.5,
        minY: cy - h * 0.5,
        maxY: cy + h * 0.5,
        minZ: cz - d * 0.5,
        maxZ: cz + d * 0.5,
      });
    }
    return mesh;
  }

  _addDecorBox(cx, cy, cz, w, h, d, mat) {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(cx, cy, cz);
    this.group.add(mesh);
    return mesh;
  }

  _addRampX(minX, maxX, minZ, maxZ, yMinX, yMaxX, mat) {
    const data = { axis: 'x', minX, maxX, minZ, maxZ, yMinX, yMaxX };
    const mesh = new THREE.Mesh(createRampGeometry(minX, maxX, minZ, maxZ, yMinX, yMaxX), mat);
    this.group.add(mesh);
    this.raycastTargets.push(mesh);
    this.ramps.push(data);
    return mesh;
  }

  _addRampZ(minX, maxX, minZ, maxZ, yMinZ, yMaxZ, mat) {
    const data = { axis: 'z', minX, maxX, minZ, maxZ, yMinZ, yMaxZ };
    const mesh = new THREE.Mesh(createRampGeometryZ(minX, maxX, minZ, maxZ, yMinZ, yMaxZ), mat);
    this.group.add(mesh);
    this.raycastTargets.push(mesh);
    this.ramps.push(data);
    return mesh;
  }

  _addRadarTower(cx, cz, height, steelMat, darkMat, dishMat, accentMat) {
    // Support base + tower column + rotating parabolic radar dish
    this._addBox(cx, 1.2, cz, 2.2, 2.4, 2.2, darkMat);
    this._addBox(cx, height * 0.5, cz, 0.95, height, 0.95, steelMat);
    this._addDecorBox(cx, height + 0.15, cz, 1.4, 0.25, 1.4, darkMat);

    const rotor = new THREE.Group();
    rotor.position.set(cx, height + 0.9, cz);
    const mast = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.1, 0.28), darkMat);
    const dish = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 0.35, 0.45, 10), dishMat);
    dish.rotation.x = Math.PI * 0.34;
    dish.position.set(0, 0.35, -0.35);
    const feed = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.9), accentMat);
    feed.position.set(0, 0.55, -0.78);
    rotor.add(mast, dish, feed);
    this.group.add(rotor);
    this.radarDishes.push(rotor);
  }

  _buildHangarZero() {
    const half = ARENA.HALF;
    const size = ARENA.SIZE;
    const wallH = ARENA.WALL_HEIGHT;
    const platH = ARENA.PLATFORM_HEIGHT;

    const floorMat = new THREE.MeshLambertMaterial({ map: createConcreteFloorTexture() });
    const wallMat = new THREE.MeshLambertMaterial({ map: createRibbedWallTexture() });
    const columnMat = new THREE.MeshLambertMaterial({ color: 0x475569 });
    const wainscotMat = new THREE.MeshLambertMaterial({ color: 0x334155 });
    const barricadeMat = new THREE.MeshLambertMaterial({ map: createConcreteBarricadeTexture() });
    const oliveCrateMat = new THREE.MeshLambertMaterial({ map: createMilitaryCrateTexture() });
    const containerRustMat = new THREE.MeshLambertMaterial({ map: createContainerTexture('#9a3412', '#e2e8f0') });
    const containerNavyMat = new THREE.MeshLambertMaterial({ map: createContainerTexture('#1e3a8a', '#f59e0b') });
    const platformMat = new THREE.MeshLambertMaterial({ color: 0x64748b });
    const rampMat = new THREE.MeshLambertMaterial({ color: 0x94a3b8, side: THREE.DoubleSide });
    const hazardMat = new THREE.MeshBasicMaterial({ map: createHazardTexture() });
    const steelTrimMat = new THREE.MeshLambertMaterial({ color: 0x475569 });
    const skylightMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });
    const floorMarkingMat = new THREE.MeshBasicMaterial({ color: 0x475569 });

    const floor = new THREE.Mesh(new THREE.PlaneGeometry(size, size), floorMat);
    floor.rotation.x = -Math.PI / 2;
    this.group.add(floor);
    this.raycastTargets.push(floor);

    const wallThick = 2;
    this._addBox(0, wallH / 2, -half - wallThick / 2, size + wallThick * 2, wallH, wallThick, wallMat);
    this._addBox(0, wallH / 2, half + wallThick / 2, size + wallThick * 2, wallH, wallThick, wallMat);
    this._addBox(-half - wallThick / 2, wallH / 2, 0, wallThick, wallH, size, wallMat);
    this._addBox(half + wallThick / 2, wallH / 2, 0, wallThick, wallH, size, wallMat);

    this._addDecorBox(0, 1.0, -half + 0.05, size, 2.0, 0.1, wainscotMat);
    this._addDecorBox(0, 1.0, half - 0.05, size, 2.0, 0.1, wainscotMat);
    this._addDecorBox(-half + 0.05, 1.0, 0, 0.1, 2.0, size, wainscotMat);
    this._addDecorBox(half - 0.05, 1.0, 0, 0.1, 2.0, size, wainscotMat);

    for (const pos of [-20, 0, 20]) {
      this._addDecorBox(pos, wallH / 2, -half + 0.2, 0.9, wallH, 0.4, columnMat);
      this._addDecorBox(pos, wallH / 2, half - 0.2, 0.9, wallH, 0.4, columnMat);
      this._addDecorBox(-half + 0.2, wallH / 2, pos, 0.4, wallH, 0.9, columnMat);
      this._addDecorBox(half - 0.2, wallH / 2, pos, 0.4, wallH, 0.9, columnMat);
    }

    for (const gz of [-16, 0, 16]) {
      this._addDecorBox(0, wallH - 0.2, gz, size - 2, 0.44, 0.8, columnMat);
      this._addDecorBox(-14, wallH - 0.45, gz, 14, 0.06, 0.34, skylightMat);
      this._addDecorBox(14, wallH - 0.45, gz, 14, 0.06, 0.34, skylightMat);
    }
    for (const gx of [-18, 18]) {
      this._addDecorBox(gx, wallH - 0.16, 0, 0.65, 0.34, size - 2, columnMat);
    }

    this._addDecorBox(0, 0.012, -14.5, 0.24, 0.02, 20, floorMarkingMat);
    this._addDecorBox(0, 0.012, 14.5, 0.24, 0.02, 20, floorMarkingMat);
    this._addDecorBox(-22.5, 0.012, 0, 10, 0.02, 0.24, floorMarkingMat);
    this._addDecorBox(22.5, 0.012, 0, 10, 0.02, 0.24, floorMarkingMat);

    // Elevated Central Platforms & Bridge
    this._addBox(-6, platH / 2, 0, 6, platH, 10, platformMat);
    this._addDecorBox(-6, platH - 0.11, -5.03, 6, 0.2, 0.08, hazardMat);
    this._addDecorBox(-6, platH - 0.11, 5.03, 6, 0.2, 0.08, hazardMat);

    this._addBox(6, platH / 2, 0, 6, platH, 10, platformMat);
    this._addDecorBox(6, platH - 0.11, -5.03, 6, 0.2, 0.08, hazardMat);
    this._addDecorBox(6, platH - 0.11, 5.03, 6, 0.2, 0.08, hazardMat);

    const bridgeThick = 0.55;
    this._addBox(0, platH - bridgeThick / 2, 0, 6, bridgeThick, 6.8, platformMat);
    this._addDecorBox(0, platH - 0.11, -3.43, 6, 0.2, 0.08, hazardMat);
    this._addDecorBox(0, platH - 0.11, 3.43, 6, 0.2, 0.08, hazardMat);

    this._addDecorBox(0, platH + 0.015, 0, 2.3, 0.03, 2.3, hazardMat);
    this._addDecorBox(0, platH + 0.02, 0, 1.85, 0.03, 1.85, platformMat);

    this._addRampX(-17, -9, -2.4, 2.4, 0, platH, rampMat);
    this._addRampX(9, 17, -2.4, 2.4, platH, 0, rampMat);

    for (const [px, pz] of [[-18, -18], [18, -18], [-18, 18], [18, 18]]) {
      this._addBox(px, 3.5, pz, 2.4, 7.0, 2.4, columnMat);
      this._addDecorBox(px, 1.1, pz, 2.52, 0.24, 2.52, hazardMat);
      this._addDecorBox(px, 4.6, pz, 2.48, 0.16, 2.48, wainscotMat);
    }

    const covers = [
      { x: 0, z: -14.5, w: 4.4, h: 1.75, d: 1.6, mat: barricadeMat, cap: steelTrimMat },
      { x: 0, z: 14.5, w: 4.4, h: 1.75, d: 1.6, mat: barricadeMat, cap: steelTrimMat },
      { x: -12, z: -10.5, w: 2.2, h: 1.9, d: 2.2, mat: oliveCrateMat, cap: wainscotMat },
      { x: 12, z: -10.5, w: 2.2, h: 1.9, d: 2.2, mat: oliveCrateMat, cap: wainscotMat },
      { x: -12, z: 10.5, w: 2.2, h: 1.9, d: 2.2, mat: oliveCrateMat, cap: wainscotMat },
      { x: 12, z: 10.5, w: 2.2, h: 1.9, d: 2.2, mat: oliveCrateMat, cap: wainscotMat },
      { x: -22, z: 0, w: 2.1, h: 2.3, d: 4.6, mat: containerNavyMat, cap: wainscotMat },
      { x: 22, z: 0, w: 2.1, h: 2.3, d: 4.6, mat: containerRustMat, cap: wainscotMat },
      { x: -7, z: -21, w: 2.8, h: 1.6, d: 2.2, mat: containerRustMat, cap: wainscotMat },
      { x: 7, z: 21, w: 2.8, h: 1.6, d: 2.2, mat: containerNavyMat, cap: wainscotMat },
    ];

    for (const c of covers) {
      this._addBox(c.x, c.h / 2, c.z, c.w, c.h, c.d, c.mat);
      this._addDecorBox(c.x, c.h - 0.05, c.z, c.w + 0.06, 0.1, c.d + 0.06, c.cap);
    }
  }

  _buildReactorFoundry() {
    const half = ARENA.HALF;
    const size = ARENA.SIZE;
    const wallH = ARENA.WALL_HEIGHT;
    const platH = ARENA.PLATFORM_HEIGHT;

    const floorMat = new THREE.MeshLambertMaterial({ map: createGratingFloorTexture() });
    const lavaMat = new THREE.MeshBasicMaterial({ map: createLavaCoreTexture() });
    const walkwayMat = new THREE.MeshLambertMaterial({ color: 0xea580c });
    const wallMat = new THREE.MeshLambertMaterial({ color: 0x334155 });
    const steelDarkMat = new THREE.MeshLambertMaterial({ color: 0x1e293b });
    const towerMat = new THREE.MeshLambertMaterial({ color: 0x475569 });
    const hazardMat = new THREE.MeshBasicMaterial({ map: createHazardTexture() });
    const crateSteelMat = new THREE.MeshLambertMaterial({ map: createContainerTexture('#334155', '#f97316') });
    const crateRustMat = new THREE.MeshLambertMaterial({ map: createContainerTexture('#7c2d12', '#fbbf24') });
    const rampMat = new THREE.MeshLambertMaterial({ color: 0x64748b, side: THREE.DoubleSide });

    // Dark steel grating floor
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(size, size), floorMat);
    floor.rotation.x = -Math.PI / 2;
    this.group.add(floor);
    this.raycastTargets.push(floor);

    // Industrial Foundry Walls + Amber Header Bands
    const wallThick = 2;
    this._addBox(0, wallH / 2, -half - wallThick / 2, size + wallThick * 2, wallH, wallThick, wallMat);
    this._addBox(0, wallH / 2, half + wallThick / 2, size + wallThick * 2, wallH, wallThick, wallMat);
    this._addBox(-half - wallThick / 2, wallH / 2, 0, wallThick, wallH, size, wallMat);
    this._addBox(half + wallThick / 2, wallH / 2, 0, wallThick, wallH, size, wallMat);

    this._addDecorBox(0, 3.8, -half + 0.08, size, 0.4, 0.16, walkwayMat);
    this._addDecorBox(0, 3.8, half - 0.08, size, 0.4, 0.16, walkwayMat);
    this._addDecorBox(-half + 0.08, 3.8, 0, 0.16, 0.4, size, walkwayMat);
    this._addDecorBox(half - 0.08, 3.8, 0, 0.16, 0.4, size, walkwayMat);

    // Overhead Foundry Gantry Beams
    for (const gz of [-15, 0, 15]) {
      this._addDecorBox(0, wallH - 0.25, gz, size - 2, 0.55, 0.9, steelDarkMat);
    }

    // Glowing Molten Core Pit in center (14 x 14 pit)
    const pitHalf = 7.2;
    const lavaPlane = new THREE.Mesh(new THREE.PlaneGeometry(pitHalf * 2, pitHalf * 2), lavaMat);
    lavaPlane.rotation.x = -Math.PI / 2;
    lavaPlane.position.y = 0.03;
    this.group.add(lavaPlane);
    this.lavaMeshes.push(lavaPlane);

    // Register molten core hazard zone (deals 25 dmg + edge respawn if player drops below y = 0.45 inside pit)
    this.hazards.push({
      minX: -pitHalf,
      maxX: pitHalf,
      minZ: -pitHalf,
      maxZ: pitHalf,
      maxY: 0.48,
      damage: 25,
    });

    // Raised Hazard-Orange Perimeter Walkways bordering the molten core pit
    this._addDecorBox(0, 0.06, -pitHalf - 0.9, 17.8, 0.12, 1.8, hazardMat);
    this._addDecorBox(0, 0.06, pitHalf + 0.9, 17.8, 0.12, 1.8, hazardMat);
    this._addDecorBox(-pitHalf - 0.9, 0.06, 0, 1.8, 0.12, pitHalf * 2, hazardMat);
    this._addDecorBox(pitHalf + 0.9, 0.06, 0, 1.8, 0.12, pitHalf * 2, hazardMat);

    this._addDecorBox(0, 0.02, -16, 2.2, 0.03, 14, walkwayMat);
    this._addDecorBox(0, 0.02, 16, 2.2, 0.03, 14, walkwayMat);

    // Central Steel Bridge spanning over the molten core pit + Center Weapon Pad
    this._addBox(-8.2, platH / 2, 0, 3.2, platH, 6.2, steelDarkMat);
    this._addBox(8.2, platH / 2, 0, 3.2, platH, 6.2, steelDarkMat);
    this._addBox(0, platH - 0.3, 0, 13.6, 0.6, 5.2, towerMat);
    this._addDecorBox(0, platH - 0.08, -2.64, 13.6, 0.22, 0.1, hazardMat);
    this._addDecorBox(0, platH - 0.08, 2.64, 13.6, 0.22, 0.1, hazardMat);

    this._addDecorBox(0, platH + 0.015, 0, 2.3, 0.03, 2.3, hazardMat);
    this._addDecorBox(0, platH + 0.02, 0, 1.85, 0.03, 1.85, steelDarkMat);

    // Dual West & East Ramps onto Central Bridge
    this._addRampX(-17.5, -9.8, -2.4, 2.4, 0, platH, rampMat);
    this._addRampX(9.8, 17.5, -2.4, 2.4, platH, 0, rampMat);

    // Tall Cylindrical Cooling Towers in 4 quadrants (with AABB colliders)
    const towerGeo = new THREE.CylinderGeometry(2.1, 2.45, 8.6, 12);
    const ringGeo = new THREE.CylinderGeometry(2.35, 2.35, 0.35, 12);
    for (const [tx, tz] of [[-18.5, -18.5], [18.5, -18.5], [-18.5, 18.5], [18.5, 18.5]]) {
      const tower = new THREE.Mesh(towerGeo, towerMat);
      tower.position.set(tx, 4.3, tz);
      this.group.add(tower);
      this.raycastTargets.push(tower);

      const bandLow = new THREE.Mesh(ringGeo, walkwayMat);
      bandLow.position.set(tx, 1.4, tz);
      const bandHigh = new THREE.Mesh(ringGeo, steelDarkMat);
      bandHigh.position.set(tx, 5.8, tz);
      this.group.add(bandLow, bandHigh);

      this.colliders.push({
        minX: tx - 2.2,
        maxX: tx + 2.2,
        minY: 0,
        maxY: 8.6,
        minZ: tz - 2.2,
        maxZ: tz + 2.2,
      });
    }

    // Stacked Industrial Steel Crates & Smelter Barricades
    const stacks = [
      { x: 0, z: -13.2, w: 4.8, h: 1.7, d: 1.5, mat: steelDarkMat },
      { x: 0, z: 13.2, w: 4.8, h: 1.7, d: 1.5, mat: steelDarkMat },
      { x: -13.5, z: -10.5, w: 2.6, h: 2.0, d: 2.6, mat: crateSteelMat },
      { x: -13.5, z: -10.5, w: 1.6, h: 1.2, d: 1.6, mat: crateRustMat, y: 2.6 },
      { x: 13.5, z: 10.5, w: 2.6, h: 2.0, d: 2.6, mat: crateSteelMat },
      { x: 13.5, z: 10.5, w: 1.6, h: 1.2, d: 1.6, mat: crateRustMat, y: 2.6 },
      { x: 13.5, z: -10.5, w: 2.4, h: 1.9, d: 2.4, mat: crateRustMat },
      { x: -13.5, z: 10.5, w: 2.4, h: 1.9, d: 2.4, mat: crateRustMat },
      { x: -22.5, z: 0, w: 2.2, h: 2.4, d: 5.0, mat: crateSteelMat },
      { x: 22.5, z: 0, w: 2.2, h: 2.4, d: 5.0, mat: crateSteelMat },
    ];
    for (const s of stacks) {
      const cy = s.y !== undefined ? s.y : s.h / 2;
      this._addBox(s.x, cy, s.z, s.w, s.h, s.d, s.mat);
    }
  }

  _buildArcticOutpost() {
    const half = ARENA.HALF;
    const size = ARENA.SIZE;

    const snowMat = new THREE.MeshLambertMaterial({ map: createSnowGroundTexture() });
    const bunkerMat = new THREE.MeshLambertMaterial({ color: 0xf8fafc });
    const slateMat = new THREE.MeshLambertMaterial({ color: 0x334155 });
    const steelMat = new THREE.MeshLambertMaterial({ color: 0x64748b });
    const iceMat = new THREE.MeshLambertMaterial({ color: 0x93c5fd });
    const iceCapMat = new THREE.MeshLambertMaterial({ color: 0xe0f2fe });
    const slitMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const bermMat = new THREE.MeshLambertMaterial({ color: 0xcbd5e1 });

    // Snow & Ice-Slab Compound Ground
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(size, size), snowMat);
    floor.rotation.x = -Math.PI / 2;
    this.group.add(floor);
    this.raycastTargets.push(floor);

    // Arctic Compound Perimeter Snow Berms & Slate Fence Walls (open skyline feel, 4.6m height)
    const wallH = 4.6;
    const wallThick = 2.2;
    this._addBox(0, wallH / 2, -half - wallThick / 2, size + wallThick * 2, wallH, wallThick, bermMat);
    this._addBox(0, wallH / 2, half + wallThick / 2, size + wallThick * 2, wallH, wallThick, bermMat);
    this._addBox(-half - wallThick / 2, wallH / 2, 0, wallThick, wallH, size, bermMat);
    this._addBox(half + wallThick / 2, wallH / 2, 0, wallThick, wallH, size, bermMat);

    for (const pos of [-20, 0, 20]) {
      this._addDecorBox(pos, 2.5, -half + 0.12, 1.0, 5.0, 0.28, slateMat);
      this._addDecorBox(pos, 2.5, half - 0.12, 1.0, 5.0, 0.28, slateMat);
      this._addDecorBox(-half + 0.12, 2.5, pos, 0.28, 5.0, 1.0, slateMat);
      this._addDecorBox(half - 0.12, 2.5, pos, 0.28, 5.0, 1.0, slateMat);
    }

    // Center Courtyard Marker Pad (weapon crate spawns cleanly at y = 0)
    this._addDecorBox(0, 0.015, 0, 5.2, 0.03, 5.2, slateMat);
    this._addDecorBox(0, 0.022, 0, 4.4, 0.03, 4.4, iceCapMat);
    this._addDecorBox(0, 0.028, 0, 2.1, 0.03, 2.1, slitMat);

    // White/Slate Prefab Research Bunkers on East & West Flanks (climbable roofs via side cargo steps)
    for (const side of [-1, 1]) {
      const bx = side * 14.5;
      this._addBox(bx, 1.7, 0, 6.2, 3.4, 8.8, bunkerMat);
      this._addDecorBox(bx, 3.48, 0, 6.45, 0.22, 9.05, slateMat);
      this._addDecorBox(bx, 2.1, -4.45, 3.4, 0.32, 0.12, slitMat);
      this._addDecorBox(bx, 2.1, 4.45, 3.4, 0.32, 0.12, slitMat);
      this._addDecorBox(bx - side * 3.14, 2.1, 0, 0.1, 0.32, 4.4, slitMat);
      // Access step crate beside each bunker
      this._addBox(bx, 0.8, side * 5.8, 2.4, 1.6, 2.0, steelMat);
    }

    // Rotating Radar Dish Tower in NW Sector
    this._addRadarTower(-20, -19, 7.2, steelMat, slateMat, bunkerMat, slitMat);

    // Symmetrical Faceted Ice-Wall Cover Ridges leaving wide center sniper lanes
    const ridges = [
      { x: 0, z: -13.5, w: 6.4, h: 1.55, d: 1.8 },
      { x: 0, z: 13.5, w: 6.4, h: 1.55, d: 1.8 },
      { x: -10.5, z: -12.5, w: 3.4, h: 1.8, d: 1.9 },
      { x: 10.5, z: -12.5, w: 3.4, h: 1.8, d: 1.9 },
      { x: -10.5, z: 12.5, w: 3.4, h: 1.8, d: 1.9 },
      { x: 10.5, z: 12.5, w: 3.4, h: 1.8, d: 1.9 },
      { x: 19, z: -18, w: 4.0, h: 2.2, d: 2.4 },
      { x: -19, z: 18, w: 4.0, h: 2.2, d: 2.4 },
      { x: 19, z: 18, w: 3.2, h: 2.0, d: 3.2 },
    ];
    for (const r of ridges) {
      this._addBox(r.x, r.h / 2, r.z, r.w, r.h, r.d, iceMat);
      this._addDecorBox(r.x, r.h - 0.1, r.z, r.w + 0.12, 0.24, r.d + 0.12, iceCapMat);
    }
  }

  _buildSkybridgePlatform() {
    const half = ARENA.HALF;
    const size = ARENA.SIZE;
    const towerH = 2.8;

    const floorMat = new THREE.MeshLambertMaterial({ map: createHelipadFloorTexture() });
    const slateMat = new THREE.MeshLambertMaterial({ color: 0x334155 });
    const deckMat = new THREE.MeshLambertMaterial({ color: 0x64748b });
    const steelMat = new THREE.MeshLambertMaterial({ color: 0x94a3b8 });
    const hazardMat = new THREE.MeshBasicMaterial({ map: createHazardTexture() });
    const rampMat = new THREE.MeshLambertMaterial({ color: 0xcbd5e1, side: THREE.DoubleSide });
    const containerOrangeMat = new THREE.MeshLambertMaterial({ map: createContainerTexture('#c2410c', '#f8fafc') });
    const containerBlueMat = new THREE.MeshLambertMaterial({ map: createContainerTexture('#1d4ed8', '#fbbf24') });
    const radarAccentMat = new THREE.MeshBasicMaterial({ color: 0x22c55e });
    const helipadLineMat = new THREE.MeshBasicMaterial({ color: 0xf8fafc });

    // Rooftop Helipad Deck
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(size, size), floorMat);
    floor.rotation.x = -Math.PI / 2;
    this.group.add(floor);
    this.raycastTargets.push(floor);

    // Painted White Helipad Ring & "H" Markings on deck
    const ringGeo = new THREE.RingGeometry(11.5, 12.2, 32);
    ringGeo.rotateX(-Math.PI / 2);
    const ring = new THREE.Mesh(ringGeo, helipadLineMat);
    ring.position.y = 0.015;
    this.group.add(ring);

    this._addDecorBox(-4.2, 0.018, 0, 1.1, 0.02, 13.5, helipadLineMat);
    this._addDecorBox(4.2, 0.018, 0, 1.1, 0.02, 13.5, helipadLineMat);

    // Low Rooftop Parapet Walls + Open Steel Perimeter Guardrails (bright skyline visibility)
    const wallThick = 1.4;
    const parapetH = 1.5;
    const railColH = 2.5;
    // Invisible upper safety boundary combined with low parapet visual/collider
    this._addBox(0, parapetH / 2, -half - wallThick / 2, size + wallThick * 2, parapetH, wallThick, slateMat);
    this._addBox(0, parapetH / 2, half + wallThick / 2, size + wallThick * 2, parapetH, wallThick, slateMat);
    this._addBox(-half - wallThick / 2, parapetH / 2, 0, wallThick, parapetH, size, slateMat);
    this._addBox(half + wallThick / 2, parapetH / 2, 0, wallThick, parapetH, size, slateMat);

    // Top horizontal steel guardrails & corner posts
    this._addDecorBox(0, railColH, -half + 0.06, size, 0.14, 0.14, steelMat);
    this._addDecorBox(0, railColH, half - 0.06, size, 0.14, 0.14, steelMat);
    this._addDecorBox(-half + 0.06, railColH, 0, 0.14, 0.14, size, steelMat);
    this._addDecorBox(half - 0.06, railColH, 0, 0.14, 0.14, size, steelMat);

    for (let p = -24; p <= 24; p += 12) {
      this._addDecorBox(p, railColH / 2, -half + 0.08, 0.2, railColH, 0.2, steelMat);
      this._addDecorBox(p, railColH / 2, half - 0.08, 0.2, railColH, 0.2, steelMat);
      this._addDecorBox(-half + 0.08, railColH / 2, p, 0.2, railColH, 0.2, steelMat);
      this._addDecorBox(half - 0.08, railColH / 2, p, 0.2, railColH, 0.2, steelMat);
    }

    // Central Elevated Sniper Tower with Dual North & South Access Ramps
    this._addBox(0, towerH / 2, 0, 9.6, towerH, 9.6, deckMat);
    this._addDecorBox(0, towerH - 0.12, -4.84, 9.6, 0.24, 0.1, hazardMat);
    this._addDecorBox(0, towerH - 0.12, 4.84, 9.6, 0.24, 0.1, hazardMat);
    this._addDecorBox(-4.84, towerH - 0.12, 0, 0.1, 0.24, 9.6, hazardMat);
    this._addDecorBox(4.84, towerH - 0.12, 0, 0.1, 0.24, 9.6, hazardMat);

    // Corner Low Parapets atop Sniper Tower for crouch/strafe cover
    for (const [cx, cz] of [[-4.1, -4.1], [4.1, -4.1], [-4.1, 4.1], [4.1, 4.1]]) {
      this._addBox(cx, towerH + 0.52, cz, 1.4, 1.04, 1.4, slateMat);
    }

    // Center Weapon Pad atop Sniper Tower
    this._addDecorBox(0, towerH + 0.015, 0, 2.3, 0.03, 2.3, hazardMat);
    this._addDecorBox(0, towerH + 0.02, 0, 1.85, 0.03, 1.85, slateMat);

    // Dual North & South Ramps leading up onto the Sniper Tower (axis: 'z')
    this._addRampZ(-2.3, 2.3, -13.2, -4.8, 0, towerH, rampMat);
    this._addRampZ(-2.3, 2.3, 4.8, 13.2, towerH, 0, rampMat);

    // Dual Corner Rooftop Radar Arrays
    this._addRadarTower(-21, -21, 5.4, steelMat, slateMat, helipadLineMat, radarAccentMat);
    this._addRadarTower(21, 21, 5.4, steelMat, slateMat, helipadLineMat, radarAccentMat);

    // Stacked Rooftop Cargo Containers
    const containers = [
      { x: -16.5, z: 0, w: 2.4, h: 2.2, d: 5.4, mat: containerOrangeMat },
      { x: 16.5, z: 0, w: 2.4, h: 2.2, d: 5.4, mat: containerBlueMat },
      { x: -14.5, z: 14.5, w: 4.4, h: 2.0, d: 2.4, mat: containerBlueMat },
      { x: 14.5, z: -14.5, w: 4.4, h: 2.0, d: 2.4, mat: containerOrangeMat },
      { x: 14.5, z: -14.5, w: 2.4, h: 1.5, d: 2.0, mat: containerBlueMat, y: 2.75 },
      { x: -14.5, z: -14.5, w: 2.6, h: 1.8, d: 2.6, mat: slateMat },
      { x: 14.5, z: 14.5, w: 2.6, h: 1.8, d: 2.6, mat: slateMat },
    ];
    for (const c of containers) {
      const cy = c.y !== undefined ? c.y : c.h / 2;
      this._addBox(c.x, cy, c.z, c.w, c.h, c.d, c.mat);
    }
  }

  _buildAtmosphere(moteColorHex = 0xf8fafc) {
    const count = 120;
    const positions = new Float32Array(count * 3);
    this.moteSeeds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * (ARENA.SIZE - 4);
      positions[i * 3 + 1] = 0.5 + Math.random() * 7.5;
      positions[i * 3 + 2] = (Math.random() - 0.5) * (ARENA.SIZE - 4);
      this.moteSeeds[i] = Math.random() * Math.PI * 2;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: moteColorHex,
      size: 0.1,
      transparent: true,
      opacity: 0.38,
      depthWrite: false,
    });
    this.motes = new THREE.Points(geo, mat);
    this.moteTime = 0;
    this.group.add(this.motes);
  }

  updateAtmosphere(dt) {
    this.moteTime += dt;
    if (this.motes) {
      const attr = this.motes.geometry.attributes.position;
      const arr = attr.array;
      for (let i = 0; i < this.moteSeeds.length; i++) {
        const idx = i * 3;
        arr[idx + 1] += dt * 0.28;
        arr[idx] += Math.sin(this.moteTime + this.moteSeeds[i]) * dt * 0.18;
        if (arr[idx + 1] > 8.2) arr[idx + 1] = 0.4;
      }
      attr.needsUpdate = true;
    }
    for (const dish of this.radarDishes) {
      dish.rotation.y += dt * 0.65;
    }
    for (const lava of this.lavaMeshes) {
      if (lava.material?.map) {
        lava.material.map.offset.x = (this.moteTime * 0.04) % 1;
        lava.material.map.offset.y = (this.moteTime * 0.025) % 1;
      }
    }
  }

  checkHazardZone(x, y, z) {
    for (const h of this.hazards) {
      if (x >= h.minX && x <= h.maxX && z >= h.minZ && z <= h.maxZ && y <= h.maxY) {
        // Compute safe respawn position just outside the pit perimeter
        let rx = x;
        let rz = z;
        if (Math.abs(x) >= Math.abs(z)) {
          rx = x >= 0 ? h.maxX + 2.6 : h.minX - 2.6;
        } else {
          rz = z >= 0 ? h.maxZ + 2.6 : h.minZ - 2.6;
        }
        return { hit: true, damage: h.damage, respawnX: rx, respawnY: 0.2, respawnZ: rz };
      }
    }
    return null;
  }

  _sampleRampY(r, x, z) {
    if (r.axis === 'z') {
      const clampedZ = Math.max(r.minZ, Math.min(r.maxZ, z));
      const t = (clampedZ - r.minZ) / (r.maxZ - r.minZ);
      return r.yMinZ + (r.yMaxZ - r.yMinZ) * t;
    }
    const clampedX = Math.max(r.minX, Math.min(r.maxX, x));
    const t = (clampedX - r.minX) / (r.maxX - r.minX);
    return r.yMinX + (r.yMaxX - r.yMinX) * t;
  }

  getRampHeightAt(x, z) {
    for (const r of this.ramps) {
      if (x >= r.minX && x <= r.maxX && z >= r.minZ && z <= r.maxZ) {
        return this._sampleRampY(r, x, z);
      }
    }
    return null;
  }

  getSupportHeight(x, z, currentY, radius = 0.35) {
    let supportY = 0;

    // Check ramps (allow slight edge tolerance)
    for (const r of this.ramps) {
      if (x >= r.minX - 0.15 && x <= r.maxX + 0.15 && z >= r.minZ - 0.15 && z <= r.maxZ + 0.15) {
        const ry = this._sampleRampY(r, x, z);
        if (currentY >= ry - 0.55) {
          supportY = Math.max(supportY, ry);
        }
      }
    }

    // Check horizontal top faces of colliders
    const edgePad = radius * 0.65;
    for (const b of this.colliders) {
      if (
        x >= b.minX - edgePad &&
        x <= b.maxX + edgePad &&
        z >= b.minZ - edgePad &&
        z <= b.maxZ + edgePad
      ) {
        if (currentY >= b.maxY - 0.45) {
          supportY = Math.max(supportY, b.maxY);
        }
      }
    }

    return supportY;
  }

  resolveHorizontalCollision(pos, radius, entityHeight) {
    // Clamp inside perimeter
    const limit = ARENA.HALF - radius;
    if (pos.x < -limit) pos.x = -limit;
    if (pos.x > limit) pos.x = limit;
    if (pos.z < -limit) pos.z = -limit;
    if (pos.z > limit) pos.z = limit;

    // Resolve against AABB boxes
    for (const b of this.colliders) {
      if (pos.y >= b.maxY - 0.35) continue;
      if (pos.y + entityHeight <= b.minY + 0.05) continue;

      const closestX = Math.max(b.minX, Math.min(b.maxX, pos.x));
      const closestZ = Math.max(b.minZ, Math.min(b.maxZ, pos.z));
      const dx = pos.x - closestX;
      const dz = pos.z - closestZ;
      const distSq = dx * dx + dz * dz;

      if (distSq < radius * radius) {
        if (distSq > 1e-8) {
          const dist = Math.sqrt(distSq);
          const push = radius - dist;
          pos.x += (dx / dist) * push;
          pos.z += (dz / dist) * push;
        } else {
          const penLeft = Math.abs(pos.x - b.minX);
          const penRight = Math.abs(b.maxX - pos.x);
          const penTop = Math.abs(pos.z - b.minZ);
          const penBottom = Math.abs(b.maxZ - pos.z);
          const minPen = Math.min(penLeft, penRight, penTop, penBottom);
          if (minPen === penLeft) pos.x = b.minX - radius;
          else if (minPen === penRight) pos.x = b.maxX + radius;
          else if (minPen === penTop) pos.z = b.minZ - radius;
          else pos.z = b.maxZ + radius;
        }
      }
    }

    // Prevent clipping through tall sides of ramps from ground level
    for (const r of this.ramps) {
      const closestX = Math.max(r.minX, Math.min(r.maxX, pos.x));
      const closestZ = Math.max(r.minZ, Math.min(r.maxZ, pos.z));
      const dx = pos.x - closestX;
      const dz = pos.z - closestZ;
      const distSq = dx * dx + dz * dz;
      if (distSq < radius * radius) {
        const rampH = this._sampleRampY(r, closestX, closestZ);
        if (pos.y < rampH - 0.5) {
          if (distSq > 1e-8) {
            const dist = Math.sqrt(distSq);
            const push = radius - dist;
            pos.x += (dx / dist) * push;
            pos.z += (dz / dist) * push;
          } else if (r.axis === 'z') {
            pos.x = Math.abs(pos.x - r.minX) < Math.abs(pos.x - r.maxX) ? r.minX - radius : r.maxX + radius;
          } else {
            pos.z = Math.abs(pos.z - r.minZ) < Math.abs(pos.z - r.maxZ) ? r.minZ - radius : r.maxZ + radius;
          }
        }
      }
    }
  }
}
