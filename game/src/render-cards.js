// Card faces: the hand, the reward choices and the deck view all draw from here.

import { cardDef, cardText } from './cards.js';
import { drawIcon, rr } from './art.js';

const TYPE_STYLE = {
  Attack: { frame: '#8c2f22', head: '#c94f36', glow: '#ffb199' },
  Skill: { frame: '#14555c', head: '#1e7d84', glow: '#a8ecdf' },
  Power: { frame: '#4a2a72', head: '#6d42a8', glow: '#d9c2ff' },
};
const RARITY_EDGE = { starter: '#9db8b4', common: '#cfe3de', uncommon: '#7fd4ff', rare: '#ffd166' };

export function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) { lines.push(line); line = word; }
    else line = trial;
  }
  if (line) lines.push(line);
  return lines;
}

export function drawCard(ctx, x, y, w, h, inst, opts = {}) {
  const def = cardDef(inst);
  const style = TYPE_STYLE[def.type];
  const s = w / 138;
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  if (opts.angle) ctx.rotate(opts.angle);
  ctx.translate(-w / 2, -h / 2);
  if (opts.shadow !== false) {
    ctx.fillStyle = 'rgba(2,14,18,0.55)';
    rr(ctx, 4 * s, 7 * s, w, h, 13 * s); ctx.fill();
  }
  const body = ctx.createLinearGradient(0, 0, 0, h);
  body.addColorStop(0, '#fdf6df'); body.addColorStop(1, '#ecd9ac');
  ctx.fillStyle = body;
  rr(ctx, 0, 0, w, h, 13 * s); ctx.fill();
  ctx.lineWidth = (opts.selected ? 5 : 3.4) * s;
  ctx.strokeStyle = opts.selected ? '#ffd166' : RARITY_EDGE[def.rarity];
  rr(ctx, 1.6 * s, 1.6 * s, w - 3.2 * s, h - 3.2 * s, 12 * s); ctx.stroke();
  ctx.lineWidth = 2 * s;
  ctx.strokeStyle = style.frame;
  rr(ctx, 6 * s, 6 * s, w - 12 * s, h - 12 * s, 9 * s); ctx.stroke();

  // header band with the name
  ctx.fillStyle = style.head;
  rr(ctx, 6 * s, 6 * s, w - 12 * s, 30 * s, 8 * s); ctx.fill();
  ctx.fillRect(6 * s, 24 * s, w - 12 * s, 12 * s);
  ctx.fillStyle = '#fff8e6';
  ctx.font = `bold ${Math.max(11, 15.5 * s)}px Georgia, serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(def.name, w / 2 + 9 * s, 22 * s, w - 44 * s);

  // art window
  const ax = 12 * s, ay = 42 * s, aw = w - 24 * s, ah = 62 * s;
  const art = ctx.createLinearGradient(0, ay, 0, ay + ah);
  art.addColorStop(0, '#0d5a66'); art.addColorStop(1, '#07303e');
  ctx.fillStyle = art;
  rr(ctx, ax, ay, aw, ah, 8 * s); ctx.fill();
  ctx.save();
  rr(ctx, ax, ay, aw, ah, 8 * s); ctx.clip();
  ctx.fillStyle = 'rgba(160,240,225,0.16)';
  for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(ax + ((i * 47) % aw), ay + ((i * 29) % ah), 3 + (i % 3) * 2.4, 0, Math.PI * 2); ctx.fill(); }
  ctx.strokeStyle = 'rgba(90,200,170,0.5)'; ctx.lineWidth = 3 * s; ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    const kx = ax + 12 * s + i * (aw - 24 * s) / 3;
    ctx.beginPath(); ctx.moveTo(kx, ay + ah); ctx.quadraticCurveTo(kx + 7 * s, ay + ah * 0.55, kx - 3 * s, ay + ah * 0.3); ctx.stroke();
  }
  const glow = ctx.createRadialGradient(w / 2, ay + ah / 2, 2, w / 2, ay + ah / 2, 44 * s);
  glow.addColorStop(0, style.glow + 'cc'); glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(w / 2, ay + ah / 2, 44 * s, 0, Math.PI * 2); ctx.fill();
  drawIcon(ctx, def.art, w / 2, ay + ah / 2, 1.45 * s, '#fff8e6');
  ctx.restore();
  ctx.strokeStyle = style.frame; ctx.lineWidth = 2 * s;
  rr(ctx, ax, ay, aw, ah, 8 * s); ctx.stroke();

  // type ribbon
  ctx.fillStyle = style.frame;
  const tw = 76 * s;
  rr(ctx, w / 2 - tw / 2, ay + ah - 9 * s, tw, 18 * s, 8 * s); ctx.fill();
  ctx.fillStyle = '#ffe9b0';
  ctx.font = `bold ${11.5 * s}px Georgia, serif`;
  ctx.fillText(def.type.toUpperCase(), w / 2, ay + ah + 0.5 * s);

  // effect text
  ctx.fillStyle = '#2c2416';
  ctx.font = `${13.5 * s}px Georgia, serif`;
  let ty = ay + ah + 24 * s;
  for (const line of cardText(def)) {
    for (const wrapped of wrapText(ctx, line, w - 26 * s)) {
      ctx.fillText(wrapped, w / 2, ty);
      ty += 16.5 * s;
    }
  }
  if (def.target === 'enemy') {
    ctx.fillStyle = '#8c2f22';
    ctx.font = `italic ${11 * s}px Georgia, serif`;
    ctx.fillText('▸ choose a foe', w / 2, h - 13 * s);
  }

  // cost gem
  const affordable = opts.affordable !== false;
  const gem = ctx.createRadialGradient(13 * s, 12 * s, 2, 17 * s, 17 * s, 19 * s);
  gem.addColorStop(0, affordable ? '#ffe9a8' : '#b8b0a0');
  gem.addColorStop(1, affordable ? '#d98a1d' : '#6e675c');
  ctx.fillStyle = gem;
  ctx.beginPath(); ctx.arc(17 * s, 17 * s, 16.5 * s, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#5c3d0d'; ctx.lineWidth = 2.2 * s;
  ctx.beginPath(); ctx.arc(17 * s, 17 * s, 16.5 * s, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#3a2606';
  ctx.font = `bold ${19 * s}px Georgia, serif`;
  ctx.fillText(String(def.cost), 17 * s, 18 * s);

  if (!affordable) {
    ctx.fillStyle = 'rgba(30,34,40,0.45)';
    rr(ctx, 0, 0, w, h, 13 * s); ctx.fill();
  }
  ctx.restore();
}

export function drawCardBack(ctx, x, y, w, h, count, label) {
  ctx.save();
  ctx.fillStyle = 'rgba(2,14,18,0.55)';
  rr(ctx, x + 3, y + 5, w, h, 10); ctx.fill();
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#1e7d84'); g.addColorStop(1, '#0d4049');
  ctx.fillStyle = g;
  rr(ctx, x, y, w, h, 10); ctx.fill();
  ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 2.4;
  rr(ctx, x + 4, y + 4, w - 8, h - 8, 8); ctx.stroke();
  drawIcon(ctx, 'lantern', x + w / 2, y + h / 2 - 6, 1.05, '#ffd98a');
  ctx.fillStyle = '#fff8e6';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(String(count), x + w / 2, y + h - 15);
  ctx.font = 'bold 11.5px Georgia, serif';
  ctx.fillStyle = '#cfeee6';
  ctx.fillText(label, x + w / 2, y + h + 12);
  ctx.restore();
}
