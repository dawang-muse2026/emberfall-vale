// Emberfall Vale — everything the eye sees: the valley painted once to an
// offscreen canvas, then the living things, the HUD, the map and the screens.
import { WORLD, VIEW, LANDMARKS, LAKE, RIVER, BRIDGE, ROAD, SHRINE_BRANCH } from './config.js';

const MINI = { w: 212, h: 158 };

// ---- terrain, painted once -----------------------------------------------

function paintGrass(g, rnd) {
  g.fillStyle = '#79a854';
  g.fillRect(0, 0, WORLD.w, WORLD.h);
  for (let i = 0; i < 260; i++) {
    const x = rnd() * WORLD.w, y = rnd() * WORLD.h;
    const r = 60 + rnd() * 190;
    g.fillStyle = rnd() < 0.5 ? 'rgba(122, 168, 84, 0.5)' : 'rgba(146, 190, 96, 0.45)';
    g.beginPath(); g.ellipse(x, y, r, r * 0.7, rnd() * 3, 0, Math.PI * 2); g.fill();
  }
  // dry meadow in the south-east
  g.fillStyle = 'rgba(198, 178, 110, 0.35)';
  g.beginPath(); g.ellipse(1900, 1650, 620, 300, 0.3, 0, Math.PI * 2); g.fill();
}

function paintRoad(g, path, width = 46) {
  g.lineCap = 'round'; g.lineJoin = 'round';
  g.strokeStyle = '#a08050'; g.lineWidth = width + 10;
  g.beginPath(); path.forEach(([x, y], i) => (i === 0 ? g.moveTo(x, y) : g.lineTo(x, y))); g.stroke();
  g.strokeStyle = '#c2a06b'; g.lineWidth = width;
  g.beginPath(); path.forEach(([x, y], i) => (i === 0 ? g.moveTo(x, y) : g.lineTo(x, y))); g.stroke();
  g.strokeStyle = 'rgba(120, 90, 50, 0.5)'; g.lineWidth = 2; g.setLineDash([14, 22]);
  g.beginPath(); path.forEach(([x, y], i) => (i === 0 ? g.moveTo(x, y) : g.lineTo(x, y))); g.stroke();
  g.setLineDash([]);
}

function paintWater(g) {
  // Grey River, north to south.
  g.fillStyle = '#7fae8e';
  g.fillRect(RIVER.x0 - 14, 0, RIVER.x1 - RIVER.x0 + 28, WORLD.h);
  g.fillStyle = '#6fa8c9';
  g.fillRect(RIVER.x0, 0, RIVER.x1 - RIVER.x0, WORLD.h);
  g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 3;
  for (let y = 40; y < WORLD.h; y += 130) {
    g.beginPath(); g.moveTo(RIVER.x0 + 18, y); g.quadraticCurveTo(1150, y + 18, RIVER.x0 + 72, y + 30); g.stroke();
  }
  // Crystal Lake.
  g.fillStyle = '#7fae8e';
  g.beginPath(); g.ellipse(LAKE.x, LAKE.y, LAKE.rx + 12, LAKE.ry + 12, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#6fa8c9';
  g.beginPath(); g.ellipse(LAKE.x, LAKE.y, LAKE.rx, LAKE.ry, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = 'rgba(255,255,255,0.25)';
  g.beginPath(); g.ellipse(LAKE.x - 60, LAKE.y - 40, 120, 42, -0.3, 0, Math.PI * 2); g.fill();
  // Stone Bridge planks over the river.
  g.fillStyle = '#8a7a5f';
  g.fillRect(BRIDGE.x0, BRIDGE.y0, BRIDGE.x1 - BRIDGE.x0, BRIDGE.y1 - BRIDGE.y0);
  g.strokeStyle = '#6e5f45'; g.lineWidth = 2;
  for (let x = BRIDGE.x0 + 12; x < BRIDGE.x1; x += 16) {
    g.beginPath(); g.moveTo(x, BRIDGE.y0); g.lineTo(x, BRIDGE.y1); g.stroke();
  }
}

function paintMountains(g, world) {
  for (const m of world.mountains) {
    g.fillStyle = '#8d8a86';
    g.beginPath(); g.ellipse(m.x, m.y, m.rx, m.ry, 0, Math.PI, 0); g.fill();
    g.fillStyle = '#a8a49e';
    g.beginPath(); g.ellipse(m.x, m.y - 6, m.rx * 0.82, m.ry * 0.8, 0, Math.PI, 0); g.fill();
    g.fillStyle = '#f4f2ec';
    g.beginPath(); g.ellipse(m.x, m.y - m.ry * 0.55, m.rx * 0.34, m.ry * 0.34, 0, Math.PI, 0); g.fill();
  }
}

function paintHouse(g, h) {
  g.fillStyle = 'rgba(0,0,0,0.18)';
  g.fillRect(h.x + 4, h.y + h.h - 4, h.w, 10);
  g.fillStyle = '#e8dcc0'; g.fillRect(h.x, h.y + 18, h.w, h.h - 18);
  g.fillStyle = '#b4502e';
  g.beginPath(); g.moveTo(h.x - 6, h.y + 22); g.lineTo(h.x + h.w / 2, h.y - 8); g.lineTo(h.x + h.w + 6, h.y + 22); g.closePath(); g.fill();
  g.fillStyle = '#5a3d24'; g.fillRect(h.x + h.w / 2 - 8, h.y + h.h - 26, 16, 26);
  g.fillStyle = '#ffe9a8';
  g.fillRect(h.x + 8, h.y + 28, 12, 12); g.fillRect(h.x + h.w - 20, h.y + 28, 12, 12);
}

function paintTree(g, t) {
  g.fillStyle = 'rgba(0,0,0,0.2)';
  g.beginPath(); g.ellipse(t.x + 3, t.y + t.r * 0.7, t.r, t.r * 0.45, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#6b4a2c';
  g.fillRect(t.x - 3, t.y - 2, 6, t.r * 0.7);
  if (t.pine) {
    g.fillStyle = '#2f6b3a';
    for (let i = 0; i < 3; i++) {
      const w = t.r * (1.5 - i * 0.38), y = t.y - t.r * 0.4 - i * t.r * 0.62;
      g.beginPath(); g.moveTo(t.x - w, y + t.r * 0.5); g.lineTo(t.x, y - t.r * 0.7); g.lineTo(t.x + w, y + t.r * 0.5); g.closePath(); g.fill();
    }
  } else {
    g.fillStyle = '#4e8f3e';
    g.beginPath(); g.arc(t.x, t.y - t.r * 0.5, t.r, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#63a94f';
    g.beginPath(); g.arc(t.x - t.r * 0.4, t.y - t.r * 0.8, t.r * 0.6, 0, Math.PI * 2); g.fill();
  }
}

function paintShrine(g) {
  const s = LANDMARKS.find((l) => l.id === 'shrine');
  g.fillStyle = '#9a938a';
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    g.beginPath(); g.arc(s.x + Math.cos(a) * 52, s.y + Math.sin(a) * 40, 13, 0, Math.PI * 2); g.fill();
  }
  g.fillStyle = '#b5aea2';
  g.fillRect(s.x - 26, s.y - 58, 52, 66);
  g.fillStyle = '#7e766c';
  g.beginPath(); g.moveTo(s.x - 32, s.y - 58); g.lineTo(s.x, s.y - 86); g.lineTo(s.x + 32, s.y - 58); g.closePath(); g.fill();
}

export function buildTerrain(world, rnd) {
  const c = document.createElement('canvas');
  c.width = WORLD.w; c.height = WORLD.h;
  const g = c.getContext('2d');
  paintGrass(g, rnd);
  paintMountains(g, world);
  paintRoad(g, ROAD);
  paintRoad(g, SHRINE_BRANCH, 38);
  paintWater(g);
  for (const f of world.flowers) { g.fillStyle = f.c; g.beginPath(); g.arc(f.x, f.y, 3, 0, Math.PI * 2); g.fill(); }
  for (const t of world.tufts) {
    g.strokeStyle = 'rgba(70, 110, 50, 0.7)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(t.x, t.y); g.lineTo(t.x - 3, t.y - 8); g.moveTo(t.x + 3, t.y); g.lineTo(t.x + 4, t.y - 9); g.stroke();
  }
  for (const r of world.rocks) {
    g.fillStyle = '#8f8a82'; g.beginPath(); g.arc(r.x, r.y, r.r, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#a9a49a'; g.beginPath(); g.arc(r.x - 2, r.y - 2, r.r * 0.6, 0, Math.PI * 2); g.fill();
  }
  for (const h of world.houses) paintHouse(g, h);
  paintShrine(g);
  for (const t of world.trees) paintTree(g, t);
  // Village well.
  g.fillStyle = '#8a7a5f'; g.beginPath(); g.arc(380, 1520, 20, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#3d6f8e'; g.beginPath(); g.arc(380, 1520, 13, 0, Math.PI * 2); g.fill();
  return c;
}

export function buildMinimap(terrain) {
  const c = document.createElement('canvas');
  c.width = MINI.w; c.height = MINI.h;
  const g = c.getContext('2d');
  g.drawImage(terrain, 0, 0, MINI.w, MINI.h);
  return c;
}

// ---- living things ---------------------------------------------------------

function drawWindmill(g, time) {
  const w = LANDMARKS.find((l) => l.id === 'windmill');
  g.fillStyle = 'rgba(0,0,0,0.2)';
  g.beginPath(); g.ellipse(w.x, w.y + 52, 46, 12, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#d9c9a3';
  g.beginPath(); g.moveTo(w.x - 26, w.y + 50); g.lineTo(w.x - 16, w.y - 52); g.lineTo(w.x + 16, w.y - 52); g.lineTo(w.x + 26, w.y + 50); g.closePath(); g.fill();
  g.fillStyle = '#b4502e';
  g.beginPath(); g.moveTo(w.x - 20, w.y - 50); g.lineTo(w.x, w.y - 74); g.lineTo(w.x + 20, w.y - 50); g.closePath(); g.fill();
  const a = time * 0.55;
  g.strokeStyle = '#5a3d24'; g.lineWidth = 5; g.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    const ang = a + (i * Math.PI) / 2;
    g.beginPath(); g.moveTo(w.x, w.y - 52);
    g.lineTo(w.x + Math.cos(ang) * 52, w.y - 52 + Math.sin(ang) * 52); g.stroke();
    g.strokeStyle = '#e8dcc0'; g.lineWidth = 10;
    const mx = w.x + Math.cos(ang) * 34, my = w.y - 52 + Math.sin(ang) * 34;
    g.beginPath(); g.moveTo(mx, my);
    g.lineTo(mx + Math.cos(ang + 0.5) * 20, my + Math.sin(ang + 0.5) * 20); g.stroke();
    g.strokeStyle = '#5a3d24'; g.lineWidth = 5;
  }
  g.fillStyle = '#3d2c18'; g.beginPath(); g.arc(w.x, w.y - 52, 6, 0, Math.PI * 2); g.fill();
}

function drawBeacon(g, lit, time) {
  const b = LANDMARKS.find((l) => l.id === 'beacon');
  g.fillStyle = 'rgba(0,0,0,0.25)';
  g.beginPath(); g.ellipse(b.x, b.y + 34, 40, 10, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#8f8a82';
  g.fillRect(b.x - 18, b.y - 46, 36, 80);
  g.fillStyle = '#6e6963';
  g.fillRect(b.x - 26, b.y - 54, 52, 12);
  if (lit) {
    const f = 1 + Math.sin(time * 6) * 0.12;
    const grad = g.createRadialGradient(b.x, b.y - 66, 4, b.x, b.y - 66, 60 * f);
    grad.addColorStop(0, 'rgba(255, 220, 120, 0.95)');
    grad.addColorStop(0.5, 'rgba(255, 140, 50, 0.55)');
    grad.addColorStop(1, 'rgba(255, 140, 50, 0)');
    g.fillStyle = grad;
    g.beginPath(); g.arc(b.x, b.y - 66, 60 * f, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#ffcf5e';
    g.beginPath(); g.ellipse(b.x, b.y - 66, 12 * f, 20 * f, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#ff8c2e';
    g.beginPath(); g.ellipse(b.x, b.y - 58, 7 * f, 12 * f, 0, 0, Math.PI * 2); g.fill();
  } else {
    g.fillStyle = '#4a4038';
    g.beginPath(); g.ellipse(b.x, b.y - 58, 14, 8, 0, 0, Math.PI * 2); g.fill();
  }
}

function drawShard(g, s, time) {
  const pulse = 1 + Math.sin(time * 3 + s.x) * 0.15;
  const grad = g.createRadialGradient(s.x, s.y - 14, 2, s.x, s.y - 14, 34 * pulse);
  grad.addColorStop(0, 'rgba(255, 230, 130, 0.9)');
  grad.addColorStop(1, 'rgba(255, 180, 60, 0)');
  g.fillStyle = grad;
  g.beginPath(); g.arc(s.x, s.y - 14, 34 * pulse, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#ffd94d';
  g.beginPath();
  g.moveTo(s.x, s.y - 34); g.lineTo(s.x + 9, s.y - 14); g.lineTo(s.x, s.y + 4); g.lineTo(s.x - 9, s.y - 14);
  g.closePath(); g.fill();
  g.fillStyle = '#fff3b0';
  g.beginPath(); g.moveTo(s.x, s.y - 30); g.lineTo(s.x + 4, s.y - 14); g.lineTo(s.x, s.y - 2); g.lineTo(s.x - 4, s.y - 14); g.closePath(); g.fill();
}

function drawHorse(g, x, y, dir, time, moving) {
  const bob = moving ? Math.sin(time * 10) * 2 : 0;
  g.fillStyle = 'rgba(0,0,0,0.25)';
  g.beginPath(); g.ellipse(x, y + 14, 26, 8, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#7a4a26';
  g.beginPath(); g.ellipse(x, y + bob, 26, 13, 0, 0, Math.PI * 2); g.fill();
  const hx = dir === 'left' ? x - 26 : dir === 'right' ? x + 26 : x + 20;
  g.beginPath(); g.ellipse(hx, y - 12 + bob, 11, 9, dir === 'up' ? 0 : 0.5, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#5e3618';
  g.beginPath(); g.ellipse(x - 26, y + 2 + bob, 8, 12, 0.4, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#5e3618'; g.lineWidth = 4; g.lineCap = 'round';
  for (const lx of [-16, -6, 8, 18]) {
    g.beginPath(); g.moveTo(x + lx, y + 8); g.lineTo(x + lx, y + 16 + (moving ? Math.sin(time * 10 + lx) * 3 : 0)); g.stroke();
  }
  g.fillStyle = '#8a5a30';
  g.fillRect(x - 24, y - 18 + bob, 10, 8);
}

function drawPlayer(g, x, y, dir, time, moving, mounted) {
  const bob = moving ? Math.sin(time * 12) * 2.5 : 0;
  if (mounted) {
    drawHorse(g, x, y + 4, dir, time, moving);
    g.fillStyle = 'rgba(0,0,0,0.2)';
    g.beginPath(); g.ellipse(x, y - 8, 12, 5, 0, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#2e6b6b';
    g.beginPath(); g.arc(x, y - 14 + bob * 0.5, 10, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#f2c89b';
    g.beginPath(); g.arc(x, y - 22 + bob * 0.5, 7, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#d9a441';
    g.beginPath(); g.ellipse(x, y - 26 + bob * 0.5, 11, 4, 0, 0, Math.PI * 2); g.fill();
    return;
  }
  g.fillStyle = 'rgba(0,0,0,0.25)';
  g.beginPath(); g.ellipse(x, y + 12, 12, 5, 0, 0, Math.PI * 2); g.fill();
  // cloak
  g.fillStyle = '#2e6b6b';
  g.beginPath();
  g.moveTo(x, y - 16 + bob);
  g.quadraticCurveTo(x + 11, y - 2, x + 9, y + 12);
  g.lineTo(x - 9, y + 12);
  g.quadraticCurveTo(x - 11, y - 2, x, y - 16 + bob);
  g.fill();
  // head + straw hat
  g.fillStyle = '#f2c89b';
  g.beginPath(); g.arc(x, y - 20 + bob, 8, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#d9a441';
  g.beginPath(); g.ellipse(x, y - 24 + bob, 13, 4.5, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#b9822e';
  g.beginPath(); g.ellipse(x, y - 27 + bob, 7, 3.5, 0, 0, Math.PI * 2); g.fill();
  // facing tick
  g.fillStyle = '#20303a';
  const fx = dir === 'left' ? x - 4 : dir === 'right' ? x + 4 : x;
  const fy = dir === 'up' ? y - 24 + bob : y - 18 + bob;
  g.beginPath(); g.arc(fx, fy, 1.8, 0, Math.PI * 2); g.fill();
}

function drawElder(g, x, y, time) {
  g.fillStyle = 'rgba(0,0,0,0.25)';
  g.beginPath(); g.ellipse(x, y + 12, 12, 5, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#7a5a8a';
  g.beginPath(); g.moveTo(x, y - 14); g.quadraticCurveTo(x + 10, y, x + 8, y + 12); g.lineTo(x - 8, y + 12); g.quadraticCurveTo(x - 10, y, x, y - 14); g.fill();
  g.fillStyle = '#e8d8c8';
  g.beginPath(); g.arc(x, y - 18, 7.5, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#cfc4b8';
  g.beginPath(); g.arc(x, y - 22, 7, Math.PI, 0); g.fill();
  g.strokeStyle = '#6b4a2c'; g.lineWidth = 3; g.lineCap = 'round';
  g.beginPath(); g.moveTo(x + 10, y + 2); g.lineTo(x + 12, y + 14); g.stroke();
}

// ---- HUD -------------------------------------------------------------------

function label(g, text, x, y, size = 13, color = '#fff', align = 'left') {
  g.font = `600 ${size}px Georgia, 'Times New Roman', serif`;
  g.textAlign = align;
  g.textBaseline = 'middle';
  g.lineWidth = 4; g.strokeStyle = 'rgba(20, 30, 20, 0.75)';
  g.strokeText(text, x, y);
  g.fillStyle = color;
  g.fillText(text, x, y);
}

function drawMinimap(g, state, mini, world) {
  const x0 = VIEW.w - MINI.w - 16, y0 = 16;
  g.drawImage(mini, x0, y0);
  g.strokeStyle = 'rgba(20, 30, 20, 0.8)'; g.lineWidth = 3;
  g.strokeRect(x0, y0, MINI.w, MINI.h);
  const sx = MINI.w / WORLD.w, sy = MINI.h / WORLD.h;
  // quest route: road from the player to the current objective
  const target = state.objectiveTarget;
  if (target) {
    g.strokeStyle = '#ffd94d'; g.lineWidth = 2; g.setLineDash([5, 4]);
    g.beginPath();
    g.moveTo(x0 + state.player.x * sx, y0 + state.player.y * sy);
    g.lineTo(x0 + target.x * sx, y0 + target.y * sy);
    g.stroke(); g.setLineDash([]);
  }
  for (const l of LANDMARKS) {
    g.fillStyle = l.id === 'beacon' ? '#ff8c2e' : '#fff';
    g.beginPath(); g.arc(x0 + l.x * sx, y0 + l.y * sy, l.id === state.objectiveId ? 6 : 4, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#20301c'; g.lineWidth = 1.5; g.stroke();
  }
  if (state.waypoint) {
    g.fillStyle = '#ff5a5a';
    g.beginPath(); g.arc(x0 + state.waypoint.x * sx, y0 + state.waypoint.y * sy, 5, 0, Math.PI * 2); g.fill();
  }
  const px = x0 + state.player.x * sx, py = y0 + state.player.y * sy;
  g.fillStyle = '#2e6b6b';
  g.beginPath(); g.moveTo(px, py - 7); g.lineTo(px + 5, py + 5); g.lineTo(px - 5, py + 5); g.closePath(); g.fill();
  g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.stroke();
  label(g, 'VALE MAP  ·  M for full map', x0 + MINI.w, y0 + MINI.h + 12, 11, '#fff', 'right');
}

function drawHud(g, state) {
  // Quest panel
  g.fillStyle = 'rgba(20, 30, 20, 0.72)';
  g.beginPath(); g.roundRect(16, 16, 330, 74, 10); g.fill();
  g.fillStyle = '#ffd94d';
  g.font = "700 13px Georgia, serif"; g.textAlign = 'left'; g.textBaseline = 'middle';
  g.fillText('QUEST — LIGHT THE EMBER BEACON', 30, 34);
  g.fillStyle = '#fff';
  g.font = "15px Georgia, serif";
  g.fillText(state.objectiveText, 30, 58);
  g.fillStyle = '#ffd94d';
  g.font = "700 14px Georgia, serif";
  g.fillText(`◆ ${state.shardsGot} / 4 sunshards`, 30, 78);
  // Stamina
  if (state.player.stamina < 99) {
    g.fillStyle = 'rgba(20,30,20,0.6)';
    g.beginPath(); g.roundRect(VIEW.w / 2 - 90, VIEW.h - 34, 180, 10, 5); g.fill();
    g.fillStyle = '#7fd08a';
    g.beginPath(); g.roundRect(VIEW.w / 2 - 90, VIEW.h - 34, 180 * (state.player.stamina / 100), 10, 5); g.fill();
  }
  // Controls hint
  label(g, state.player.mounted ? 'WASD move · E dismount · Shift gallop · M map' : 'WASD move · Shift run · E interact · M map', 16, VIEW.h - 20, 12, 'rgba(255,255,255,0.85)');
  // Interact prompt
  if (state.prompt) {
    const w = 30 + state.prompt.length * 8.4;
    g.fillStyle = 'rgba(20, 30, 20, 0.78)';
    g.beginPath(); g.roundRect(VIEW.w / 2 - w / 2, VIEW.h - 108, w, 34, 9); g.fill();
    g.fillStyle = '#ffd94d';
    g.font = "700 15px Georgia, serif"; g.textAlign = 'center';
    g.fillText(state.prompt, VIEW.w / 2, VIEW.h - 90);
  }
  // Toasts
  state.toasts.forEach((t, i) => {
    g.globalAlpha = Math.max(0, Math.min(1, t.life));
    label(g, t.text, VIEW.w / 2, 120 + i * 26, 16, '#ffe9a8', 'center');
    g.globalAlpha = 1;
  });
}

function drawTitle(g, time) {
  g.fillStyle = 'rgba(15, 25, 18, 0.55)';
  g.fillRect(0, 0, VIEW.w, VIEW.h);
  const pulse = 0.75 + Math.sin(time * 2) * 0.25;
  g.textAlign = 'center';
  g.fillStyle = '#ffd94d';
  g.font = "700 26px Georgia, serif";
  g.fillText('·  AN OPEN-WORLD WANDER  ·', VIEW.w / 2, 218);
  g.fillStyle = '#fff';
  g.font = "700 84px Georgia, serif";
  g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowBlur = 18;
  g.fillText('EMBERFALL VALE', VIEW.w / 2, 300);
  g.shadowBlur = 0;
  g.fillStyle = '#e8e0c8';
  g.font = "italic 21px Georgia, serif";
  g.fillText('Four sunshards sleep in the valley. Find them, ride home the long way,', VIEW.w / 2, 352);
  g.fillText('and light the Ember Beacon before nightfall.', VIEW.w / 2, 382);
  g.globalAlpha = pulse;
  g.fillStyle = '#ffd94d';
  g.font = "700 24px Georgia, serif";
  g.fillText('—  Press ENTER to begin  —', VIEW.w / 2, 470);
  g.globalAlpha = 1;
  g.fillStyle = 'rgba(255,255,255,0.85)';
  g.font = "16px Georgia, serif";
  g.fillText('WASD / arrows — walk    Shift — run    E — talk, mount, gather    M — full map', VIEW.w / 2, 540);
  g.fillText('Mount Bramble the horse at the village to cross the vale faster.', VIEW.w / 2, 568);
}

function drawMapOverlay(g, state, world, terrain) {
  g.fillStyle = 'rgba(12, 20, 14, 0.88)';
  g.fillRect(0, 0, VIEW.w, VIEW.h);
  const mw = 980, mh = 620;
  const mx = (VIEW.w - mw) / 2, my = 84;
  g.drawImage(terrain, mx, my, mw, mh);
  g.strokeStyle = '#e8dcc0'; g.lineWidth = 3;
  g.strokeRect(mx, my, mw, mh);
  const sx = mw / WORLD.w, sy = mh / WORLD.h;
  // route
  g.strokeStyle = '#ffd94d'; g.lineWidth = 3; g.setLineDash([8, 6]);
  g.beginPath();
  ROAD.forEach(([x, y], i) => (i === 0 ? g.moveTo(mx + x * sx, my + y * sy) : g.lineTo(mx + x * sx, my + y * sy)));
  g.stroke(); g.setLineDash([]);
  for (const l of LANDMARKS) {
    const lx = mx + l.x * sx, ly = my + l.y * sy;
    g.fillStyle = l.id === 'beacon' ? '#ff8c2e' : '#fff';
    g.beginPath(); g.arc(lx, ly, 7, 0, Math.PI * 2); g.fill();
    g.strokeStyle = '#20301c'; g.lineWidth = 2; g.stroke();
    label(g, l.name, lx + 12, ly - 12, 15);
  }
  if (state.waypoint) {
    g.strokeStyle = '#ff5a5a'; g.lineWidth = 3;
    g.beginPath(); g.arc(mx + state.waypoint.x * sx, my + state.waypoint.y * sy, 10, 0, Math.PI * 2); g.stroke();
    g.fillStyle = '#ff5a5a';
    g.beginPath(); g.arc(mx + state.waypoint.x * sx, my + state.waypoint.y * sy, 4, 0, Math.PI * 2); g.fill();
  }
  const px = mx + state.player.x * sx, py = my + state.player.y * sy;
  g.fillStyle = '#2e6b6b';
  g.beginPath(); g.moveTo(px, py - 10); g.lineTo(px + 8, py + 8); g.lineTo(px - 8, py + 8); g.closePath(); g.fill();
  g.strokeStyle = '#fff'; g.lineWidth = 2; g.stroke();
  g.textAlign = 'center';
  g.fillStyle = '#ffd94d'; g.font = "700 30px Georgia, serif";
  g.fillText('MAP OF THE VALE', VIEW.w / 2, 48);
  g.fillStyle = '#fff'; g.font = "16px Georgia, serif";
  g.fillText('Click anywhere to set a waypoint  ·  the gold line is the road home  ·  M or Esc to close', VIEW.w / 2, VIEW.h - 32);
}

function drawWin(g, state) {
  g.fillStyle = 'rgba(15, 25, 18, 0.6)';
  g.fillRect(0, 0, VIEW.w, VIEW.h);
  g.textAlign = 'center';
  g.fillStyle = '#ffd94d';
  g.font = "700 54px Georgia, serif";
  g.shadowColor = 'rgba(0,0,0,0.6)'; g.shadowBlur = 16;
  g.fillText('THE BEACON BURNS BRIGHT', VIEW.w / 2, 300);
  g.shadowBlur = 0;
  g.fillStyle = '#fff';
  g.font = "21px Georgia, serif";
  g.fillText(`All four sunshards home, the signal lit — the vale is yours, wanderer.`, VIEW.w / 2, 356);
  g.fillText(`Time ${state.winTime}  ·  4 / 4 sunshards  ·  ${state.player.mounted ? 'finished on horseback' : 'finished on foot'}`, VIEW.w / 2, 392);
  g.fillStyle = '#ffd94d';
  g.font = "700 22px Georgia, serif";
  g.fillText('—  Press R to wander again  —', VIEW.w / 2, 470);
}

// ---- frame -----------------------------------------------------------------

export function drawFrame(view) {
  const { ctx, state, world, terrain, mini, time } = view;
  const cam = state.camera;
  ctx.clearRect(0, 0, VIEW.w, VIEW.h);
  const cx = Math.max(0, Math.min(WORLD.w - VIEW.w, cam.x - VIEW.w / 2));
  const cy = Math.max(0, Math.min(WORLD.h - VIEW.h, cam.y - VIEW.h / 2));
  ctx.drawImage(terrain, cx, cy, VIEW.w, VIEW.h, 0, 0, VIEW.w, VIEW.h);
  ctx.save();
  ctx.translate(-cx, -cy);
  drawWindmill(ctx, time);
  drawBeacon(ctx, world.beacon.lit, time);
  for (const s of world.shards) if (!s.taken) drawShard(ctx, s, time);
  if (!world.horse.taken) drawHorse(ctx, world.horse.x, world.horse.y, 'right', time, false);
  drawElder(ctx, world.elder.x, world.elder.y, time);
  // waypoint marker in the world
  if (state.waypoint) {
    ctx.strokeStyle = '#ff5a5a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(state.waypoint.x, state.waypoint.y, 12, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#ff5a5a';
    ctx.beginPath(); ctx.arc(state.waypoint.x, state.waypoint.y, 4, 0, Math.PI * 2); ctx.fill();
  }
  // objective arrow at the screen edge is drawn after restore; player here:
  drawPlayer(ctx, state.player.x, state.player.y, state.player.dir, time, state.player.moving, state.player.mounted);
  // footstep / pickup particles
  for (const p of state.particles) {
    ctx.globalAlpha = Math.max(0, p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.restore();

  // off-screen objective arrow
  const t = state.objectiveTarget;
  if (t && state.mode === 'play') {
    const dx = t.x - state.player.x, dy = t.y - state.player.y;
    if (Math.hypot(dx, dy) > 420) {
      const ang = Math.atan2(dy, dx);
      const ax = VIEW.w / 2 + Math.cos(ang) * 300, ay = VIEW.h / 2 + Math.sin(ang) * 210;
      ctx.save();
      ctx.translate(ax, ay); ctx.rotate(ang);
      ctx.fillStyle = '#ffd94d';
      ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(-8, -9); ctx.lineTo(-8, 9); ctx.closePath(); ctx.fill();
      ctx.restore();
      label(ctx, `${Math.round(Math.hypot(dx, dy))} paces`, ax, ay + 26, 12, '#ffd94d', 'center');
    }
  }

  if (state.mode === 'title') { drawTitle(ctx, time); return; }
  drawHud(ctx, state, mini, world);
  drawMinimap(ctx, state, mini, world);
  if (state.mode === 'map') drawMapOverlay(ctx, state, world, terrain);
  if (state.mode === 'win') drawWin(ctx, state);
}
