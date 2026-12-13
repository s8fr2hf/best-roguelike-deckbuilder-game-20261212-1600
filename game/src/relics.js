// Relics (passive treasures) and potions (one-shot consumables).
// combat.js / main.js check `run.relics.includes(id)` for each effect.

export const RELICS = {
  wateringcan: {
    name: 'Brass Watering Can', icon: '🫗',
    desc: 'Heal 3 HP after each combat.',
  },
  sunstone: {
    name: 'Sunstone', icon: '☀',
    desc: 'Gain 1 extra Sunlight on the first turn of each combat.',
  },
  thorngloves: {
    name: 'Thorn Gloves', icon: '🧤',
    desc: 'Start each combat with 1 Strength.',
  },
  barkamulet: {
    name: 'Bark Amulet', icon: '🪵',
    desc: 'Start each combat with 1 Dexterity.',
  },
  seedpouch: {
    name: 'Seed Pouch', icon: '👛',
    desc: 'Gain 30% more gold from combats.',
  },
  terrarium: {
    name: 'Glass Terrarium', icon: '🔮',
    desc: 'Start each combat with 10 Bark.',
  },
  pocketsundial: {
    name: 'Pocket Sundial', icon: '🧭',
    desc: 'Draw 2 extra cards on the first turn of each combat.',
  },
  rustykey: {
    name: 'Rusty Key', icon: '🗝',
    desc: 'Shop prices are 25% lower.',
  },
  beehive: {
    name: 'Pocket Beehive', icon: '🐝',
    desc: 'Start each combat with 3 Thorns.',
  },
  moonpetal: {
    name: 'Moonpetal Charm', icon: '🌙',
    desc: '+12 Max HP. Rest sites heal 50% instead of 30%.',
  },
  copperheart: {
    name: 'Copper Heart', icon: '🧡',
    desc: 'When you would die, survive at 1 HP instead. Once per run.',
  },
  goldenacorn: {
    name: 'Golden Acorn', icon: '🌰',
    desc: 'Card rewards offer 4 choices instead of 3.',
  },
};

export const POTIONS = {
  suntic: {
    name: 'Sun Tonic', icon: '🧪', price: 48,
    desc: 'Heal 16 HP.',
  },
  emberflask: {
    name: 'Ember Flask', icon: '🔥', price: 52,
    desc: 'Deal 14 damage to ALL enemies.',
  },
  barkbrew: {
    name: 'Bark Brew', icon: '🍺', price: 42,
    desc: 'Gain 14 Bark.',
  },
  claritydraught: {
    name: 'Clarity Draught', icon: '💧', price: 50,
    desc: 'Draw 3 cards and gain 1 Sunlight.',
  },
};

export function rollRelic(rng, owned) {
  const pool = Object.keys(RELICS).filter((id) => !owned.includes(id));
  if (!pool.length) return null;
  return rng.pick(pool);
}

export function rollPotion(rng) {
  return rng.pick(Object.keys(POTIONS));
}
