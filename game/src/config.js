// ASTRA SURVEYOR — chart the Kestrel Reach.
// World definition and tuning: every place, its position, and the ship's numbers.
export const WORLD_WIDTH = 2600;
export const WORLD_HEIGHT = 1800;
export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 720;
export const STEP = 1 / 60;

export const SHIP = {
  radius: 14,
  thrust: 170,
  drag: 0.25,
  maxSpeed: 340,
  fuelStart: 100,
  fuelBurnPerSecond: 0.35,
  scanCost: 4,
  hullStart: 3,
};

export const SCAN_RANGE = 110;
export const REFUEL_RANGE = 120;
export const REFUEL_COST_CREDITS = 10;
export const REFUEL_AMOUNT = 55;

// Seven charted worlds. Each one is a place worth reaching: a name, a colour,
// a survey reward in Data, and the line its discovery writes into the log.
export const PLANETS = [
  { id: 'veyra', name: 'VEYRA', x: 420, y: 380, radius: 46, color: '#e07840', ring: false, data: 12, blurb: 'Ember deserts — old riverbeds under a rust sky.' },
  { id: 'thalos', name: 'THALOS', x: 1150, y: 260, radius: 58, color: '#4fa8e0', ring: true, data: 15, blurb: 'Ringed ocean world — tides 40 metres high.' },
  { id: 'iridia', name: 'IRIDIA', x: 1980, y: 420, radius: 40, color: '#b678e8', ring: false, data: 14, blurb: 'Crystal deserts that sing at dawn.' },
  { id: 'korgath', name: 'KORGATH', x: 700, y: 950, radius: 64, color: '#c94f4f', ring: false, data: 16, blurb: 'Volcano moon — lava rivers, sulphur storms.' },
  { id: 'selene', name: 'SELENE MINOR', x: 1560, y: 1050, radius: 34, color: '#d8d8d0', ring: false, data: 11, blurb: 'Airless rock — footprints of a lost crew.' },
  { id: 'shroud', name: 'THE SHROUD', x: 2150, y: 1180, radius: 52, color: '#3fae8a', ring: true, data: 18, blurb: 'Nebula world — auroras that never switch off.' },
  { id: 'ember', name: 'EMBER GATE', x: 1250, y: 1520, radius: 44, color: '#e8b23a', ring: false, data: 20, blurb: 'The far gate — a derelict beacon still blinking.' },
];

export const STATION = { name: 'KESTREL STATION', x: 1300, y: 820, radius: 30 };
export const ASTEROID_BELT = { x: 1300, y: 640, radius: 260, count: 26 };
export const HOME = { x: 1300, y: 820 };

export const LOG_LINES = 6;
