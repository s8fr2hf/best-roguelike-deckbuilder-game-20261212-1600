// Card definitions. Effects are declarative (`fx`) and interpreted by
// combat.js; a handful of cards use a named `special` the engine knows.
// `up` is merged over the base card when the card is upgraded (+).

export const CARDS = {
  // ---- starters -------------------------------------------------------
  prune: {
    name: 'Prune', cost: 1, type: 'attack', rarity: 'starter', target: 'enemy',
    art: 'shears', fx: { dmg: 6 }, up: { fx: { dmg: 9 } },
    flavor: 'Snip. Snip. Order returns.',
  },
  barkguard: {
    name: 'Bark Guard', cost: 1, type: 'skill', rarity: 'starter', target: 'self',
    art: 'shield', fx: { block: 6 }, up: { fx: { block: 9 } },
    flavor: 'Old oak remembers every winter.',
  },

  // ---- commons --------------------------------------------------------
  thornlash: {
    name: 'Thorn Lash', cost: 1, type: 'attack', rarity: 'common', target: 'enemy',
    art: 'thorn', fx: { dmg: 5, sap: 2 }, up: { fx: { dmg: 7, sap: 3 } },
    flavor: 'It keeps bleeding sap long after.',
  },
  spadeswing: {
    name: 'Spade Swing', cost: 2, type: 'attack', rarity: 'common', target: 'enemy',
    art: 'spade', fx: { dmg: 13 }, up: { fx: { dmg: 17 } },
    flavor: 'For digging. Mostly.',
  },
  pollenburst: {
    name: 'Pollen Burst', cost: 1, type: 'attack', rarity: 'common', target: 'all',
    art: 'pollen', fx: { dmg: 5 }, up: { fx: { dmg: 7 } },
    flavor: 'Achoo, but weaponised.',
  },
  vinesnap: {
    name: 'Vine Snap', cost: 0, type: 'attack', rarity: 'common', target: 'enemy',
    art: 'vine', fx: { dmg: 3 }, up: { fx: { dmg: 5 } },
    flavor: 'Quick as a whip of green.',
  },
  hedgetrimmer: {
    name: 'Hedge Trimmer', cost: 1, type: 'attack', rarity: 'common', target: 'enemy',
    art: 'shears', fx: { dmg: 8 }, up: { fx: { dmg: 11 } },
    flavor: 'The hedge never stood a chance.',
  },
  acornmortar: {
    name: 'Acorn Mortar', cost: 2, type: 'attack', rarity: 'common', target: 'all',
    art: 'acorn', fx: { dmg: 8 }, up: { fx: { dmg: 11 } },
    flavor: 'Incoming seeds!',
  },
  rainbarrel: {
    name: 'Rain Barrel', cost: 1, type: 'skill', rarity: 'common', target: 'self',
    art: 'rain', fx: { block: 8 }, up: { fx: { block: 11 } },
    flavor: 'Saved for a dry day. Today is dry.',
  },
  compost: {
    name: 'Compost Heap', cost: 1, type: 'skill', rarity: 'common', target: 'self',
    art: 'sprout', fx: { draw: 2 }, up: { fx: { draw: 3 } },
    flavor: 'Everything rots into something useful.',
  },
  sunshade: {
    name: 'Sunshade', cost: 2, type: 'skill', rarity: 'common', target: 'self',
    art: 'sun', fx: { block: 12 }, up: { fx: { block: 16 } },
    flavor: 'A parasol of woven brass leaves.',
  },
  fertilizer: {
    name: 'Fertilizer', cost: 1, type: 'skill', rarity: 'common', target: 'self',
    art: 'sprout', fx: { str: 2, exhaust: true }, up: { fx: { str: 3, exhaust: true } },
    flavor: 'Smells awful. Works wonders.',
  },
  dewcatcher: {
    name: 'Dewcatcher', cost: 0, type: 'skill', rarity: 'common', target: 'self',
    art: 'dew', fx: { block: 3, draw: 1 }, up: { fx: { block: 5, draw: 1 } },
    flavor: 'Morning, gathered by the cupful.',
  },
  sapspray: {
    name: 'Sap Spray', cost: 1, type: 'skill', rarity: 'common', target: 'enemy',
    art: 'dew', fx: { sap: 4 }, up: { fx: { sap: 6 } },
    flavor: 'Sticky, sweet, and slowly fatal.',
  },

  // ---- uncommons ------------------------------------------------------
  solarflare: {
    name: 'Solar Flare', cost: 'X', type: 'attack', rarity: 'uncommon', target: 'enemy',
    art: 'sun', fx: { dmgPerEnergy: 5 }, up: { fx: { dmgPerEnergy: 7 } },
    flavor: 'Spend every drop of daylight at once.',
  },
  rosewhip: {
    name: 'Rose Whip', cost: 1, type: 'attack', rarity: 'uncommon', target: 'enemy',
    art: 'rose', fx: { dmg: 7, vuln: 2 }, up: { fx: { dmg: 9, vuln: 3 } },
    flavor: 'Beautiful. Then it opens you up.',
  },
  waspnest: {
    name: 'Wasp Nest', cost: 1, type: 'attack', rarity: 'uncommon', target: 'random',
    art: 'bee', fx: { dmg: 3, hits: 3 }, up: { fx: { dmg: 3, hits: 4 } },
    flavor: 'Shake well. Throw far.',
  },
  clockworkshears: {
    name: 'Clockwork Shears', cost: 2, type: 'attack', rarity: 'uncommon', target: 'enemy',
    art: 'gear', fx: { dmg: 4, hits: 3 }, up: { fx: { dmg: 5, hits: 3 } },
    flavor: 'Tick. Snip. Tick. Snip. Tick. Snip.',
  },
  pruningsaw: {
    name: 'Pruning Saw', cost: 1, type: 'attack', rarity: 'uncommon', target: 'enemy',
    art: 'saw', fx: { dmg: 9, drawOnKill: 2 }, up: { fx: { dmg: 12, drawOnKill: 2 } },
    flavor: 'Finish the branch, start another.',
  },
  graftingknife: {
    name: 'Grafting Knife', cost: 1, type: 'attack', rarity: 'uncommon', target: 'enemy',
    art: 'knife', fx: { dmg: 6, heal: 3 }, up: { fx: { dmg: 8, heal: 4 } },
    flavor: 'What it takes, it gives back.',
  },
  stormpruning: {
    name: 'Storm Pruning', cost: 2, type: 'attack', rarity: 'uncommon', target: 'all',
    art: 'storm', fx: { dmg: 7, vuln: 1 }, up: { fx: { dmg: 9, vuln: 2 } },
    flavor: 'The wind does the trimming now.',
  },
  glasshouse: {
    name: 'Glasshouse', cost: 1, type: 'skill', rarity: 'uncommon', target: 'self',
    art: 'glass', fx: { block: 7, draw: 1 }, up: { fx: { block: 10, draw: 1 } },
    flavor: 'Warm inside. Safe inside. Mostly.',
  },
  moonpetaltea: {
    name: 'Moonpetal Tea', cost: 1, type: 'skill', rarity: 'uncommon', target: 'self',
    art: 'moon', fx: { heal: 7, exhaust: true }, up: { fx: { heal: 10, exhaust: true } },
    flavor: 'Brewed under a patient moon.',
  },
  ironbark: {
    name: 'Ironbark', cost: 2, type: 'skill', rarity: 'uncommon', target: 'self',
    art: 'shield', fx: { block: 14, dex: 1, exhaust: true },
    up: { fx: { block: 18, dex: 1, exhaust: true } },
    flavor: 'Bark that rings like a bell.',
  },
  seedvault: {
    name: 'Seed Vault', cost: 1, type: 'skill', rarity: 'uncommon', target: 'self',
    art: 'acorn', fx: { draw: 3, exhaust: true }, up: { cost: 0, fx: { draw: 3, exhaust: true } },
    flavor: 'Every future garden, in one drawer.',
  },
  pollinate: {
    name: 'Pollinate', cost: 0, type: 'skill', rarity: 'uncommon', target: 'self',
    art: 'bee', fx: { energy: 1, draw: 1, exhaust: true },
    up: { fx: { energy: 2, draw: 1, exhaust: true } },
    flavor: 'The bees do the paperwork.',
  },
  deeproots: {
    name: 'Deep Roots', cost: 1, type: 'power', rarity: 'uncommon', target: 'self',
    art: 'roots', fx: { dex: 2 }, up: { fx: { dex: 3 } },
    flavor: 'Nothing moves what is rooted deep.',
  },
  thorncrown: {
    name: 'Thorn Crown', cost: 1, type: 'power', rarity: 'uncommon', target: 'self',
    art: 'thorn', fx: { thorns: 4 }, up: { fx: { thorns: 6 } },
    flavor: 'Let them come. Let them bleed.',
  },
  morningdew: {
    name: 'Morning Dew', cost: 1, type: 'power', rarity: 'uncommon', target: 'self',
    art: 'dew', fx: { regen: 3 }, up: { fx: { regen: 4 } },
    flavor: 'Each dawn, a little mending.',
  },
  trellis: {
    name: 'Trellis', cost: 1, type: 'skill', rarity: 'uncommon', target: 'self',
    art: 'vine', fx: { block: 6, str: 1 }, up: { fx: { block: 9, str: 1 } },
    flavor: 'Something to climb. Something to lean on.',
  },
  wiltinggaze: {
    name: 'Wilting Gaze', cost: 1, type: 'skill', rarity: 'uncommon', target: 'all',
    art: 'moon', fx: { weak: 2 }, up: { fx: { weak: 3 } },
    flavor: 'Even brass forgets how to stand tall.',
  },

  // ---- rares ----------------------------------------------------------
  photosynthesis: {
    name: 'Photosynthesis', cost: 2, type: 'power', rarity: 'rare', target: 'self',
    art: 'sun', fx: { energyPerTurn: 1 }, up: { cost: 1, fx: { energyPerTurn: 1 } },
    flavor: 'Drink the light. Spend it twice.',
  },
  queensbane: {
    name: 'Queensbane', cost: 2, type: 'attack', rarity: 'rare', target: 'enemy',
    art: 'rose', fx: { dmg: 14, special: 'doubleSap' },
    up: { fx: { dmg: 18, special: 'doubleSap' } },
    flavor: 'Bred for one throat in particular.',
  },
  overgrowth: {
    name: 'Overgrowth', cost: 3, type: 'attack', rarity: 'rare', target: 'all',
    art: 'vine', fx: { dmg: 12, sap: 4 }, up: { fx: { dmg: 15, sap: 5 } },
    flavor: 'The garden stops asking permission.',
  },
  goldenhour: {
    name: 'Golden Hour', cost: 1, type: 'skill', rarity: 'rare', target: 'self',
    art: 'sun', fx: { draw: 4, energy: 1, exhaust: true },
    up: { fx: { draw: 5, energy: 1, exhaust: true } },
    flavor: 'One perfect minute, stretched thin.',
  },
  ancientoak: {
    name: 'Ancient Oak', cost: 3, type: 'skill', rarity: 'rare', target: 'self',
    art: 'shield', fx: { block: 22, thorns: 3 }, up: { fx: { block: 28, thorns: 4 } },
    flavor: 'It was old when the gears were new.',
  },
  timelapse: {
    name: 'Time-Lapse', cost: 0, type: 'skill', rarity: 'rare', target: 'self',
    art: 'gear', fx: { energy: 2, draw: 2, exhaust: true },
    up: { fx: { energy: 3, draw: 2, exhaust: true } },
    flavor: 'A whole season, between two heartbeats.',
  },
  rustbloom: {
    name: 'Rustbloom', cost: 2, type: 'skill', rarity: 'rare', target: 'all',
    art: 'rose', fx: { sap: 6, weak: 2 }, up: { fx: { sap: 8, weak: 2 } },
    flavor: 'It flowers exactly once, in orange.',
  },
  verdigrisheart: {
    name: 'Verdigris Heart', cost: 2, type: 'power', rarity: 'rare', target: 'self',
    art: 'gear', fx: { str: 2, dex: 2, regen: 2 },
    up: { fx: { str: 3, dex: 3, regen: 2 } },
    flavor: 'Copper, patience, and a slow green fire.',
  },
};

let uidCounter = 1;
export function makeCard(id, up = false) {
  return { uid: uidCounter++, id, up };
}

export function cardDef(inst) {
  const base = CARDS[inst.id];
  if (!inst.up || !base.up) return { ...base, id: inst.id, up: false };
  return {
    ...base,
    id: inst.id,
    up: true,
    cost: base.up.cost ?? base.cost,
    fx: { ...base.fx, ...(base.up.fx || {}) },
  };
}

export function starterDeck() {
  const deck = [];
  for (let i = 0; i < 4; i++) deck.push(makeCard('prune'));
  for (let i = 0; i < 4; i++) deck.push(makeCard('barkguard'));
  deck.push(makeCard('thornlash'));
  deck.push(makeCard('compost'));
  return deck;
}

export const REWARD_POOL = Object.keys(CARDS).filter(
  (id) => CARDS[id].rarity !== 'starter',
);

// Roll `count` distinct reward cards. Elite/boss fights tilt rarer.
export function rollCardRewards(rng, count, quality = 0) {
  const picked = [];
  let guard = 0;
  while (picked.length < count && guard++ < 200) {
    const roll = rng.next() + quality;
    const rarity = roll > 0.94 ? 'rare' : roll > 0.62 ? 'uncommon' : 'common';
    const pool = REWARD_POOL.filter(
      (id) => CARDS[id].rarity === rarity && !picked.includes(id),
    );
    if (!pool.length) continue;
    picked.push(rng.pick(pool));
  }
  return picked;
}

export function cardPrice(id, rng) {
  const rarity = CARDS[id].rarity;
  const base = rarity === 'rare' ? 150 : rarity === 'uncommon' ? 75 : 48;
  return Math.round(base * (0.9 + rng.next() * 0.25));
}

// Human-readable rules text, computed from fx so upgrades stay truthful.
export function cardText(def) {
  const fx = def.fx;
  const parts = [];
  if (fx.dmgPerEnergy) {
    parts.push(`Deal <b>${fx.dmgPerEnergy}</b> damage for each Sunlight spent.`);
  }
  if (fx.dmg) {
    const times = fx.hits && fx.hits > 1 ? ` <b>${fx.hits}</b> times` : '';
    const who = def.target === 'all' ? ' to <b>ALL</b> enemies'
      : def.target === 'random' ? ' to a <b>random</b> enemy' : '';
    parts.push(`Deal <b>${fx.dmg}</b> damage${times}${who}.`);
  }
  if (fx.block) parts.push(`Gain <b>${fx.block}</b> Bark.`);
  if (fx.sap) {
    const who = def.target === 'all' ? ' to ALL enemies' : '';
    parts.push(`Apply <b>${fx.sap} Sap</b>${who}.`);
  }
  if (fx.vuln) {
    const who = def.target === 'all' ? ' to ALL enemies' : '';
    parts.push(`Apply <b>${fx.vuln} Exposed</b>${who}.`);
  }
  if (fx.weak) {
    const who = def.target === 'all' ? ' to ALL enemies' : '';
    parts.push(`Apply <b>${fx.weak} Wilted</b>${who}.`);
  }
  if (fx.special === 'doubleSap') parts.push(`<b>Double</b> the target's Sap.`);
  if (fx.str) parts.push(`Gain <b>${fx.str} Strength</b>.`);
  if (fx.dex) parts.push(`Gain <b>${fx.dex} Dexterity</b>.`);
  if (fx.thorns) parts.push(`Gain <b>${fx.thorns} Thorns</b>.`);
  if (fx.regen) parts.push(`Gain <b>${fx.regen} Regrowth</b>.`);
  if (fx.energyPerTurn) parts.push(`Gain <b>${fx.energyPerTurn} Sunlight</b> each turn.`);
  if (fx.energy) parts.push(`Gain <b>${fx.energy} Sunlight</b>.`);
  if (fx.draw) parts.push(`Draw <b>${fx.draw}</b> card${fx.draw > 1 ? 's' : ''}.`);
  if (fx.drawOnKill) parts.push(`If this kills, draw <b>${fx.drawOnKill}</b> cards.`);
  if (fx.heal) parts.push(`Heal <b>${fx.heal}</b> HP.`);
  if (fx.exhaust) parts.push('<i>Exhaust.</i>');
  return parts.join(' ');
}
