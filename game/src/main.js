// Emberfall Vale — the game loop: movement, the horse, the shards, the quest.
// A complete open world in miniature: walk or ride, follow the road, gather
// four sunshards from the landmarks, and light the Ember Beacon.
import { WORLD, VIEW, SPEEDS, STAMINA_MAX, LANDMARKS, mulberry32 } from './config.js';
import { buildWorld, blockedAt, landmarkNear } from './world.js';
import { buildTerrain, buildMinimap, drawFrame } from './render.js';
import { createInput } from './input.js';
import { sfx } from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const input = createInput(canvas);
const world = buildWorld(20261224);
const terrain = buildTerrain(world, mulberry32(77));
const mini = buildMinimap(terrain);

const state = {
  mode: 'title', // title | play | map | win
  player: { x: 420, y: 1560, dir: 'down', moving: false, mounted: false, stamina: STAMINA_MAX },
  camera: { x: 420, y: 1500 },
  shardsGot: 0,
  objectiveText: 'Talk to Elder Maren in Millbrook Village.',
  objectiveId: 'village',
  objectiveTarget: { x: 380, y: 1440 },
  waypoint: null,
  toasts: [],
  particles: [],
  prompt: null,
  startTime: 0,
  elapsed: 0,
  winTime: '',
  talked: false,
  stepAcc: 0,
};

function toast(text, seconds = 3.2) {
  state.toasts.push({ text, life: seconds, max: seconds });
  if (state.toasts.length > 3) state.toasts.shift();
}

function burst(x, y, color, n = 16) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, sp = 40 + Math.random() * 90;
    state.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 30, r: 2 + Math.random() * 3, life: 0.9, color });
  }
}

function currentObjective() {
  if (state.shardsGot < 4) {
    const next = world.shards.find((s) => !s.taken);
    return { id: next.id, text: `Find a sunshard — next: ${next.name} (${state.shardsGot}/4).`, target: { x: next.x, y: next.y } };
  }
  return { id: 'beacon', text: 'All shards found! Ride to the Ember Beacon and light it.', target: { x: 2240, y: 260 } };
}

function refreshObjective() {
  const o = currentObjective();
  state.objectiveId = o.id;
  state.objectiveText = o.text;
  state.objectiveTarget = o.target;
}

function nearestInteractable() {
  const p = state.player;
  if (!state.talked && Math.hypot(p.x - world.elder.x, p.y - world.elder.y) < 70) return 'elder';
  if (!world.horse.taken && Math.hypot(p.x - world.horse.x, p.y - world.horse.y) < 60) return 'horse';
  if (p.mounted) return 'dismount';
  return null;
}

function interact() {
  const what = nearestInteractable();
  const p = state.player;
  if (what === 'elder') {
    state.talked = true;
    sfx.talk();
    toast('Elder Maren: "Four sunshards sleep in the vale — windmill, bridge, pinewood, shrine. Bring them to the Beacon."', 6);
    state.objectiveText = 'Find a sunshard — the Old Windmill is nearest.';
    refreshObjective();
  } else if (what === 'horse') {
    world.horse.taken = true;
    p.mounted = true;
    sfx.mount();
    toast('You mount Bramble. The vale is yours to cross — Shift to gallop.');
  } else if (what === 'dismount') {
    world.horse.taken = false;
    world.horse.x = p.x + 30; world.horse.y = p.y + 20;
    p.mounted = false;
    sfx.mount();
    toast('You dismount. Bramble waits here for you.');
  }
}

function update(dt) {
  const p = state.player;
  // toasts and particles always age
  for (const t of state.toasts) t.life -= dt / t.max;
  state.toasts = state.toasts.filter((t) => t.life > 0);
  for (const pt of state.particles) { pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 120 * dt; pt.life -= dt; }
  state.particles = state.particles.filter((pt) => pt.life > 0);

  if (state.mode !== 'play') return;
  state.elapsed += dt;

  const mv = input.moveVector();
  const running = input.held('run') && (mv.x !== 0 || mv.y !== 0);
  let speed = p.mounted ? SPEEDS.horse : SPEEDS.walk;
  if (running && !p.mounted) {
    if (p.stamina > 0) { speed = SPEEDS.run; p.stamina = Math.max(0, p.stamina - 26 * dt); }
  } else if (p.mounted && running) {
    speed = SPEEDS.horse * 1.25;
  } else {
    p.stamina = Math.min(STAMINA_MAX, p.stamina + 16 * dt);
  }
  p.moving = mv.x !== 0 || mv.y !== 0;
  if (p.moving) {
    if (mv.x < 0) p.dir = 'left'; else if (mv.x > 0) p.dir = 'right';
    else if (mv.y < 0) p.dir = 'up'; else if (mv.y > 0) p.dir = 'down';
    const nx = p.x + mv.x * speed * dt;
    const ny = p.y + mv.y * speed * dt;
    if (!blockedAt(world, nx, p.y)) p.x = nx;
    if (!blockedAt(world, p.x, ny)) p.y = ny;
    state.stepAcc += speed * dt;
    if (state.stepAcc > 46) { state.stepAcc = 0; sfx.step(); burst(p.x, p.y + 12, 'rgba(200,180,140,0.7)', 2); }
  }

  // shard pickup on touch
  for (const s of world.shards) {
    if (!s.taken && Math.hypot(p.x - s.x, p.y - s.y) < 46) {
      s.taken = true;
      state.shardsGot++;
      sfx.pickup();
      burst(s.x, s.y - 14, '#ffd94d', 22);
      toast(`Sunshard ${state.shardsGot} of 4 — ${s.name}!`, 3);
      refreshObjective();
    }
  }

  // reaching the beacon with all shards wins the game
  if (state.shardsGot === 4 && !world.beacon.lit && Math.hypot(p.x - 2240, p.y - 260) < 80) {
    world.beacon.lit = true;
    state.mode = 'win';
    const m = Math.floor(state.elapsed / 60), s = Math.floor(state.elapsed % 60);
    state.winTime = `${m}:${String(s).padStart(2, '0')}`;
    sfx.win();
    burst(2240, 200, '#ffd94d', 40);
  }

  // interact prompt
  const what = nearestInteractable();
  state.prompt = what === 'elder' ? 'E — Talk to Elder Maren'
    : what === 'horse' ? 'E — Mount Bramble'
    : what === 'dismount' ? 'E — Dismount' : null;

  // camera follows, gently
  state.camera.x += (p.x - state.camera.x) * Math.min(1, dt * 4);
  state.camera.y += (p.y - state.camera.y) * Math.min(1, dt * 4);

  // waypoint arrival
  if (state.waypoint && Math.hypot(p.x - state.waypoint.x, p.y - state.waypoint.y) < 40) {
    toast('Waypoint reached.');
    state.waypoint = null;
  }
}

function handleKeys() {
  if (input.wasPressed('confirm')) {
    if (state.mode === 'title') {
      state.mode = 'play';
      state.startTime = performance.now();
      if (!state.talked) toast('Elder Maren waits by the village well. Talk to her first — or just go exploring.', 5);
    } else if (state.mode === 'win') {
      state.mode = 'play';
    }
  }
  if (input.wasPressed('map')) {
    if (state.mode === 'play') state.mode = 'map';
    else if (state.mode === 'map') state.mode = 'play';
  }
  if (input.wasPressed('close') && state.mode === 'map') state.mode = 'play';
  if (input.wasPressed('interact') && state.mode === 'play') interact();
  if (input.wasPressed('restart') && (state.mode === 'win' || state.mode === 'play')) {
    const fresh = buildWorld(20261224);
    Object.assign(world, fresh);
    state.player.x = 420; state.player.y = 1560; state.player.mounted = false; state.player.stamina = STAMINA_MAX;
    state.camera.x = 420; state.camera.y = 1500;
    state.shardsGot = 0; state.talked = false; state.elapsed = 0; state.waypoint = null;
    state.mode = 'play';
    refreshObjective();
    toast('A new morning in the vale. The shards are hidden again.');
  }
  for (const c of input.takeClicks()) {
    if (state.mode === 'map') {
      const mw = 980, mh = 620;
      const mx = (VIEW.w - mw) / 2, my = 84;
      if (c.x >= mx && c.x <= mx + mw && c.y >= my && c.y <= my + mh) {
        state.waypoint = {
          x: Math.round(((c.x - mx) / mw) * WORLD.w),
          y: Math.round(((c.y - my) / mh) * WORLD.h),
        };
        toast(`Waypoint set — ${Math.round(state.waypoint.x)}, ${Math.round(state.waypoint.y)}. Follow the red mark.`);
      }
    }
  }
  input.endFrame();
}

let last = performance.now();
let time = 0;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  time += dt;
  handleKeys();
  update(dt);
  drawFrame({ ctx, state, world, terrain, mini, time });
  requestAnimationFrame(frame);
}

refreshObjective();
applyShot(state, world, new URLSearchParams(location.search));
requestAnimationFrame(frame);

// For the maker's own play-tests (CDP): a tiny read-only handle to the game.
window.__emberfall = { state, world };
