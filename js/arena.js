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

function createGridTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  // Dark metallic floor panel
  ctx.fillStyle = '#0c131f';
  ctx.fillRect(0, 0, 256, 256);

  // Subtle inner panel square
  ctx.fillStyle = '#101a2a';
  ctx.fillRect(10, 10, 236, 236);

  // Secondary sub-grid
  ctx.strokeStyle = 'rgba(42, 82, 122, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(128, 0);
  ctx.lineTo(128, 256);
  ctx.moveTo(0, 128);
  ctx.lineTo(256, 128);
  ctx.stroke();

  // Primary bright grid border
  ctx.strokeStyle = 'rgba(0, 220, 255, 0.32)';
  ctx.lineWidth = 4;
  ctx.strokeRect(0, 0, 256, 256);

  // Corner rivets
  ctx.fillStyle = 'rgba(0, 240, 255, 0.4)';
  const pts = [16, 236];
  for (const x of pts) {
    for (const y of pts) {
      ctx.fillRect(x, y, 4, 4);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(30, 30);
  return tex;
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
    this.scene.background = new THREE.Color(0x060a12);
    this.scene.fog = new THREE.Fog(0x060a12, 28, 72);

    const hemi = new THREE.HemisphereLight(0x88ccff, 0x162033, 0.95);
    this.scene.add(hemi);

    const dir = new THREE.DirectionalLight(0xd8f0ff, 0.85);
    dir.position.set(18, 32, 14);
    this.scene.add(dir);

    const fillDir = new THREE.DirectionalLight(0x3a6ea5, 0.4);
    fillDir.position.set(-20, 18, -16);
    this.scene.add(fillDir);
  }

  _buildGeometry() {
    const half = ARENA.HALF;
    const size = ARENA.SIZE;
    const wallH = ARENA.WALL_HEIGHT;
    const platH = ARENA.PLATFORM_HEIGHT;

    // Shared lightweight materials
    const floorMat = new THREE.MeshLambertMaterial({ map: createGridTexture() });
    const wallMat = new THREE.MeshLambertMaterial({ color: 0x162235 });
    const metalMat = new THREE.MeshLambertMaterial({ color: 0x1a263a });
    const crateMat = new THREE.MeshLambertMaterial({ color: 0x172232 });
    const crateCapMat = new THREE.MeshLambertMaterial({ color: 0x263852 });
    const platformMat = new THREE.MeshLambertMaterial({ color: 0x1a2a40 });
    const rampMat = new THREE.MeshLambertMaterial({ color: 0x20354f, side: THREE.DoubleSide });
    const neonCyanMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff });
    const neonOrangeMat = new THREE.MeshBasicMaterial({ color: 0xff7b00 });
    const circuitDimMat = new THREE.MeshBasicMaterial({ color: 0x0c7ea0 });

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

    // Wall neon strips (decorative, no collider)
    addDecorBox(0, 3.8, -half + 0.06, size, 0.18, 0.12, neonCyanMat);
    addDecorBox(0, 3.8, half - 0.06, size, 0.18, 0.12, neonCyanMat);
    addDecorBox(-half + 0.06, 3.8, 0, 0.12, 0.18, size, neonOrangeMat);
    addDecorBox(half - 0.06, 3.8, 0, 0.12, 0.18, size, neonOrangeMat);

    addDecorBox(0, 7.2, -half + 0.06, size, 0.12, 0.1, neonCyanMat);
    addDecorBox(0, 7.2, half - 0.06, size, 0.12, 0.1, neonCyanMat);

    // Sci-Fi Neon Ceiling Light Strips & Gantry Beams
    for (const gz of [-16, 0, 16]) {
      addDecorBox(0, wallH - 0.2, gz, size - 2, 0.42, 0.75, metalMat);
      addDecorBox(-14, wallH - 0.44, gz, 16, 0.08, 0.24, gz === 0 ? neonOrangeMat : neonCyanMat);
      addDecorBox(14, wallH - 0.44, gz, 16, 0.08, 0.24, gz === 0 ? neonOrangeMat : neonCyanMat);
    }
    for (const gx of [-18, 18]) {
      addDecorBox(gx, wallH - 0.16, 0, 0.65, 0.34, size - 2, metalMat);
      addDecorBox(gx, wallH - 0.35, -10, 0.18, 0.06, 12, neonCyanMat);
      addDecorBox(gx, wallH - 0.35, 10, 0.18, 0.06, 12, neonCyanMat);
    }

    // Glowing Floor Circuit Paths
    addDecorBox(0, 0.015, -14.5, 0.22, 0.02, 22, circuitDimMat);
    addDecorBox(0, 0.015, 14.5, 0.22, 0.02, 22, circuitDimMat);
    addDecorBox(-22.5, 0.015, 0, 11, 0.02, 0.22, neonCyanMat);
    addDecorBox(22.5, 0.015, 0, 11, 0.02, 0.22, neonCyanMat);
    addDecorBox(-12, 0.015, -12, 0.16, 0.02, 12, neonOrangeMat);
    addDecorBox(12, 0.015, -12, 0.16, 0.02, 12, neonOrangeMat);
    addDecorBox(-12, 0.015, 12, 0.16, 0.02, 12, neonOrangeMat);
    addDecorBox(12, 0.015, 12, 0.16, 0.02, 12, neonOrangeMat);

    // Elevated Central Platforms (West & East decks + Central Skybridge)
    // West platform: x in [-9, -3], z in [-5, 5], height 2.6
    addBox(-6, platH / 2, 0, 6, platH, 10, platformMat);
    addDecorBox(-6, platH - 0.08, -5.02, 6, 0.14, 0.08, neonCyanMat);
    addDecorBox(-6, platH - 0.08, 5.02, 6, 0.14, 0.08, neonCyanMat);

    // East platform: x in [3, 9], z in [-5, 5], height 2.6
    addBox(6, platH / 2, 0, 6, platH, 10, platformMat);
    addDecorBox(6, platH - 0.08, -5.02, 6, 0.14, 0.08, neonCyanMat);
    addDecorBox(6, platH - 0.08, 5.02, 6, 0.14, 0.08, neonCyanMat);

    // Central connecting bridge: x in [-3, 3], z in [-3.4, 3.4], y in [2.05, 2.6] (walkable over AND under!)
    const bridgeThick = 0.55;
    addBox(0, platH - bridgeThick / 2, 0, 6, bridgeThick, 6.8, platformMat);
    addDecorBox(0, platH - 0.08, -3.42, 6, 0.14, 0.08, neonOrangeMat);
    addDecorBox(0, platH - 0.08, 3.42, 6, 0.14, 0.08, neonOrangeMat);

    // Center Weapon Crate Pad indicator on bridge top
    addDecorBox(0, platH + 0.015, 0, 2.2, 0.03, 2.2, neonCyanMat);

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
      addBox(px, 3.5, pz, 2.4, 7.0, 2.4, metalMat);
      addDecorBox(px, 2.2, pz, 2.48, 0.16, 2.48, neonCyanMat);
      addDecorBox(px, 5.2, pz, 2.48, 0.14, 2.48, neonOrangeMat);
    }

    // Symmetrical Cover Crates
    const crates = [
      // North & South midfield cover
      { x: 0, z: -14.5, w: 4.4, h: 1.75, d: 1.6, trim: neonCyanMat },
      { x: 0, z: 14.5, w: 4.4, h: 1.75, d: 1.6, trim: neonCyanMat },
      // Diagonal inner cover
      { x: -12, z: -10.5, w: 2.2, h: 1.9, d: 2.2, trim: neonOrangeMat },
      { x: 12, z: -10.5, w: 2.2, h: 1.9, d: 2.2, trim: neonOrangeMat },
      { x: -12, z: 10.5, w: 2.2, h: 1.9, d: 2.2, trim: neonOrangeMat },
      { x: 12, z: 10.5, w: 2.2, h: 1.9, d: 2.2, trim: neonOrangeMat },
      // Outer flank crates
      { x: -22, z: 0, w: 1.8, h: 2.1, d: 4.2, trim: neonCyanMat },
      { x: 22, z: 0, w: 1.8, h: 2.1, d: 4.2, trim: neonCyanMat },
      // Low step crates near spawn zones
      { x: -7, z: -21, w: 2.6, h: 1.4, d: 2.0, trim: neonOrangeMat },
      { x: 7, z: 21, w: 2.6, h: 1.4, d: 2.0, trim: neonOrangeMat },
    ];

    for (const c of crates) {
      addBox(c.x, c.h / 2, c.z, c.w, c.h, c.d, crateMat);
      // Dark metallic armor cap + glowing trim edges
      addDecorBox(c.x, c.h - 0.06, c.z, c.w + 0.08, 0.12, c.d + 0.08, crateCapMat);
      addDecorBox(c.x, c.h - 0.16, c.z, c.w + 0.1, 0.07, c.d + 0.1, c.trim);
      addDecorBox(c.x, 0.12, c.z, c.w + 0.06, 0.06, c.d + 0.06, c.trim);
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
