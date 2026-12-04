// The world: the ship, the charted planets, the station, the asteroid belt,
// and the survey log. One step advances physics, fuel, scans and hazards.
import { ASTEROID_BELT, HOME, PLANETS, REFUEL_AMOUNT, REFUEL_COST_CREDITS, REFUEL_RANGE, SCAN_RANGE, SHIP, STATION, WORLD_HEIGHT, WORLD_WIDTH } from './config.js';
import { makeStarfield, mulberry32 } from './random.js';

export const EVENT_NONE = 0;
export const EVENT_SCANNED = 1;
export const EVENT_REFUELLED = 2;
export const EVENT_HIT = 4;
export const EVENT_WIN = 8;
export const EVENT_LOST = 16;

export function createWorld(seed) {
  const random = mulberry32(seed);
  const asteroids = [];
  for (let i = 0; i < ASTEROID_BELT.count; i += 1) {
    const angle = random() * Math.PI * 2;
    const dist = ASTEROID_BELT.radius * (0.55 + random() * 0.45);
    asteroids.push({
      x: ASTEROID_BELT.x + Math.cos(angle) * dist,
      y: ASTEROID_BELT.y + Math.sin(angle) * dist * 0.7,
      radius: 8 + random() * 14,
      vx: (random() - 0.5) * 22,
      vy: (random() - 0.5) * 22,
      spin: random() * Math.PI * 2,
    });
  }
  return {
    seed,
    time: 0,
    sol: 1,
    stars: makeStarfield(random, 240, WORLD_WIDTH, WORLD_HEIGHT),
    ship: { x: HOME.x, y: HOME.y + 120, vx: 0, vy: 0, angle: -Math.PI / 2, fuel: SHIP.fuelStart, hull: SHIP.hullStart },
    planets: PLANETS.map((p) => ({ ...p, surveyed: false })),
    asteroids,
    data: 0,
    credits: 25,
    log: ['SS Kestrel departed Kestrel Station.', 'Chart 7 worlds of the Kestrel Reach.', 'Scan with E. Refuel at the station with F.'],
    banner: '',
    bannerTime: 0,
    surveyedCount: 0,
    over: false,
    won: false,
    lostReason: '',
    hitCooldown: 0,
  };
}

export function resetWorld(world) {
  const fresh = createWorld(world.seed);
  Object.assign(world, fresh);
}

export function nearestPlanet(world) {
  let best = null;
  let bestDist = Infinity;
  for (const planet of world.planets) {
    const dx = planet.x - world.ship.x;
    const dy = planet.y - world.ship.y;
    const dist = Math.hypot(dx, dy) - planet.radius;
    if (dist < bestDist) {
      bestDist = dist;
      best = planet;
    }
  }
  return { planet: best, distance: bestDist };
}

function addLog(world, line) {
  world.log.push(line);
  if (world.log.length > 40) world.log.shift();
}

function showBanner(world, text) {
  world.banner = text;
  world.bannerTime = 3.2;
}

function scanPlanet(world) {
  const { planet, distance } = nearestPlanet(world);
  if (!planet || planet.surveyed || distance > SCAN_RANGE) return EVENT_NONE;
  if (world.ship.fuel < 4) return EVENT_NONE;
  world.ship.fuel -= 4;
  planet.surveyed = true;
  world.surveyedCount += 1;
  world.data += planet.data;
  world.credits += 8;
  addLog(world, `SURVEYED ${planet.name} — ${planet.blurb}`);
  addLog(world, `+${planet.data} Data, +8 Credits. (${world.surveyedCount}/7 worlds)`);
  showBanner(world, `DISCOVERY: ${planet.name}`);
  if (world.surveyedCount >= 7) {
    world.over = true;
    world.won = true;
    addLog(world, 'CHART COMPLETE — the Kestrel Reach is mapped.');
    return EVENT_SCANNED | EVENT_WIN;
  }
  return EVENT_SCANNED;
}

function refuelShip(world) {
  const dx = STATION.x - world.ship.x;
  const dy = STATION.y - world.ship.y;
  if (Math.hypot(dx, dy) > REFUEL_RANGE + STATION.radius) return EVENT_NONE;
  if (world.ship.fuel > 92) return EVENT_NONE;
  if (world.credits < REFUEL_COST_CREDITS) {
    addLog(world, 'REFUEL DENIED — not enough Credits (10 needed).');
    return EVENT_NONE;
  }
  world.credits -= REFUEL_COST_CREDITS;
  world.ship.fuel = Math.min(100, world.ship.fuel + REFUEL_AMOUNT);
  addLog(world, `REFUELLED at Kestrel Station — ${REFUEL_AMOUNT} fuel for 10 Credits.`);
  showBanner(world, 'REFUELLED — TANKS FULL');
  return EVENT_REFUELLED;
}

function collideAsteroids(world) {
  if (world.hitCooldown > 0) return EVENT_NONE;
  for (const rock of world.asteroids) {
    const dx = rock.x - world.ship.x;
    const dy = rock.y - world.ship.y;
    if (Math.hypot(dx, dy) < rock.radius + 14) {
      world.ship.hull -= 1;
      world.hitCooldown = 1.5;
      world.ship.vx = -dx * 0.6;
      world.ship.vy = -dy * 0.6;
      addLog(world, `HULL HIT in the asteroid belt — hull ${world.ship.hull}/3.`);
      showBanner(world, 'HULL BREACH — STEER CLEAR');
      if (world.ship.hull <= 0) {
        world.over = true;
        world.lostReason = 'The Kestrel was torn apart in the asteroid belt.';
        return EVENT_HIT | EVENT_LOST;
      }
      return EVENT_HIT;
    }
  }
  return EVENT_NONE;
}

// Advance the world one step. `input` is {up,down,left,right,scan,refuel} booleans.
export function stepWorld(world, dt, input) {
  if (world.over) return EVENT_NONE;
  world.time += dt;
  world.sol = 1 + Math.floor(world.time / 45);
  if (world.bannerTime > 0) world.bannerTime -= dt;
  if (world.hitCooldown > 0) world.hitCooldown -= dt;

  const ship = world.ship;
  let thrusting = false;
  if (input.up) { ship.vy -= SHIP.thrust * dt; thrusting = true; }
  if (input.down) { ship.vy += SHIP.thrust * dt; thrusting = true; }
  if (input.left) { ship.vx -= SHIP.thrust * dt; thrusting = true; }
  if (input.right) { ship.vx += SHIP.thrust * dt; thrusting = true; }
  if (thrusting) {
    ship.fuel = Math.max(0, ship.fuel - SHIP.fuelBurnPerSecond * dt);
    const speed = Math.hypot(ship.vx, ship.vy);
    if (speed > 4) ship.angle = Math.atan2(ship.vy, ship.vx);
  }
  const drag = Math.exp(-SHIP.drag * dt);
  ship.vx *= drag;
  ship.vy *= drag;
  const speed = Math.hypot(ship.vx, ship.vy);
  if (speed > SHIP.maxSpeed) {
    ship.vx = (ship.vx / speed) * SHIP.maxSpeed;
    ship.vy = (ship.vy / speed) * SHIP.maxSpeed;
  }
  ship.x = Math.min(WORLD_WIDTH - 20, Math.max(20, ship.x + ship.vx * dt));
  ship.y = Math.min(WORLD_HEIGHT - 20, Math.max(20, ship.y + ship.vy * dt));

  for (const rock of world.asteroids) {
    rock.x += rock.vx * dt;
    rock.y += rock.vy * dt;
    rock.spin += dt * 0.4;
    if (rock.x < ASTEROID_BELT.x - ASTEROID_BELT.radius) rock.vx = Math.abs(rock.vx);
    if (rock.x > ASTEROID_BELT.x + ASTEROID_BELT.radius) rock.vx = -Math.abs(rock.vx);
    if (rock.y < ASTEROID_BELT.y - ASTEROID_BELT.radius * 0.7) rock.vy = Math.abs(rock.vy);
    if (rock.y > ASTEROID_BELT.y + ASTEROID_BELT.radius * 0.7) rock.vy = -Math.abs(rock.vy);
  }

  let events = EVENT_NONE;
  if (input.scan) events |= scanPlanet(world);
  if (input.refuel) events |= refuelShip(world);
  events |= collideAsteroids(world);

  if (ship.fuel <= 0 && !world.over) {
    const speed = Math.hypot(ship.vx, ship.vy);
    const { distance } = nearestPlanet(world);
    const stationDist = Math.hypot(STATION.x - ship.x, STATION.y - ship.y);
    if (speed < 5 && stationDist > REFUEL_RANGE + STATION.radius && distance > SCAN_RANGE) {
      world.over = true;
      world.lostReason = 'Out of fuel, adrift in the dark between worlds.';
      events |= EVENT_LOST;
    }
  }
  return events;
}

export function surveyScore(world) {
  return world.data * 10 + world.credits + Math.max(0, 200 - Math.floor(world.time));
}
