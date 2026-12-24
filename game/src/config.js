// Emberfall Vale — world constants, landmark table and the road that joins them.
// All names, places and art in this game are original inventions for this entry.
export const WORLD = { w: 2560, h: 1920 };
export const VIEW = { w: 1280, h: 800 };
export const SPEEDS = { walk: 175, run: 265, horse: 350 };
export const STAMINA_MAX = 100;

// The valley's landmarks. Four of them hide a sunshard; the beacon is the quest's end.
export const LANDMARKS = [
  { id: 'village',  name: 'Millbrook Village', x: 420,  y: 1500, shard: false, blurb: 'Home. Elder Maren waits by the well.' },
  { id: 'windmill', name: 'Old Windmill',      x: 640,  y: 620,  shard: true,  blurb: 'Its sails still turn, grinding nothing but wind.' },
  { id: 'bridge',   name: 'Stone Bridge',      x: 1150, y: 960,  shard: true,  blurb: 'The only dry crossing of the Grey River.' },
  { id: 'pinewood', name: 'Pinewood Hollow',   x: 1780, y: 450,  shard: true,  blurb: 'Tall pines, cold shade, and something glinting.' },
  { id: 'shrine',   name: 'Sunken Shrine',     x: 1900, y: 1400, shard: true,  blurb: 'Half-drowned stones on the shore of Crystal Lake.' },
  { id: 'beacon',   name: 'Ember Beacon',      x: 2240, y: 260,  shard: false, blurb: 'Light it, and the whole vale sees the signal.' },
];

// Dirt road waypoints, in the order a traveller walks them.
export const ROAD = [
  [420, 1500], [480, 1150], [560, 850], [640, 620],
  [850, 640], [1050, 780], [1150, 960],
  [1400, 900], [1650, 650], [1780, 450],
  [2050, 420], [2200, 300], [2240, 260],
];
export const SHRINE_BRANCH = [[1150, 960], [1400, 1150], [1650, 1350], [1900, 1400]];

export const LAKE = { x: 2180, y: 1380, rx: 270, ry: 210 };
export const RIVER = { x0: 1105, x1: 1195 }; // vertical band, full height
export const BRIDGE = { x0: 1075, x1: 1225, y0: 915, y1: 1005 }; // walkable crossing
export const HORSE_SPOT = { x: 520, y: 1430 };
export const ELDER_SPOT = { x: 380, y: 1440 };

// Deterministic random numbers, so every run of the game builds the same valley.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
