// ASTRA SURVEYOR — main loop: wire input, step the world, draw the frame.
// ?shot=start|survey|discovery|map stages a deterministic scene for screenshots.
import { STEP, VIEW_HEIGHT, VIEW_WIDTH } from './config.js';
import { createWorld, resetWorld, stepWorld } from './world.js';
import { attachInput, createInput, takeActions } from './input.js';
import { renderGame, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') || 7);

const canvas = document.getElementById('game');
canvas.width = VIEW_WIDTH;
canvas.height = VIEW_HEIGHT;
const ctx = canvas.getContext('2d');

const world = createWorld(seed);
const input = createInput();
attachInput(input, canvas);

let screen = SCREEN_TITLE;
let zoomedOut = false;
let thrusting = false;
let started = false;

if (shotName) {
  const staged = stageShot(shotName, world);
  screen = staged.screen;
  zoomedOut = staged.zoomedOut;
  started = true;
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const actions = takeActions(input);
  if (actions.restart && (screen === SCREEN_OVER || started)) {
    resetWorld(world);
    screen = SCREEN_PLAY;
    started = true;
  }
  if (screen === SCREEN_TITLE && !shotName) {
    if (input.up || input.down || input.left || input.right || actions.scan) {
      screen = SCREEN_PLAY;
      started = true;
    }
  }
  if (started && screen === SCREEN_PLAY) {
    thrusting = input.up || input.down || input.left || input.right;
    const events = stepWorld(world, dt, { ...input, scan: actions.scan, refuel: actions.refuel });
    if (world.over) screen = SCREEN_OVER;
  }
  renderGame(ctx, world, screen, now / 1000, thrusting, zoomedOut);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
