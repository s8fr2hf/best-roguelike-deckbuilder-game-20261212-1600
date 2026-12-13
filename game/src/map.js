// Branching garden map: 8 floors of choices, then the Rust Queen.
// Nodes sit on a 5-column trellis; edges only reach one column sideways,
// so every route is a real decision, never a teleport.

export const NODE_TYPES = {
  battle: { icon: '⚔', label: 'Battle', desc: 'A rogue garden beast blocks the path.' },
  elite: { icon: '♛', label: 'Elite', desc: 'A champion of the garden. Hard fight, relic reward.' },
  rest: { icon: '⛺', label: 'Greenhouse', desc: 'Rest to heal, or upgrade a card.' },
  shop: { icon: '🪙', label: 'Potting Shed', desc: 'Buy cards, a relic, potions — or compost a card away.' },
  treasure: { icon: '🎁', label: 'Treasure', desc: 'Something glints in the mulch. A relic, free.' },
  event: { icon: '?', label: 'Strange Grove', desc: 'Something odd grows here. Choices have prices.' },
  boss: { icon: '👑', label: 'The Rust Queen', desc: 'She winds the garden. She must be unwound.' },
};

const FLOORS = 8; // floors 0..7, boss on floor 8
const COLS = 5;

export function generateMap(rng) {
  // Path-based generation: several gardeners' trails wander up the
  // trellis one column at a time, merging where they cross. Every edge
  // is short, every node is reachable, and routes genuinely diverge.
  const nodes = [];
  const byFloor = Array.from({ length: FLOORS + 1 }, () => []);
  const grid = new Map(); // "floor,col" -> node
  let id = 0;

  const nodeAt = (floor, col) => {
    const key = `${floor},${col}`;
    if (!grid.has(key)) {
      const node = { id: id++, floor, col, type: 'battle', next: [] };
      grid.set(key, node);
      nodes.push(node);
      byFloor[floor].push(node);
    }
    return grid.get(key);
  };

  const PATHS = 6;
  const starts = rng.shuffle([0, 1, 2, 3, 4, 2]);
  for (let p = 0; p < PATHS; p++) {
    let col = starts[p];
    let prev = nodeAt(0, col);
    for (let floor = 1; floor < FLOORS; floor++) {
      col = Math.max(0, Math.min(COLS - 1, col + rng.int(-1, 1)));
      const node = nodeAt(floor, col);
      if (!prev.next.includes(node.id)) prev.next.push(node.id);
      prev = node;
    }
  }
  // Sort rows left-to-right for stable rendering, then reindex ids so
  // nodes[id] is always the node with that id.
  for (const row of byFloor) row.sort((a, b) => a.col - b.col);
  const boss = { id: 0, floor: FLOORS, col: 2, type: 'boss', next: [] };
  byFloor[FLOORS] = [boss];
  const ordered = [];
  for (let floor = 0; floor <= FLOORS; floor++) ordered.push(...byFloor[floor]);
  const remap = new Map();
  ordered.forEach((node, i) => { remap.set(node.id, i); });
  // Boss was created last but must keep a unique pre-remap id.
  remap.set('boss', ordered.length - 1);
  for (const node of ordered) {
    node.next = node.next.map((nextId) => remap.get(nextId));
  }
  ordered.forEach((node, i) => { node.id = i; });
  for (const node of byFloor[FLOORS - 1]) node.next = [boss.id];

  assignTypes(rng, byFloor);
  return { nodes: ordered, byFloor, bossId: boss.id, floors: FLOORS };
}

function assignTypes(rng, byFloor) {
  const set = (floor, type, avoid = []) => {
    const row = byFloor[floor].filter((n) => n.type === 'battle' && !avoid.includes(n.id));
    if (row.length) rng.pick(row).type = type;
  };
  // Fixed beats so every run has a shape: a shop early, treasure mid,
  // a breather right before the Queen.
  set(2, 'shop');
  set(4, 'treasure');
  set(5, 'shop');
  for (const node of byFloor[7]) node.type = rng.chance(0.7) ? 'rest' : 'shop';
  if (!byFloor[7].some((n) => n.type === 'rest')) byFloor[7][0].type = 'rest';

  // Elites guard the upper floors; events and rests sprinkle the rest.
  set(3, 'elite');
  set(5, 'elite');
  set(6, 'elite');
  for (let floor = 1; floor <= 6; floor++) {
    for (const node of byFloor[floor]) {
      if (node.type !== 'battle') continue;
      const roll = rng.next();
      if (roll < 0.16) node.type = 'event';
      else if (roll < 0.26 && floor >= 2) node.type = 'rest';
      else if (roll < 0.32) node.type = 'shop';
    }
  }
}

export function nodeById(map, id) {
  return map.nodes[id];
}

// Which nodes can the gardener step to right now?
export function reachableNodes(map, currentId) {
  if (currentId === null || currentId === undefined) {
    return map.byFloor[0].map((n) => n.id);
  }
  return nodeById(map, currentId).next.slice();
}
