// Enemies of the drowned conservatory: stats, art kind and intent patterns.
// An intent is what the foe telegraphs above its head before it acts.

export const ENEMY_DEFS = {
  reef_crab: {
    name: 'Reef Crab', kind: 'crab', hp: [30, 38], hue: 12,
    pattern: [
      { kind: 'attack', dmg: 8 },
      { kind: 'block', amt: 9 },
      { kind: 'attack', dmg: 11 },
      { kind: 'attack', dmg: 6, hits: 2 },
    ],
  },
  lantern_eel: {
    name: 'Lantern Eel', kind: 'eel', hp: [26, 34], hue: 150,
    pattern: [
      { kind: 'attack', dmg: 7 },
      { kind: 'debuff', weak: 1 },
      { kind: 'attack', dmg: 12 },
      { kind: 'buff', strength: 2 },
    ],
  },
  jelly_drifter: {
    name: 'Jelly Drifter', kind: 'jelly', hp: [24, 30], hue: 285,
    pattern: [
      { kind: 'debuff', vuln: 1 },
      { kind: 'attack', dmg: 9 },
      { kind: 'attack', dmg: 5, hits: 2 },
      { kind: 'block', amt: 8 },
    ],
  },
  barnacle_brute: {
    name: 'Barnacle Brute', kind: 'brute', hp: [52, 62], hue: 35, elite: true,
    pattern: [
      { kind: 'attack', dmg: 13 },
      { kind: 'block', amt: 14 },
      { kind: 'attack', dmg: 8, hits: 2 },
      { kind: 'buff', strength: 2 },
      { kind: 'attack', dmg: 17 },
    ],
  },
  gloam_angler: {
    name: 'Gloam Angler', kind: 'angler', hp: [48, 58], hue: 220, elite: true,
    pattern: [
      { kind: 'debuff', weak: 1, vuln: 1 },
      { kind: 'attack', dmg: 15 },
      { kind: 'attack', dmg: 7, hits: 3 },
      { kind: 'block', amt: 12 },
    ],
  },
  drowned_gardener: {
    name: 'The Drowned Gardener', kind: 'gardener', hp: [106, 106], hue: 95, boss: true,
    pattern: [
      { kind: 'attack', dmg: 12 },
      { kind: 'debuff', weak: 1, vuln: 1 },
      { kind: 'attack', dmg: 7, hits: 3 },
      { kind: 'block', amt: 16 },
      { kind: 'buff', strength: 2 },
      { kind: 'attack', dmg: 20 },
    ],
  },
};

// Encounter tables by room type and depth (column 0..6). Each entry is a list of foe ids.
export const ENCOUNTERS = {
  battle: [
    [['reef_crab'], ['lantern_eel'], ['jelly_drifter', 'reef_crab']],
    [['reef_crab', 'lantern_eel'], ['jelly_drifter', 'jelly_drifter'], ['reef_crab', 'jelly_drifter']],
    [['lantern_eel', 'lantern_eel'], ['reef_crab', 'lantern_eel'], ['jelly_drifter', 'lantern_eel', 'jelly_drifter']],
    [['reef_crab', 'reef_crab'], ['lantern_eel', 'jelly_drifter', 'reef_crab'], ['jelly_drifter', 'reef_crab', 'lantern_eel']],
  ],
  elite: [[['barnacle_brute']], [['gloam_angler']], [['barnacle_brute', 'jelly_drifter']]],
  boss: [[['drowned_gardener']]],
};

export function intentLabel(intent, foe) {
  if (!intent) return '';
  if (intent.kind === 'attack') {
    const dmg = Math.max(0, intent.dmg + (foe.strength || 0) - (foe.weak > 0 ? Math.ceil(intent.dmg * 0.25) : 0));
    return `⚔ ${dmg}${intent.hits > 1 ? `×${intent.hits}` : ''}`;
  }
  if (intent.kind === 'block') return `🛡 ${intent.amt}`;
  if (intent.kind === 'buff') return `✿ +${intent.strength} Bloom`;
  if (intent.kind === 'debuff') return '☾ Hex';
  return '';
}
