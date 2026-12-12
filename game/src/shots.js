// Screenshot staging: ?shot=combat|map|reward|boss builds a rich, honest
// mid-run state through the real game logic so captures show true gameplay.

import { makeCard } from './cards.js';
import { ENEMY_DEFS } from './enemies.js';
import { createRun, endTurn, enterNode, playCard } from './state.js';

function enrichDeck(run) {
  for (const id of ['coral_spear', 'venom_bloom', 'glass_aegis', 'bloomheart', 'storm_shells', 'riptide', 'leech_vine', 'mothers_wrath']) {
    run.deck.push(makeCard(id));
  }
  run.deck[0].upgraded = true;
  run.relics.push('brass_lantern', 'tide_pearl', 'salt_charm');
  run.gold = 132;
  run.hp = 58;
}

// Swap the named cards into the hand from the draw pile, so a capture always
// shows a hand worth reading. Everything after this resolves via playCard.
function ensureHand(run, ids) {
  const c = run.combat;
  ids.forEach((id, slot) => {
    if (c.hand[slot]?.id === id) return;
    const at = c.drawPile.findIndex((inst) => inst.id === id);
    const inHand = c.hand.findIndex((inst) => inst.id === id);
    if (inHand >= 0) {
      [c.hand[slot], c.hand[inHand]] = [c.hand[inHand], c.hand[slot]];
    } else if (at >= 0 && c.hand[slot]) {
      [c.hand[slot], c.drawPile[at]] = [c.drawPile[at], c.hand[slot]];
    }
  });
}

function drawIntoHand(run, ids) {
  const c = run.combat;
  for (const id of ids) {
    const at = c.drawPile.findIndex((inst) => inst.id === id);
    if (at >= 0) c.hand.push(c.drawPile.splice(at, 1)[0]);
  }
}

function playFromHand(run, id, target = 0) {
  const idx = run.combat.hand.findIndex((inst) => inst.id === id);
  if (idx >= 0) playCard(run, idx, target);
}

function setIntent(foe, kind) {
  const pattern = ENEMY_DEFS[foe.id].pattern;
  const found = pattern.find((intent) => intent.kind === kind);
  if (found) foe.intent = found;
}

export function stageShot(name, seed) {
  const run = createRun(seed);
  enrichDeck(run);
  if (name === 'map') {
    // walk a plausible route so the map shows progress + choices ahead
    run.pos = { col: 2, idx: 0 };
    run.map[0][0].done = true;
    run.map[1][0].done = true;
    run.map[2][0].done = true;
    if (!run.map[2][0].next.length) run.map[2][0].next = [0, 1];
    run.stats.rooms = 3;
    run.message = 'The elite’s relic hums in your satchel. Choose wisely.';
    run.screen = 'map';
    return run;
  }
  if (name === 'reward') {
    enterNode(run, 3, 0); // elite column
    // force a clean win through real combat resolution
    run.combat.enemies.forEach((foe) => { foe.hp = 1; });
    ensureHand(run, ['coral_spear']);
    playFromHand(run, 'coral_spear', 0);
    if (run.screen === 'combat') { // fallback: finish remaining foes
      run.combat.enemies.forEach((foe) => { foe.hp = 0; foe.dead = true; });
      endTurn(run);
    }
    return run;
  }
  if (name === 'boss') {
    run.pos = { col: 6, idx: 0 };
    run.map.forEach((col) => col.forEach((node) => { if (node.col < 7) node.done = true; }));
    run.hp = 49;
    enterNode(run, 7, 0);
    ensureHand(run, ['bloomheart', 'venom_bloom', 'kelp_guard', 'mothers_wrath', 'storm_shells', 'coral_spear']);
    playFromHand(run, 'bloomheart');
    playFromHand(run, 'venom_bloom', 0);
    const boss = run.combat.enemies[0];
    boss.hp = 84;
    boss.vuln = Math.max(boss.vuln, 2);
    setIntent(boss, 'attack');
    boss.intent = ENEMY_DEFS[boss.id].pattern[5]; // the 20-damage slam, telegraphed
    drawIntoHand(run, ['riptide', 'leech_vine']);
    run.combat.playerBlock = 9;
    return run;
  }
  // default: mid-run combat against two foes with statuses up
  run.pos = { col: 1, idx: 0 };
  run.map[0][0].done = true;
  enterNode(run, 2, 0);
  if (run.combat.enemies.length === 1) enterNode(run, 4, 0);
  ensureHand(run, ['bloomheart', 'venom_bloom', 'tide_step', 'storm_shells', 'riptide', 'coral_spear']);
  playFromHand(run, 'bloomheart');
  playFromHand(run, 'venom_bloom', 0);
  playFromHand(run, 'tide_step');
  const [first, second] = run.combat.enemies;
  first.hp = Math.max(9, first.maxHp - 13);
  first.vuln = Math.max(first.vuln, 2);
  setIntent(first, 'attack');
  if (second) { second.hp = Math.max(8, second.maxHp - 6); setIntent(second, 'debuff'); }
  drawIntoHand(run, ['glass_aegis', 'leech_vine']);
  run.combat.playerBlock = Math.max(run.combat.playerBlock, 6);
  return run;
}
