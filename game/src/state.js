// Pure run logic for Brine & Bloom: map generation, combat, rewards, rest sites.
// No DOM here, so the whole game can be simulated headlessly for balance tests.

import { CARD_DEFS, RELICS, REWARD_POOL, cardDef, makeCard, starterDeck } from './cards.js';
import { ENCOUNTERS, ENEMY_DEFS } from './enemies.js';

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const NODE_LABEL = { battle: 'Battle', elite: 'Elite', rest: 'Rest', treasure: 'Treasure', event: 'Mystery', boss: 'BOSS' };
export { NODE_LABEL };

function generateMap(rng) {
  // 8 columns, left to right; the last is the boss. Types are seeded but the
  // shape is hand-tuned so every run offers a real route choice.
  const plan = [
    ['battle', 'battle'],
    ['battle', 'event', 'battle'],
    ['battle', 'treasure', 'battle'],
    ['elite', 'rest'],
    ['battle', 'elite', 'battle'],
    ['event', 'battle'],
    ['rest', 'treasure'],
    ['boss'],
  ];
  const cols = plan.map((types, col) =>
    types.map((type, i) => ({
      type, col, idx: i, done: false, next: [],
      // jittered row position in [0,1] for the map drawing
      row: types.length === 1 ? 0.5 : i / (types.length - 1),
      jitter: (rng() - 0.5) * 0.14,
    })));
  for (let col = 0; col < cols.length - 1; col++) {
    const here = cols[col], there = cols[col + 1];
    for (const node of here) {
      const sorted = [...there].sort((a, b) => Math.abs(a.row - node.row) - Math.abs(b.row - node.row));
      node.next.push(sorted[0].idx);
      if (sorted[1] && rng() < 0.55) node.next.push(sorted[1].idx);
      node.next = [...new Set(node.next)].sort((a, b) => a - b);
    }
    // guarantee every node in the next column is reachable
    for (const target of there) {
      if (!here.some((n) => n.next.includes(target.idx))) {
        const nearest = [...here].sort((a, b) => Math.abs(a.row - target.row) - Math.abs(b.row - target.row))[0];
        nearest.next = [...new Set([...nearest.next, target.idx])].sort((a, b) => a - b);
      }
    }
  }
  return cols;
}

export function createRun(seed = 1) {
  const rng = mulberry32(seed);
  return {
    seed, rng,
    screen: 'title', // title | map | combat | reward | rest | treasure | event | victory | defeat
    hp: 80, maxHp: 80, gold: 35,
    deck: starterDeck(),
    relics: [],
    map: generateMap(rng),
    pos: { col: -1, idx: -1 },
    combat: null, reward: null, pendingRelic: null, eventResult: null,
    stats: { rooms: 0, kills: 0, cardsPlayed: 0, turns: 0, goldEarned: 0 },
    message: '',
  };
}

export function hasRelic(run, id) { return run.relics.includes(id); }

export function availableNodes(run) {
  if (run.pos.col < 0) return run.map[0].map((n) => ({ col: 0, idx: n.idx }));
  const node = run.map[run.pos.col][run.pos.idx];
  return node.next.map((idx) => ({ col: run.pos.col + 1, idx }));
}

function shuffle(run, arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(run.rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function gainRelic(run, id) {
  if (!id || run.relics.includes(id)) return;
  run.relics.push(id);
  if (id === 'coral_heart') { run.maxHp += 12; run.hp = Math.min(run.maxHp, run.hp + 12); }
}

function randomRelic(run) {
  const pool = Object.keys(RELICS).filter((id) => !run.relics.includes(id));
  return pool.length ? pool[Math.floor(run.rng() * pool.length)] : null;
}

export function enterNode(run, col, idx) {
  const node = run.map[col][idx];
  run.pos = { col, idx };
  node.done = true;
  run.stats.rooms++;
  run.eventResult = null;
  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
    startCombat(run, node.type, col);
  } else if (node.type === 'rest') {
    run.screen = 'rest';
  } else if (node.type === 'treasure') {
    run.pendingRelic = randomRelic(run);
    const gold = 30 + Math.floor(run.rng() * 30);
    run.gold += gold; run.stats.goldEarned += gold;
    run.message = `A sunken chest! +${gold} gold.`;
    gainRelic(run, run.pendingRelic);
    run.screen = 'treasure';
  } else if (node.type === 'event') {
    run.screen = 'event';
  }
  return run.screen;
}

function makeFoe(run, id, col) {
  const def = ENEMY_DEFS[id];
  const scale = def.boss ? 0 : col * 3;
  const hp = def.hp[0] + Math.floor(run.rng() * (def.hp[1] - def.hp[0] + 1)) + scale;
  return {
    id, name: def.name, kind: def.kind, hue: def.hue, boss: !!def.boss, elite: !!def.elite,
    hp, maxHp: hp, block: 0, poison: hasRelic(run, 'venom_vial') ? 3 : 0,
    vuln: 0, weak: 0, strength: 0, intentIdx: Math.floor(run.rng() * def.pattern.length),
    intent: null,
  };
}

function nextIntent(run, foe) {
  const pattern = ENEMY_DEFS[foe.id].pattern;
  foe.intent = pattern[foe.intentIdx % pattern.length];
  foe.intentIdx++;
}

export function startCombat(run, type, col) {
  const table = ENCOUNTERS[type];
  const tier = table[Math.min(table.length - 1, Math.floor(col / 2))];
  const foes = tier[Math.floor(run.rng() * tier.length)];
  const combat = {
    type, col, turn: 0,
    enemies: foes.map((id) => makeFoe(run, id, col)),
    drawPile: shuffle(run, [...run.deck]),
    hand: [], discard: [], exhausted: [],
    energy: 0, maxEnergy: 3,
    playerBlock: hasRelic(run, 'barnacle_plate') ? 9 : 0,
    strength: 0, thorns: 0, weak: 0, vuln: 0,
    events: [], over: false,
  };
  run.combat = combat;
  run.screen = 'combat';
  for (const foe of combat.enemies) nextIntent(run, foe);
  beginPlayerTurn(run, true);
  return combat;
}

function drawCards(run, n) {
  const c = run.combat;
  for (let i = 0; i < n; i++) {
    if (c.hand.length >= 10) break;
    if (!c.drawPile.length) {
      if (!c.discard.length) break;
      c.drawPile = shuffle(run, c.discard);
      c.discard = [];
      c.events.push({ kind: 'shuffle' });
    }
    c.hand.push(c.drawPile.pop());
  }
}

function beginPlayerTurn(run, first = false) {
  const c = run.combat;
  c.turn++;
  run.stats.turns++;
  if (!first) c.playerBlock = 0;
  c.energy = c.maxEnergy + (first && hasRelic(run, 'brass_lantern') ? 1 : 0);
  drawCards(run, 5 + (first && hasRelic(run, 'tide_pearl') ? 1 : 0));
}

function damageFoe(run, foe, raw) {
  let dmg = raw;
  if (foe.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(foe.block, dmg);
  foe.block -= blocked;
  dmg -= blocked;
  foe.hp -= dmg;
  run.combat.events.push({ kind: 'dmg', target: foe, amt: dmg, blocked });
  if (foe.hp <= 0 && !foe.dead) { foe.dead = true; run.stats.kills++; run.combat.events.push({ kind: 'kill', target: foe }); }
  return dmg;
}

function damagePlayer(run, raw) {
  const c = run.combat;
  let dmg = raw;
  if (c.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(c.playerBlock, dmg);
  c.playerBlock -= blocked;
  dmg -= blocked;
  run.hp -= dmg;
  c.events.push({ kind: 'dmg', target: 'player', amt: dmg, blocked });
  return dmg;
}

function checkCombatEnd(run) {
  const c = run.combat;
  if (!c || c.over) return false;
  if (run.hp <= 0) {
    run.hp = 0; c.over = true; run.screen = 'defeat';
    return true;
  }
  if (c.enemies.every((e) => e.hp <= 0)) {
    c.over = true;
    if (hasRelic(run, 'salt_charm')) run.hp = Math.min(run.maxHp, run.hp + 5);
    if (c.type === 'boss') { run.screen = 'victory'; return true; }
    let gold = c.type === 'elite' ? 55 + Math.floor(run.rng() * 30) : 18 + Math.floor(run.rng() * 22) + c.col * 3;
    if (hasRelic(run, 'gilded_anchor')) gold = Math.floor(gold * 1.4);
    run.gold += gold; run.stats.goldEarned += gold;
    run.pendingRelic = c.type === 'elite' ? randomRelic(run) : null;
    gainRelic(run, run.pendingRelic);
    run.reward = { gold, choices: rollRewardChoices(run), elite: c.type === 'elite' };
    run.screen = 'reward';
    return true;
  }
  return false;
}

function rollRewardChoices(run) {
  const choices = [];
  const used = new Set();
  while (choices.length < 3) {
    const roll = run.rng();
    const want = roll < 0.55 ? 'common' : roll < 0.88 ? 'uncommon' : 'rare';
    const pool = REWARD_POOL.filter((id) => CARD_DEFS[id].rarity === want && !used.has(id));
    const id = pool[Math.floor(run.rng() * pool.length)];
    used.add(id);
    choices.push(makeCard(id));
  }
  return choices;
}

export function playCard(run, handIdx, targetIdx = -1) {
  const c = run.combat;
  if (!c || c.over || run.screen !== 'combat') return { ok: false, reason: 'no combat' };
  const inst = c.hand[handIdx];
  if (!inst) return { ok: false, reason: 'no card' };
  const def = cardDef(inst);
  if (def.cost > c.energy) return { ok: false, reason: 'energy' };
  let target = null;
  if (def.target === 'enemy') {
    target = c.enemies[targetIdx];
    if (!target || target.hp <= 0) return { ok: false, reason: 'target' };
  }
  c.energy -= def.cost;
  c.hand.splice(handIdx, 1);
  run.stats.cardsPlayed++;
  c.events.push({ kind: 'play', card: inst, target });

  const targets = def.target === 'all' ? c.enemies.filter((e) => e.hp > 0) : target ? [target] : [];
  if (def.dmg) {
    for (const foe of targets) {
      for (let h = 0; h < (def.hits || 1); h++) {
        if (foe.hp > 0) damageFoe(run, foe, Math.max(0, def.dmg + c.strength - (c.weak > 0 ? Math.ceil(def.dmg * 0.25) : 0)));
      }
    }
  }
  for (const foe of targets) {
    if (def.poison) foe.poison += def.poison;
    if (def.vuln) foe.vuln += def.vuln;
    if (def.weak) foe.weak += def.weak;
  }
  if (def.allWeak) for (const foe of c.enemies) if (foe.hp > 0) foe.weak += def.allWeak;
  if (def.block) { c.playerBlock += def.block; c.events.push({ kind: 'block', target: 'player', amt: def.block }); }
  if (def.strength) { c.strength += def.strength; c.events.push({ kind: 'buff', target: 'player', amt: def.strength }); }
  if (def.thorns) c.thorns += def.thorns;
  if (def.heal) { run.hp = Math.min(run.maxHp, run.hp + def.heal); c.events.push({ kind: 'heal', target: 'player', amt: def.heal }); }
  if (def.energy) c.energy += def.energy;
  if (def.draw) drawCards(run, def.draw);

  if (def.exhaust || def.type === 'Power') c.exhausted.push(inst);
  else c.discard.push(inst);

  checkCombatEnd(run);
  return { ok: true };
}

export function endTurn(run) {
  const c = run.combat;
  if (!c || c.over || run.screen !== 'combat') return;
  c.discard.push(...c.hand);
  c.hand = [];
  // foes act on their telegraphed intents
  for (const foe of c.enemies) {
    if (foe.hp <= 0) continue;
    foe.block = 0;
    const intent = foe.intent;
    c.events.push({ kind: 'foeAct', target: foe, intent });
    if (intent.kind === 'attack') {
      for (let h = 0; h < (intent.hits || 1); h++) {
        const dmg = Math.max(0, intent.dmg + foe.strength - (foe.weak > 0 ? Math.ceil(intent.dmg * 0.25) : 0));
        damagePlayer(run, dmg);
        if (c.thorns > 0 && foe.hp > 0) damageFoe(run, foe, c.thorns);
        if (run.hp <= 0) break;
      }
    } else if (intent.kind === 'block') {
      foe.block += intent.amt;
      c.events.push({ kind: 'block', target: foe, amt: intent.amt });
    } else if (intent.kind === 'buff') {
      foe.strength += intent.strength;
      c.events.push({ kind: 'buff', target: foe, amt: intent.strength });
    } else if (intent.kind === 'debuff') {
      if (intent.weak) c.weak += intent.weak;
      if (intent.vuln) c.vuln += intent.vuln;
      c.events.push({ kind: 'hex', target: 'player' });
    }
    if (checkCombatEnd(run)) return;
  }
  // brine ticks, statuses decay
  for (const foe of c.enemies) {
    if (foe.hp > 0 && foe.poison > 0) {
      foe.hp -= foe.poison;
      c.events.push({ kind: 'poison', target: foe, amt: foe.poison });
      foe.poison = Math.max(0, foe.poison - 1);
      if (foe.hp <= 0 && !foe.dead) { foe.dead = true; run.stats.kills++; }
    }
    if (foe.vuln > 0) foe.vuln--;
    if (foe.weak > 0) foe.weak--;
    if (foe.hp > 0) nextIntent(run, foe);
  }
  if (c.weak > 0) c.weak--;
  if (c.vuln > 0) c.vuln--;
  if (checkCombatEnd(run)) return;
  beginPlayerTurn(run);
}

export function chooseReward(run, idx) {
  if (run.screen !== 'reward') return;
  if (idx >= 0 && run.reward.choices[idx]) run.deck.push(run.reward.choices[idx]);
  run.reward = null;
  run.pendingRelic = null;
  run.screen = 'map';
}

export function restHeal(run) {
  const amt = Math.floor(run.maxHp * 0.3);
  run.hp = Math.min(run.maxHp, run.hp + amt);
  run.message = `You rest among the kelp. +${amt} HP.`;
  run.screen = 'map';
  return amt;
}

export function restUpgrade(run, uid) {
  const inst = run.deck.find((card) => card.uid === uid && !card.upgraded);
  if (!inst) return false;
  inst.upgraded = true;
  run.message = `${CARD_DEFS[inst.id].name} blooms stronger.`;
  run.screen = 'map';
  return true;
}

export function eventChoice(run, idx) {
  // 0: pay 40 gold, heal 18 · 1: gamble — free rare card, lose 8 HP · 2: leave
  if (idx === 0 && run.gold >= 40) {
    run.gold -= 40;
    run.hp = Math.min(run.maxHp, run.hp + 18);
    run.message = 'The tide-priest mends you. −40 gold, +18 HP.';
  } else if (idx === 1) {
    run.hp = Math.max(1, run.hp - 8);
    const rares = REWARD_POOL.filter((id) => CARD_DEFS[id].rarity === 'rare');
    const id = rares[Math.floor(run.rng() * rares.length)];
    run.deck.push(makeCard(id));
    run.message = `Thorns bite (−8 HP), but you pry free ${CARD_DEFS[id].name}!`;
  } else {
    run.message = 'You swim on, lantern high.';
  }
  run.screen = 'map';
}

export function continueFromTreasure(run) {
  run.pendingRelic = null;
  run.screen = 'map';
}

export function deckCounts(run) {
  const counts = {};
  for (const inst of run.deck) {
    const key = inst.id + (inst.upgraded ? '+' : '');
    counts[key] = (counts[key] || 0) + 1;
  }
  return counts;
}
