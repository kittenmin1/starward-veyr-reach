// Starward — Survey of the Veyr Reach: every number and name the world is built from.
// One file, one job: the fiction and the tuning, so a balance change never touches the loop.

/** The charted region, in world pixels. */
export const WORLD_WIDTH = 6400;
export const WORLD_HEIGHT = 4200;

/** The view the game paints at (the canvas is 1280x800, CSS scales it). */
export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 800;

/** The survey skiff Kestrel and how she flies. */
export const SHIP = {
  accel: 300, // px/s^2 while thrusting
  maxSpeed: 440, // px/s
  drag: 0.12, // velocity lost per second when not thrusting
  radius: 14, // collision radius
  fuelBurn: 5, // fuel per second of thrust
  fuelMax: 100,
  hullMax: 100,
};

/** The survey scanner. */
export const SCAN = {
  range: 950, // hidden signals revealed inside this radius
  cost: 4, // fuel per scan
  cooldown: 2.5, // seconds between scans
  speed: 620, // px/s the pulse ring expands
};

/** One sol of mission time, in real seconds. */
export const SOL_SECONDS = 45;

/** A planet worth reaching: its place, its look, what surveying it pays. */
export const PLANETS = [
  { id: 'thessaly', name: 'Thessaly', x: 1500, y: 1100, r: 118, color: '#d9a05b', deep: '#7a4d1f', atmos: '#f2c879', ring: true, data: 100, salvage: 0, blurb: 'Ringed gas giant. Storm bands hide old survey beacons.' },
  { id: 'mirelle', name: 'Mirelle', x: 2650, y: 720, r: 84, color: '#3fb8a6', deep: '#0e4d47', atmos: '#7fe0d2', ring: false, data: 100, salvage: 0, refuel: 12, blurb: 'Ocean world. Skim the shallows to refill the tanks.' },
  { id: 'varkas', name: 'Varkas', x: 4100, y: 1250, r: 92, color: '#c94f38', deep: '#571a10', atmos: '#ff8a5c', ring: false, data: 100, salvage: 10, blurb: 'Volcanic world. Lava flows glow through the ash.' },
  { id: 'ilya', name: 'Ilya', x: 5300, y: 1750, r: 76, color: '#bcd8ee', deep: '#4a6b8a', atmos: '#e8f4ff', ring: false, data: 100, salvage: 0, refuel: 12, blurb: 'Ice world. Meltwater ice refills the tanks.' },
  { id: 'nadir', name: 'Nadir', x: 1150, y: 2900, r: 88, color: '#c98f4e', deep: '#6b4423', atmos: '#e8b878', ring: false, data: 100, salvage: 0, blurb: 'Desert world. Dunes like frozen waves, a dead river delta.' },
  { id: 'pell', name: 'Pell', x: 2900, y: 3050, r: 96, color: '#5da24a', deep: '#1f4d1a', atmos: '#9ed68a', ring: false, data: 100, salvage: 15, blurb: 'Jungle world. Canopy breaks over a ruined landing grid.' },
  { id: 'sable', name: 'Sable', x: 4650, y: 3300, r: 70, color: '#8a7f8d', deep: '#3a3440', atmos: '#b9aebf', ring: false, data: 100, salvage: 25, blurb: 'Dark rocky world. Old mining cuts scar the far side.' },
  { id: 'halo', name: 'Halo', x: 5900, y: 620, r: 80, color: '#a8c8e8', deep: '#3d5a80', atmos: '#d8ecff', ring: false, data: 100, salvage: 0, blurb: 'Crystalline world. The whole surface catches the starlight.' },
];

/** Waystations refuel and repair the skiff. */
export const STATIONS = [
  { id: 'halcyon', name: 'Waystation Halcyon', x: 900, y: 2250, r: 64, color: '#e8c85a', blurb: 'Fuel depot and repair dock. The kettle is always on.' },
  { id: 'brine', name: 'Waystation Brine', x: 4300, y: 2450, r: 64, color: '#e8c85a', blurb: 'Fuel depot and repair dock. Brine runs the yard here.' },
  { id: 'orr', name: 'Waystation Orr', x: 5450, y: 950, r: 64, color: '#e8c85a', blurb: 'Fuel depot and repair dock. Last light before the deep Reach.' },
];

/** The wreck of the colony ark Meridian, adrift between worlds. */
export const DERELICT = {
  id: 'meridian', name: 'Derelict Ark Meridian', x: 4850, y: 1850, r: 58,
  color: '#c8b890', data: 150, salvage: 60,
  blurb: 'A colony ark, silent for forty years. Her holds are intact.',
};

/** Anomalies pay the most data and bite back: each one drains fuel when surveyed. */
export const ANOMALIES = [
  { id: 'whisper', name: 'The Whisper', x: 3250, y: 2350, r: 46, color: '#b07fe8', data: 200, salvage: 20, fuelDrain: 12, blurb: 'A signal that answers in your own voice. Data rich, fuel hungry.' },
  { id: 'choir', name: 'Choir Signal', x: 950, y: 3550, r: 46, color: '#e87fc8', data: 200, salvage: 20, fuelDrain: 12, blurb: 'Many voices singing one note. The archive wants this one.' },
];

/** The Ancient Beacon is hidden until a scan finds it. Finding it wakes the jump gate. */
export const BEACON = {
  id: 'beacon', name: 'Ancient Beacon', x: 5950, y: 3650, r: 52,
  color: '#ffd75e', data: 300, salvage: 0,
  blurb: 'Older than the Reach itself. It was waiting to be found.',
};

/** The jump gate: locked until the beacon is found, then it throws the skiff across the Reach. */
export const GATE = {
  id: 'gate', name: 'Jump Gate', x: 3400, y: 3900, r: 66,
  exitX: 5650, exitY: 850,
  blurb: 'Dead ring, until the beacon woke it.',
};

/** Asteroid fields: drifting rocks that dent the hull. */
export const ASTEROID_FIELDS = [
  { x: 2100, y: 1900, r: 420, count: 18 },
  { x: 3800, y: 700, r: 360, count: 14 },
  { x: 5200, y: 2700, r: 400, count: 16 },
  { x: 1500, y: 3600, r: 340, count: 12 },
];

/** Nebulae paint the deep background. */
export const NEBULAE = [
  { x: 800, y: 600, r: 900, color: '88,60,160' },
  { x: 3200, y: 1500, r: 1100, color: '30,90,120' },
  { x: 5600, y: 3200, r: 1000, color: '140,50,80' },
  { x: 2200, y: 3600, r: 800, color: '40,110,70' },
];

/** How many sites the survey must chart to complete the mission. */
export const SITES_TO_COMPLETE = 12;

/** Completion scoring: efficiency counts. Finishing under par Sol pays a bonus per Sol. */
export const SCORE_SOL_PAR = 8;
export const SCORE_SOL_BONUS = 25;

/** Hull lost on an asteroid hit, and the brief invulnerability after one. */
export const ASTEROID_HIT_DAMAGE = 12;
export const ASTEROID_HIT_COOLDOWN = 1.2;

/** Stranded: out of fuel, barely moving, far from any refill. */
export const STRANDED_SPEED = 6;
export const STRANDED_SECONDS = 10;

/** Emergency fuel granted when a drifting skiff reaches a refill. */
export const EMERGENCY_FUEL = 18;

/** Refuel and repair rates while docked in a station's ring. */
export const STATION_REFUEL = 26;
export const STATION_REPAIR = 22;

/** The story the title screen tells. */
export const BRIEF = 'Pilot Ilsa Marek, survey skiff Kestrel. Chart all 12 sites of the Veyr Reach — eight worlds, a lost ark, two anomalies and a beacon older than the Reach itself. Fuel is a decision. The map rewards going further.';
