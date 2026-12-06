// Starward: everything the eye sees. One job: paint the Reach — space, planets, the
// skiff, the HUD, the log, the map and every screen — from the world and the survey state.

import { ASTEROID_FIELDS, BRIEF, SCAN, SITES_TO_COMPLETE, VIEW_HEIGHT, VIEW_WIDTH } from './config.js';
import { finalScore } from './scan.js';

const GOLD = '#ffd75e';
const CYAN = '#7fe0d2';
const INK = '#e8eefc';
const MUTED = '#9fb0d0';
const PANEL = 'rgba(8,16,38,0.82)';
const EDGE = 'rgba(120,180,255,0.35)';

const mod = (v, m) => ((v % m) + m) % m;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function bar(ctx, x, y, w, h, frac, color, label, value) {
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  rr(ctx, x, y, w, h, 4);
  ctx.fill();
  ctx.fillStyle = color;
  rr(ctx, x, y, Math.max(0, w * Math.min(1, frac)), h, 4);
  ctx.fill();
  ctx.fillStyle = INK;
  ctx.font = '600 12px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x, y + h / 2);
  ctx.textAlign = 'right';
  ctx.fillText(value, x + w, y + h / 2);
}

function planet(ctx, p, now) {
  const g = ctx.createRadialGradient(p.x - p.r * 0.35, p.y - p.r * 0.4, p.r * 0.1, p.x, p.y, p.r);
  g.addColorStop(0, p.color);
  g.addColorStop(0.7, p.deep);
  g.addColorStop(1, '#0a0a18');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
  ctx.fill();
  // Atmosphere glow.
  ctx.strokeStyle = p.atmos;
  ctx.globalAlpha = 0.55;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(p.x, p.y, p.r + 2, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 1;
  // Surface bands and craters.
  ctx.save();
  ctx.beginPath();
  ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
  ctx.clip();
  ctx.globalAlpha = 0.22;
  ctx.fillStyle = p.deep;
  for (let i = 0; i < 4; i++) {
    const by = p.y - p.r + ((i + 0.5) / 4) * p.r * 2;
    ctx.fillRect(p.x - p.r, by - 3, p.r * 2, 6);
  }
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(p.x + p.r * 0.4, p.y - p.r * 0.3, p.r * 0.08, 0, Math.PI * 2);
  ctx.arc(p.x - p.r * 0.45, p.y + p.r * 0.35, p.r * 0.06, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  if (p.ring) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(-0.35);
    ctx.strokeStyle = 'rgba(242,200,121,0.75)';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.ellipse(0, 0, p.r * 1.7, p.r * 0.42, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(242,200,121,0.35)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(0, 0, p.r * 1.95, p.r * 0.5, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  ctx.fillStyle = INK;
  ctx.font = '600 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(p.name, p.x, p.y + p.r + 20);
}

function station(ctx, s, now) {
  const pulse = 0.6 + 0.4 * Math.sin(now * 3 + s.x);
  ctx.save();
  ctx.translate(s.x, s.y);
  ctx.strokeStyle = s.color;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, s.r * 0.55, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + now * 0.05;
    ctx.moveTo(Math.cos(a) * s.r * 0.55, Math.sin(a) * s.r * 0.55);
    ctx.lineTo(Math.cos(a) * s.r, Math.sin(a) * s.r);
  }
  ctx.stroke();
  ctx.fillStyle = s.color;
  ctx.globalAlpha = pulse;
  ctx.beginPath();
  ctx.arc(0, 0, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = INK;
  ctx.font = '600 12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(s.name, s.x, s.y + s.r + 18);
}

function derelict(ctx, d, now) {
  ctx.save();
  ctx.translate(d.x, d.y);
  ctx.rotate(Math.sin(now * 0.1) * 0.06);
  ctx.fillStyle = '#8a7a5a';
  rr(ctx, -46, -12, 92, 24, 8);
  ctx.fill();
  ctx.fillStyle = '#5a4e38';
  rr(ctx, 30, -20, 26, 40, 6);
  ctx.fill();
  ctx.fillStyle = '#c8b890';
  for (let i = 0; i < 5; i++) ctx.fillRect(-40 + i * 16, -4, 8, 8);
  ctx.strokeStyle = 'rgba(200,184,144,0.6)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-46, 0);
  ctx.lineTo(-70, -14);
  ctx.moveTo(-46, 0);
  ctx.lineTo(-70, 14);
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = INK;
  ctx.font = '600 12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(d.name, d.x, d.y + d.r + 18);
}

function anomaly(ctx, a, now) {
  const pulse = 1 + 0.25 * Math.sin(now * 2.4);
  const g = ctx.createRadialGradient(a.x, a.y, 4, a.x, a.y, a.r * 2.2 * pulse);
  g.addColorStop(0, a.color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = 0.5;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(a.x, a.y, a.r * 2.2 * pulse, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.save();
  ctx.translate(a.x, a.y);
  ctx.rotate(now * 0.4);
  ctx.strokeStyle = a.color;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, -a.r);
  ctx.lineTo(a.r * 0.8, 0);
  ctx.lineTo(0, a.r);
  ctx.lineTo(-a.r * 0.8, 0);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = INK;
  ctx.font = '600 12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(a.name, a.x, a.y + a.r + 18);
}

function beacon(ctx, b, now) {
  const g = ctx.createRadialGradient(b.x, b.y, 4, b.x, b.y, b.r * 2.4);
  g.addColorStop(0, 'rgba(255,215,94,0.85)');
  g.addColorStop(1, 'rgba(255,215,94,0)');
  ctx.globalAlpha = 0.55 + 0.2 * Math.sin(now * 2);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(b.x, b.y, b.r * 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.save();
  ctx.translate(b.x, b.y);
  ctx.fillStyle = GOLD;
  ctx.beginPath();
  ctx.moveTo(0, -b.r);
  ctx.lineTo(10, 10);
  ctx.lineTo(-10, 10);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, 0, b.r * 0.7, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
  ctx.fillStyle = INK;
  ctx.font = '600 12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(b.name, b.x, b.y + b.r + 18);
}

function gate(ctx, gate, now) {
  ctx.save();
  ctx.translate(gate.x, gate.y);
  if (gate.online) {
    const swirl = ctx.createRadialGradient(0, 0, 4, 0, 0, gate.r);
    swirl.addColorStop(0, 'rgba(127,224,210,0.9)');
    swirl.addColorStop(0.7, 'rgba(60,120,200,0.5)');
    swirl.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = swirl;
    ctx.beginPath();
    ctx.arc(0, 0, gate.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = CYAN;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(0, 0, gate.r, now * 0.8, now * 0.8 + Math.PI * 1.5);
    ctx.stroke();
  } else {
    ctx.strokeStyle = 'rgba(159,176,208,0.5)';
    ctx.lineWidth = 4;
    ctx.setLineDash([10, 8]);
    ctx.beginPath();
    ctx.arc(0, 0, gate.r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.restore();
  ctx.fillStyle = gate.online ? CYAN : MUTED;
  ctx.font = '600 12px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(gate.online ? 'Jump Gate — ONLINE' : 'Jump Gate — dormant', gate.x, gate.y + gate.r + 18);
}

function shipShape(ctx, ship, now) {
  ctx.save();
  ctx.translate(ship.x, ship.y);
  ctx.rotate(ship.angle);
  if (ship.thrusting) {
    const flick = 16 + 6 * Math.sin(now * 40) + 4 * Math.sin(now * 97);
    const fg = ctx.createLinearGradient(-12, 0, -12 - flick, 0);
    fg.addColorStop(0, 'rgba(255,220,120,0.95)');
    fg.addColorStop(1, 'rgba(255,90,40,0)');
    ctx.fillStyle = fg;
    ctx.beginPath();
    ctx.moveTo(-10, 5);
    ctx.lineTo(-12 - flick, 0);
    ctx.lineTo(-10, -5);
    ctx.closePath();
    ctx.fill();
  }
  const bg = ctx.createLinearGradient(-14, 0, 18, 0);
  bg.addColorStop(0, '#8a97b8');
  bg.addColorStop(0.6, '#e8eefc');
  bg.addColorStop(1, GOLD);
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.moveTo(20, 0);
  ctx.lineTo(-12, 11);
  ctx.lineTo(-6, 0);
  ctx.lineTo(-12, -11);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#0a1230';
  ctx.beginPath();
  ctx.arc(6, 0, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  if (ship.hitCooldown > 0.9) {
    ctx.strokeStyle = 'rgba(255,80,80,0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(ship.x, ship.y, 26, 0, Math.PI * 2);
    ctx.stroke();
  }
}

/** Paint one frame. `screen` is title | play | map | paused | over | complete. */
export function createRenderer(canvas) {
  canvas.width = VIEW_WIDTH;
  canvas.height = VIEW_HEIGHT;
  const ctx = canvas.getContext('2d');

  function drawHud(world, state, ship, screen, now) {
    // Top bar.
    ctx.fillStyle = PANEL;
    rr(ctx, 12, 10, VIEW_WIDTH - 24, 40, 8);
    ctx.fill();
    ctx.strokeStyle = EDGE;
    ctx.stroke();
    ctx.fillStyle = GOLD;
    ctx.font = '700 17px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('STARWARD', 26, 31);
    ctx.fillStyle = MUTED;
    ctx.font = '500 12px system-ui, sans-serif';
    ctx.fillText('Survey of the Veyr Reach  ·  Skiff Kestrel', 140, 31);
    const mins = Math.floor(state.elapsed / 60);
    const secs = Math.floor(state.elapsed % 60);
    ctx.fillStyle = INK;
    ctx.font = '600 13px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(`SOL ${state.sol}   ${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}   SCORE ${finalScore(state)}`, VIEW_WIDTH - 26, 31);

    // Left resource panel.
    ctx.fillStyle = PANEL;
    rr(ctx, 12, 60, 236, 148, 8);
    ctx.fill();
    ctx.strokeStyle = EDGE;
    ctx.stroke();
    ctx.textAlign = 'left';
    ctx.fillStyle = MUTED;
    ctx.font = '600 11px system-ui, sans-serif';
    ctx.fillText('SHIP SYSTEMS', 24, 78);
    bar(ctx, 24, 88, 212, 18, state.fuel / 100, state.fuel < 25 ? '#ff6a5c' : '#ffb84d', 'FUEL', `${Math.ceil(state.fuel)}`);
    bar(ctx, 24, 114, 212, 18, state.hull / 100, state.hull < 30 ? '#ff6a5c' : '#7fe0d2', 'HULL', `${Math.ceil(state.hull)}`);
    ctx.fillStyle = INK;
    ctx.font = '600 13px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(`DATA  ${state.data}`, 24, 152);
    ctx.fillText(`SALVAGE  ${state.salvage}`, 24, 172);
    ctx.fillStyle = state.discoveredCount >= SITES_TO_COMPLETE ? CYAN : GOLD;
    ctx.font = '700 13px system-ui, sans-serif';
    ctx.fillText(`SURVEYED  ${state.discoveredCount}/${SITES_TO_COMPLETE}`, 24, 194);

    // Right discovery log.
    ctx.fillStyle = PANEL;
    rr(ctx, VIEW_WIDTH - 312, 60, 300, 252, 8);
    ctx.fill();
    ctx.strokeStyle = EDGE;
    ctx.stroke();
    ctx.fillStyle = MUTED;
    ctx.font = '600 11px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('DISCOVERY LOG', VIEW_WIDTH - 300, 78);
    ctx.font = '500 12px system-ui, sans-serif';
    let ly = 100;
    const entries = state.log.slice(0, 7);
    if (entries.length === 0) {
      ctx.fillStyle = MUTED;
      ctx.fillText('Nothing charted yet.', VIEW_WIDTH - 300, ly);
      ctx.fillText('Fly close to a world,', VIEW_WIDTH - 300, ly + 18);
      ctx.fillText('or press E to scan.', VIEW_WIDTH - 300, ly + 36);
    }
    for (const entry of entries) {
      ctx.fillStyle = entry.kind === 'discovery' ? GOLD : entry.kind === 'signal' ? CYAN : INK;
      const lines = wrapText(ctx, `Sol ${entry.sol} — ${entry.text}`, 276);
      for (const line of lines.slice(0, 2)) {
        ctx.fillText(line, VIEW_WIDTH - 300, ly);
        ly += 16;
      }
      ly += 4;
      if (ly > 300) break;
    }

    // Minimap.
    const mw = 200;
    const mh = 130;
    const mx = 12;
    const my = VIEW_HEIGHT - mh - 12;
    const sx = mw / world.width;
    const sy = mh / world.height;
    ctx.fillStyle = PANEL;
    rr(ctx, mx, my, mw, mh, 8);
    ctx.fill();
    ctx.strokeStyle = EDGE;
    ctx.stroke();
    ctx.save();
    ctx.beginPath();
    rr(ctx, mx, my, mw, mh, 8);
    ctx.clip();
    for (const site of world.sites) {
      if (!site.revealed) continue;
      ctx.fillStyle = site.kind === 'station' ? '#e8c85a' : site.discovered ? CYAN : GOLD;
      ctx.beginPath();
      ctx.arc(mx + site.x * sx, my + site.y * sy, site.kind === 'planet' ? 3.5 : 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    if (world.gate.online) {
      ctx.fillStyle = CYAN;
      ctx.beginPath();
      ctx.arc(mx + world.gate.x * sx, my + world.gate.y * sy, 3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(mx + ship.x * sx, my + ship.y * sy - 5);
    ctx.lineTo(mx + ship.x * sx + 4, my + ship.y * sy + 4);
    ctx.lineTo(mx + ship.x * sx - 4, my + ship.y * sy + 4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = MUTED;
    ctx.font = '600 10px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('CHART', mx + 6, my + 12);

    // Bottom hint.
    ctx.fillStyle = 'rgba(8,16,38,0.7)';
    const hint = 'WASD / arrows thrust · E scan · Click to autopilot · M star map · P pause · U mute';
    ctx.font = '500 12px system-ui, sans-serif';
    const hw = ctx.measureText(hint).width + 20;
    rr(ctx, (VIEW_WIDTH - hw) / 2, VIEW_HEIGHT - 30, hw, 20, 10);
    ctx.fill();
    ctx.fillStyle = MUTED;
    ctx.textAlign = 'center';
    ctx.fillText(hint, VIEW_WIDTH / 2, VIEW_HEIGHT - 19);

    // Scan cooldown pip.
    if (state.scanCooldown > 0) {
      ctx.fillStyle = MUTED;
      ctx.font = '600 11px system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`SCANNER RECHARGING ${state.scanCooldown.toFixed(1)}s`, 24, 228);
    } else {
      ctx.fillStyle = CYAN;
      ctx.font = '600 11px system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('SCANNER READY — press E', 24, 228);
    }

    // Stranded warning.
    if (state.fuel <= 0 && screen === 'play') {
      ctx.fillStyle = '#ff6a5c';
      ctx.font = '700 16px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('OUT OF FUEL — DRIFTING', VIEW_WIDTH / 2, 92);
      ctx.fillStyle = MUTED;
      ctx.font = '500 13px system-ui, sans-serif';
      ctx.fillText('Reach a station or a skimmable world before the drift stops you.', VIEW_WIDTH / 2, 114);
    }

    // Discovery banner.
    if (state.banner && state.elapsed < state.banner.until) {
      const fade = Math.min(1, (state.banner.until - state.elapsed) / 0.8);
      ctx.globalAlpha = fade;
      ctx.fillStyle = 'rgba(8,16,38,0.85)';
      const bw = 620;
      rr(ctx, (VIEW_WIDTH - bw) / 2, 150, bw, 80, 10);
      ctx.fill();
      ctx.strokeStyle = GOLD;
      ctx.stroke();
      ctx.fillStyle = GOLD;
      ctx.font = '700 22px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(state.banner.title, VIEW_WIDTH / 2, 178);
      ctx.fillStyle = INK;
      ctx.font = '500 13px system-ui, sans-serif';
      const subLines = wrapText(ctx, state.banner.sub, bw - 40);
      ctx.fillText(subLines[0] || '', VIEW_WIDTH / 2, 202);
      if (subLines[1]) ctx.fillText(subLines[1], VIEW_WIDTH / 2, 220);
      ctx.globalAlpha = 1;
    }
  }

  function drawMapOverlay(world, state, ship) {
    ctx.fillStyle = 'rgba(4,8,20,0.94)';
    ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
    ctx.fillStyle = INK;
    ctx.font = '700 22px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('STAR MAP — THE VEYR REACH', VIEW_WIDTH / 2, 48);
    ctx.fillStyle = MUTED;
    ctx.font = '500 13px system-ui, sans-serif';
    ctx.fillText('Gold: uncharted   ·   Teal: surveyed   ·   White: Kestrel   ·   M or Esc to close', VIEW_WIDTH / 2, 72);
    const mapW = 1020;
    const mapH = 640;
    const ox = (VIEW_WIDTH - mapW) / 2;
    const oy = 92;
    const sx = mapW / world.width;
    const sy = mapH / world.height;
    ctx.strokeStyle = EDGE;
    ctx.strokeRect(ox, oy, mapW, mapH);
    for (const neb of world.nebulae) {
      const g = ctx.createRadialGradient(ox + neb.x * sx, oy + neb.y * sy, 4, ox + neb.x * sx, oy + neb.y * sy, neb.r * sx);
      g.addColorStop(0, `rgba(${neb.color},0.35)`);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(ox, oy, mapW, mapH);
    }
    for (const site of world.sites) {
      const x = ox + site.x * sx;
      const y = oy + site.y * sy;
      if (!site.revealed) continue;
      ctx.fillStyle = site.kind === 'station' ? '#e8c85a' : site.discovered ? CYAN : GOLD;
      ctx.beginPath();
      ctx.arc(x, y, site.kind === 'planet' ? 7 : 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = INK;
      ctx.font = '600 12px system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(`${site.name}${site.discovered ? ' ✓' : ''}`, x + 10, y + 4);
    }
    ctx.fillStyle = CYAN;
    ctx.beginPath();
    ctx.arc(ox + world.gate.x * sx, oy + world.gate.y * sy, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = CYAN;
    ctx.font = '600 12px system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(world.gate.online ? 'Jump Gate — online' : 'Jump Gate — dormant', ox + world.gate.x * sx + 10, oy + world.gate.y * sy + 4);
    ctx.fillStyle = '#ffffff';
    const sxp = ox + ship.x * sx;
    const syp = oy + ship.y * sy;
    ctx.beginPath();
    ctx.moveTo(sxp, syp - 8);
    ctx.lineTo(sxp + 6, syp + 6);
    ctx.lineTo(sxp - 6, syp + 6);
    ctx.closePath();
    ctx.fill();
  }

  function drawCenterPanel(title, titleColor, lines, foot, height = 470) {
    ctx.fillStyle = 'rgba(4,8,20,0.72)';
    ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
    ctx.fillStyle = PANEL;
    rr(ctx, 290, 150, 700, height, 12);
    ctx.fill();
    ctx.strokeStyle = EDGE;
    ctx.stroke();
    ctx.fillStyle = titleColor;
    ctx.font = '700 34px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, VIEW_WIDTH / 2, 215);
    ctx.fillStyle = INK;
    ctx.font = '500 15px system-ui, sans-serif';
    let y = 260;
    for (const line of lines) {
      for (const part of wrapText(ctx, line, 620)) {
        ctx.fillText(part, VIEW_WIDTH / 2, y);
        y += 24;
      }
      y += 8;
    }
    ctx.fillStyle = GOLD;
    ctx.font = '700 15px system-ui, sans-serif';
    ctx.fillText(foot, VIEW_WIDTH / 2, 150 + height - 35);
  }

  function draw(world, state, ship, screen, camera, now) {
    // Deep space.
    const bg = ctx.createLinearGradient(0, 0, 0, VIEW_HEIGHT);
    bg.addColorStop(0, '#070d24');
    bg.addColorStop(1, '#04060f');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);

    // Starfield with parallax, in screen space (its coordinates are computed
    // against the view, so it must be painted before the world transform —
    // inside it, the camera translation would shift the stars a second time).
    for (const star of world.stars) {
      const f = [0.25, 0.5, 0.8][star.layer];
      const sx = mod(star.x - camera.x * f + VIEW_WIDTH / 2, VIEW_WIDTH + 40) - 20;
      const sy = mod(star.y - camera.y * f + VIEW_HEIGHT / 2, VIEW_HEIGHT + 40) - 20;
      const tw = 0.55 + 0.45 * Math.sin(now * 1.5 + star.twinkle);
      ctx.globalAlpha = tw * (0.5 + star.layer * 0.2);
      ctx.fillStyle = '#dfe8ff';
      ctx.beginPath();
      ctx.arc(sx, sy, star.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    ctx.save();
    ctx.translate(-camera.x + VIEW_WIDTH / 2, -camera.y + VIEW_HEIGHT / 2);

    // Nebulae, in world space.
    for (const neb of world.nebulae) {
      const g = ctx.createRadialGradient(neb.x, neb.y, 10, neb.x, neb.y, neb.r);
      g.addColorStop(0, `rgba(${neb.color},0.28)`);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(neb.x, neb.y, neb.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Asteroid field boundaries.
    ctx.strokeStyle = 'rgba(159,176,208,0.18)';
    ctx.setLineDash([4, 10]);
    for (const field of ASTEROID_FIELDS) {
      ctx.beginPath();
      ctx.arc(field.x, field.y, field.r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    gate(ctx, world.gate, now);
    for (const p of world.planets) planet(ctx, p, now);
    for (const s of world.stations) station(ctx, s, now);
    derelict(ctx, world.derelict, now);
    for (const a of world.anomalies) if (a.revealed) anomaly(ctx, a, now);
    if (world.beacon.revealed) beacon(ctx, world.beacon, now);

    // Scan pulse.
    if (state.scan) {
      ctx.strokeStyle = `rgba(127,224,210,${Math.max(0, 1 - state.scan.r / SCAN.range)})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(state.scan.x, state.scan.y, state.scan.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(127,224,210,0.25)';
      ctx.beginPath();
      ctx.arc(state.scan.x, state.scan.y, state.scan.r * 0.85, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Asteroids.
    for (const a of world.asteroids) {
      ctx.save();
      ctx.translate(a.x, a.y);
      ctx.rotate(a.rot);
      ctx.fillStyle = `rgb(${Math.floor(120 * a.shade + 40)},${Math.floor(115 * a.shade + 38)},${Math.floor(120 * a.shade + 42)})`;
      ctx.beginPath();
      for (let i = 0; i < 7; i++) {
        const ang = (i / 7) * Math.PI * 2;
        const rad = a.r * (0.8 + 0.2 * Math.sin(i * 2.7 + a.rot));
        if (i === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
        else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
      }
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Autopilot target.
    if (ship.autopilot) {
      ctx.strokeStyle = CYAN;
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(ship.x, ship.y);
      ctx.lineTo(ship.autopilot.x, ship.autopilot.y);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.arc(ship.autopilot.x, ship.autopilot.y, 10, 0, Math.PI * 2);
      ctx.stroke();
    }

    shipShape(ctx, ship, now);
    ctx.restore();

    // Screens and HUD, in screen space.
    if (screen === 'title') {
      drawHud(world, state, ship, screen, now);
      drawCenterPanel('STARWARD', GOLD, [
        'Survey of the Veyr Reach',
        '',
        BRIEF,
        '',
        'WASD / arrows — thrust    ·    E — scan for hidden signals',
        'Click — autopilot to a point    ·    M — star map    ·    P — pause',
        'Dock at a waystation to refuel and repair. Skim Mirelle or Ilya for fuel.',
        'Chart all 12 sites to complete the survey. The beacon wakes the jump gate.',
      ], 'PRESS ENTER OR CLICK TO LAUNCH');
      return;
    }
    drawHud(world, state, ship, screen, now);
    if (screen === 'map') drawMapOverlay(world, state, ship);
    if (screen === 'paused') {
      drawCenterPanel('PAUSED', INK, [
        'The Kestrel holds position. The Reach waits.',
        '',
        `Fuel ${Math.ceil(state.fuel)} · Hull ${Math.ceil(state.hull)} · Surveyed ${state.discoveredCount}/${SITES_TO_COMPLETE}`,
      ], 'PRESS P OR ENTER TO RESUME', 300);
    }
    if (screen === 'over') {
      drawCenterPanel('MISSION LOST', '#ff6a5c', [
        state.overReason || 'The Kestrel is silent.',
        '',
        `Surveyed ${state.discoveredCount}/${SITES_TO_COMPLETE} sites · Data ${state.data} · Salvage ${state.salvage}`,
        `Score ${finalScore(state)} · Sol ${state.sol}`,
        '',
        'The Reach keeps its secrets — this time.',
      ], 'PRESS ENTER TO FLY AGAIN', 360);
    }
    if (screen === 'complete') {
      const mins = Math.floor(state.elapsed / 60);
      const secs = Math.floor(state.elapsed % 60);
      drawCenterPanel('SURVEY COMPLETE', CYAN, [
        'All 12 sites of the Veyr Reach are charted.',
        'The beacon sings, the gate stands open, and the archive is full.',
        '',
        `Data ${state.data} · Salvage ${state.salvage} · Final score ${finalScore(state, true)}`,
        `Finished on Sol ${state.sol} in ${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')} · Fuel left ${Math.ceil(state.fuel)}`,
        '',
        'Pilot Marek, the Reach is yours.',
      ], 'PRESS ENTER TO SURVEY IT AGAIN', 380);
    }
  }

  return { draw };
}
