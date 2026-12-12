// combat.js — turn engine: energy, hand, draw/discard/exhaust piles,
// enemy intents, Burn / Weak / Vulnerable / Strength / Block, relic hooks.
// Pure state transitions; render.js only draws what this module decides.

import { cardDef } from './cards.js';

export function makeEnemy(def, rng, ascension) {
  const hpScale = 1 + ascension * 0.08;
  const hp = Math.round(def.hp * hpScale * (0.92 + rng.next() * 0.16));
  return {
    def, name: def.name, glyph: def.glyph, color: def.color,
    hp, maxHp: hp, block: 0, burn: 0, weak: 0, vuln: 0, strength: 0,
    intentIdx: rng.int(def.pattern.length), phase: 1, alive: true,
    elite: !!def.elite, boss: !!def.boss, flash: 0,
  };
}

export const currentIntent = (e) => {
  const pattern = e.phase === 2 && e.def.phase2 ? e.def.phase2 : e.def.pattern;
  return pattern[e.intentIdx % pattern.length];
};

export function startCombat(run, enemyDefs, rng) {
  const combat = {
    enemies: enemyDefs.map((d) => makeEnemy(d, rng, run.ascension)),
    drawPile: rng.shuffle(run.deck.map((c) => ({ ...c }))),
    hand: [], discardPile: [], exhaustPile: [],
    energy: 3, maxEnergy: 3, turn: 1, block: 0, strength: 0,
    thorns: 0, retainBlock: false, log: [], over: false, won: false,
    firstAttackDone: false, selected: null, floaters: [],
  };
  if (run.relics.includes('ember-charm')) combat.energy += 1;
  if (run.relics.includes('thorn-crown')) combat.thorns += 2;
  if (run.relics.includes('iron-bell')) combat.block += 4;
  if ((combat.enemies.some((e) => e.elite || e.boss)) && run.relics.includes('war-banner')) {
    combat.strength += 1;
  }
  drawCards(run, combat, 5 + (run.relics.includes('swift-boots') ? 1 : 0), rng);
  combat.log.push(`Turn 1 — ${combat.enemies.map((e) => e.name).join(' + ')} block the stair.`);
  return combat;
}

export function drawCards(run, combat, n, rng) {
  for (let i = 0; i < n; i++) {
    if (combat.hand.length >= 10) return;
    if (combat.drawPile.length === 0) {
      if (combat.discardPile.length === 0) return;
      combat.drawPile = rng.shuffle(combat.discardPile);
      combat.discardPile = [];
      combat.log.push('Discard pile shuffled into the deck.');
    }
    combat.hand.push(combat.drawPile.pop());
  }
}

function damageEnemy(run, combat, enemy, raw, label) {
  if (!enemy.alive || raw <= 0) return;
  let dmg = raw;
  if (enemy.vuln > 0) dmg = Math.floor(dmg * 1.5);
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  enemy.hp -= dmg - blocked;
  enemy.flash = 1;
  combat.floaters.push({ target: enemy.name, text: `-${dmg - blocked}`, kind: 'dmg' });
  combat.log.push(`${label} hits ${enemy.name} for ${dmg - blocked}${blocked ? ` (${blocked} blocked)` : ''}.`);
  if (enemy.hp <= 0) {
    enemy.alive = false; enemy.hp = 0;
    combat.log.push(`${enemy.name} collapses into ash.`);
  } else if (enemy.boss && enemy.phase === 1 && enemy.hp <= enemy.maxHp / 2) {
    enemy.phase = 2; enemy.strength += 3; enemy.intentIdx = 0;
    combat.log.push('VAELITH sheds her crown — phase II! Her intents grow teeth.');
  }
}

function damagePlayer(run, combat, raw, source) {
  let dmg = raw;
  const blocked = Math.min(combat.block, dmg);
  combat.block -= blocked;
  run.hp -= dmg - blocked;
  combat.floaters.push({ target: 'player', text: `-${dmg - blocked}`, kind: 'hurt' });
  combat.log.push(`${source} hits you for ${dmg - blocked}${blocked ? ` (${blocked} blocked)` : ''}.`);
  return dmg - blocked;
}

// Play hand[index] at enemies[targetIdx] (or all, for aoe cards).
export function playCard(run, combat, index, targetIdx, rng) {
  const entry = combat.hand[index];
  if (!entry) return { ok: false, why: 'no card' };
  const card = cardDef(entry);
  if (card.unplayable) return { ok: false, why: 'unplayable curse' };
  if (card.cost > combat.energy) return { ok: false, why: 'not enough energy' };
  const targets = card.aoe
    ? combat.enemies.filter((e) => e.alive)
    : [combat.enemies[targetIdx]].filter((e) => e && e.alive);
  const needsTarget = card.dmg || card.burn || card.weak || card.vuln ||
    card.dmgPerBurn || card.dmgPerBlock;
  if (needsTarget && targets.length === 0) return { ok: false, why: 'no target' };

  combat.energy -= card.cost;
  combat.hand.splice(index, 1);
  const mirror = card.type === 'Attack' && !combat.firstAttackDone &&
    run.relics.includes('mirror-shard');
  if (card.type === 'Attack') combat.firstAttackDone = true;

  const applyOnce = () => {
    for (const enemy of targets) {
      if (card.dmg) {
        const hits = card.hits || 1;
        for (let h = 0; h < hits; h++) {
          damageEnemy(run, combat, enemy, card.dmg + combat.strength, card.name);
        }
      }
      if (card.dmgPerBurn) damageEnemy(run, combat, enemy, card.dmgPerBurn * enemy.burn, card.name);
      if (card.dmgPerBlock) damageEnemy(run, combat, enemy, card.dmgPerBlock * combat.block, card.name);
      if (card.burn) { enemy.burn += card.burn; combat.log.push(`${enemy.name} gains ${card.burn} Burn (now ${enemy.burn}).`); }
      if (card.weak) enemy.weak += card.weak;
      if (card.vuln) enemy.vuln += card.vuln;
    }
    if (card.doubleBurn) {
      for (const e of combat.enemies.filter((x) => x.alive)) e.burn *= 2;
      combat.log.push('Every Burn doubles. The stair glows.');
    }
    if (card.block) combat.block += card.block;
    if (card.gainBlockPerBurn) {
      combat.block += combat.enemies.reduce((s, e) => s + (e.alive ? e.burn : 0), 0);
    }
    if (card.heal) run.hp = Math.min(run.maxHp, run.hp + card.heal);
    if (card.strength) combat.strength += card.strength;
    if (card.thorns) combat.thorns += card.thorns;
    if (card.retain) combat.retainBlock = true;
    if (card.energy) combat.energy += card.energy;
    if (card.gold) run.gold += card.gold;
    if (card.selfDmg) run.hp -= card.selfDmg;
    if (card.draw) drawCards(run, combat, card.draw, rng);
    if (card.discard) {
      for (let i = 0; i < card.discard && combat.hand.length; i++) {
        combat.discardPile.push(combat.hand.splice(rng.int(combat.hand.length), 1)[0]);
      }
    }
  };
  applyOnce();
  if (mirror) { combat.log.push('Mirror Shard echoes the attack!'); applyOnce(); }

  if (card.exhaust || card.type === 'Power') combat.exhaustPile.push(entry);
  else combat.discardPile.push(entry);
  checkCombatEnd(run, combat);
  return { ok: true, card };
}

export function usePotion(run, combat, potionId, targetIdx) {
  const mult = run.relics.includes('vial-rack') ? 2 : 1;
  const target = combat.enemies[targetIdx];
  if (potionId === 'fire' && target?.alive) damageEnemy(run, combat, target, 20 * mult, 'Fire Potion');
  else if (potionId === 'block') combat.block += 12 * mult;
  else if (potionId === 'energy') combat.energy += 2 * mult;
  else if (potionId === 'heal') run.hp = Math.min(run.maxHp, run.hp + 15 * mult);
  else if (potionId === 'strength') combat.strength += 2 * mult;
  else if (potionId === 'swift') return 'draw';
  else return null;
  checkCombatEnd(run, combat);
  return 'used';
}

// End turn: curses bite, enemies act on their shown intents, Burn ticks,
// statuses decay, then a fresh hand is drawn. This is where planning pays.
export function endTurn(run, combat, rng) {
  for (const entry of combat.hand) {
    const card = cardDef(entry);
    if (card.selfDmg && card.unplayable) {
      run.hp -= card.selfDmg;
      combat.log.push(`${card.name} weighs on you: -${card.selfDmg} HP.`);
    }
  }
  combat.discardPile.push(...combat.hand);
  combat.hand = [];

  for (const enemy of combat.enemies.filter((e) => e.alive)) {
    const intent = currentIntent(enemy);
    enemy.block = 0;
    if (intent.k === 'attack') {
      const hits = intent.hits || 1;
      for (let h = 0; h < hits; h++) {
        let dmg = intent.v + enemy.strength + run.ascension;
        if (enemy.weak > 0) dmg = Math.floor(dmg * 0.75);
        damagePlayer(run, combat, dmg, enemy.name);
        if (combat.thorns > 0) damageEnemy(run, combat, enemy, combat.thorns, 'Thorns');
        if (run.hp <= 0) break;
      }
    } else if (intent.k === 'defend') {
      enemy.block += intent.v;
      combat.log.push(`${enemy.name} braces behind ${intent.v} Block.`);
    } else if (intent.k === 'buff') {
      enemy.strength += intent.v;
      combat.log.push(`${enemy.name} stokes itself: +${intent.v} Strength.`);
    } else if (intent.k === 'debuff') {
      combat.weakTurns = (combat.weakTurns || 0) + intent.v;
      combat.log.push(`${enemy.name} curses you with Weak ${intent.v}.`);
    }
    enemy.intentIdx += 1;
    if (enemy.weak > 0) enemy.weak -= 1;
    if (enemy.vuln > 0) enemy.vuln -= 1;
    // Burn ticks after the enemy acts, then fades by one.
    if (enemy.alive && enemy.burn > 0) {
      const tick = enemy.burn + (run.relics.includes('coal-heart') ? 1 : 0);
      enemy.hp -= tick;
      combat.floaters.push({ target: enemy.name, text: `♨-${tick}`, kind: 'burn' });
      combat.log.push(`Burn sears ${enemy.name} for ${tick}.`);
      enemy.burn = Math.max(0, enemy.burn - 1);
      if (enemy.hp <= 0) { enemy.alive = false; enemy.hp = 0; combat.log.push(`${enemy.name} burns away.`); }
    }
    if (run.hp <= 0) break;
  }

  if (!combat.retainBlock) combat.block = 0;
  if (run.relics.includes('iron-bell')) combat.block += 4;
  combat.turn += 1;
  combat.energy = combat.maxEnergy;
  drawCards(run, combat, 5, rng);
  combat.log.push(`— Turn ${combat.turn}: energy refilled, hand redrawn.`);
  checkCombatEnd(run, combat);
}

export function checkCombatEnd(run, combat) {
  if (combat.enemies.every((e) => !e.alive)) { combat.over = true; combat.won = true; }
  if (run.hp <= 0) {
    if (run.relics.includes('phoenix-feather') && !run.phoenixUsed) {
      run.phoenixUsed = true;
      run.hp = Math.round(run.maxHp * 0.3);
      combat.log.push('The Phoenix Feather ignites — you rise at 30% HP!');
    } else {
      run.hp = 0; combat.over = true; combat.won = false;
    }
  }
}
