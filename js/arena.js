import * as THREE from 'https://unpkg.com/three@0.160.0/build/three.module.js';
import { ARENA } from './config.js';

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

export class Arena {
  constructor(scene) {
    this.scene = scene;
    this.colliders = [];
    this.ramps = [];
    this.raycastTargets = [];
    this.group = new THREE.Group();
    scene.add(this.group);

    this._buildLights();
    this._buildGeometry();
    this._buildAtmosphere();
  }

  _buildLights() {
    this.scene.background = new THREE.Color(0xcbd5e1);
    this.scene.fog = new THREE.FogExp2(0xcbd5e1, 0.008);

    // Bright daylight overcast / aerospace hangar lighting
    const hemi = new THREE.HemisphereLight(0xf8fafc, 0x64748b, 1.1);
    this.scene.add(hemi);

    const sunLight = new THREE.DirectionalLight(0xfff7ed, 0.9);
    sunLight.position.set(18, 32, 14);
    this.scene.add(sunLight);

    const coolFill = new THREE.DirectionalLight(0xdbeafe, 0.4);
    coolFill.position.set(-20, 18, -16);
    this.scene.add(coolFill);
  }

  _buildGeometry() {
    const half = ARENA.HALF;
    const size = ARENA.SIZE;
    const wallH = ARENA.WALL_HEIGHT;
    const platH = ARENA.PLATFORM_HEIGHT;

    // Shared lightweight materials with realistic industrial facility textures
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

    // 60x60 Floor
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(size, size), floorMat);
    floor.rotation.x = -Math.PI / 2;
    this.group.add(floor);
    this.raycastTargets.push(floor);

    const addBox = (cx, cy, cz, w, h, d, mat, registerCollider = true) => {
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
    };

    const addDecorBox = (cx, cy, cz, w, h, d, mat) => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      mesh.position.set(cx, cy, cz);
      this.group.add(mesh);
      return mesh;
    };

    // Perimeter Walls + Neon Trim Strips
    const wallThick = 2;
    addBox(0, wallH / 2, -half - wallThick / 2, size + wallThick * 2, wallH, wallThick, wallMat);
    addBox(0, wallH / 2, half + wallThick / 2, size + wallThick * 2, wallH, wallThick, wallMat);
    addBox(-half - wallThick / 2, wallH / 2, 0, wallThick, wallH, size, wallMat);
    addBox(half + wallThick / 2, wallH / 2, 0, wallThick, wallH, size, wallMat);

    // Dark slate lower wainscoting trim & structural steel wall columns
    addDecorBox(0, 1.0, -half + 0.05, size, 2.0, 0.1, wainscotMat);
    addDecorBox(0, 1.0, half - 0.05, size, 2.0, 0.1, wainscotMat);
    addDecorBox(-half + 0.05, 1.0, 0, 0.1, 2.0, size, wainscotMat);
    addDecorBox(half - 0.05, 1.0, 0, 0.1, 2.0, size, wainscotMat);

    for (const pos of [-20, 0, 20]) {
      addDecorBox(pos, wallH / 2, -half + 0.2, 0.9, wallH, 0.4, columnMat);
      addDecorBox(pos, wallH / 2, half - 0.2, 0.9, wallH, 0.4, columnMat);
      addDecorBox(-half + 0.2, wallH / 2, pos, 0.4, wallH, 0.9, columnMat);
      addDecorBox(half - 0.2, wallH / 2, pos, 0.4, wallH, 0.9, columnMat);
    }

    // Overhead Hangar Structural Trusses & Daylight Skylight Panels
    for (const gz of [-16, 0, 16]) {
      addDecorBox(0, wallH - 0.2, gz, size - 2, 0.44, 0.8, columnMat);
      addDecorBox(-14, wallH - 0.45, gz, 14, 0.06, 0.34, skylightMat);
      addDecorBox(14, wallH - 0.45, gz, 14, 0.06, 0.34, skylightMat);
    }
    for (const gx of [-18, 18]) {
      addDecorBox(gx, wallH - 0.16, 0, 0.65, 0.34, size - 2, columnMat);
    }

    // Muted Charcoal Painted Floor Walkway Markings
    addDecorBox(0, 0.012, -14.5, 0.24, 0.02, 20, floorMarkingMat);
    addDecorBox(0, 0.012, 14.5, 0.24, 0.02, 20, floorMarkingMat);
    addDecorBox(-22.5, 0.012, 0, 10, 0.02, 0.24, floorMarkingMat);
    addDecorBox(22.5, 0.012, 0, 10, 0.02, 0.24, floorMarkingMat);

    // Elevated Central Platforms (West & East decks + Central Skybridge) with Hazard Stripes
    addBox(-6, platH / 2, 0, 6, platH, 10, platformMat);
    addDecorBox(-6, platH - 0.11, -5.03, 6, 0.2, 0.08, hazardMat);
    addDecorBox(-6, platH - 0.11, 5.03, 6, 0.2, 0.08, hazardMat);

    addBox(6, platH / 2, 0, 6, platH, 10, platformMat);
    addDecorBox(6, platH - 0.11, -5.03, 6, 0.2, 0.08, hazardMat);
    addDecorBox(6, platH - 0.11, 5.03, 6, 0.2, 0.08, hazardMat);

    const bridgeThick = 0.55;
    addBox(0, platH - bridgeThick / 2, 0, 6, bridgeThick, 6.8, platformMat);
    addDecorBox(0, platH - 0.11, -3.43, 6, 0.2, 0.08, hazardMat);
    addDecorBox(0, platH - 0.11, 3.43, 6, 0.2, 0.08, hazardMat);

    // Center Weapon Crate Pad with Hazard Border
    addDecorBox(0, platH + 0.015, 0, 2.3, 0.03, 2.3, hazardMat);
    addDecorBox(0, platH + 0.02, 0, 1.85, 0.03, 1.85, platformMat);

    // Two Ramps leading up to West & East platforms
    // West Ramp: x from -17 (y=0) to -9 (y=2.6), z from -2.4 to 2.4
    const westRampData = { minX: -17, maxX: -9, minZ: -2.4, maxZ: 2.4, yMinX: 0, yMaxX: platH };
    const westRampMesh = new THREE.Mesh(
      createRampGeometry(westRampData.minX, westRampData.maxX, westRampData.minZ, westRampData.maxZ, westRampData.yMinX, westRampData.yMaxX),
      rampMat
    );
    this.group.add(westRampMesh);
    this.raycastTargets.push(westRampMesh);
    this.ramps.push(westRampData);

    // East Ramp: x from 9 (y=2.6) to 17 (y=0), z from -2.4 to 2.4
    const eastRampData = { minX: 9, maxX: 17, minZ: -2.4, maxZ: 2.4, yMinX: platH, yMaxX: 0 };
    const eastRampMesh = new THREE.Mesh(
      createRampGeometry(eastRampData.minX, eastRampData.maxX, eastRampData.minZ, eastRampData.maxZ, eastRampData.yMinX, eastRampData.yMaxX),
      rampMat
    );
    this.group.add(eastRampMesh);
    this.raycastTargets.push(eastRampMesh);
    this.ramps.push(eastRampData);

    // Four Corner Tactical Pillars
    const pillarCoords = [
      [-18, -18],
      [18, -18],
      [-18, 18],
      [18, 18],
    ];
    for (const [px, pz] of pillarCoords) {
      addBox(px, 3.5, pz, 2.4, 7.0, 2.4, columnMat);
      addDecorBox(px, 1.1, pz, 2.52, 0.24, 2.52, hazardMat);
      addDecorBox(px, 4.6, pz, 2.48, 0.16, 2.48, wainscotMat);
    }

    // Symmetrical Concrete Barricades, Olive-Drab Crates & Rust/Navy Shipping Containers
    const covers = [
      // North & South matte slate-grey concrete barricades (#64748b)
      { x: 0, z: -14.5, w: 4.4, h: 1.75, d: 1.6, mat: barricadeMat, cap: steelTrimMat },
      { x: 0, z: 14.5, w: 4.4, h: 1.75, d: 1.6, mat: barricadeMat, cap: steelTrimMat },
      // Diagonal inner olive-drab military crates (#57664c)
      { x: -12, z: -10.5, w: 2.2, h: 1.9, d: 2.2, mat: oliveCrateMat, cap: wainscotMat },
      { x: 12, z: -10.5, w: 2.2, h: 1.9, d: 2.2, mat: oliveCrateMat, cap: wainscotMat },
      { x: -12, z: 10.5, w: 2.2, h: 1.9, d: 2.2, mat: oliveCrateMat, cap: wainscotMat },
      { x: 12, z: 10.5, w: 2.2, h: 1.9, d: 2.2, mat: oliveCrateMat, cap: wainscotMat },
      // Outer flank weathered rust-orange (#9a3412) & navy (#1e3a8a) shipping containers
      { x: -22, z: 0, w: 2.1, h: 2.3, d: 4.6, mat: containerNavyMat, cap: wainscotMat },
      { x: 22, z: 0, w: 2.1, h: 2.3, d: 4.6, mat: containerRustMat, cap: wainscotMat },
      // Spawn-zone cargo containers
      { x: -7, z: -21, w: 2.8, h: 1.6, d: 2.2, mat: containerRustMat, cap: wainscotMat },
      { x: 7, z: 21, w: 2.8, h: 1.6, d: 2.2, mat: containerNavyMat, cap: wainscotMat },
    ];

    for (const c of covers) {
      addBox(c.x, c.h / 2, c.z, c.w, c.h, c.d, c.mat);
      addDecorBox(c.x, c.h - 0.05, c.z, c.w + 0.06, 0.1, c.d + 0.06, c.cap);
    }
  }

  _buildAtmosphere() {
    // Single-draw-call sunlit dust motes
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
      color: 0xf8fafc,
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
    if (!this.motes) return;
    this.moteTime += dt;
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

  getRampHeightAt(x, z) {
    for (const r of this.ramps) {
      if (x >= r.minX && x <= r.maxX && z >= r.minZ && z <= r.maxZ) {
        const t = (x - r.minX) / (r.maxX - r.minX);
        return r.yMinX + (r.yMaxX - r.yMinX) * t;
      }
    }
    return null;
  }

  getSupportHeight(x, z, currentY, radius = 0.35) {
    let supportY = 0;

    // Check ramps (allow slight edge tolerance)
    for (const r of this.ramps) {
      if (x >= r.minX - 0.15 && x <= r.maxX + 0.15 && z >= r.minZ - 0.15 && z <= r.maxZ + 0.15) {
        const clampedX = Math.max(r.minX, Math.min(r.maxX, x));
        const t = (clampedX - r.minX) / (r.maxX - r.minX);
        const ry = r.yMinX + (r.yMaxX - r.yMinX) * t;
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
      // Skip if entity is standing above box top or cleanly beneath (e.g. under bridge)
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
          // Center inside AABB: push out nearest side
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
        const t = (closestX - r.minX) / (r.maxX - r.minX);
        const rampH = r.yMinX + (r.yMaxX - r.yMinX) * t;
        if (pos.y < rampH - 0.5) {
          if (distSq > 1e-8) {
            const dist = Math.sqrt(distSq);
            const push = radius - dist;
            pos.x += (dx / dist) * push;
            pos.z += (dz / dist) * push;
          } else {
            pos.z = Math.abs(pos.z - r.minZ) < Math.abs(pos.z - r.maxZ) ? r.minZ - radius : r.maxZ + radius;
          }
        }
      }
    }
  }
}
