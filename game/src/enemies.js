// Enemy definitions: stats, move patterns (intents), and which SVG
// silhouette render.js should draw. Move kinds: attack, block, buff,
// debuff, attackDebuff, summon.

export const ENEMIES = {
  pollenwisp: {
    name: 'Pollen Wisp', hp: [14, 18], art: 'wisp', scale: 0.82,
    moves: [
      { kind: 'attack', dmg: 5, weight: 3 },
      { kind: 'debuff', weak: 1, weight: 2 },
      { kind: 'attack', dmg: 3, hits: 2, weight: 2 },
    ],
  },
  thornpup: {
    name: 'Thorn Pup', hp: [23, 28], art: 'hound', scale: 0.95,
    moves: [
      { kind: 'attack', dmg: 6, weight: 4 },
      { kind: 'attack', dmg: 4, hits: 2, weight: 2 },
      { kind: 'buff', str: 2, weight: 1 },
    ],
  },
  brassbeetle: {
    name: 'Brass Beetle', hp: [31, 38], art: 'beetle', scale: 1.0,
    moves: [
      { kind: 'attack', dmg: 7, weight: 3 },
      { kind: 'block', amt: 9, weight: 2 },
      { kind: 'attackDebuff', dmg: 6, vuln: 1, weight: 2 },
    ],
  },
  sporecap: {
    name: 'Sporecap', hp: [25, 31], art: 'mushroom', scale: 0.95,
    moves: [
      { kind: 'attack', dmg: 6, weight: 3 },
      { kind: 'debuff', sap: 3, weight: 2 },
      { kind: 'block', amt: 7, weight: 1 },
    ],
  },
  gearcrow: {
    name: 'Gearcrow', hp: [27, 34], art: 'crow', scale: 0.95,
    moves: [
      { kind: 'attack', dmg: 4, hits: 2, weight: 3 },
      { kind: 'debuff', weak: 2, weight: 2 },
      { kind: 'attack', dmg: 9, weight: 2 },
    ],
  },
  hoseserpent: {
    name: 'Hose Serpent', hp: [40, 49], art: 'serpent', scale: 1.05,
    moves: [
      { kind: 'attack', dmg: 8, weight: 3 },
      { kind: 'attackDebuff', dmg: 7, sap: 2, weight: 2 },
      { kind: 'buff', str: 3, weight: 1 },
    ],
  },
  brasssnail: {
    name: 'Brass Snail', hp: [43, 52], art: 'snail', scale: 1.05,
    moves: [
      { kind: 'block', amt: 11, weight: 3 },
      { kind: 'attack', dmg: 10, weight: 3 },
      { kind: 'buff', str: 2, weight: 1 },
    ],
  },
  topiaryknight: {
    name: 'Topiary Knight', hp: [76, 86], art: 'knight', scale: 1.18, elite: true,
    moves: [
      { kind: 'attack', dmg: 11, weight: 3 },
      { kind: 'attack', dmg: 6, hits: 2, weight: 2 },
      { kind: 'block', amt: 12, weight: 2 },
      { kind: 'buff', str: 3, weight: 1 },
    ],
  },
  sundialgolem: {
    name: 'Sundial Golem', hp: [88, 100], art: 'golem', scale: 1.22, elite: true,
    moves: [
      { kind: 'attack', dmg: 14, weight: 3 },
      { kind: 'debuff', vuln: 2, weight: 2 },
      { kind: 'attackDebuff', dmg: 9, weak: 1, weight: 2 },
      { kind: 'block', amt: 16, weight: 1 },
    ],
  },
  rustqueen: {
    name: 'The Rust Queen', hp: [148, 148], art: 'queen', scale: 1.38, boss: true,
    moves: [
      { kind: 'attack', dmg: 10, hits: 2, weight: 3 },
      { kind: 'summon', summon: 'pollenwisp', weight: 1 },
      { kind: 'attackDebuff', dmg: 13, sap: 3, weight: 2 },
      { kind: 'buff', str: 3, weight: 1 },
      { kind: 'debuff', weak: 2, vuln: 1, weight: 1 },
    ],
  },
};

// Encounter tables by depth. Each entry is a list of enemy ids.
const EARLY = [
  ['thornpup'], ['pollenwisp', 'pollenwisp'], ['brassbeetle'],
  ['sporecap'], ['thornpup', 'pollenwisp'],
];
const MID = [
  ['gearcrow', 'thornpup'], ['brassbeetle', 'sporecap'],
  ['hoseserpent'], ['pollenwisp', 'pollenwisp', 'pollenwisp'],
  ['gearcrow', 'gearcrow'], ['brasssnail'],
];
const LATE = [
  ['hoseserpent', 'gearcrow'], ['brasssnail', 'sporecap'],
  ['brassbeetle', 'brassbeetle'], ['hoseserpent', 'pollenwisp', 'pollenwisp'],
  ['gearcrow', 'brassbeetle', 'sporecap'],
];

export function rollEncounter(rng, floor, kind) {
  if (kind === 'boss') return ['rustqueen'];
  if (kind === 'elite') return [rng.pick(['topiaryknight', 'sundialgolem'])];
  const table = floor <= 1 ? EARLY : floor <= 4 ? MID : LATE;
  return rng.pick(table).slice();
}

// Pick the next intent: weighted, but never the same move 3 turns running,
// and the Queen stops summoning when the court is already full.
export function rollIntent(rng, enemy, enemyCount) {
  const def = ENEMIES[enemy.defId];
  let moves = def.moves.filter(
    (m) => m.kind !== 'summon' || enemyCount < 3,
  );
  if (enemy.sameMoveCount >= 2) {
    const filtered = moves.filter((m) => m !== enemy.intent);
    if (filtered.length) moves = filtered;
  }
  // The Queen enrages below half health: heavier attacks, no summoning.
  if (def.boss && enemy.hp <= enemy.maxHp / 2) {
    moves = moves
      .filter((m) => m.kind !== 'summon')
      .map((m) => (m.kind === 'attack' ? { ...m, weight: m.weight + 2 } : m));
  }
  return rng.weighted(moves);
}

export function intentInfo(move, enemy) {
  if (!move) return { icon: '?', label: '', tip: '' };
  const str = enemy.str || 0;
  switch (move.kind) {
    case 'attack': {
      const per = move.dmg + str;
      const label = move.hits > 1 ? `${per}×${move.hits}` : `${per}`;
      return {
        icon: '⚔', label, cls: 'intent-attack',
        tip: `Intent: attack for ${per}${move.hits > 1 ? ` damage ${move.hits} times` : ' damage'}.`,
      };
    }
    case 'block':
      return { icon: '🛡', label: `${move.amt}`, cls: 'intent-block', tip: `Intent: gain ${move.amt} Bark.` };
    case 'buff':
      return { icon: '⬆', label: `+${move.str}`, cls: 'intent-buff', tip: `Intent: gain ${move.str} Strength.` };
    case 'debuff': {
      const bits = [];
      if (move.weak) bits.push(`${move.weak} Wilted`);
      if (move.vuln) bits.push(`${move.vuln} Exposed`);
      if (move.sap) bits.push(`${move.sap} Sap`);
      return { icon: '⬇', label: '', cls: 'intent-debuff', tip: `Intent: apply ${bits.join(' and ')} to you.` };
    }
    case 'attackDebuff': {
      const per = move.dmg + str;
      const bits = [];
      if (move.weak) bits.push(`${move.weak} Wilted`);
      if (move.vuln) bits.push(`${move.vuln} Exposed`);
      if (move.sap) bits.push(`${move.sap} Sap`);
      return {
        icon: '⚔', label: `${per}`, cls: 'intent-attack',
        tip: `Intent: attack for ${per} and apply ${bits.join(' and ')}.`,
      };
    }
    case 'summon':
      return { icon: '✦', label: '', cls: 'intent-buff', tip: 'Intent: summon a minion.' };
    default:
      return { icon: '?', label: '', tip: '' };
  }
}
