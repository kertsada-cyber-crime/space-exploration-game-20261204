// Screenshot scenes: each one plays the real rules forward from a fresh
// world for a fixed time, steered by a simple autopilot (thrust toward the
// nearest unsurveyed planet, scan in range, refuel when low), so every frame
// is what a real game looks like and the same seed always gives the same frame.
import { STEP } from './config.js';
import { createWorld, stepWorld } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { STATION } from './config.js';

const SAMPLE = 1 / 30;

function autopilotInput(world) {
  const input = { up: false, down: false, left: false, right: false, scan: false, refuel: false };
  const ship = world.ship;
  // Aim at the nearest UNSURVEYED planet, never one already charted.
  let target = null;
  let targetDist = Infinity;
  for (const planet of world.planets) {
    if (planet.surveyed) continue;
    const dist = Math.hypot(planet.x - ship.x, planet.y - ship.y) - planet.radius;
    if (dist < targetDist) {
      targetDist = dist;
      target = planet;
    }
  }
  if (ship.fuel < 30) {
    const stationDist = Math.hypot(STATION.x - ship.x, STATION.y - ship.y);
    if (stationDist < 200) {
      input.refuel = true;
      return input;
    }
    target = { x: STATION.x, y: STATION.y, surveyed: true };
    targetDist = stationDist;
  }
  if (!target) return input;
  if (targetDist < 95 && !target.surveyed) {
    input.scan = true;
    return input;
  }
  const dx = target.x - ship.x;
  const dy = target.y - ship.y;
  // Thrust toward the target, braking when close and fast.
  const speed = Math.hypot(ship.vx, ship.vy);
  const toward = Math.hypot(dx, dy) > 0 ? { x: dx / Math.hypot(dx, dy), y: dy / Math.hypot(dx, dy) } : { x: 0, y: 0 };
  const closing = ship.vx * toward.x + ship.vy * toward.y;
  const brake = Math.hypot(dx, dy) < 160 && closing > 60;
  const ax = brake ? -toward.x : toward.x;
  const ay = brake ? -toward.y : toward.y;
  if (ax > 0.25) input.right = true;
  if (ax < -0.25) input.left = true;
  if (ay > 0.25) input.down = true;
  if (ay < -0.25) input.up = true;
  if (speed < 5 && Math.hypot(dx, dy) > 40) {
    if (Math.abs(dx) > Math.abs(dy)) input[dx > 0 ? 'right' : 'left'] = true;
    else input[dy > 0 ? 'down' : 'up'] = true;
  }
  return input;
}

function playFor(world, seconds) {
  for (let t = 0; t < seconds; t += SAMPLE) {
    if (world.over) break;
    stepWorld(world, SAMPLE, autopilotInput(world));
  }
}

// Set `world` to the named scene and return the screen and zoom to draw.
export function stageShot(name, world) {
  const fresh = createWorld(world.seed);
  Object.assign(world, fresh);
  if (name === 'start') {
    for (let i = 0; i < 4 / STEP; i += 1) stepWorld(world, STEP, { up: false, down: false, left: false, right: false, scan: false, refuel: false });
    return { screen: SCREEN_TITLE, zoomedOut: false };
  }
  if (name === 'map') {
    playFor(world, 24);
    return { screen: SCREEN_PLAY, zoomedOut: true };
  }
  if (name === 'discovery') {
    playFor(world, 8);
    // Steer until the next scan lands, so the banner is up in the frame.
    for (let t = 0; t < 90 && !world.over; t += SAMPLE) {
      const before = world.surveyedCount;
      stepWorld(world, SAMPLE, autopilotInput(world));
      if (world.surveyedCount > before) break;
    }
    return { screen: world.over ? SCREEN_OVER : SCREEN_PLAY, zoomedOut: false };
  }
  playFor(world, 16);
  return { screen: world.over ? SCREEN_OVER : SCREEN_PLAY, zoomedOut: false };
}
