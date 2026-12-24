// Emberfall Vale — staged states for the maker's screenshots (?shot=...).
// Every shot is a real render of the game's own code: the preset only moves the
// player, the camera and the quest forward, then the normal renderer draws it.
export function applyShot(state, world, params) {
  const shot = params.get('shot');
  if (!shot) return;
  const p = state.player;
  if (shot === 'start') {
    // Title screen over the village at dawn: the player stands by the well.
    state.mode = 'title';
    p.x = 420; p.y = 1560; p.dir = 'down';
    state.camera.x = 420; state.camera.y = 1500;
  } else if (shot === 'play') {
    // Mid-quest on horseback: two shards found, riding the road past the windmill.
    state.mode = 'play';
    state.talked = true;
    world.shards[0].taken = true;
    world.shards[1].taken = true;
    state.shardsGot = 2;
    world.horse.taken = true;
    p.mounted = true;
    p.x = 830; p.y = 700; p.dir = 'right'; p.moving = true;
    state.camera.x = 830; state.camera.y = 700;
    state.objectiveText = 'Find a sunshard — next: Pinewood Hollow (2/4).';
    state.objectiveId = 'pinewood';
    state.objectiveTarget = { x: 1780, y: 450 };
    state.waypoint = { x: 1780, y: 450 };
    state.toasts.push({ text: 'Sunshard 2 of 4 — Stone Bridge!', life: 3, max: 3 });
  } else if (shot === 'map') {
    // The full map, open, with the road, the landmarks and a waypoint set.
    state.mode = 'map';
    state.talked = true;
    world.shards[0].taken = true;
    state.shardsGot = 1;
    p.x = 1150; p.y = 960; p.dir = 'down';
    state.camera.x = 1150; state.camera.y = 960;
    state.waypoint = { x: 1900, y: 1400 };
    state.objectiveText = 'Find a sunshard — next: Stone Bridge (1/4).';
    state.objectiveId = 'bridge';
    state.objectiveTarget = { x: 1150, y: 960 };
  } else if (shot === 'end') {
    // The beacon lit: all shards home, the win screen over the mountain top.
    state.mode = 'win';
    for (const s of world.shards) s.taken = true;
    state.shardsGot = 4;
    world.beacon.lit = true;
    world.horse.taken = true;
    p.mounted = true;
    p.x = 2240; p.y = 330; p.dir = 'up';
    state.camera.x = 2240; state.camera.y = 300;
    state.winTime = '9:41';
    state.elapsed = 581;
    state.objectiveText = 'All shards found! The Ember Beacon is lit.';
    state.objectiveId = 'beacon';
    state.objectiveTarget = { x: 2240, y: 260 };
  }
}
