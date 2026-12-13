// Seeded RNG (mulberry32) so a run seed fully determines the map,
// encounters, rewards and shuffles. No Math.random anywhere in the game.

export function hashSeed(str) {
  let h = 2166136261 >>> 0;
  const s = String(str);
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export class Rng {
  constructor(seed) {
    this.state = (typeof seed === 'number' ? seed : hashSeed(seed)) >>> 0;
    if (this.state === 0) this.state = 0x9e3779b9;
  }
  next() {
    this.state = (this.state + 0x6d2b79f5) >>> 0;
    let t = this.state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  // integer in [min, max] inclusive
  int(min, max) {
    return min + Math.floor(this.next() * (max - min + 1));
  }
  chance(p) {
    return this.next() < p;
  }
  pick(arr) {
    return arr[Math.floor(this.next() * arr.length)];
  }
  shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(this.next() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  // weighted pick: items have .weight (default 1)
  weighted(items) {
    let total = 0;
    for (const it of items) total += it.weight ?? 1;
    let roll = this.next() * total;
    for (const it of items) {
      roll -= it.weight ?? 1;
      if (roll <= 0) return it;
    }
    return items[items.length - 1];
  }
  // derive an independent stream (map gen, rewards, ...) from this seed
  fork(label) {
    return new Rng((this.state ^ hashSeed(label)) >>> 0);
  }
}

const SEED_WORDS = [
  'VERDIGRIS', 'BRAMBLE', 'SUNSHOWER', 'COPPER', 'PETAL', 'THISTLE',
  'GLOAMING', 'TRELLIS', 'MARIGOLD', 'RUST', 'POLLEN', 'QUINCE',
];

export function randomSeedString(rngLike) {
  const r = rngLike || new Rng((Date.now() ^ (performance.now() * 1000)) >>> 0);
  return `${r.pick(SEED_WORDS)}-${r.int(100, 999)}`;
}
