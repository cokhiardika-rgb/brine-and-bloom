// Card definitions for Brine & Bloom: every card the keeper can grow into her deck.
// Effects are plain data; state.js resolves them. `up` holds the upgraded overrides.

export const CARD_DEFS = {
  thorn_lash:   { name: 'Thorn Lash',    cost: 1, type: 'Attack', rarity: 'starter', art: 'thorn',  target: 'enemy', dmg: 7,  up: { dmg: 10 } },
  kelp_guard:   { name: 'Kelp Guard',    cost: 1, type: 'Skill',  rarity: 'starter', art: 'kelp',   target: 'self',  block: 6, up: { block: 9 } },
  lantern_flare:{ name: 'Lantern Flare', cost: 1, type: 'Attack', rarity: 'starter', art: 'lantern',target: 'enemy', dmg: 4, draw: 1, up: { dmg: 6 } },
  tide_step:    { name: 'Tide Step',     cost: 0, type: 'Skill',  rarity: 'starter', art: 'wave',   target: 'self',  block: 3, draw: 1, up: { block: 5 } },

  coral_spear:  { name: 'Coral Spear',   cost: 1, type: 'Attack', rarity: 'common', art: 'spear',  target: 'enemy', dmg: 10, up: { dmg: 14 } },
  brine_dart:   { name: 'Brine Dart',    cost: 0, type: 'Attack', rarity: 'common', art: 'dart',   target: 'enemy', dmg: 3, poison: 3, up: { dmg: 5, poison: 4 } },
  glass_aegis:  { name: 'Glass Aegis',   cost: 2, type: 'Skill',  rarity: 'common', art: 'shield', target: 'self',  block: 14, up: { block: 18 } },
  second_wind:  { name: 'Second Wind',   cost: 1, type: 'Skill',  rarity: 'common', art: 'wind',   target: 'self',  draw: 2, up: { draw: 3 } },
  double_fang:  { name: 'Double Fang',   cost: 1, type: 'Attack', rarity: 'common', art: 'fang',   target: 'enemy', dmg: 4, hits: 2, up: { dmg: 6 } },
  mist_veil:    { name: 'Mist Veil',     cost: 1, type: 'Skill',  rarity: 'common', art: 'mist',   target: 'self',  block: 7, allWeak: 1, up: { block: 10, allWeak: 2 } },
  leech_vine:   { name: 'Leech Vine',    cost: 1, type: 'Attack', rarity: 'common', art: 'vine',   target: 'enemy', dmg: 6, heal: 3, up: { dmg: 9, heal: 4 } },
  cracked_reef: { name: 'Cracked Reef',  cost: 1, type: 'Attack', rarity: 'common', art: 'crack',  target: 'enemy', dmg: 5, vuln: 2, up: { dmg: 7, vuln: 3 } },
  barnacle_wall:{ name: 'Barnacle Wall', cost: 1, type: 'Skill',  rarity: 'common', art: 'barnacle',target: 'self', block: 5, thorns: 3, up: { block: 8, thorns: 4 } },

  riptide:      { name: 'Riptide',       cost: 2, type: 'Attack', rarity: 'uncommon', art: 'wave', target: 'enemy', dmg: 14, vuln: 2, up: { dmg: 18, vuln: 3 } },
  venom_bloom:  { name: 'Venom Bloom',   cost: 1, type: 'Skill',  rarity: 'uncommon', art: 'bloom', target: 'enemy', poison: 7, up: { poison: 10 } },
  storm_shells: { name: 'Storm of Shells',cost: 2, type: 'Attack', rarity: 'uncommon', art: 'shell', target: 'all',  dmg: 8, aoe: true, up: { dmg: 11 } },
  anchor_slam:  { name: 'Anchor Slam',   cost: 2, type: 'Attack', rarity: 'uncommon', art: 'anchor', target: 'enemy', dmg: 16, weak: 1, up: { dmg: 21, weak: 2 } },
  bloomheart:   { name: 'Bloomheart',    cost: 1, type: 'Power',  rarity: 'uncommon', art: 'heart', target: 'self',  strength: 2, up: { strength: 3 } },
  regrowth:     { name: 'Regrowth',      cost: 1, type: 'Skill',  rarity: 'uncommon', art: 'sprout', target: 'self',  heal: 7, exhaust: true, up: { heal: 11 } },
  deep_current: { name: 'Deep Current',  cost: 2, type: 'Skill',  rarity: 'uncommon', art: 'current', target: 'self', draw: 3, energy: 1, up: { draw: 4 } },

  surge:        { name: 'Surge',         cost: 0, type: 'Skill',  rarity: 'rare', art: 'bolt',   target: 'self',  energy: 2, exhaust: true, up: { energy: 3 } },
  pearl_focus:  { name: 'Pearl Focus',   cost: 0, type: 'Skill',  rarity: 'rare', art: 'pearl',  target: 'self',  draw: 2, energy: 1, exhaust: true, up: { draw: 3 } },
  mothers_wrath:{ name: "Mother's Wrath",cost: 3, type: 'Attack', rarity: 'rare', art: 'trident',target: 'enemy', dmg: 26, up: { dmg: 34 } },
  sunken_crown: { name: 'Sunken Crown',  cost: 2, type: 'Power',  rarity: 'rare', art: 'crown',  target: 'self',  strength: 3, block: 8, up: { strength: 4, block: 12 } },
  tide_of_teeth:{ name: 'Tide of Teeth', cost: 2, type: 'Attack', rarity: 'rare', art: 'teeth',  target: 'all',   dmg: 6, hits: 2, aoe: true, up: { dmg: 8 } },
};

let nextUid = 1;
export function makeCard(id, upgraded = false) {
  return { uid: nextUid++, id, upgraded };
}

export function cardDef(inst) {
  const base = CARD_DEFS[inst.id];
  return inst.upgraded ? { ...base, ...base.up, name: base.name + '+' } : base;
}

// Human-readable effect lines for the card face.
export function cardText(def) {
  const lines = [];
  if (def.dmg) lines.push(`Deal ${def.dmg}${def.hits > 1 ? ` × ${def.hits}` : ''} damage${def.aoe ? ' to ALL' : ''}.`);
  if (def.block) lines.push(`Gain ${def.block} Block.`);
  if (def.poison) lines.push(`Apply ${def.poison} Brine.`);
  if (def.vuln) lines.push(`Apply ${def.vuln} Cracked.`);
  if (def.weak) lines.push(`Apply ${def.weak} Weak.`);
  if (def.allWeak) lines.push(`ALL foes ${def.allWeak} Weak.`);
  if (def.strength) lines.push(`Gain ${def.strength} Bloom.`);
  if (def.thorns) lines.push(`Gain ${def.thorns} Thorns.`);
  if (def.heal) lines.push(`Heal ${def.heal} HP.`);
  if (def.draw) lines.push(`Draw ${def.draw} card${def.draw > 1 ? 's' : ''}.`);
  if (def.energy) lines.push(`Gain ${def.energy} Energy.`);
  if (def.exhaust) lines.push('Exhaust.');
  return lines;
}

export function starterDeck() {
  const deck = [];
  for (let i = 0; i < 4; i++) deck.push(makeCard('thorn_lash'));
  for (let i = 0; i < 4; i++) deck.push(makeCard('kelp_guard'));
  deck.push(makeCard('lantern_flare'));
  deck.push(makeCard('tide_step'));
  return deck;
}

export const REWARD_POOL = Object.keys(CARD_DEFS).filter((id) => CARD_DEFS[id].rarity !== 'starter');

export const RELICS = {
  brass_lantern: { name: 'Brass Lantern', icon: 'lantern', text: '+1 Energy on turn 1 of each fight.' },
  salt_charm:    { name: 'Salt Charm',    icon: 'shell',   text: 'Heal 5 HP after each fight.' },
  coral_heart:   { name: 'Coral Heart',   icon: 'heart',   text: '+12 Max HP. Heal 12 now.' },
  tide_pearl:    { name: 'Tide Pearl',    icon: 'pearl',   text: 'Draw +1 card on turn 1 of each fight.' },
  barnacle_plate:{ name: 'Barnacle Plate',icon: 'barnacle',text: 'Start each fight with 9 Block.' },
  venom_vial:    { name: 'Venom Vial',    icon: 'bloom',   text: 'Foes start each fight with 3 Brine.' },
  gilded_anchor: { name: 'Gilded Anchor', icon: 'anchor',  text: 'Gain 40% more gold from fights.' },
};
