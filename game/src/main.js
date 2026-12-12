// Brine & Bloom boot, input and the render loop. Logic lives in state.js,
// drawing in render.js / art.js / render-cards.js, sound in audio.js.

import { cardDef } from './cards.js';
import {
  chooseReward, continueFromTreasure, createRun, endTurn, enterNode,
  eventChoice, playCard, restHeal, restUpgrade, availableNodes,
} from './state.js';
import {
  CONTINUE_BTN, DECK_BTN, END_TURN_BTN, H, RESTART_BTN, SKIP_BTN, START_BTN, W,
  deckGridRects, drawCombat, drawDeckOverlay, drawEnd, drawEvent, drawMap,
  drawRelicTip, drawRest, drawReward, drawTitle, drawTreasure,
  enemyPositions, handCardRects, mapNodePos, optionRects, rewardCardRects,
} from './render.js';
import { isMuted, setMuted, sfx } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
canvas.width = W;
canvas.height = H;

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || Math.floor(Math.random() * 1e9);
const shot = params.get('shot');
let run = shot ? stageShot(shot, seed) : createRun(seed);

const ui = {
  t: 0, mouse: { x: -99, y: -99 }, hover: null, selected: -1, targetIdx: 0,
  floaters: [], hurt: {}, deckOpen: false, restMode: null, muted: false, relicTip: null,
};

if (shot === 'combat' || shot === 'boss') {
  // staged damage numbers so captures show combat resolving
  ui.floaters.push(
    { x: shot === 'boss' ? 838 : 716, y: 196, text: '-14', color: '#ffd166', size: 36, born: 1050 },
    { x: 316, y: 206, text: '+6 Block', color: '#9fd4ff', size: 24, born: 920 },
  );
}

function announce() {
  const c = run.combat;
  statusEl.textContent = run.screen === 'combat' && c
    ? `Combat turn ${c.turn}. Your HP ${run.hp}, energy ${c.energy}, hand ${c.hand.length} cards. Foes: ${c.enemies.map((e) => `${e.name} ${Math.max(0, e.hp)} HP`).join(', ')}.`
    : `Brine and Bloom. Screen: ${run.screen}. HP ${run.hp} of ${run.maxHp}, deck ${run.deck.length} cards.`;
}

function drainEvents() {
  const c = run.combat;
  if (!c) return;
  const positions = enemyPositions(c);
  for (const ev of c.events.splice(0)) {
    const at = ev.target === 'player' ? { x: 208, y: 168 } : positions[c.enemies.indexOf(ev.target)] || { x: 900, y: 168 };
    if (ev.kind === 'dmg' && ev.amt > 0) {
      ui.floaters.push({ x: at.x + (Math.random() * 36 - 18), y: at.y, text: `-${ev.amt}`, color: ev.target === 'player' ? '#ff8fa3' : '#ffd166', size: 32, born: ui.t });
      ui.hurt[ev.target === 'player' ? 'player' : c.enemies.indexOf(ev.target)] = 1;
      sfx.hit();
    } else if (ev.kind === 'dmg' && ev.blocked > 0) {
      ui.floaters.push({ x: at.x, y: at.y, text: 'Blocked', color: '#9fd4ff', size: 22, born: ui.t });
      sfx.block();
    } else if (ev.kind === 'block') {
      ui.floaters.push({ x: at.x, y: at.y - 26, text: `+${ev.amt} Block`, color: '#9fd4ff', size: 23, born: ui.t });
      sfx.block();
    } else if (ev.kind === 'heal') {
      ui.floaters.push({ x: at.x, y: at.y - 26, text: `+${ev.amt} HP`, color: '#8ff0a8', size: 25, born: ui.t });
      sfx.heal();
    } else if (ev.kind === 'poison') {
      ui.floaters.push({ x: at.x, y: at.y - 30, text: `☠ -${ev.amt}`, color: '#9fe870', size: 25, born: ui.t });
    } else if (ev.kind === 'buff') {
      ui.floaters.push({ x: at.x, y: at.y - 26, text: '✿ Bloom up!', color: '#8ff0a8', size: 23, born: ui.t });
      sfx.buff();
    } else if (ev.kind === 'hex') {
      ui.floaters.push({ x: at.x, y: at.y - 26, text: '☾ Hexed!', color: '#c39bff', size: 24, born: ui.t });
      sfx.hex();
    } else if (ev.kind === 'kill') {
      ui.floaters.push({ x: at.x, y: at.y - 44, text: '✦ Defeated!', color: '#ffd98a', size: 27, born: ui.t });
    } else if (ev.kind === 'play') {
      sfx.play();
    }
  }
  if (run.screen === 'victory') sfx.win();
  if (run.screen === 'defeat') sfx.lose();
  if (run.screen === 'reward') sfx.gold();
  announce();
}

function newRun() {
  run = createRun(Math.floor(Math.random() * 1e9));
  run.screen = 'map';
  ui.selected = -1; ui.restMode = null; ui.deckOpen = false; ui.floaters = [];
  run.message = 'The conservatory floods behind you. Only forward, keeper.';
  sfx.turn();
  announce();
}

function tryPlayCard(index) {
  const c = run.combat;
  if (!c || !c.hand[index]) return;
  const def = cardDef(c.hand[index]);
  if (def.cost > c.energy) {
    ui.floaters.push({ x: 648, y: 250, text: 'Not enough Energy!', color: '#ff8fa3', size: 25, born: ui.t });
    return;
  }
  if (def.target === 'enemy') {
    ui.selected = ui.selected === index ? -1 : index;
    const firstAlive = c.enemies.findIndex((e) => e.hp > 0);
    ui.targetIdx = firstAlive >= 0 ? firstAlive : 0;
    sfx.click();
    return;
  }
  const result = playCard(run, index);
  if (result.ok) { ui.selected = -1; drainEvents(); }
}

function strikeTarget(enemyIdx) {
  if (ui.selected < 0) return;
  const result = playCard(run, ui.selected, enemyIdx);
  if (result.ok) { ui.selected = -1; drainEvents(); }
}

function doEndTurn() {
  ui.selected = -1;
  endTurn(run);
  sfx.turn();
  drainEvents();
}

const inRect = (p, r) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;

function computeHover(p) {
  ui.relicTip = null;
  if (ui.deckOpen) return null;
  if (run.screen !== 'title' && inRect(p, DECK_BTN)) return { kind: 'deck' };
  if (run.screen !== 'title' && p.y < 46) {
    run.relics.forEach((id, i) => {
      if (Math.hypot(p.x - (726 + i * 40), p.y - 23) < 18) ui.relicTip = id;
    });
  }
  switch (run.screen) {
    case 'title': return inRect(p, START_BTN) ? { kind: 'start' } : null;
    case 'map': {
      for (const { col, idx } of availableNodes(run)) {
        const pos = mapNodePos(run.map[col][idx]);
        if (Math.hypot(p.x - pos.x, p.y - pos.y) <= pos.r + 8) return { kind: 'node', col, idx };
      }
      return null;
    }
    case 'combat': {
      if (inRect(p, END_TURN_BTN)) return { kind: 'endturn' };
      const positions = enemyPositions(run.combat);
      for (let i = 0; i < positions.length; i++) {
        if (run.combat.enemies[i].hp > 0 && Math.hypot(p.x - positions[i].x, p.y - positions[i].y) < 98 * positions[i].s) {
          return { kind: 'enemy', index: i };
        }
      }
      const rects = handCardRects(run.combat.hand.length);
      for (let i = rects.length - 1; i >= 0; i--) {
        const r = { ...rects[i], y: rects[i].y - (ui.selected === i ? 42 : 0) };
        if (inRect(p, r)) return { kind: 'card', index: i };
      }
      return null;
    }
    case 'reward': {
      if (inRect(p, SKIP_BTN)) return { kind: 'skip' };
      const rects = rewardCardRects();
      for (let i = 0; i < 3; i++) if (inRect(p, rects[i])) return { kind: 'reward', index: i };
      return null;
    }
    case 'rest': {
      if (ui.restMode === 'upgrade') {
        const upgradable = run.deck.filter((card) => !card.upgraded);
        const rects = deckGridRects(upgradable.length);
        for (let i = 0; i < rects.length; i++) if (inRect(p, rects[i])) return { kind: 'upgrade', index: i, uid: upgradable[i].uid };
        return null;
      }
      const rects = optionRects(2, 262);
      for (let i = 0; i < 2; i++) if (inRect(p, rects[i])) return { kind: 'rest', index: i };
      return null;
    }
    case 'event': {
      const rects = optionRects(3, 252);
      for (let i = 0; i < 3; i++) if (inRect(p, rects[i])) return { kind: 'event', index: i };
      return null;
    }
    case 'treasure': return inRect(p, CONTINUE_BTN) ? { kind: 'continue' } : null;
    case 'victory': case 'defeat': return inRect(p, RESTART_BTN) ? { kind: 'restart' } : null;
    default: return null;
  }
}

function onClick(p, button = 0) {
  if (button === 2) { ui.selected = -1; return; }
  if (ui.deckOpen) { ui.deckOpen = false; return; }
  const hover = computeHover(p);
  if (!hover) { if (run.screen === 'combat') ui.selected = -1; return; }
  switch (hover.kind) {
    case 'deck': ui.deckOpen = true; sfx.click(); break;
    case 'start': case 'restart': newRun(); break;
    case 'node': run.message = ''; enterNode(run, hover.col, hover.idx); ui.selected = -1; sfx.turn(); drainEvents(); break;
    case 'card': tryPlayCard(hover.index); break;
    case 'enemy': strikeTarget(hover.index); break;
    case 'endturn': doEndTurn(); break;
    case 'reward': chooseReward(run, hover.index); sfx.gold(); announce(); break;
    case 'skip': chooseReward(run, -1); sfx.click(); announce(); break;
    case 'rest':
      if (hover.index === 0) { restHeal(run); sfx.heal(); }
      else { ui.restMode = 'upgrade'; sfx.click(); }
      announce(); break;
    case 'upgrade': restUpgrade(run, hover.uid); ui.restMode = null; sfx.buff(); announce(); break;
    case 'event': eventChoice(run, hover.index); sfx.click(); announce(); break;
    case 'continue': continueFromTreasure(run); sfx.click(); announce(); break;
  }
}

function toStage(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (W / rect.width),
    y: (event.clientY - rect.top) * (H / rect.height),
  };
}

canvas.addEventListener('mousemove', (event) => {
  ui.mouse = toStage(event);
  ui.hover = computeHover(ui.mouse);
  canvas.style.cursor = ui.hover ? 'pointer' : 'default';
});
canvas.addEventListener('click', (event) => onClick(toStage(event), event.button));
canvas.addEventListener('contextmenu', (event) => { event.preventDefault(); ui.selected = -1; });
canvas.addEventListener('touchstart', (event) => {
  const touch = event.changedTouches[0];
  onClick(toStage(touch), 0);
  event.preventDefault();
}, { passive: false });

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'm') { ui.muted = !isMuted(); setMuted(ui.muted); return; }
  if (key === 'd' && run.screen !== 'title') { ui.deckOpen = !ui.deckOpen; return; }
  if (key === 'escape') {
    if (ui.deckOpen) ui.deckOpen = false;
    else if (ui.restMode) ui.restMode = null;
    else ui.selected = -1;
    return;
  }
  if (ui.deckOpen) return;
  if (key === 'r' && run.screen !== 'title') { newRun(); return; }
  const num = Number.parseInt(key, 10);
  switch (run.screen) {
    case 'title':
      if (key === 'enter' || key === ' ') newRun();
      break;
    case 'map': {
      const nodes = availableNodes(run);
      if (num >= 1 && num <= nodes.length) {
        run.message = '';
        enterNode(run, nodes[num - 1].col, nodes[num - 1].idx);
        sfx.turn(); drainEvents();
      }
      break;
    }
    case 'combat':
      if (num >= 1 && num <= run.combat.hand.length) tryPlayCard(num - 1);
      else if (key === 'arrowleft' || key === 'arrowright') {
        const alive = run.combat.enemies.map((e, i) => (e.hp > 0 ? i : -1)).filter((i) => i >= 0);
        const at = alive.indexOf(ui.targetIdx);
        ui.targetIdx = alive[(at + (key === 'arrowright' ? 1 : alive.length - 1)) % alive.length];
      } else if (key === 'enter' && ui.selected >= 0) strikeTarget(ui.targetIdx);
      else if (key === 'e' || key === 'enter' || key === ' ') { event.preventDefault(); doEndTurn(); }
      break;
    case 'reward':
      if (num >= 1 && num <= 3) { chooseReward(run, num - 1); sfx.gold(); announce(); }
      else if (key === 's') { chooseReward(run, -1); announce(); }
      break;
    case 'rest':
      if (ui.restMode === 'upgrade') {
        const upgradable = run.deck.filter((card) => !card.upgraded);
        if (num >= 1 && num <= upgradable.length) { restUpgrade(run, upgradable[num - 1].uid); ui.restMode = null; sfx.buff(); announce(); }
      } else if (num === 1) { restHeal(run); sfx.heal(); announce(); }
      else if (num === 2) ui.restMode = 'upgrade';
      break;
    case 'event':
      if (num >= 1 && num <= 3 && !(num === 1 && run.gold < 40)) { eventChoice(run, num - 1); announce(); }
      break;
    case 'treasure':
      if (key === 'enter' || key === ' ') { continueFromTreasure(run); announce(); }
      break;
    case 'victory': case 'defeat':
      if (key === 'enter' || key === ' ') newRun();
      break;
  }
});

function frame(t) {
  ui.t = t;
  for (const key of Object.keys(ui.hurt)) ui.hurt[key] = Math.max(0, ui.hurt[key] - 0.045);
  ui.floaters = ui.floaters.filter((f) => t - f.born < 1300);
  ctx.clearRect(0, 0, W, H);
  switch (run.screen) {
    case 'title': drawTitle(ctx, run, ui); break;
    case 'map': drawMap(ctx, run, ui); break;
    case 'combat': drawCombat(ctx, run, ui); break;
    case 'reward': drawReward(ctx, run, ui); break;
    case 'rest': drawRest(ctx, run, ui); break;
    case 'treasure': drawTreasure(ctx, run, ui); break;
    case 'event': drawEvent(ctx, run, ui); break;
    case 'victory': drawEnd(ctx, run, ui, true); break;
    case 'defeat': drawEnd(ctx, run, ui, false); break;
  }
  if (ui.deckOpen) drawDeckOverlay(ctx, run, ui);
  drawRelicTip(ctx, run, ui);
  requestAnimationFrame(frame);
}

announce();
requestAnimationFrame(frame);

// exposed for headless playthrough checks
window.__brineBloom = { get run() { return run; }, ui };
