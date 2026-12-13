// Verdigris — game orchestration: run state, screens, input, effects.
// Logic lives in combat.js / map.js / cards.js; pixels live in render.js.

import { Rng, randomSeedString } from './rng.js';
import {
  CARDS, makeCard, cardDef, starterDeck, rollCardRewards, cardPrice,
} from './cards.js';
import { ENEMIES, rollEncounter } from './enemies.js';
import { RELICS, POTIONS, rollRelic, rollPotion } from './relics.js';
import { generateMap, reachableNodes } from './map.js';
import {
  createCombat, startPlayerTurn, playCard, endTurn, usePotion, canPlay,
} from './combat.js';
import {
  backgroundHtml, titleHtml, mapHtml, combatHtml, rewardHtml, shopHtml,
  restHtml, eventHtml, treasureHtml, endHtml, modalHtml,
} from './render.js';
import { initAudio, setMuted, isMuted, sfx } from './audio.js';

const params = new URLSearchParams(location.search);
const SHOT = params.get('shot');

const app = {
  screen: 'title',
  run: null,
  combat: null,
  selectedCard: null,
  modal: null,
  reward: null,
  shop: null,
  event: null,
  treasure: null,
  reachable: [],
  seedInput: params.get('seed') || randomSeedString(),
  muted: false,
  best: loadBest(),
};
window.__verdigris = app;

function loadBest() {
  try { return JSON.parse(localStorage.getItem('verdigris-best')); }
  catch { return null; }
}
function saveBest(victory) {
  const run = app.run;
  const entry = {
    victory, floor: run.floor ?? 0, kills: run.stats.kills, seed: run.seed,
  };
  const better = !app.best
    || (entry.victory && !app.best.victory)
    || entry.floor > app.best.floor
    || (entry.floor === app.best.floor && entry.kills > app.best.kills);
  if (better) {
    app.best = entry;
    try { localStorage.setItem('verdigris-best', JSON.stringify(entry)); } catch { /* private mode */ }
  }
}

// ---------------------------------------------------------------- run setup
function newRun(seed) {
  const master = new Rng(seed);
  const run = {
    seed,
    rng: master.fork('run'),
    map: generateMap(master.fork('map')),
    currentNodeId: null,
    visited: [],
    floor: null,
    hp: 80,
    maxHp: 80,
    gold: 99,
    deck: starterDeck(),
    relics: [],
    potions: ['suntic'],
    removeCount: 0,
    copperHeartUsed: false,
    stats: { kills: 0, cardsPlayed: 0, goldEarned: 0, floors: 0 },
  };
  app.run = run;
  app.combat = null;
  app.selectedCard = null;
  app.modal = null;
  app.reachable = reachableNodes(run.map, null);
  app.screen = 'map';
}

function gainGold(amount) {
  app.run.gold += amount;
  app.run.stats.goldEarned += amount;
}

function gainRelic(id) {
  if (!id || app.run.relics.includes(id)) return;
  app.run.relics.push(id);
  if (id === 'moonpetal') {
    app.run.maxHp += 12;
    app.run.hp += 12;
  }
}

function backToMap() {
  const run = app.run;
  app.combat = null;
  app.selectedCard = null;
  app.modal = null;
  app.reachable = reachableNodes(run.map, run.currentNodeId);
  app.screen = 'map';
  render();
}

// ---------------------------------------------------------------- node entry
function travelTo(nodeId) {
  const run = app.run;
  const node = run.map.nodes[nodeId];
  run.currentNodeId = nodeId;
  run.visited.push(nodeId);
  run.floor = node.floor;
  run.stats.floors = Math.max(run.stats.floors, node.floor + 1);
  sfx.click();

  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
    startCombat(node.type);
  } else if (node.type === 'shop') {
    app.shop = rollShop();
    app.screen = 'shop';
    render();
  } else if (node.type === 'rest') {
    app.screen = 'rest';
    render();
  } else if (node.type === 'treasure') {
    app.treasure = {
      opened: false,
      relic: rollRelic(run.rng, run.relics),
      gold: run.rng.int(25, 55),
    };
    app.screen = 'treasure';
    render();
  } else if (node.type === 'event') {
    app.event = rollEvent();
    app.screen = 'event';
    render();
  }
}

function startCombat(kind) {
  const run = app.run;
  const enemyIds = rollEncounter(run.rng, run.floor, kind);
  app.combat = createCombat(run, enemyIds, kind);
  app.selectedCard = null;
  app.screen = 'combat';
  const events = startPlayerTurn(run, app.combat);
  render();
  animateEvents(events);
}

function rollShop() {
  const run = app.run;
  const discount = run.relics.includes('rustykey') ? 0.75 : 1;
  const cardIds = rollCardRewards(run.rng, 3, 0.06);
  const relicId = rollRelic(run.rng, run.relics);
  return {
    cards: cardIds.map((id) => ({
      inst: makeCard(id),
      price: Math.round(cardPrice(id, run.rng) * discount),
      sold: false,
    })),
    relic: relicId
      ? { id: relicId, price: Math.round(run.rng.int(140, 175) * discount), sold: false }
      : null,
    potion: (() => {
      const id = rollPotion(run.rng);
      return { id, price: Math.round(POTIONS[id].price * discount), sold: false };
    })(),
    removePrice: Math.round((75 + run.removeCount * 25) * discount),
    removed: false,
  };
}

// ---------------------------------------------------------------- events
function rollEvent() {
  const run = app.run;
  const rng = run.rng;
  const events = [
    {
      icon: '🌳', title: 'The Whispering Oak',
      text: 'An oak older than the gears leans down. “A memory for a memory, gardener,” it creaks. A hollow in its trunk glows faintly green.',
      choices: [
        {
          label: 'Trade a memory', desc: 'Lose 8 HP. Upgrade a random card.',
          disabled: run.hp <= 8 || !run.deck.some((c) => !c.up),
          apply() {
            run.hp -= 8;
            const pool = run.deck.filter((c) => !c.up);
            const card = rng.pick(pool);
            card.up = true;
            return `The oak hums. Your <b>${cardDef(card).name}+</b> feels heavier, sharper, older. (-8 HP)`;
          },
        },
        {
          label: 'Rest in its shade', desc: 'Heal 14 HP.',
          apply() {
            const healed = Math.min(14, run.maxHp - run.hp);
            run.hp += healed;
            return `You nap against warm bark while acorns tick like slow clocks. (+${healed} HP)`;
          },
        },
        { label: 'Walk on', desc: 'Nothing happens.', apply: () => 'The oak sighs, disappointed, and lets you pass.' },
      ],
    },
    {
      icon: '⛲', title: 'The Copper Fountain',
      text: 'A fountain of green-tinged water burbles in a cracked basin. Coins from a hundred gardeners glint at the bottom. The water smells of rain and pennies.',
      choices: [
        {
          label: 'Drink deep', desc: 'Heal 20 HP, but gain a random card you didn\u2019t ask for.',
          apply() {
            const healed = Math.min(20, run.maxHp - run.hp);
            run.hp += healed;
            const id = rollCardRewards(rng, 1)[0];
            run.deck.push(makeCard(id));
            return `Cool and metallic. (+${healed} HP) Something in the water grafts <b>${CARDS[id].name}</b> into your deck.`;
          },
        },
        {
          label: 'Fish out the coins', desc: 'Gain 55 gold. The fountain disapproves (-6 HP).',
          disabled: run.hp <= 6,
          apply() {
            run.hp -= 6;
            gainGold(55);
            return 'The water jets you square in the face, but the coins are yours. (+55 gold, -6 HP)';
          },
        },
        { label: 'Leave it be', desc: 'Nothing happens.', apply: () => 'You tip your hat to the fountain and move on.' },
      ],
    },
    {
      icon: '🐝', title: 'The Clockwork Apiary',
      text: 'Brass bees orbit a hive that ticks. Their keeper — a scarecrow in a veil — gestures at three jars: honey, venom, and something that glows.',
      choices: [
        {
          label: 'Buy the glowing jar', desc: 'Pay 60 gold. Gain a random relic.',
          disabled: run.gold < 60,
          apply() {
            run.gold -= 60;
            const id = rollRelic(rng, run.relics);
            if (!id) { gainGold(60); return 'The scarecrow shrugs: the shelf is empty. Your gold is returned.'; }
            gainRelic(id);
            return `Inside: <b>${RELICS[id].icon} ${RELICS[id].name}</b> — ${RELICS[id].desc} (-60 gold)`;
          },
        },
        {
          label: 'Taste the honey', desc: 'Gain a random potion and heal 6 HP.',
          apply() {
            const healed = Math.min(6, run.maxHp - run.hp);
            run.hp += healed;
            if (run.potions.length < 3) {
              const id = rollPotion(rng);
              run.potions.push(id);
              return `Sunlight and clover. (+${healed} HP) The keeper presses a <b>${POTIONS[id].name}</b> into your hand.`;
            }
            return `Sunlight and clover. (+${healed} HP) Your potion belt is full, so the keeper just waves.`;
          },
        },
        { label: 'Back away slowly', desc: 'Nothing happens.', apply: () => 'The bees escort you to the gate. Politely. At stinger-point.' },
      ],
    },
    {
      icon: '🪞', title: 'The Verdigris Mirror',
      text: 'A tall mirror of polished copper stands between two hedges. Your reflection is older, greener, and holding a card you don\u2019t recognise.',
      choices: [
        {
          label: 'Take the card', desc: 'Gain a random rare card. Lose 10 Max HP.',
          disabled: run.maxHp <= 20,
          apply() {
            run.maxHp -= 10;
            run.hp = Math.min(run.hp, run.maxHp);
            const rares = Object.keys(CARDS).filter((id) => CARDS[id].rarity === 'rare');
            const id = rng.pick(rares);
            run.deck.push(makeCard(id));
            return `Your reflection smiles and steps back, a little diminished. Gained <b>${CARDS[id].name}</b>. (-10 Max HP)`;
          },
        },
        {
          label: 'Shatter it', desc: 'Gain 40 gold from the copper shards.',
          apply() {
            gainGold(40);
            return 'Seven years of luck, redeemed at scrap value. (+40 gold)';
          },
        },
        { label: 'Look away', desc: 'Nothing happens.', apply: () => 'Some reflections are best left unmet.' },
      ],
    },
  ];
  return rng.pick(events);
}

// ---------------------------------------------------------------- combat flow
function afterCombatAction(events) {
  render();
  animateEvents(events);
  const state = app.combat;
  if (state && state.over) {
    const won = state.won;
    const kind = state.kind;
    setTimeout(() => {
      if (app.screen !== 'combat') return;
      if (!won) {
        saveBest(false);
        app.screen = 'defeat';
        sfx.defeat();
        render();
      } else if (kind === 'boss') {
        app.run.stats.floors = 9;
        saveBest(true);
        app.screen = 'victory';
        sfx.victory();
        render();
      } else {
        showReward(kind);
      }
    }, SHOT ? 0 : 1100);
  }
}

function showReward(kind) {
  const run = app.run;
  const rng = run.rng;
  let gold = kind === 'elite' ? rng.int(35, 55) : rng.int(18, 32);
  if (run.relics.includes('seedpouch')) gold = Math.round(gold * 1.3);
  gainGold(gold);
  let healed = 0;
  if (run.relics.includes('wateringcan')) {
    healed = Math.min(3, run.maxHp - run.hp);
    run.hp += healed;
  }
  const relic = kind === 'elite' ? rollRelic(rng, run.relics) : null;
  if (relic) gainRelic(relic);
  let potion = null;
  if (run.potions.length < 3 && rng.chance(0.35)) {
    potion = rollPotion(rng);
    run.potions.push(potion);
  }
  const count = run.relics.includes('goldenacorn') ? 4 : 3;
  const quality = kind === 'elite' ? 0.12 : 0;
  app.reward = {
    title: kind === 'elite' ? '♛ Elite Pruned!' : '🌼 The Path Clears',
    gold, healed, relic, potion,
    cards: rollCardRewards(rng, count, quality).map((id) => makeCard(id)),
  };
  app.combat = null;
  app.screen = 'reward';
  sfx.coin();
  render();
}

// ---------------------------------------------------------------- effects
const stage = document.getElementById('stage');
const fxCanvas = document.getElementById('fx');
const fxCtx = fxCanvas.getContext('2d');
let particles = [];
let fxRunning = false;

function stageScale() {
  const rect = stage.getBoundingClientRect();
  return rect.width / 1280;
}

function targetCenter(target) {
  const el = stage.querySelector(`[data-enemy="${target}"]`);
  if (!el) return { x: 640, y: 300 };
  const s = stageScale();
  const sr = stage.getBoundingClientRect();
  const r = el.getBoundingClientRect();
  return {
    x: (r.left - sr.left + r.width / 2) / s,
    y: (r.top - sr.top + r.height / 2) / s,
  };
}

function burst(x, y, color, count = 16, speed = 3.2) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = (0.4 + Math.random()) * speed;
    particles.push({
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1.2,
      life: 1, decay: 0.02 + Math.random() * 0.025,
      size: 2 + Math.random() * 4, color,
    });
  }
  if (!fxRunning) { fxRunning = true; requestAnimationFrame(fxLoop); }
}

function fxLoop() {
  fxCtx.clearRect(0, 0, 1280, 800);
  particles = particles.filter((p) => p.life > 0);
  for (const p of particles) {
    p.x += p.vx; p.y += p.vy; p.vy += 0.12; p.life -= p.decay;
    fxCtx.globalAlpha = Math.max(0, p.life);
    fxCtx.fillStyle = p.color;
    fxCtx.beginPath();
    fxCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
    fxCtx.fill();
  }
  fxCtx.globalAlpha = 1;
  if (particles.length) requestAnimationFrame(fxLoop);
  else fxRunning = false;
}

function floater(target, text, cls, delay) {
  const c = targetCenter(target);
  const el = document.createElement('div');
  el.className = `floater ${cls}`;
  el.textContent = text;
  el.style.left = `${c.x + (Math.random() * 60 - 30)}px`;
  el.style.top = `${c.y - 70}px`;
  el.style.animationDelay = `${delay}ms`;
  stage.appendChild(el);
  setTimeout(() => el.remove(), 1500 + delay);
}

function animateEvents(events) {
  if (SHOT) return;
  let delay = 0;
  let sounds = 0;
  for (const ev of events) {
    const d = delay;
    delay += 110;
    const later = (fn) => setTimeout(fn, d);
    switch (ev.kind) {
      case 'dmg': {
        later(() => {
          const c = targetCenter(ev.target);
          if (ev.amount > 0) {
            floater(ev.target, `-${ev.amount}`, ev.target === 'player' ? 'float-hurt' : 'float-dmg', 0);
            burst(c.x, c.y, ev.target === 'player' ? '#ff7a6b' : '#ffd94d', ev.amount >= 12 ? 26 : 14);
            const el = stage.querySelector(`[data-enemy="${ev.target}"]`);
            if (el) { el.classList.remove('hit-flash'); void el.offsetWidth; el.classList.add('hit-flash'); }
          } else if (ev.blocked > 0) {
            floater(ev.target, `🛡 blocked`, 'float-block', 0);
          }
        });
        if (sounds++ < 6) later(() => (ev.total >= 12 ? sfx.bigHit() : sfx.hit()));
        if (ev.target === 'player' && ev.amount >= 8) {
          later(() => { stage.classList.remove('shake'); void stage.offsetWidth; stage.classList.add('shake'); });
        }
        break;
      }
      case 'block':
        later(() => floater(ev.target, `+${ev.amount} 🛡`, 'float-block', 0));
        if (sounds++ < 6) later(() => sfx.block());
        break;
      case 'heal':
        later(() => {
          floater(ev.target, `+${ev.amount} ❤`, 'float-heal', 0);
          const c = targetCenter(ev.target);
          burst(c.x, c.y, '#7be495', 14, 2);
        });
        if (sounds++ < 6) later(() => sfx.heal());
        break;
      case 'buff':
        later(() => floater(ev.target, ev.label, 'float-buff', 0));
        if (sounds++ < 6) later(() => sfx.buff());
        break;
      case 'debuff':
        later(() => floater(ev.target, ev.label, 'float-debuff', 0));
        if (sounds++ < 6) later(() => sfx.debuff());
        break;
      case 'sap':
        later(() => floater(ev.target, `-${ev.amount} 🍯`, 'float-sap', 0));
        break;
      case 'energy':
        later(() => floater('player', `+${ev.amount} ☀`, 'float-buff', 0));
        break;
      case 'death':
        later(() => {
          const c = targetCenter(ev.target);
          burst(c.x, c.y, '#a8e063', 34, 4);
          floater(ev.target, '🍂 pruned!', 'float-heal', 0);
        });
        if (sounds++ < 6) later(() => sfx.death());
        break;
      case 'revive':
        later(() => floater('player', '🧡 Copper Heart!', 'float-heal', 0));
        break;
      case 'play':
        if (sounds++ < 6) later(() => sfx.card());
        break;
      case 'draw':
        if (sounds++ < 6) later(() => sfx.draw());
        break;
      case 'potion':
        if (sounds++ < 6) later(() => sfx.potion());
        break;
      case 'victory':
        later(() => sfx.victory());
        break;
      default:
        break;
    }
  }
}

// ---------------------------------------------------------------- rendering
const SCREENS = {
  title: titleHtml, map: mapHtml, combat: combatHtml, reward: rewardHtml,
  shop: shopHtml, rest: restHtml, event: eventHtml, treasure: treasureHtml,
  victory: endHtml, defeat: endHtml,
};

function render() {
  const screenFn = SCREENS[app.screen] || titleHtml;
  stage.innerHTML = `${backgroundHtml()}${screenFn(app)}${modalHtml(app)}`;
  stage.appendChild(fxCanvas);
}

// ---------------------------------------------------------------- actions
function playHandCard(index, targetIndex) {
  const events = playCard(app.run, app.combat, index, targetIndex);
  app.selectedCard = null;
  afterCombatAction(events);
}

const actions = {
  'start': () => {
    initAudio();
    const input = document.getElementById('seed-input');
    const seed = (input && input.value.trim()) || app.seedInput || randomSeedString();
    app.seedInput = seed;
    newRun(seed);
    sfx.buff();
    render();
  },
  'random-seed': () => {
    app.seedInput = randomSeedString();
    const input = document.getElementById('seed-input');
    if (input) input.value = app.seedInput;
    sfx.click();
  },
  'to-title': () => { app.screen = 'title'; app.modal = null; render(); },
  'help': () => { app.modal = { kind: 'help' }; render(); },
  'close-modal': () => { app.modal = null; render(); },
  'mute': () => {
    app.muted = !app.muted;
    setMuted(app.muted);
    render();
  },
  'deck': () => {
    if (!app.run) return;
    app.modal = { kind: 'deck', cards: app.run.deck };
    render();
  },
  'map-node': (el) => {
    const id = Number(el.dataset.id);
    if (app.reachable.includes(id)) travelTo(id);
  },
  'card': (el) => {
    if (!app.combat || app.combat.over || app.modal) return;
    const idx = Number(el.dataset.idx);
    const inst = app.combat.hand[idx];
    if (!inst) return;
    if (!canPlay(app.combat, idx)) {
      sfx.debuff();
      const cardEl = el.closest('.hand-slot');
      if (cardEl) { cardEl.classList.remove('wiggle'); void cardEl.offsetWidth; cardEl.classList.add('wiggle'); }
      return;
    }
    const def = cardDef(inst);
    if (def.target === 'enemy') {
      app.selectedCard = app.selectedCard === idx ? null : idx;
      sfx.click();
      render();
    } else {
      playHandCard(idx, null);
    }
  },
  'enemy': (el) => {
    if (app.selectedCard === null || !app.combat || app.modal) return;
    playHandCard(app.selectedCard, Number(el.dataset.idx));
  },
  'end-turn': () => {
    if (!app.combat || app.combat.over || app.modal) return;
    app.selectedCard = null;
    sfx.turn();
    afterCombatAction(endTurn(app.run, app.combat));
  },
  'pile': (el) => {
    const which = el.dataset.pile;
    const piles = {
      draw: app.combat.drawPile,
      discard: app.combat.discardPile,
      exhaust: app.combat.exhaustPile,
    };
    app.modal = { kind: which, cards: piles[which] };
    render();
  },
  'potion': (el) => {
    if (app.screen !== 'combat' || !app.combat || app.combat.over || app.modal) return;
    const idx = Number(el.dataset.idx);
    const id = app.run.potions[idx];
    if (!id) return;
    app.run.potions.splice(idx, 1);
    afterCombatAction(usePotion(app.run, app.combat, id));
  },
  'reward-card': (el) => {
    const inst = app.reward.cards[Number(el.dataset.idx)];
    if (inst) app.run.deck.push(inst);
    sfx.buff();
    backToMap();
  },
  'reward-skip': () => { sfx.click(); backToMap(); },
  'shop-card': (el) => {
    const item = app.shop.cards[Number(el.dataset.idx)];
    if (!item || item.sold || app.run.gold < item.price) return;
    app.run.gold -= item.price;
    item.sold = true;
    app.run.deck.push(item.inst);
    sfx.coin();
    render();
  },
  'shop-relic': () => {
    const item = app.shop.relic;
    if (!item || item.sold || app.run.gold < item.price) return;
    app.run.gold -= item.price;
    item.sold = true;
    gainRelic(item.id);
    sfx.coin();
    render();
  },
  'shop-potion': () => {
    const item = app.shop.potion;
    if (!item || item.sold || app.run.potions.length >= 3) return;
    if (app.run.gold < item.price) return;
    app.run.gold -= item.price;
    item.sold = true;
    app.run.potions.push(item.id);
    sfx.coin();
    render();
  },
  'shop-remove': () => {
    if (app.shop.removed || app.run.gold < app.shop.removePrice) return;
    app.modal = { kind: 'remove', cards: app.run.deck };
    render();
  },
  'rest-heal': () => {
    const run = app.run;
    const amt = Math.floor(run.maxHp * (run.relics.includes('moonpetal') ? 0.5 : 0.3));
    run.hp = Math.min(run.maxHp, run.hp + amt);
    sfx.heal();
    backToMap();
  },
  'rest-upgrade': () => {
    app.modal = { kind: 'upgrade', cards: app.run.deck };
    render();
  },
  'modal-pick': (el) => {
    const uid = Number(el.dataset.uid);
    const run = app.run;
    if (app.modal.kind === 'upgrade') {
      const card = run.deck.find((c) => c.uid === uid);
      if (card && !card.up) {
        card.up = true;
        sfx.buff();
        backToMap();
      }
    } else if (app.modal.kind === 'remove') {
      const idx = run.deck.findIndex((c) => c.uid === uid);
      if (idx >= 0 && !app.shop.removed) {
        run.deck.splice(idx, 1);
        run.gold -= app.shop.removePrice;
        run.removeCount++;
        app.shop.removed = true;
        sfx.coin();
      }
      app.modal = null;
      render();
    }
  },
  'event-choice': (el) => {
    const choice = app.event.choices[Number(el.dataset.idx)];
    if (!choice || choice.disabled) return;
    app.event.result = choice.apply();
    sfx.click();
    render();
  },
  'treasure-open': () => {
    const t = app.treasure;
    t.opened = true;
    if (t.relic) gainRelic(t.relic);
    if (t.gold) gainGold(t.gold);
    sfx.coin();
    render();
  },
  'leave': () => { sfx.click(); backToMap(); },
};

stage.addEventListener('click', (e) => {
  initAudio();
  const el = e.target.closest('[data-action]');
  if (!el) return;
  const action = el.dataset.action;
  if (action === 'close-modal' && el.classList.contains('modal-backdrop') && e.target !== el) return;
  if (actions[action]) actions[action](el, e);
});

// ---------------------------------------------------------------- tooltip
const tooltip = document.getElementById('tooltip');
stage.addEventListener('mouseover', (e) => {
  const el = e.target.closest('[data-tip]');
  if (el) {
    tooltip.textContent = el.dataset.tip;
    tooltip.style.opacity = '1';
  }
});
stage.addEventListener('mousemove', (e) => {
  const pad = 16;
  const w = tooltip.offsetWidth;
  const x = Math.min(e.clientX + pad, window.innerWidth - w - 8);
  tooltip.style.left = `${Math.max(8, x)}px`;
  tooltip.style.top = `${e.clientY + pad + 8}px`;
});
stage.addEventListener('mouseout', (e) => {
  if (e.target.closest && e.target.closest('[data-tip]')) tooltip.style.opacity = '0';
});

// ---------------------------------------------------------------- keyboard
document.addEventListener('keydown', (e) => {
  const typing = e.target && e.target.id === 'seed-input';
  if (typing) {
    if (e.key === 'Enter') actions.start();
    return;
  }
  initAudio();
  const key = e.key.toLowerCase();
  if (key === 'escape') {
    if (app.modal) { app.modal = null; render(); }
    else if (app.selectedCard !== null) { app.selectedCard = null; render(); }
    return;
  }
  if (key === 'm') { actions.mute(); return; }
  if (key === 'd' && app.run && app.screen !== 'title') {
    if (app.modal && app.modal.kind === 'deck') { app.modal = null; render(); }
    else actions.deck();
    return;
  }
  if (app.screen !== 'combat' || !app.combat || app.modal) return;
  if (key === 'e' || key === ' ') {
    e.preventDefault();
    actions['end-turn']();
    return;
  }
  const num = Number(key);
  if (num >= 1 && num <= 9) {
    if (app.selectedCard !== null) {
      const enemyIdx = num - 1;
      const enemy = app.combat.enemies[enemyIdx];
      if (enemy && enemy.hp > 0) playHandCard(app.selectedCard, enemyIdx);
    } else {
      const idx = num - 1;
      if (app.combat.hand[idx]) {
        const fakeEl = { dataset: { idx: String(idx) }, closest: () => null };
        actions.card(fakeEl);
      }
    }
  }
});

// ---------------------------------------------------------------- scaling
function fitStage() {
  const scale = Math.min(window.innerWidth / 1280, window.innerHeight / 800);
  stage.style.setProperty('--fit', scale);
  stage.style.transform = `scale(${scale})`;
}
window.addEventListener('resize', fitStage);
fitStage();

// ---------------------------------------------------------------- shot staging
// Deterministic scenes for screenshots: ?shot=title|map|combat|reward
function stageShot(scene) {
  const seed = params.get('seed') || 'VERDIGRIS-777';
  app.seedInput = seed;
  if (scene === 'title') {
    app.screen = 'title';
    render();
    return;
  }
  newRun(seed);
  const run = app.run;
  // Walk a plausible path so the map shows progress.
  let node = run.map.byFloor[0][1] || run.map.byFloor[0][0];
  for (let step = 0; step < 3; step++) {
    run.visited.push(node.id);
    run.currentNodeId = node.id;
    run.floor = node.floor;
    const nextId = node.next[Math.min(1, node.next.length - 1)];
    node = run.map.nodes[nextId];
  }
  run.floor = 2;
  run.stats.floors = 3;
  run.hp = 54;
  run.gold = 137;
  run.relics = ['terrarium', 'thorngloves', 'seedpouch'];
  run.potions = ['emberflask', 'claritydraught'];
  run.deck.push(makeCard('rosewhip'), makeCard('glasshouse'), makeCard('solarflare'));
  app.reachable = reachableNodes(run.map, run.currentNodeId);

  if (scene === 'map') {
    app.screen = 'map';
    render();
    return;
  }
  if (scene === 'reward') {
    run.stats.kills = 7;
    app.reward = {
      title: '♛ Elite Pruned!',
      gold: 48, healed: 0, relic: 'beehive', potion: 'barkbrew',
      cards: [makeCard('photosynthesis'), makeCard('queensbane'), makeCard('overgrowth')],
    };
    run.relics.push('beehive');
    app.screen = 'reward';
    render();
    return;
  }
  // combat (default): mid-fight against three beasts, rich state.
  run.floor = 4;
  const state = createCombat(run, ['thornpup', 'brassbeetle', 'pollenwisp'], 'battle');
  app.combat = state;
  state.turn = 3;
  state.energy = 3;
  state.firstTurn = false;
  state.hand = [
    makeCard('prune', true), makeCard('rosewhip'), makeCard('ancientoak'),
    makeCard('solarflare'), makeCard('compost'),
  ];
  state.drawPile = run.deck.slice(0, 7);
  state.discardPile = run.deck.slice(7, 11);
  state.exhaustPile = [makeCard('fertilizer')];
  state.player.block = 9;
  state.player.str = 1;
  state.player.dex = 1;
  const [pup, beetle, wisp] = state.enemies;
  pup.hp = 19; pup.intent = ENEMIES.thornpup.moves[0];
  beetle.hp = 27; beetle.block = 9; beetle.vuln = 2; beetle.sap = 3;
  beetle.intent = ENEMIES.brassbeetle.moves[1];
  wisp.hp = 12; wisp.weak = 1; wisp.intent = ENEMIES.pollenwisp.moves[1];
  state.log = [
    '— Turn 3 —',
    'You play Rose Whip. Brass Beetle is Exposed.',
    'Sap drains 3 HP from Brass Beetle.',
    'Thorn Pup winds itself tighter (+2 Strength).',
  ];
  app.screen = 'combat';
  render();
}

if (SHOT) stageShot(SHOT);
else render();
