// Screen rendering for Brine & Bloom on a fixed 1280×480 stage, plus the
// layout rectangles main.js uses for mouse hit-testing.

import { RELICS, cardDef } from './cards.js';
import { intentLabel } from './enemies.js';
import { NODE_LABEL, availableNodes, hasRelic } from './state.js';
import { drawBackground, drawCreature, drawIcon, drawKeeper, rr } from './art.js';
import { drawCard, drawCardBack } from './render-cards.js';

export const W = 1280;
export const H = 480;

export const START_BTN = { x: 490, y: 356, w: 300, h: 58 };
export const RESTART_BTN = { x: 490, y: 372, w: 300, h: 56 };
export const END_TURN_BTN = { x: 1104, y: 398, w: 156, h: 54 };
export const SKIP_BTN = { x: 1086, y: 398, w: 150, h: 50 };
export const DECK_BTN = { x: 1082, y: 7, w: 118, h: 32 };
export const CONTINUE_BTN = { x: 515, y: 386, w: 250, h: 52 };

export function enemyPositions(combat) {
  const n = combat.enemies.length;
  const xs = n === 1 ? [905] : n === 2 ? [782, 1032] : [688, 892, 1096];
  return combat.enemies.map((foe, i) => ({
    x: xs[i], y: foe.boss ? 218 : 214,
    s: foe.boss ? 1.28 : foe.elite ? 1.02 : n === 3 ? 0.8 : 0.94,
  }));
}

export function handCardRects(count) {
  const w = 132, h = 182;
  const spacing = count <= 5 ? 142 : Math.min(142, 800 / count);
  const total = spacing * (count - 1) + w;
  const x0 = 648 - total / 2;
  return Array.from({ length: count }, (_, i) => ({
    x: x0 + i * spacing, y: H - h - 4 + Math.abs(i - (count - 1) / 2) * 4, w, h,
    angle: (i - (count - 1) / 2) * 0.022,
  }));
}

export function mapNodePos(node) {
  return { x: 104 + node.col * 153, y: 128 + (node.row + node.jitter) * 214, r: node.type === 'boss' ? 42 : 31 };
}

export function rewardCardRects() {
  return [0, 1, 2].map((i) => ({ x: 330 + i * 218, y: 128, w: 176, h: 240 }));
}

export function optionRects(count, y = 300) {
  const w = 340, gap = 28, total = count * w + (count - 1) * gap;
  return Array.from({ length: count }, (_, i) => ({ x: (W - total) / 2 + i * (w + gap), y, w, h: 92 }));
}

export function deckGridRects(count) {
  const cols = 8, w = 138, h = 190, gapX = 12, gapY = 12;
  const rows = Math.ceil(count / cols);
  const scale = rows > 2 ? 0.62 : rows > 1 ? 0.8 : 1;
  const cw = w * scale, ch = h * scale;
  const totalW = cols * cw + (cols - 1) * gapX;
  const x0 = (W - totalW) / 2, y0 = 84;
  return Array.from({ length: count }, (_, i) => ({
    x: x0 + (i % cols) * (cw + gapX), y: y0 + Math.floor(i / cols) * (ch + gapY), w: cw, h: ch,
  }));
}

function text(ctx, str, x, y, size, color = '#f3ead2', align = 'center', bold = false, italic = false) {
  ctx.fillStyle = color;
  ctx.font = `${italic ? 'italic ' : ''}${bold ? 'bold ' : ''}${size}px Georgia, serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function panel(ctx, x, y, w, h, alpha = 0.78) {
  ctx.fillStyle = `rgba(4,26,33,${alpha})`;
  rr(ctx, x, y, w, h, 16); ctx.fill();
  ctx.strokeStyle = 'rgba(255,217,138,0.55)'; ctx.lineWidth = 2;
  rr(ctx, x, y, w, h, 16); ctx.stroke();
}

export function drawButton(ctx, rect, label, opts = {}) {
  const hover = opts.hover;
  const g = ctx.createLinearGradient(0, rect.y, 0, rect.y + rect.h);
  if (opts.disabled) { g.addColorStop(0, '#5c665f'); g.addColorStop(1, '#3c443f'); }
  else if (opts.primary) { g.addColorStop(0, hover ? '#ffc95e' : '#f2a93b'); g.addColorStop(1, hover ? '#e08a1d' : '#c46f14'); }
  else { g.addColorStop(0, hover ? '#2a8a94' : '#1e6a72'); g.addColorStop(1, '#11444c'); }
  ctx.fillStyle = 'rgba(2,14,18,0.5)';
  rr(ctx, rect.x + 3, rect.y + 5, rect.w, rect.h, 14); ctx.fill();
  ctx.fillStyle = g;
  rr(ctx, rect.x, rect.y, rect.w, rect.h, 14); ctx.fill();
  ctx.strokeStyle = opts.primary ? '#ffe9a8' : 'rgba(255,217,138,0.7)';
  ctx.lineWidth = 2.4;
  rr(ctx, rect.x, rect.y, rect.w, rect.h, 14); ctx.stroke();
  text(ctx, label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1, opts.size || 21, opts.primary ? '#3a2606' : '#fff8e6', 'center', true);
}

function drawTopBar(ctx, run, ui) {
  ctx.fillStyle = 'rgba(3,20,27,0.82)';
  ctx.fillRect(0, 0, W, 46);
  ctx.fillStyle = 'rgba(255,217,138,0.5)';
  ctx.fillRect(0, 46, W, 2);
  text(ctx, '✿ BRINE & BLOOM', 18, 24, 19, '#ffd98a', 'left', true);
  // HP
  drawIcon(ctx, 'heart', 252, 23, 0.62, '#ff8fa3');
  const hpW = 168;
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  rr(ctx, 272, 14, hpW, 18, 8); ctx.fill();
  const frac = Math.max(0, run.hp / run.maxHp);
  const hg = ctx.createLinearGradient(272, 0, 272 + hpW, 0);
  hg.addColorStop(0, '#e84a5f'); hg.addColorStop(1, '#ff8fa3');
  ctx.fillStyle = hg;
  if (frac > 0) { rr(ctx, 272, 14, Math.max(16, hpW * frac), 18, 8); ctx.fill(); }
  text(ctx, `${run.hp} / ${run.maxHp}`, 272 + hpW / 2, 24, 14.5, '#ffffff', 'center', true);
  // gold + room
  drawIcon(ctx, 'gold', 478, 23, 0.66, '#ffd166');
  text(ctx, String(run.gold), 500, 24, 17, '#ffd166', 'left', true);
  const room = run.pos.col >= 0 ? `Room ${run.pos.col + 1} / 8` : 'The descent begins';
  text(ctx, room, 566, 24, 15.5, '#cfeee6', 'left');
  // relics
  run.relics.forEach((id, i) => {
    const x = 726 + i * 40;
    ctx.fillStyle = 'rgba(255,217,138,0.16)';
    ctx.beginPath(); ctx.arc(x, 23, 16, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,217,138,0.65)'; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.arc(x, 23, 16, 0, Math.PI * 2); ctx.stroke();
    drawIcon(ctx, RELICS[id].icon, x, 23, 0.58, '#ffd98a');
  });
  // deck button
  const hover = ui.hover?.kind === 'deck';
  ctx.fillStyle = hover ? 'rgba(42,138,148,0.95)' : 'rgba(20,72,80,0.95)';
  rr(ctx, DECK_BTN.x, DECK_BTN.y, DECK_BTN.w, DECK_BTN.h, 10); ctx.fill();
  ctx.strokeStyle = 'rgba(255,217,138,0.7)'; ctx.lineWidth = 2;
  rr(ctx, DECK_BTN.x, DECK_BTN.y, DECK_BTN.w, DECK_BTN.h, 10); ctx.stroke();
  drawIcon(ctx, 'deck', DECK_BTN.x + 24, 23, 0.55, '#ffd98a');
  text(ctx, `Deck ${run.deck.length}`, DECK_BTN.x + 72, 24, 16, '#fff8e6', 'center', true);
  text(ctx, ui.muted ? 'M sound off' : 'M sound', 1266, 24, 12.5, '#9fc6bd', 'right');
}

function statusChips(ctx, chips, cx, y) {
  if (!chips.length) return;
  ctx.font = 'bold 13px Georgia, serif';
  const widths = chips.map(([label]) => ctx.measureText(label).width + 20);
  let x = cx - widths.reduce((a, b) => a + b + 6, -6) / 2;
  chips.forEach(([label, color], i) => {
    ctx.fillStyle = 'rgba(3,20,27,0.85)';
    rr(ctx, x, y, widths[i], 22, 10); ctx.fill();
    ctx.strokeStyle = color; ctx.lineWidth = 1.6;
    rr(ctx, x, y, widths[i], 22, 10); ctx.stroke();
    text(ctx, label, x + widths[i] / 2, y + 12, 13, color, 'center', true);
    x += widths[i] + 6;
  });
}

function hpBar(ctx, cx, y, w, hp, maxHp, block) {
  ctx.fillStyle = 'rgba(3,20,27,0.85)';
  rr(ctx, cx - w / 2 - 3, y - 3, w + 6, 24, 9); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.15)';
  rr(ctx, cx - w / 2, y, w, 18, 7); ctx.fill();
  const frac = Math.max(0, hp / maxHp);
  const g = ctx.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0);
  g.addColorStop(0, '#d63d4e'); g.addColorStop(1, '#ff7d8f');
  ctx.fillStyle = g;
  if (frac > 0) { rr(ctx, cx - w / 2, y, Math.max(14, w * frac), 18, 7); ctx.fill(); }
  text(ctx, `${Math.max(0, hp)} / ${maxHp}`, cx, y + 10, 14, '#ffffff', 'center', true);
  if (block > 0) {
    const bx = cx - w / 2 - 22;
    ctx.fillStyle = '#3d7ea6';
    ctx.beginPath(); ctx.arc(bx, y + 9, 17, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#bfe6ff'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.arc(bx, y + 9, 17, 0, Math.PI * 2); ctx.stroke();
    drawIcon(ctx, 'shield', bx, y + 4, 0.42, '#eaf7ff');
    text(ctx, String(block), bx, y + 20, 12.5, '#ffffff', 'center', true);
  }
}

export function drawTitle(ctx, run, ui) {
  drawBackground(ctx, W, H, ui.t, 'map');
  drawKeeper(ctx, 196, 268, 1.35, ui.t);
  drawCreature(ctx, 'crab', 1052, 300, 1.05, ui.t, 1);
  drawCreature(ctx, 'jelly', 1168, 168, 0.85, ui.t, 3);
  drawCreature(ctx, 'eel', 1128, 398, 0.68, ui.t, 5);
  text(ctx, 'BRINE & BLOOM', W / 2, 96, 76, '#ffd98a', 'center', true);
  text(ctx, 'a roguelike deckbuilder in the drowned conservatory', W / 2, 146, 21, '#cfeee6', 'center', false, true);
  panel(ctx, 356, 186, 568, 138);
  const lines = [
    'Grow a deck of thorns, tides and lantern-light.',
    'Read each foe’s intent, spend your Energy wisely,',
    'choose your road through 8 rooms — and face',
    'The Drowned Gardener who tends the deep.',
  ];
  lines.forEach((line, i) => text(ctx, line, W / 2, 216 + i * 27, 18.5, '#f3ead2'));
  drawButton(ctx, START_BTN, '▶  Begin the Descent', { primary: true, hover: ui.hover?.kind === 'start', size: 23 });
  text(ctx, 'Mouse or keys 1–9 play cards · E ends turn · D views deck · R restarts', W / 2, 442, 15, '#9fc6bd');
}

const NODE_STYLE = {
  battle: { icon: 'sword', color: '#e8704a' },
  elite: { icon: 'skull', color: '#c39bff' },
  rest: { icon: 'camp', color: '#57c47e' },
  treasure: { icon: 'chest', color: '#ffd166' },
  event: { icon: 'mystery', color: '#7fd4ff' },
  boss: { icon: 'crown', color: '#ff8fa3' },
};

export function drawMap(ctx, run, ui) {
  drawBackground(ctx, W, H, ui.t, 'map');
  drawTopBar(ctx, run, ui);
  text(ctx, 'Choose your next room', W / 2, 74, 30, '#ffd98a', 'center', true);
  if (run.message) text(ctx, run.message, W / 2, 452, 16.5, '#cfeee6', 'center', false, true);
  const available = new Set(availableNodes(run).map((n) => `${n.col}:${n.idx}`));
  // paths
  for (const col of run.map) {
    for (const node of col) {
      const from = mapNodePos(node);
      for (const nextIdx of node.next) {
        const to = mapNodePos(run.map[node.col + 1][nextIdx]);
        const isAvail = node.col === run.pos.col && node.idx === run.pos.idx && available.has(`${node.col + 1}:${nextIdx}`);
        const walked = node.done && run.map[node.col + 1][nextIdx].done;
        ctx.strokeStyle = isAvail ? 'rgba(255,209,102,0.95)' : walked ? 'rgba(140,240,210,0.75)' : 'rgba(160,210,205,0.34)';
        ctx.lineWidth = isAvail ? 4.4 : 2.6;
        ctx.setLineDash(isAvail || walked ? [] : [7, 8]);
        ctx.beginPath();
        ctx.moveTo(from.x + from.r * 0.7, from.y);
        ctx.bezierCurveTo(from.x + 76, from.y, to.x - 76, to.y, to.x - to.r * 0.7, to.y);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }
  }
  // start marker
  if (run.pos.col < 0) {
    drawKeeper(ctx, 44, 252, 0.52, ui.t);
    text(ctx, 'YOU', 44, 316, 13, '#ffd98a', 'center', true);
  }
  for (const col of run.map) {
    for (const node of col) {
      const { x, y, r } = mapNodePos(node);
      const style = NODE_STYLE[node.type];
      const isAvail = available.has(`${node.col}:${node.idx}`);
      const isHere = run.pos.col === node.col && run.pos.idx === node.idx;
      const hover = ui.hover?.kind === 'node' && ui.hover.col === node.col && ui.hover.idx === node.idx;
      if (isAvail) {
        const pulse = 1 + Math.sin(ui.t * 0.006) * 0.09;
        ctx.fillStyle = 'rgba(255,209,102,0.28)';
        ctx.beginPath(); ctx.arc(x, y, r * 1.42 * pulse, 0, Math.PI * 2); ctx.fill();
      }
      const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.35, 4, x, y, r);
      g.addColorStop(0, node.done && !isHere ? '#3d5a5e' : '#17525e');
      g.addColorStop(1, node.done && !isHere ? '#22393d' : '#0a2e38');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x, y, r * (hover && isAvail ? 1.13 : 1), 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = isHere ? '#8ff0d2' : isAvail ? '#ffd166' : style.color;
      ctx.lineWidth = isAvail || isHere ? 4 : 2.6;
      ctx.beginPath(); ctx.arc(x, y, r * (hover && isAvail ? 1.13 : 1), 0, Math.PI * 2); ctx.stroke();
      drawIcon(ctx, style.icon, x, y - 2, (r / 31) * 0.92, node.done && !isHere ? '#8aa8a2' : style.color);
      if (node.done && !isHere) text(ctx, '✓', x + r * 0.72, y - r * 0.72, 19, '#8ff0d2', 'center', true);
      if (isHere) text(ctx, '▼ YOU', x, y - r - 16, 14.5, '#8ff0d2', 'center', true);
      text(ctx, NODE_LABEL[node.type], x, y + r + 15, node.type === 'boss' ? 16 : 14,
        isAvail ? '#ffd98a' : '#b9d8d2', 'center', true);
    }
  }
  // legend
  ctx.fillStyle = 'rgba(3,20,27,0.62)';
  rr(ctx, 62, 404, 1156, 40, 12); ctx.fill();
  const legend = [['sword', 'Battle: win a card'], ['skull', 'Elite: win a relic'], ['camp', 'Rest: heal / upgrade'],
    ['chest', 'Treasure: relic + gold'], ['mystery', 'Mystery event'], ['crown', 'Boss: end the run']];
  legend.forEach(([icon, label], i) => {
    const x = 108 + i * 196;
    drawIcon(ctx, icon, x, 424, 0.55, '#ffd98a');
    text(ctx, label, x + 20, 425, 13.5, '#cfeee6', 'left');
  });
}

export function drawCombat(ctx, run, ui) {
  const c = run.combat;
  drawBackground(ctx, W, H, ui.t, c.type === 'boss' ? 'boss' : 'deep');
  drawTopBar(ctx, run, ui);
  const positions = enemyPositions(c);
  const targeted = ui.selected >= 0;

  // keeper
  const hurt = ui.hurt.player || 0;
  ctx.fillStyle = 'rgba(2,16,20,0.45)';
  ctx.beginPath(); ctx.ellipse(208, 302, 86, 14, 0, 0, Math.PI * 2); ctx.fill();
  drawKeeper(ctx, 208, 212, 1.02, ui.t, hurt);
  text(ctx, 'The Lantern Keeper', 208, 104, 16, '#ffd98a', 'center', true);
  hpBar(ctx, 208, 262, 168, run.hp, run.maxHp, c.playerBlock);
  const pChips = [];
  if (c.strength) pChips.push([`✿ Bloom ${c.strength}`, '#8ff0a8']);
  if (c.thorns) pChips.push([`♠ Thorns ${c.thorns}`, '#ffd166']);
  if (c.weak) pChips.push([`Weak ${c.weak}`, '#c39bff']);
  if (c.vuln) pChips.push([`Cracked ${c.vuln}`, '#ff8fa3']);
  statusChips(ctx, pChips, 208, 234);

  // foes
  c.enemies.forEach((foe, i) => {
    const pos = positions[i];
    if (foe.hp <= 0) {
      ctx.save(); ctx.globalAlpha = 0.28;
      drawCreature(ctx, foe.kind, pos.x, pos.y + 34, pos.s * 0.9, ui.t, i);
      ctx.restore();
      text(ctx, '✦ defeated', pos.x, pos.y + 96, 15, '#9fc6bd', 'center', true);
      return;
    }
    ctx.fillStyle = 'rgba(2,16,20,0.45)';
    ctx.beginPath(); ctx.ellipse(pos.x, 302, 84 * pos.s, 13, 0, 0, Math.PI * 2); ctx.fill();
    if (targeted) {
      ctx.strokeStyle = `rgba(255,110,90,${0.65 + Math.sin(ui.t * 0.01) * 0.3})`;
      ctx.lineWidth = 3.4;
      ctx.setLineDash([9, 7]);
      ctx.beginPath(); ctx.arc(pos.x, pos.y, 96 * pos.s, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
    }
    drawCreature(ctx, foe.kind, pos.x, pos.y, pos.s, ui.t, i * 1.7 + 1, ui.hurt[i] || 0);
    text(ctx, foe.name, pos.x, pos.y - 118 * pos.s, foe.boss ? 20 : 16.5, foe.boss ? '#ff8fa3' : '#f3ead2', 'center', true);
    // intent bubble
    const label = intentLabel(foe.intent, foe);
    ctx.font = 'bold 17px Georgia, serif';
    const bw = ctx.measureText(label).width + 30;
    const bx = pos.x - bw / 2, by = pos.y - 108 * pos.s;
    ctx.fillStyle = foe.intent?.kind === 'attack' ? 'rgba(120,26,20,0.92)' : 'rgba(20,52,80,0.92)';
    rr(ctx, bx, by, bw, 30, 14); ctx.fill();
    ctx.strokeStyle = foe.intent?.kind === 'attack' ? '#ff9d8a' : '#9fd4ff'; ctx.lineWidth = 2.2;
    rr(ctx, bx, by, bw, 30, 14); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(pos.x - 8, by + 29); ctx.lineTo(pos.x + 8, by + 29); ctx.lineTo(pos.x, by + 40); ctx.closePath();
    ctx.fillStyle = foe.intent?.kind === 'attack' ? 'rgba(120,26,20,0.92)' : 'rgba(20,52,80,0.92)'; ctx.fill();
    text(ctx, label, pos.x, by + 16, 17, '#ffffff', 'center', true);
    hpBar(ctx, pos.x, 262, foe.boss ? 210 : 168, foe.hp, foe.maxHp, foe.block);
    const chips = [];
    if (foe.poison) chips.push([`☠ Brine ${foe.poison}`, '#9fe870']);
    if (foe.vuln) chips.push([`Cracked ${foe.vuln}`, '#ff8fa3']);
    if (foe.weak) chips.push([`Weak ${foe.weak}`, '#c39bff']);
    if (foe.strength) chips.push([`✿ Bloom ${foe.strength}`, '#8ff0a8']);
    statusChips(ctx, chips, pos.x, 234);
  });

  // turn banner / hint
  const banner = c.type === 'elite' ? `☠ ELITE FOE · Turn ${c.turn} ☠` : `Turn ${c.turn}`;
  text(ctx, banner, 648, 68, 17, c.type === 'battle' ? '#9fc6bd' : '#ffd166', 'center', true);
  if (targeted) {
    const def = cardDef(c.hand[ui.selected]);
    text(ctx, `${def.name}: click a foe to strike · right-click / Esc to cancel`, 648, 92, 16, '#ffb199', 'center', true);
  }

  // draw pile, energy orb, discard, end turn
  drawCardBack(ctx, 30, 374, 58, 80, c.drawPile.length, 'DRAW');
  const ex = 150, ey = 416;
  const eg = ctx.createRadialGradient(ex - 12, ey - 14, 4, ex, ey, 46);
  eg.addColorStop(0, '#ffeeb0'); eg.addColorStop(0.55, '#f2a93b'); eg.addColorStop(1, '#b25f10');
  ctx.fillStyle = 'rgba(2,14,18,0.5)';
  ctx.beginPath(); ctx.arc(ex + 3, ey + 5, 44, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = eg;
  ctx.beginPath(); ctx.arc(ex, ey, 44, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#ffe9a8'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(ex, ey, 44, 0, Math.PI * 2); ctx.stroke();
  const energyTotal = Math.max(c.maxEnergy, c.energy);
  for (let i = 0; i < energyTotal; i++) {
    ctx.fillStyle = i < c.energy ? '#fff8e6' : 'rgba(90,55,10,0.55)';
    ctx.beginPath(); ctx.arc(ex - (energyTotal - 1) * 11 + i * 22, ey - 24, 6.4, 0, Math.PI * 2); ctx.fill();
  }
  text(ctx, `${c.energy}/${energyTotal}`, ex, ey + 8, 27, '#3a2606', 'center', true);
  text(ctx, 'ENERGY', ex, ey + 30, 12, '#5c3d0d', 'center', true);
  drawCardBack(ctx, 1192, 300, 58, 80, c.discard.length, 'DISCARD');
  drawButton(ctx, END_TURN_BTN, 'End Turn ⏎', { primary: true, hover: ui.hover?.kind === 'endturn', size: 20 });

  // hand
  const rects = handCardRects(c.hand.length);
  const order = c.hand.map((_, i) => i).sort((a, b) => (a === ui.hover?.index ? 1 : 0) - (b === ui.hover?.index ? 1 : 0));
  for (const i of order) {
    const inst = c.hand[i];
    const def = cardDef(inst);
    const r = { ...rects[i] };
    if (ui.hover?.kind === 'card' && ui.hover.index === i) r.y -= 30;
    if (ui.selected === i) r.y -= 42;
    drawCard(ctx, r.x, r.y, r.w, r.h, inst, {
      angle: ui.selected === i || (ui.hover?.kind === 'card' && ui.hover.index === i) ? 0 : r.angle,
      selected: ui.selected === i,
      affordable: def.cost <= c.energy,
    });
    text(ctx, String(i + 1), r.x + r.w - 13, r.y + 15, 13, 'rgba(60,40,10,0.75)', 'center', true);
  }
  if (!c.hand.length) text(ctx, 'Your hand is empty — End Turn.', 648, 392, 19, '#cfeee6', 'center', false, true);

  drawFloaters(ctx, ui);
}

function drawFloaters(ctx, ui) {
  for (const f of ui.floaters) {
    const age = (ui.t - f.born) / 1000;
    if (age > 1.25) continue;
    ctx.save();
    ctx.globalAlpha = Math.max(0, 1 - age / 1.25);
    text(ctx, f.text, f.x, f.y - age * 56, f.size || 30, f.color, 'center', true);
    ctx.restore();
  }
}

export function drawReward(ctx, run, ui) {
  drawBackground(ctx, W, H, ui.t, 'map');
  drawTopBar(ctx, run, ui);
  text(ctx, 'Victory! Choose a card for your deck', W / 2, 82, 31, '#ffd98a', 'center', true);
  const reward = run.reward;
  let sub = `+${reward.gold} gold`;
  if (run.pendingRelic) sub += `  ·  Relic gained: ${RELICS[run.pendingRelic].name} — ${RELICS[run.pendingRelic].text}`;
  text(ctx, sub, W / 2, 112, 17, '#cfeee6');
  const rects = rewardCardRects();
  reward.choices.forEach((inst, i) => {
    const hover = ui.hover?.kind === 'reward' && ui.hover.index === i;
    const r = { ...rects[i], y: rects[i].y - (hover ? 14 : 0) };
    if (hover) {
      ctx.fillStyle = 'rgba(255,209,102,0.22)';
      rr(ctx, r.x - 10, r.y - 10, r.w + 20, r.h + 20, 20); ctx.fill();
    }
    drawCard(ctx, r.x, r.y, r.w, r.h, inst, { selected: hover });
    text(ctx, `press ${i + 1}`, r.x + r.w / 2, r.y + r.h + 20, 14, '#9fc6bd');
  });
  // current deck strip
  text(ctx, `Your deck: ${run.deck.length} cards`, 150, 150, 17, '#ffd98a', 'center', true);
  run.deck.slice(-9).forEach((inst, i) => {
    drawCard(ctx, 52 + i * 22, 172 + (i % 2) * 8, 86, 118, inst, { shadow: false });
  });
  drawButton(ctx, SKIP_BTN, 'Skip ▸', { hover: ui.hover?.kind === 'skip', size: 19 });
  text(ctx, 'Lean decks draw better.', 1161, 382, 13.5, '#9fc6bd');
}

function drawOption(ctx, rect, icon, title, lines, hover, disabled = false) {
  panel(ctx, rect.x, rect.y, rect.w, rect.h, hover && !disabled ? 0.92 : 0.78);
  if (hover && !disabled) { ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3.4; rr(ctx, rect.x, rect.y, rect.w, rect.h, 16); ctx.stroke(); }
  drawIcon(ctx, icon, rect.x + 44, rect.y + rect.h / 2, 1.15, disabled ? '#7d8f8a' : '#ffd98a');
  text(ctx, title, rect.x + 84, rect.y + 30, 20, disabled ? '#8aa8a2' : '#ffd98a', 'left', true);
  lines.forEach((line, i) => text(ctx, line, rect.x + 84, rect.y + 56 + i * 21, 15.5, disabled ? '#7d8f8a' : '#f3ead2', 'left'));
}

export function drawRest(ctx, run, ui) {
  drawBackground(ctx, W, H, ui.t, 'map');
  drawTopBar(ctx, run, ui);
  if (ui.restMode !== 'upgrade') drawKeeper(ctx, 196, 252, 1.15, ui.t);
  if (ui.restMode === 'upgrade') {
    text(ctx, 'Choose a card to bloom stronger', W / 2, 76, 29, '#ffd98a', 'center', true);
    const upgradable = run.deck.filter((card) => !card.upgraded);
    const rects = deckGridRects(upgradable.length);
    upgradable.forEach((inst, i) => {
      const hover = ui.hover?.kind === 'upgrade' && ui.hover.index === i;
      const r = { ...rects[i], y: rects[i].y - (hover ? 10 : 0) };
      drawCard(ctx, r.x, r.y, r.w, r.h, { ...inst, upgraded: true }, { selected: hover });
    });
    text(ctx, 'Esc to go back', W / 2, 456, 15, '#9fc6bd');
    return;
  }
  text(ctx, 'A quiet pool among the kelp', W / 2, 96, 33, '#ffd98a', 'center', true);
  text(ctx, 'Rest a while, keeper. The deep will wait.', W / 2, 132, 18, '#cfeee6', 'center', false, true);
  const rects = optionRects(2, 262);
  const healAmt = Math.floor(run.maxHp * 0.3);
  drawOption(ctx, rects[0], 'camp', 'Rest & Mend', [`Heal ${healAmt} HP (30% of max).`, `Now ${run.hp} / ${run.maxHp} HP.`], ui.hover?.kind === 'rest' && ui.hover.index === 0);
  drawOption(ctx, rects[1], 'sprout', 'Tend a Card', ['Upgrade one card in your deck', '— it blooms stronger forever.'], ui.hover?.kind === 'rest' && ui.hover.index === 1);
}

export function drawTreasure(ctx, run, ui) {
  drawBackground(ctx, W, H, ui.t, 'map');
  drawTopBar(ctx, run, ui);
  text(ctx, 'A sunken treasure chest!', W / 2, 100, 34, '#ffd98a', 'center', true);
  drawIcon(ctx, 'chest', W / 2, 196, 3.4, '#ffd166');
  if (run.message) text(ctx, run.message, W / 2, 282, 20, '#cfeee6');
  if (run.pendingRelic) {
    const relic = RELICS[run.pendingRelic];
    panel(ctx, 430, 306, 420, 62);
    drawIcon(ctx, relic.icon, 478, 337, 1.0, '#ffd98a');
    text(ctx, relic.name, 516, 326, 19, '#ffd98a', 'left', true);
    text(ctx, relic.text, 516, 350, 15, '#f3ead2', 'left');
  }
  drawButton(ctx, CONTINUE_BTN, 'Swim On ▸', { primary: true, hover: ui.hover?.kind === 'continue', size: 21 });
}

export function drawEvent(ctx, run, ui) {
  drawBackground(ctx, W, H, ui.t, 'map');
  drawTopBar(ctx, run, ui);
  drawCreature(ctx, 'jelly', 1088, 210, 1.0, ui.t, 2);
  text(ctx, 'The Tide-Priest’s Shrine', W / 2, 96, 33, '#ffd98a', 'center', true);
  text(ctx, 'A jellyfish priest drifts above an altar of pearls and thorns.', W / 2, 134, 18, '#cfeee6', 'center', false, true);
  text(ctx, '“Offer, little keeper. The deep always answers.”', W / 2, 164, 18, '#cfeee6', 'center', false, true);
  const rects = optionRects(3, 252);
  drawOption(ctx, rects[0], 'pearl', 'Offer 40 Gold', ['Heal 18 HP.', run.gold >= 40 ? `You hold ${run.gold} gold.` : `You hold only ${run.gold} gold.`],
    ui.hover?.kind === 'event' && ui.hover.index === 0, run.gold < 40);
  drawOption(ctx, rects[1], 'thorn', 'Pry the Thorns', ['Lose 8 HP, gain a random', 'RARE card for your deck.'], ui.hover?.kind === 'event' && ui.hover.index === 1);
  drawOption(ctx, rects[2], 'wave', 'Swim On', ['Leave the shrine', 'untouched.'], ui.hover?.kind === 'event' && ui.hover.index === 2);
}

export function drawEnd(ctx, run, ui, victory) {
  drawBackground(ctx, W, H, ui.t, victory ? 'map' : 'boss');
  if (victory) {
    drawKeeper(ctx, 300, 250, 1.3, ui.t);
    drawCreature(ctx, 'jelly', 980, 180, 0.9, ui.t, 4);
    drawCreature(ctx, 'eel', 1080, 320, 0.85, ui.t, 6);
    text(ctx, '✿ THE CONSERVATORY BLOOMS ✿', W / 2, 92, 44, '#ffd98a', 'center', true);
    text(ctx, 'The Drowned Gardener bows, and lets the light back in.', W / 2, 138, 20, '#cfeee6', 'center', false, true);
  } else {
    ctx.save(); ctx.globalAlpha = 0.75;
    drawKeeper(ctx, 300, 300, 1.15, ui.t);
    ctx.restore();
    drawCreature(ctx, 'gardener', 960, 238, 1.2, ui.t, 1);
    text(ctx, 'THE LANTERN GOES OUT', W / 2, 92, 46, '#ff8fa3', 'center', true);
    text(ctx, 'The deep keeps your deck… this time. Grow another.', W / 2, 138, 20, '#cfeee6', 'center', false, true);
  }
  panel(ctx, 440, 176, 400, 168);
  const s = run.stats;
  const rows = [
    ['Rooms explored', `${s.rooms} / 8`],
    ['Foes defeated', String(s.kills)],
    ['Cards in deck', String(run.deck.length)],
    ['Relics found', String(run.relics.length)],
    ['Gold gathered', String(s.goldEarned)],
    ['Turns fought', String(s.turns)],
  ];
  rows.forEach(([label, value], i) => {
    text(ctx, label, 478, 204 + i * 24, 17, '#cfeee6', 'left');
    text(ctx, value, 802, 204 + i * 24, 17, '#ffd98a', 'right', true);
  });
  drawButton(ctx, RESTART_BTN, victory ? '▶  New Descent (R)' : '▶  Try Again (R)', { primary: true, hover: ui.hover?.kind === 'restart', size: 22 });
}

export function drawDeckOverlay(ctx, run, ui) {
  ctx.fillStyle = 'rgba(2,14,20,0.88)';
  ctx.fillRect(0, 0, W, H);
  text(ctx, `Your Deck — ${run.deck.length} cards`, W / 2, 44, 28, '#ffd98a', 'center', true);
  const sorted = [...run.deck].sort((a, b) => cardDef(a).cost - cardDef(b).cost || cardDef(a).name.localeCompare(cardDef(b).name));
  const rects = deckGridRects(sorted.length);
  sorted.forEach((inst, i) => drawCard(ctx, rects[i].x, rects[i].y, rects[i].w, rects[i].h, inst, { shadow: false }));
  text(ctx, 'Click anywhere or press D / Esc to close', W / 2, 458, 15.5, '#9fc6bd');
}

export function drawRelicTip(ctx, run, ui) {
  if (!ui.relicTip) return;
  const relic = RELICS[ui.relicTip];
  panel(ctx, ui.mouse.x - 130, 54, 300, 58, 0.94);
  text(ctx, relic.name, ui.mouse.x - 112, 74, 16.5, '#ffd98a', 'left', true);
  text(ctx, relic.text, ui.mouse.x - 112, 96, 14, '#f3ead2', 'left');
}

export { hasRelic };
