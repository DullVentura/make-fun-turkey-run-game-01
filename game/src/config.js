// config.js — one job: every tunable number, colour and stage of Turkey Run.
// The turkey must run 1000 m from the farmyard, through the barnyard at dusk,
// into the kitchen, and out to the woods. The farmer must never be far behind.
export const W = 1280;
export const H = 720;
export const GROUND_Y = 600;
export const TURKEY_X = 330;
export const PX_PER_M = 26;
export const GOAL_M = 1000;
export const GRAVITY = 0.85;
export const JUMP_VY = -15.5;

export const COLORS = {
  cream: '#fefae0',
  butter: '#faedcd',
  orange: '#f4a259',
  deepOrange: '#bc6c25',
  rust: '#a44a1f',
  leaf: '#606c38',
  darkLeaf: '#283618',
  gold: '#dda15e',
  brown: '#7f4f24',
  darkBrown: '#582f0e',
  skyDay: '#ffe8a3',
  skyDusk: '#e76f51',
  skyKitchen: '#f7d9a0',
  farmerShirt: '#b42318',
  farmerHat: '#e9c46a',
  farmerSkin: '#f2c094',
  turkeyBody: '#8b5a2b',
  turkeyDark: '#5d3a1a',
  turkeyFeather: '#bc6c25',
  turkeyRed: '#d62828',
};

export const STAGES = [
  {
    id: 'farmyard', name: 'FARMYARD', from: 0, to: 350,
    sky: ['#ffe8a3', '#ffd166'], ground: '#a98467', grass: '#7fb069',
    label: 'STAGE 1 · FARMYARD — morning',
    speed: 6.0, spawnEvery: [26, 34], farmerBase: 5.2,
  },
  {
    id: 'barnyard', name: 'BARNYARD DUSK', from: 350, to: 700,
    sky: ['#f4845f', '#e76f51'], ground: '#8a5a44', grass: '#b07d4f',
    label: 'STAGE 2 · BARNYARD — dusk, faster',
    speed: 7.2, spawnEvery: [21, 29], farmerBase: 6.0,
  },
  {
    id: 'kitchen', name: 'THE KITCHEN', from: 700, to: 1000,
    sky: ['#f7d9a0', '#e9c46a'], ground: '#9c6644', grass: '#b08968',
    label: 'STAGE 3 · THE KITCHEN — ovens & knives!',
    speed: 8.4, spawnEvery: [17, 25], farmerBase: 6.9,
  },
];

export function stageFor(distance) {
  for (const s of STAGES) if (distance < s.to) return s;
  return STAGES[STAGES.length - 1];
}

// How fast the farmer closes in, per AI state (metres per second).
export const FARMER_SPEED = { search: 4.2, chase: 9.6, corner: 11.5, celebrate: 0 };
export const SPOT_EVERY = [11, 17]; // seconds between "SPOTTED!" chases
export const HIDE_LIMIT = 2.6; // seconds hidden before the farmer corners you
export const CORN_SCORE = 50;
export const FEATHER_GAP = 3.0; // metres of breathing room a feather buys
