// Rendering: the star map, the ship, the planets, and the whole HUD
// (fuel, data, credits, hull, sol, minimap, survey log) on one canvas.
import { ASTEROID_BELT, LOG_LINES, PLANETS, REFUEL_RANGE, SCAN_RANGE, STATION, VIEW_HEIGHT, VIEW_WIDTH, WORLD_HEIGHT, WORLD_WIDTH } from './config.js';
import { nearestPlanet } from './world.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';

const INK = '#e8e4d8';
const DIM = '#9aa3b2';
const AMBER = '#e8b23a';
const CYAN = '#6fd3e8';
const RED = '#e05a4f';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawPanel(ctx, x, y, w, h, title) {
  ctx.fillStyle = 'rgba(8, 14, 26, 0.82)';
  roundRect(ctx, x, y, w, h, 6);
  ctx.fill();
  ctx.strokeStyle = 'rgba(111, 211, 232, 0.35)';
  ctx.lineWidth = 1;
  ctx.stroke();
  if (title) {
    ctx.fillStyle = CYAN;
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(title, x + 10, y + 16);
  }
}

function drawGauge(ctx, x, y, w, label, value, max, color) {
  ctx.fillStyle = DIM;
  ctx.font = '11px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(label, x, y);
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  roundRect(ctx, x, y + 4, w, 10, 5);
  ctx.fill();
  ctx.fillStyle = color;
  roundRect(ctx, x, y + 4, Math.max(4, (w * value) / max), 10, 5);
  ctx.fill();
  ctx.fillStyle = INK;
  ctx.textAlign = 'right';
  ctx.fillText(`${Math.ceil(value)}`, x + w, y);
  ctx.textAlign = 'left';
}

function drawStars(ctx, world, camX, camY, time, zoomedOut) {
  for (const star of world.stars) {
    const sx = star.x - camX;
    const sy = star.y - camY;
    if (!zoomedOut && (sx < -4 || sx > VIEW_WIDTH + 4 || sy < -4 || sy > VIEW_HEIGHT + 4)) continue;
    const tw = 0.55 + 0.45 * Math.sin(time * 1.4 + star.twinkle);
    ctx.globalAlpha = tw;
    ctx.fillStyle = star.warm ? '#ffd9a0' : '#cfe4ff';
    ctx.fillRect(sx, sy, star.size, star.size);
  }
  ctx.globalAlpha = 1;
}

function drawPlanet(ctx, planet, camX, camY, time, zoomedOut) {
  const x = planet.x - camX;
  const y = planet.y - camY;
  if (!zoomedOut && (x < -120 || x > VIEW_WIDTH + 120 || y < -120 || y > VIEW_HEIGHT + 120)) return;
  if (planet.ring) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(-0.4);
    ctx.strokeStyle = 'rgba(232, 228, 216, 0.55)';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(0, 0, planet.radius * 1.7, planet.radius * 0.45, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  const glow = ctx.createRadialGradient(x, y, planet.radius * 0.3, x, y, planet.radius * 1.6);
  glow.addColorStop(0, planet.color);
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = 0.28;
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, planet.radius * 1.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = planet.color;
  ctx.beginPath();
  ctx.arc(x, y, planet.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath();
  ctx.arc(x + planet.radius * 0.3, y + planet.radius * 0.25, planet.radius * 0.62, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = planet.surveyed ? '#7ddc8a' : 'rgba(232,228,216,0.75)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(x, y, planet.radius + 3, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.font = 'bold 13px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(planet.name, x, y - planet.radius - 10);
  ctx.fillStyle = planet.surveyed ? '#7ddc8a' : AMBER;
  ctx.font = '11px monospace';
  ctx.fillText(planet.surveyed ? '✓ SURVEYED' : `SCAN ${planet.data} DATA`, x, y + planet.radius + 18);
}

function drawStation(ctx, world, camX, camY, time) {
  const x = STATION.x - camX;
  const y = STATION.y - camY;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(time * 0.5) * 0.1);
  ctx.strokeStyle = CYAN;
  ctx.lineWidth = 2;
  ctx.strokeRect(-26, -8, 52, 16);
  ctx.beginPath();
  ctx.moveTo(-26, 0);
  ctx.lineTo(-40, -14);
  ctx.moveTo(-26, 0);
  ctx.lineTo(-40, 14);
  ctx.moveTo(26, 0);
  ctx.lineTo(40, -14);
  ctx.moveTo(26, 0);
  ctx.lineTo(40, 14);
  ctx.stroke();
  ctx.fillStyle = AMBER;
  ctx.beginPath();
  ctx.arc(0, 0, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = INK;
  ctx.font = 'bold 12px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('KESTREL STATION', x, y - 46);
  ctx.fillStyle = CYAN;
  ctx.font = '11px monospace';
  ctx.fillText('REFUEL 10 CR', x, y + 34);
}

function drawShip(ctx, world, camX, camY, thrusting) {
  const ship = world.ship;
  const x = ship.x - camX;
  const y = ship.y - camY;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ship.angle);
  if (thrusting) {
    ctx.fillStyle = '#ffb347';
    ctx.beginPath();
    ctx.moveTo(-12, 5);
    ctx.lineTo(-24 - Math.random() * 6, 0);
    ctx.lineTo(-12, -5);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#f2f0e8';
  ctx.beginPath();
  ctx.moveTo(18, 0);
  ctx.lineTo(-12, -10);
  ctx.lineTo(-6, 0);
  ctx.lineTo(-12, 10);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = CYAN;
  ctx.beginPath();
  ctx.arc(4, 0, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = 'rgba(111,211,232,0.5)';
  ctx.beginPath();
  ctx.arc(x, y, SCAN_RANGE, 0, Math.PI * 2);
  ctx.stroke();
}

function drawMinimap(ctx, world) {
  const mw = 190;
  const mh = 132;
  const mx = VIEW_WIDTH - mw - 14;
  const my = VIEW_HEIGHT - mh - 14;
  drawPanel(ctx, mx, my, mw, mh, 'CHART — KESTREL REACH');
  const sx = (mw - 16) / WORLD_WIDTH;
  const sy = (mh - 30) / WORLD_HEIGHT;
  for (const planet of world.planets) {
    ctx.fillStyle = planet.surveyed ? '#7ddc8a' : planet.color;
    ctx.beginPath();
    ctx.arc(mx + 8 + planet.x * sx, my + 24 + planet.y * sy, planet.surveyed ? 4 : 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = CYAN;
  ctx.fillRect(mx + 8 + STATION.x * sx - 3, my + 24 + STATION.y * sy - 3, 6, 6);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(mx + 8 + world.ship.x * sx, my + 24 + world.ship.y * sy, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.6)';
  ctx.stroke();
}

function drawHud(ctx, world, screen, zoomedOut) {
  drawPanel(ctx, 12, 12, 300, 132, 'SS KESTREL — SURVEY SHIP');
  drawGauge(ctx, 24, 46, 220, 'FUEL', world.ship.fuel, 100, world.ship.fuel < 25 ? RED : AMBER);
  drawGauge(ctx, 24, 74, 220, 'HULL', world.ship.hull, 3, '#7ddc8a');
  ctx.fillStyle = INK;
  ctx.font = 'bold 13px monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`DATA   ${world.data}`, 24, 112);
  ctx.fillText(`CREDITS ${world.credits}`, 150, 112);
  ctx.fillStyle = DIM;
  ctx.font = '11px monospace';
  ctx.fillText(`SOL ${world.sol}   SCORE ${world.data * 10 + world.credits}`, 24, 132);

  if (!zoomedOut) {
    const { planet, distance } = nearestPlanet(world);
    drawPanel(ctx, 12, 152, 300, 64, 'NEAREST WORLD');
    ctx.fillStyle = INK;
    ctx.font = 'bold 13px monospace';
    ctx.fillText(planet ? planet.name : '—', 24, 184);
    ctx.fillStyle = DIM;
    ctx.font = '11px monospace';
    ctx.fillText(planet ? `${Math.max(0, Math.round(distance))} km away — ${planet.surveyed ? 'surveyed' : 'press E to scan'}` : '', 24, 202);

    const logX = VIEW_WIDTH - 330;
    drawPanel(ctx, logX, 12, 318, 150, 'LOG — WHAT WAS FOUND');
    ctx.font = '11px monospace';
    const lines = world.log.slice(-LOG_LINES);
    lines.forEach((line, i) => {
      ctx.fillStyle = i === lines.length - 1 ? INK : DIM;
      ctx.fillText(line.slice(0, 40), logX + 10, 36 + i * 19);
    });
  }

  ctx.fillStyle = DIM;
  ctx.font = '11px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('WASD / ARROWS thrust   •   E scan   •   F refuel at station   •   R restart', VIEW_WIDTH / 2, VIEW_HEIGHT - 8);
  ctx.textAlign = 'left';

  if (world.bannerTime > 0 && world.banner) {
    ctx.font = 'bold 20px monospace';
    const bw = ctx.measureText(world.banner).width + 60;
    ctx.fillStyle = 'rgba(8,14,26,0.85)';
    roundRect(ctx, (VIEW_WIDTH - bw) / 2, 180, bw, 44, 8);
    ctx.fill();
    ctx.strokeStyle = AMBER;
    ctx.stroke();
    ctx.fillStyle = AMBER;
    ctx.textAlign = 'center';
    ctx.fillText(world.banner, VIEW_WIDTH / 2, 209);
    ctx.textAlign = 'left';
  }
}

function drawTitle(ctx, world) {
  ctx.fillStyle = 'rgba(3, 6, 12, 0.8)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  ctx.fillStyle = AMBER;
  ctx.font = 'bold 15px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('M A K E . F U N   P R E S E N T S', VIEW_WIDTH / 2, 150);
  ctx.fillStyle = INK;
  ctx.font = 'bold 72px monospace';
  ctx.fillText('ASTRA SURVEYOR', VIEW_WIDTH / 2, 235);
  ctx.fillStyle = CYAN;
  ctx.font = '20px monospace';
  ctx.fillText('— Chart the Kestrel Reach —', VIEW_WIDTH / 2, 270);
  ctx.fillStyle = DIM;
  ctx.font = '15px monospace';
  ctx.fillText('Survey all 7 worlds. Watch your fuel. Mind the asteroid belt.', VIEW_WIDTH / 2, 310);
  ctx.fillStyle = INK;
  ctx.font = 'bold 17px monospace';
  ctx.fillText('WASD / ARROWS to fly  •  E to scan  •  F to refuel  •  Click to mark a target', VIEW_WIDTH / 2, 360);
  ctx.fillStyle = AMBER;
  ctx.font = 'bold 18px monospace';
  ctx.fillText('PRESS ANY KEY TO LAUNCH', VIEW_WIDTH / 2, 420);
  ctx.textAlign = 'left';
}

function drawOver(ctx, world) {
  ctx.fillStyle = 'rgba(3, 6, 12, 0.62)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  ctx.fillStyle = world.won ? '#7ddc8a' : RED;
  ctx.font = 'bold 56px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(world.won ? 'CHART COMPLETE' : 'MISSION LOST', VIEW_WIDTH / 2, 280);
  ctx.fillStyle = INK;
  ctx.font = '18px monospace';
  ctx.fillText(world.won ? `All 7 worlds surveyed — ${world.data} Data, score ${world.data * 10 + world.credits}.` : world.lostReason, VIEW_WIDTH / 2, 325);
  ctx.fillStyle = DIM;
  ctx.font = '15px monospace';
  ctx.fillText(`Surveyed ${world.surveyedCount}/7 worlds  •  ${world.data} Data  •  ${world.credits} Credits  •  Sol ${world.sol}`, VIEW_WIDTH / 2, 360);
  ctx.fillStyle = AMBER;
  ctx.font = 'bold 17px monospace';
  ctx.fillText('PRESS R TO FLY AGAIN', VIEW_WIDTH / 2, 410);
  ctx.textAlign = 'left';
}

// The camera: follow the ship, clamped to the world; in map mode show all.
export function cameraFor(world, zoomedOut) {
  if (zoomedOut) return { x: 0, y: 0, scale: Math.min(VIEW_WIDTH / WORLD_WIDTH, VIEW_HEIGHT / WORLD_HEIGHT) };
  // Allow the camera slightly past the world edge so the ship never
  // renders half-cut at the screen's edge.
  const x = Math.min(WORLD_WIDTH - VIEW_WIDTH, Math.max(-80, world.ship.x - VIEW_WIDTH / 2));
  const y = Math.min(WORLD_HEIGHT - VIEW_HEIGHT, Math.max(-80, world.ship.y - VIEW_HEIGHT / 2));
  return { x, y, scale: 1 };
}

export function renderGame(ctx, world, screen, time, thrusting, zoomedOut) {
  const cam = cameraFor(world, zoomedOut);
  ctx.fillStyle = '#05070f';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  ctx.save();
  if (cam.scale !== 1) {
    // Centre the shrunken chart with room for the HUD at the top.
    ctx.translate(120, 30);
    ctx.scale(cam.scale, cam.scale);
  }
  drawStars(ctx, world, cam.x, cam.y, time, zoomedOut);
  ctx.strokeStyle = 'rgba(233, 178, 58, 0.25)';
  ctx.setLineDash([6, 8]);
  ctx.beginPath();
  ctx.arc(ASTEROID_BELT.x - cam.x, ASTEROID_BELT.y - cam.y, ASTEROID_BELT.radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  for (const rock of world.asteroids) {
    const x = rock.x - cam.x;
    const y = rock.y - cam.y;
    if (!zoomedOut && (x < -30 || x > VIEW_WIDTH + 30 || y < -30 || y > VIEW_HEIGHT + 30)) continue;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rock.spin);
    ctx.fillStyle = '#8a8378';
    ctx.beginPath();
    for (let i = 0; i < 7; i += 1) {
      const a = (i / 7) * Math.PI * 2;
      const r = rock.radius * (0.8 + 0.25 * Math.sin(i * 2.3));
      ctx[i === 0 ? 'moveTo' : 'lineTo'](Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  for (const planet of world.planets) drawPlanet(ctx, planet, cam.x, cam.y, time, zoomedOut);
  drawStation(ctx, world, cam.x, cam.y, time);
  drawShip(ctx, world, cam.x, cam.y, thrusting);
  ctx.restore();
  if (zoomedOut) {
    ctx.fillStyle = 'rgba(8,14,26,0.85)';
    const label = 'THE KESTREL REACH — FULL CHART';
    ctx.font = 'bold 16px monospace';
    const lw = ctx.measureText(label).width + 40;
    roundRect(ctx, (VIEW_WIDTH - lw) / 2, VIEW_HEIGHT - 46, lw, 34, 6);
    ctx.fill();
    ctx.fillStyle = AMBER;
    ctx.textAlign = 'center';
    ctx.fillText(label, VIEW_WIDTH / 2, VIEW_HEIGHT - 24);
    ctx.textAlign = 'left';
  }
  if (screen !== SCREEN_TITLE) drawHud(ctx, world, screen, zoomedOut);
  if (screen === SCREEN_TITLE) drawTitle(ctx, world);
  if (screen === SCREEN_OVER) drawOver(ctx, world);
  if (!zoomedOut) drawMinimap(ctx, world);
}
