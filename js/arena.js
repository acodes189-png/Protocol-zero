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

  // Industrial concrete slab base
  ctx.fillStyle = '#181c23';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle concrete aggregate noise
  for (let i = 0; i < 1600; i++) {
    const x = (i * 73) % 512;
    const y = (i * 197) % 512;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.08)';
    ctx.fillRect(x, y, 2, 2);
  }

  // Tile sub-seams (2x2 slabs per tile)
  ctx.strokeStyle = '#0e1116';
  ctx.lineWidth = 4;
  ctx.strokeRect(0, 0, 512, 512);
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(256, 0);
  ctx.lineTo(256, 512);
  ctx.moveTo(0, 256);
  ctx.lineTo(512, 256);
  ctx.stroke();

  // Subtle highlight bevel along seam
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.05)';
  ctx.lineWidth = 1;
  ctx.strokeRect(3, 3, 506, 506);

  // Faint directional floor chevron / stencil marking
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.07)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(100, 145);
  ctx.lineTo(128, 118);
  ctx.lineTo(156, 145);
  ctx.moveTo(356, 401);
  ctx.lineTo(384, 374);
  ctx.lineTo(412, 401);
  ctx.stroke();

  // Corner anchor bolts
  ctx.fillStyle = '#2b3340';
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

  ctx.fillStyle = '#14171d';
  ctx.fillRect(0, 0, 128, 128);

  ctx.fillStyle = '#d99616';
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

  ctx.fillStyle = '#1c222b';
  ctx.fillRect(0, 0, 256, 256);

  // Vertical ribbed steel panels
  for (let x = 0; x < 256; x += 32) {
    ctx.fillStyle = '#14181f';
    ctx.fillRect(x, 0, 6, 256);
    ctx.fillStyle = '#252d39';
    ctx.fillRect(x + 6, 0, 4, 256);
  }

  // Horizontal structural seam + rivets
  ctx.fillStyle = '#10141a';
  ctx.fillRect(0, 124, 256, 8);
  ctx.fillStyle = '#2e3746';
  for (let x = 14; x < 256; x += 32) {
    ctx.fillRect(x, 114, 4, 4);
    ctx.fillRect(x, 138, 4, 4);
  }

  return configureTex(canvas, 12, 2);
}

function createConcreteBarricadeTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#282f3a';
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 800; i++) {
    const x = (i * 53) % 256;
    const y = (i * 131) % 256;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.1)';
    ctx.fillRect(x, y, 2, 2);
  }

  // Top reinforced bevel & caution stencil bar
  ctx.fillStyle = '#1b2028';
  ctx.fillRect(0, 0, 256, 24);
  ctx.fillRect(0, 232, 256, 24);
  ctx.fillStyle = '#d99616';
  ctx.fillRect(0, 36, 256, 12);

  return configureTex(canvas, 1, 1);
}

function createContainerTexture(baseHex, stripeHex) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  // Corrugated steel vertical ribs
  for (let x = 0; x < 256; x += 16) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.24)';
    ctx.fillRect(x, 16, 6, 224);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.fillRect(x + 6, 16, 3, 224);
  }

  // Top & bottom frame rails
  ctx.fillStyle = 'rgba(10, 13, 18, 0.6)';
  ctx.fillRect(0, 0, 256, 18);
  ctx.fillRect(0, 238, 256, 18);

  // Painted stencil identification stripe
  ctx.fillStyle = stripeHex;
  ctx.fillRect(0, 108, 256, 22);
  ctx.fillStyle = 'rgba(11, 14, 19, 0.55)';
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
    this.scene.background = new THREE.Color(0x0b0e13);
    this.scene.fog = new THREE.FogExp2(0x0b0e13, 0.014);

    // Three-point lighting: cool overhead key, warm rim, subtle hemisphere fill
    const keyLight = new THREE.DirectionalLight(0xdbeafe, 1.05);
    keyLight.position.set(16, 30, 12);
    this.scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xffb36b, 0.55);
    rimLight.position.set(-22, 14, -18);
    this.scene.add(rimLight);

    const hemiFill = new THREE.HemisphereLight(0x8fa8c8, 0x15181e, 0.65);
    this.scene.add(hemiFill);
  }

  _buildGeometry() {
    const half = ARENA.HALF;
    const size = ARENA.SIZE;
    const wallH = ARENA.WALL_HEIGHT;
    const platH = ARENA.PLATFORM_HEIGHT;

    // Shared lightweight materials with procedural canvas textures
    const floorMat = new THREE.MeshLambertMaterial({ map: createConcreteFloorTexture() });
    const wallMat = new THREE.MeshLambertMaterial({ map: createRibbedWallTexture() });
    const pillarMat = new THREE.MeshLambertMaterial({ map: createRibbedWallTexture() });
    const barricadeMat = new THREE.MeshLambertMaterial({ map: createConcreteBarricadeTexture() });
    const containerSlateMat = new THREE.MeshLambertMaterial({ map: createContainerTexture('#263244', '#d99616') });
    const containerOliveMat = new THREE.MeshLambertMaterial({ map: createContainerTexture('#2b332d', '#cbd5e1') });
    const platformMat = new THREE.MeshLambertMaterial({ color: 0x1d232c });
    const rampMat = new THREE.MeshLambertMaterial({ color: 0x252d38, side: THREE.DoubleSide });
    const hazardMat = new THREE.MeshBasicMaterial({ map: createHazardTexture() });
    const steelTrimMat = new THREE.MeshLambertMaterial({ color: 0x333c4a });
    const ceilingFixtureMat = new THREE.MeshBasicMaterial({ color: 0xcbe4f9 });
    const tacticalCyanMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const floorMarkingMat = new THREE.MeshBasicMaterial({ color: 0x2b3646 });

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

    // Subtle wall trim & gantry light strips
    addDecorBox(0, 3.8, -half + 0.06, size, 0.14, 0.1, steelTrimMat);
    addDecorBox(0, 3.8, half - 0.06, size, 0.14, 0.1, steelTrimMat);
    addDecorBox(-half + 0.06, 3.8, 0, 0.1, 0.14, size, steelTrimMat);
    addDecorBox(half - 0.06, 3.8, 0, 0.1, 0.14, size, steelTrimMat);

    addDecorBox(0, 7.2, -half + 0.06, size, 0.1, 0.08, tacticalCyanMat);
    addDecorBox(0, 7.2, half - 0.06, size, 0.1, 0.08, tacticalCyanMat);

    // Overhead Hangar Gantry Beams & Industrial Light Fixtures
    for (const gz of [-16, 0, 16]) {
      addDecorBox(0, wallH - 0.2, gz, size - 2, 0.44, 0.8, steelTrimMat);
      addDecorBox(-14, wallH - 0.45, gz, 14, 0.06, 0.26, ceilingFixtureMat);
      addDecorBox(14, wallH - 0.45, gz, 14, 0.06, 0.26, ceilingFixtureMat);
    }
    for (const gx of [-18, 18]) {
      addDecorBox(gx, wallH - 0.16, 0, 0.65, 0.34, size - 2, steelTrimMat);
    }

    // Subtle Painted Floor Lane Markings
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
      addBox(px, 3.5, pz, 2.4, 7.0, 2.4, pillarMat);
      addDecorBox(px, 1.1, pz, 2.52, 0.24, 2.52, hazardMat);
      addDecorBox(px, 4.6, pz, 2.48, 0.16, 2.48, steelTrimMat);
    }

    // Symmetrical Reinforced Concrete Barricades & Corrugated Shipping Containers
    const covers = [
      // North & South reinforced concrete barricades
      { x: 0, z: -14.5, w: 4.4, h: 1.75, d: 1.6, mat: barricadeMat, cap: steelTrimMat },
      { x: 0, z: 14.5, w: 4.4, h: 1.75, d: 1.6, mat: barricadeMat, cap: steelTrimMat },
      // Diagonal inner concrete barricades
      { x: -12, z: -10.5, w: 2.2, h: 1.9, d: 2.2, mat: barricadeMat, cap: steelTrimMat },
      { x: 12, z: -10.5, w: 2.2, h: 1.9, d: 2.2, mat: barricadeMat, cap: steelTrimMat },
      { x: -12, z: 10.5, w: 2.2, h: 1.9, d: 2.2, mat: barricadeMat, cap: steelTrimMat },
      { x: 12, z: 10.5, w: 2.2, h: 1.9, d: 2.2, mat: barricadeMat, cap: steelTrimMat },
      // Outer flank corrugated steel shipping containers
      { x: -22, z: 0, w: 2.1, h: 2.3, d: 4.6, mat: containerSlateMat, cap: steelTrimMat },
      { x: 22, z: 0, w: 2.1, h: 2.3, d: 4.6, mat: containerSlateMat, cap: steelTrimMat },
      // Spawn-zone cargo containers
      { x: -7, z: -21, w: 2.8, h: 1.6, d: 2.2, mat: containerOliveMat, cap: steelTrimMat },
      { x: 7, z: 21, w: 2.8, h: 1.6, d: 2.2, mat: containerOliveMat, cap: steelTrimMat },
    ];

    for (const c of covers) {
      addBox(c.x, c.h / 2, c.z, c.w, c.h, c.d, c.mat);
      addDecorBox(c.x, c.h - 0.05, c.z, c.w + 0.06, 0.1, c.d + 0.06, c.cap);
    }
  }

  _buildAtmosphere() {
    // Single-draw-call floating hangar dust motes
    const count = 140;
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
      color: 0x66e8ff,
      size: 0.13,
      transparent: true,
      opacity: 0.55,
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
