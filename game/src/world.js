// Emberfall Vale — the world itself: terrain features, collision, and quest state.
// Builds one fixed valley from a seed, so screenshots and play agree with each other.
import { WORLD, LANDMARKS, LAKE, RIVER, BRIDGE, HORSE_SPOT, ELDER_SPOT, ROAD, SHRINE_BRANCH, mulberry32 } from './config.js';

function distToSegment(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay;
  const len2 = dx * dx + dy * dy;
  let t = len2 === 0 ? 0 : ((px - ax) * dx + (py - ay) * dy) / len2;
  t = Math.max(0, Math.min(1, t));
  const cx = ax + t * dx, cy = ay + t * dy;
  return Math.hypot(px - cx, py - cy);
}

function nearRoad(x, y, margin) {
  const paths = [ROAD, SHRINE_BRANCH];
  for (const path of paths) {
    for (let i = 0; i < path.length - 1; i++) {
      if (distToSegment(x, y, path[i][0], path[i][1], path[i + 1][0], path[i + 1][1]) < margin) return true;
    }
  }
  return false;
}

function inLake(x, y, pad = 0) {
  const dx = (x - LAKE.x) / (LAKE.rx + pad), dy = (y - LAKE.y) / (LAKE.ry + pad);
  return dx * dx + dy * dy < 1;
}

export function buildWorld(seed = 20261224) {
  const rnd = mulberry32(seed);
  const trees = [];
  const flowers = [];
  const rocks = [];
  const tufts = [];

  // Pinewood cluster and a south-west grove, kept clear of roads, water and landmarks.
  const groves = [
    { x0: 1560, y0: 300, x1: 2020, y1: 620, n: 70 },
    { x0: 180, y0: 850, x1: 520, y1: 1250, n: 34 },
    { x0: 1300, y0: 1150, x1: 1750, y1: 1750, n: 46 },
  ];
  for (const g of groves) {
    for (let i = 0; i < g.n; i++) {
      const x = g.x0 + rnd() * (g.x1 - g.x0);
      const y = g.y0 + rnd() * (g.y1 - g.y0);
      if (nearRoad(x, y, 55) || inLake(x, y, 10)) continue;
      if (LANDMARKS.some((l) => Math.hypot(x - l.x, y - l.y) < 90)) continue;
      trees.push({ x, y, r: 13 + rnd() * 5, pine: true });
    }
  }
  // Scattered broadleaf trees across open grass.
  for (let i = 0; i < 90; i++) {
    const x = 80 + rnd() * (WORLD.w - 160);
    const y = 220 + rnd() * (WORLD.h - 300);
    if (nearRoad(x, y, 48) || inLake(x, y, 16)) continue;
    if (x > RIVER.x0 - 30 && x < RIVER.x1 + 30) continue;
    if (LANDMARKS.some((l) => Math.hypot(x - l.x, y - l.y) < 80)) continue;
    if (trees.some((t) => Math.hypot(x - t.x, y - t.y) < 46)) continue;
    trees.push({ x, y, r: 12 + rnd() * 6, pine: rnd() < 0.25 });
  }
  for (let i = 0; i < 420; i++) {
    const x = 40 + rnd() * (WORLD.w - 80);
    const y = 200 + rnd() * (WORLD.h - 240);
    if (nearRoad(x, y, 30) || inLake(x, y, 8)) continue;
    if (x > RIVER.x0 - 12 && x < RIVER.x1 + 12) continue;
    flowers.push({ x, y, c: ['#e86a8a', '#f2c14e', '#ffffff', '#c58ae6'][i % 4] });
  }
  for (let i = 0; i < 60; i++) {
    const x = 60 + rnd() * (WORLD.w - 120);
    const y = 200 + rnd() * (WORLD.h - 260);
    if (nearRoad(x, y, 34) || inLake(x, y, 6)) continue;
    rocks.push({ x, y, r: 5 + rnd() * 9 });
  }
  for (let i = 0; i < 500; i++) {
    const x = 30 + rnd() * (WORLD.w - 60);
    const y = 190 + rnd() * (WORLD.h - 220);
    if (nearRoad(x, y, 26) || inLake(x, y, 6)) continue;
    tufts.push({ x, y });
  }

  const houses = [
    { x: 300, y: 1420, w: 74, h: 56 },
    { x: 300, y: 1560, w: 66, h: 52 },
    { x: 520, y: 1580, w: 80, h: 58 },
  ];
  const mountains = [
    { x: 300, y: 90, rx: 320, ry: 110 },
    { x: 900, y: 70, rx: 380, ry: 120 },
    { x: 1500, y: 80, rx: 340, ry: 110 },
    { x: 2100, y: 120, rx: 300, ry: 130 },
    { x: 2450, y: 500, rx: 180, ry: 260 },
  ];

  const shards = LANDMARKS.filter((l) => l.shard).map((l) => ({
    id: l.id, name: l.name, x: l.x, y: l.y, taken: false,
  }));

  return {
    trees, flowers, rocks, tufts, houses, mountains, shards,
    horse: { x: HORSE_SPOT.x, y: HORSE_SPOT.y, taken: false },
    elder: { x: ELDER_SPOT.x, y: ELDER_SPOT.y },
    beacon: { x: 2240, y: 260, lit: false },
  };
}

// True when a circle of radius r at (x, y) may not stand there.
export function blockedAt(world, x, y, r = 14) {
  if (x < 24 + r || x > WORLD.w - 24 - r || y < 24 + r || y > WORLD.h - 24 - r) return true;
  if (inLake(x, y, -6)) return true;
  if (x > RIVER.x0 - r && x < RIVER.x1 + r) {
    if (!(x > BRIDGE.x0 && x < BRIDGE.x1 && y > BRIDGE.y0 - r && y < BRIDGE.y1 + r)) return true;
  }
  for (const m of world.mountains) {
    const dx = (x - m.x) / (m.rx + r), dy = (y - m.y) / (m.ry + r);
    if (dx * dx + dy * dy < 1) {
      // The beacon plateau, north-east, stays walkable.
      if (!(x > 2080 && y < 430)) return true;
    }
  }
  for (const t of world.trees) {
    if (Math.hypot(x - t.x, y - t.y) < t.r * 0.55 + r * 0.5) return true;
  }
  for (const h of world.houses) {
    if (x > h.x - r && x < h.x + h.w + r && y > h.y - r && y < h.y + h.h + r) return true;
  }
  return false;
}

export function landmarkNear(x, y, range = 90) {
  return LANDMARKS.find((l) => Math.hypot(x - l.x, y - l.y) < range) ?? null;
}
