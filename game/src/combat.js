// Turn-based card combat engine. Pure logic: it mutates a combat state
// and returns a list of events (damage, blocks, deaths...) that the UI
// turns into floating numbers, shakes and sounds.
//
// Status glossary (garden-flavoured):
//   Bark     = block, absorbs damage, resets each turn
//   Exposed  = vulnerable, +50% damage taken
//   Wilted   = weak, -25% damage dealt
//   Sap      = poison, loses HP at turn start, then ticks down
//   Strength / Dexterity / Thorns / Regrowth as usual

import { cardDef } from './cards.js';
import { ENEMIES, rollIntent } from './enemies.js';

export function createCombat(run, enemyIds, kind) {
  const rng = run.rng;
  const enemies = enemyIds.map((defId) => {
    const def = ENEMIES[defId];
    const hp = rng.int(def.hp[0], def.hp[1]);
    return {
      defId, name: def.name, hp, maxHp: hp, block: 0,
      str: 0, vuln: 0, weak: 0, sap: 0,
      intent: null, sameMoveCount: 0, enraged: false,
    };
  });
  const state = {
    kind,
    turn: 0,
    energy: 0,
    maxEnergy: 3,
    energyPerTurn: 0,
    hand: [],
    drawPile: rng.shuffle(run.deck),
    discardPile: [],
    exhaustPile: [],
    enemies,
    player: {
      block: run.relics.includes('terrarium') ? 10 : 0,
      str: run.relics.includes('thorngloves') ? 1 : 0,
      dex: run.relics.includes('barkamulet') ? 1 : 0,
      vuln: 0, weak: 0, sap: 0,
      thorns: run.relics.includes('beehive') ? 3 : 0,
      regen: 0,
    },
    log: [],
    over: false,
    won: false,
    firstTurn: true,
  };
  for (const enemy of enemies) enemy.intent = rollIntent(rng, enemy, enemies.length);
  return state;
}

function log(state, text) {
  state.log.push(text);
  if (state.log.length > 40) state.log.shift();
}

export function livingEnemies(state) {
  return state.enemies.filter((e) => e.hp > 0);
}

function drawCards(run, state, count, events) {
  for (let i = 0; i < count; i++) {
    if (state.hand.length >= 10) return;
    if (!state.drawPile.length) {
      if (!state.discardPile.length) return;
      state.drawPile = run.rng.shuffle(state.discardPile);
      state.discardPile = [];
      log(state, 'The discard pile is shuffled back in.');
      events.push({ kind: 'shuffle' });
    }
    state.hand.push(state.drawPile.pop());
    events.push({ kind: 'draw' });
  }
}

// Damage pipeline: strength -> wilted -> exposed -> bark -> HP.
function dealDamage(run, state, events, source, target, base) {
  // source/target: {isPlayer, ref} ; ref is state.player or an enemy
  let amount = base + (source.ref.str || 0);
  if (source.ref.weak > 0) amount = Math.floor(amount * 0.75);
  if (target.ref.vuln > 0) amount = Math.floor(amount * 1.5);
  amount = Math.max(0, amount);
  const blocked = Math.min(target.ref.block, amount);
  target.ref.block -= blocked;
  const hpLoss = amount - blocked;
  if (target.isPlayer) {
    run.hp -= hpLoss;
    if (run.hp <= 0 && run.relics.includes('copperheart') && !run.copperHeartUsed) {
      run.copperHeartUsed = true;
      run.hp = 1;
      log(state, 'The Copper Heart cracks — you survive at 1 HP!');
      events.push({ kind: 'revive' });
    }
  } else {
    target.ref.hp -= hpLoss;
  }
  events.push({
    kind: 'dmg',
    target: target.isPlayer ? 'player' : state.enemies.indexOf(target.ref),
    amount: hpLoss, blocked, total: amount,
  });
  if (!target.isPlayer && target.ref.hp <= 0 && !target.ref.countedDead) {
    target.ref.countedDead = true;
    run.stats.kills++;
    log(state, `${target.ref.name} is pruned for good.`);
    events.push({ kind: 'death', target: state.enemies.indexOf(target.ref) });
  }
  return hpLoss;
}

function gainBlock(state, events, who, amount) {
  const ref = who === 'player' ? state.player : state.enemies[who];
  const total = amount + (who === 'player' ? state.player.dex : 0);
  ref.block += total;
  events.push({ kind: 'block', target: who, amount: total });
}

function checkEnd(run, state, events) {
  if (state.over) return;
  if (run.hp <= 0) {
    state.over = true;
    state.won = false;
    log(state, 'The gardener falls among the gears...');
    events.push({ kind: 'defeat' });
  } else if (livingEnemies(state).length === 0) {
    state.over = true;
    state.won = true;
    log(state, 'The path is clear.');
    events.push({ kind: 'victory' });
  }
}

export function startPlayerTurn(run, state) {
  const events = [];
  state.turn++;
  const p = state.player;

  if (p.sap > 0) {
    run.hp -= p.sap;
    log(state, `Sap drains ${p.sap} HP from you.`);
    events.push({ kind: 'sap', target: 'player', amount: p.sap });
    p.sap--;
    if (run.hp <= 0 && run.relics.includes('copperheart') && !run.copperHeartUsed) {
      run.copperHeartUsed = true;
      run.hp = 1;
      events.push({ kind: 'revive' });
    }
  }
  if (!state.firstTurn) p.block = 0;
  if (p.regen > 0 && run.hp > 0) {
    const healed = Math.min(p.regen, run.maxHp - run.hp);
    if (healed > 0) {
      run.hp += healed;
      events.push({ kind: 'heal', target: 'player', amount: healed });
    }
  }
  state.energy = state.maxEnergy + state.energyPerTurn;
  if (state.firstTurn && run.relics.includes('sunstone')) state.energy += 1;
  const drawCount = 5 + (state.firstTurn && run.relics.includes('pocketsundial') ? 2 : 0);
  state.firstTurn = false;
  drawCards(run, state, drawCount, events);
  log(state, `— Turn ${state.turn} —`);
  checkEnd(run, state, events);
  return events;
}

export function cardCost(def, state) {
  return def.cost === 'X' ? state.energy : def.cost;
}

export function canPlay(state, handIndex) {
  const inst = state.hand[handIndex];
  if (!inst || state.over) return false;
  const def = cardDef(inst);
  if (def.cost === 'X') return state.energy > 0;
  return def.cost <= state.energy;
}

// Play hand[handIndex]; targetIndex is an enemy index for targeted cards.
export function playCard(run, state, handIndex, targetIndex) {
  const events = [];
  if (!canPlay(state, handIndex)) return events;
  const inst = state.hand[handIndex];
  const def = cardDef(inst);
  const fx = def.fx;
  const p = state.player;

  const spent = def.cost === 'X' ? state.energy : def.cost;
  state.energy -= spent;
  state.hand.splice(handIndex, 1);
  run.stats.cardsPlayed++;
  log(state, `You play ${def.name}${def.up ? '+' : ''}.`);
  events.push({ kind: 'play', cardType: def.type });

  const targets = () => {
    if (def.target === 'all') return livingEnemies(state);
    if (def.target === 'random') {
      const alive = livingEnemies(state);
      return alive.length ? [run.rng.pick(alive)] : [];
    }
    if (def.target === 'enemy') {
      const t = state.enemies[targetIndex];
      return t && t.hp > 0 ? [t] : livingEnemies(state).slice(0, 1);
    }
    return [];
  };

  let killedSomething = false;
  const hits = fx.hits || 1;
  if (fx.dmg || fx.dmgPerEnergy) {
    const base = fx.dmgPerEnergy ? fx.dmgPerEnergy * spent : fx.dmg;
    for (let h = 0; h < hits; h++) {
      for (const enemy of targets()) {
        const wasAlive = enemy.hp > 0;
        dealDamage(run, state, events,
          { isPlayer: true, ref: p }, { isPlayer: false, ref: enemy }, base);
        if (wasAlive && enemy.hp <= 0) killedSomething = true;
      }
      if (state.over) break;
    }
  }
  if (fx.special === 'doubleSap') {
    for (const enemy of targets()) {
      if (enemy.sap > 0) {
        enemy.sap *= 2;
        log(state, `${enemy.name}'s Sap doubles to ${enemy.sap}.`);
        events.push({ kind: 'debuff', target: state.enemies.indexOf(enemy), label: 'Sap ×2' });
      }
    }
  }
  for (const enemy of targets()) {
    if (enemy.hp <= 0) continue;
    if (fx.sap) { enemy.sap += fx.sap; events.push({ kind: 'debuff', target: state.enemies.indexOf(enemy), label: `+${fx.sap} Sap` }); }
    if (fx.vuln) { enemy.vuln += fx.vuln; events.push({ kind: 'debuff', target: state.enemies.indexOf(enemy), label: `+${fx.vuln} Exposed` }); }
    if (fx.weak) { enemy.weak += fx.weak; events.push({ kind: 'debuff', target: state.enemies.indexOf(enemy), label: `+${fx.weak} Wilted` }); }
  }
  if (fx.block) gainBlock(state, events, 'player', fx.block);
  if (fx.str) { p.str += fx.str; events.push({ kind: 'buff', target: 'player', label: `+${fx.str} Strength` }); }
  if (fx.dex) { p.dex += fx.dex; events.push({ kind: 'buff', target: 'player', label: `+${fx.dex} Dexterity` }); }
  if (fx.thorns) { p.thorns += fx.thorns; events.push({ kind: 'buff', target: 'player', label: `+${fx.thorns} Thorns` }); }
  if (fx.regen) { p.regen += fx.regen; events.push({ kind: 'buff', target: 'player', label: `+${fx.regen} Regrowth` }); }
  if (fx.energyPerTurn) {
    state.energyPerTurn += fx.energyPerTurn;
    events.push({ kind: 'buff', target: 'player', label: `+${fx.energyPerTurn} Sunlight/turn` });
  }
  if (fx.energy) { state.energy += fx.energy; events.push({ kind: 'energy', amount: fx.energy }); }
  if (fx.heal) {
    const healed = Math.min(fx.heal, run.maxHp - run.hp);
    run.hp += healed;
    if (healed > 0) events.push({ kind: 'heal', target: 'player', amount: healed });
  }
  if (fx.draw) drawCards(run, state, fx.draw, events);
  if (fx.drawOnKill && killedSomething) drawCards(run, state, fx.drawOnKill, events);

  if (def.type === 'power' || fx.exhaust) state.exhaustPile.push(inst);
  else state.discardPile.push(inst);

  checkEnd(run, state, events);
  return events;
}

export function usePotion(run, state, potionId) {
  const events = [];
  const p = state.player;
  log(state, `You quaff a potion.`);
  events.push({ kind: 'potion' });
  if (potionId === 'suntic') {
    const healed = Math.min(16, run.maxHp - run.hp);
    run.hp += healed;
    events.push({ kind: 'heal', target: 'player', amount: healed });
  } else if (potionId === 'emberflask') {
    for (const enemy of livingEnemies(state)) {
      // Flat damage: ignores strength/weak, still respects Exposed & Bark.
      dealDamage(run, state, events,
        { isPlayer: true, ref: { str: 0, weak: 0 } },
        { isPlayer: false, ref: enemy }, 14);
    }
  } else if (potionId === 'barkbrew') {
    gainBlock(state, events, 'player', 14);
  } else if (potionId === 'claritydraught') {
    state.energy += 1;
    drawCards(run, state, 3, events);
  }
  checkEnd(run, state, events);
  return events;
}

// End the player turn: discard hand, enemies act, new intents roll,
// then the next player turn begins. Returns all events in order.
export function endTurn(run, state) {
  const events = [];
  if (state.over) return events;
  state.discardPile.push(...state.hand);
  state.hand = [];
  // Snapshot player debuffs so freshly applied ones don't tick down
  // in the same round they were inflicted.
  const vulnBefore = state.player.vuln;
  const weakBefore = state.player.weak;

  // Sap ticks at the start of the afflicted side's turn.
  for (const enemy of state.enemies) {
    if (enemy.hp > 0 && enemy.sap > 0) {
      enemy.hp -= enemy.sap;
      log(state, `Sap drains ${enemy.sap} HP from ${enemy.name}.`);
      events.push({ kind: 'sap', target: state.enemies.indexOf(enemy), amount: enemy.sap });
      enemy.sap--;
      if (enemy.hp <= 0 && !enemy.countedDead) {
        enemy.countedDead = true;
        run.stats.kills++;
        log(state, `${enemy.name} dissolves into mulch.`);
        events.push({ kind: 'death', target: state.enemies.indexOf(enemy) });
      }
    }
  }
  checkEnd(run, state, events);
  if (state.over) return events;

  for (const enemy of state.enemies) {
    if (enemy.hp <= 0) continue;
    enemy.block = 0;
    const move = enemy.intent;
    if (!move) continue;
    events.push({ kind: 'enemyAct', target: state.enemies.indexOf(enemy) });

    if (move.kind === 'attack' || move.kind === 'attackDebuff') {
      const hits = move.hits || 1;
      for (let h = 0; h < hits; h++) {
        dealDamage(run, state, events,
          { isPlayer: false, ref: enemy }, { isPlayer: true, ref: state.player },
          move.dmg);
        if (state.player.thorns > 0 && enemy.hp > 0) {
          dealDamage(run, state, events,
            { isPlayer: true, ref: { str: 0, weak: 0 } },
            { isPlayer: false, ref: enemy }, state.player.thorns);
        }
        if (run.hp <= 0) break;
      }
      log(state, `${enemy.name} attacks.`);
    }
    if (move.kind === 'block') {
      gainBlock(state, events, state.enemies.indexOf(enemy), move.amt);
      log(state, `${enemy.name} armours itself.`);
    }
    if (move.kind === 'buff') {
      enemy.str += move.str;
      events.push({ kind: 'buff', target: state.enemies.indexOf(enemy), label: `+${move.str} Strength` });
      log(state, `${enemy.name} winds itself tighter (+${move.str} Strength).`);
    }
    if (move.kind === 'debuff' || move.kind === 'attackDebuff') {
      const p = state.player;
      if (move.weak) { p.weak += move.weak; events.push({ kind: 'debuff', target: 'player', label: `+${move.weak} Wilted` }); }
      if (move.vuln) { p.vuln += move.vuln; events.push({ kind: 'debuff', target: 'player', label: `+${move.vuln} Exposed` }); }
      if (move.sap) { p.sap += move.sap; events.push({ kind: 'debuff', target: 'player', label: `+${move.sap} Sap` }); }
      if (move.kind === 'debuff') log(state, `${enemy.name} curses you with spores.`);
    }
    if (move.kind === 'summon' && livingEnemies(state).length < 3) {
      const def = ENEMIES[move.summon];
      const hp = run.rng.int(def.hp[0], def.hp[1]);
      const minion = {
        defId: move.summon, name: def.name, hp, maxHp: hp, block: 0,
        str: 0, vuln: 0, weak: 0, sap: 0, intent: null, sameMoveCount: 0,
      };
      minion.intent = rollIntent(run.rng, minion, state.enemies.length + 1);
      state.enemies.push(minion);
      log(state, `${enemy.name} summons a ${def.name}!`);
      events.push({ kind: 'summon', target: state.enemies.length - 1 });
    }

    // Boss enrage telegraph
    const def = ENEMIES[enemy.defId];
    if (def.boss && !enemy.enraged && enemy.hp <= enemy.maxHp / 2 && enemy.hp > 0) {
      enemy.enraged = true;
      enemy.str += 2;
      log(state, 'The Rust Queen shrieks — her gears spin faster! (+2 Strength)');
      events.push({ kind: 'buff', target: state.enemies.indexOf(enemy), label: 'ENRAGED +2 Strength' });
    }

    checkEnd(run, state, events);
    if (state.over) return events;
  }

  // Debuffs tick down at the end of the afflicted side's turn.
  for (const enemy of state.enemies) {
    if (enemy.vuln > 0) enemy.vuln--;
    if (enemy.weak > 0) enemy.weak--;
  }
  const p = state.player;
  p.vuln = Math.max(p.vuln - vulnBefore, p.vuln - 1, 0);
  p.weak = Math.max(p.weak - weakBefore, p.weak - 1, 0);

  // Anti-stall: from turn 11 the garden winds tighter every round, so
  // no fight can turtle forever.
  if (state.turn >= 10) {
    for (const enemy of livingEnemies(state)) enemy.str += 1;
    log(state, 'The gears wind tighter... (enemies +1 Strength)');
    events.push({ kind: 'buff', target: 'player', label: '⏰ The garden winds tighter!' });
  }

  // Roll fresh intents.
  for (const enemy of state.enemies) {
    if (enemy.hp <= 0) continue;
    const next = rollIntent(run.rng, enemy, livingEnemies(state).length);
    enemy.sameMoveCount = next === enemy.intent ? enemy.sameMoveCount + 1 : 0;
    enemy.intent = next;
  }

  events.push(...startPlayerTurn(run, state));
  return events;
}
