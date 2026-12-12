// run.js — one climb of the burning tower: HP, gold, deck, relics, potions,
// act/floor position, encounter tables, rewards, shop stock and events.
// Ascension tiers (Ember I–V) make the same tower measurably harder.

import { CARDS, RELICS, POTIONS, STARTER_DECK } from './cards.js';
import { ENEMIES, ELITES, BOSS } from './enemies.js';
import { generateActMap } from './map.js';

export const ASCENSIONS = [
  { n: 0, name: 'Ember 0 — First Climb', text: 'The tower as it stands.' },
  { n: 1, name: 'Ember I — Hotter Stair', text: 'Enemies hit +1 harder.' },
  { n: 2, name: 'Ember II — Thin Air', text: 'Enemies hit +2, +8% HP. Start with a Doubt curse.' },
  { n: 3, name: 'Ember III — Glass Teeth', text: 'Enemies hit +3, +16% HP. Elites guard more roads.' },
  { n: 4, name: 'Ember IV — The Queen Watches', text: 'Enemies hit +4, +24% HP. Rests heal half.' },
  { n: 5, name: 'Ember V — EMBERFALL', text: 'Enemies hit +5, +32% HP. For ash-witches only.' },
];

export function newRun(rng, seed, ascension) {
  const deck = STARTER_DECK.map((id) => ({ id, up: false }));
  if (ascension >= 2) deck.push({ id: 'doubt', up: false });
  return {
    seed, ascension, hp: 72, maxHp: 72, gold: 99,
    deck, relics: ['ember-charm'], potions: ['fire'],
    act: 1, map: generateActMap(rng, 1), currentNode: null,
    visited: [], kills: 0, elitesSlain: 0, cardsDrafted: 0,
    phoenixUsed: false, screen: 'map', combat: null,
    reward: null, shop: null, event: null, message: '',
    startedAt: Date.now(),
  };
}

export function encounterFor(run, kind, rng) {
  if (kind === 'boss') {
    if (run.act < 3) {
      const elite = ELITES[run.act - 1];
      const adds = ENEMIES.filter((e) => e.act === run.act);
      return [elite, rng.pick(adds)];
    }
    return [BOSS];
  }
  if (kind === 'elite') return [ELITES[run.act - 1]];
  const pool = ENEMIES.filter((e) => e.act === run.act);
  const floor = run.currentNode?.floor ?? 0;
  const count = floor < 2 ? rng.range(1, 2) : rng.range(2, 3);
  return Array.from({ length: count }, () => rng.pick(pool));
}

const draftable = CARDS.filter((c) => c.arch !== 'curse' &&
  !['strike', 'guard'].includes(c.id));

export function rollReward(run, rng, kind) {
  const cards = rng.shuffle(draftable).slice(0, 3)
    .map((c) => ({ id: c.id, up: rng.chance(0.18) }));
  let gold = kind === 'elite' ? rng.range(35, 55)
    : kind === 'boss' ? rng.range(80, 110) : rng.range(14, 28);
  if (run.relics.includes('gamblers-coin')) gold = Math.round(gold * 1.4);
  const unowned = RELICS.filter((r) => !run.relics.includes(r.id));
  const relic = (kind === 'elite' || kind === 'boss') && unowned.length
    ? rng.pick(unowned) : null;
  const potion = rng.chance(0.45) ? rng.pick(POTIONS) : null;
  return { cards, gold, relic, potion, kind };
}

export function rollShop(run, rng) {
  const cards = rng.shuffle(draftable).slice(0, 5).map((c) => ({
    id: c.id, up: rng.chance(0.25),
    price: c.cost >= 3 ? 145 : c.cost === 2 ? 95 : c.cost === 1 ? 62 : 48,
  }));
  const unowned = RELICS.filter((r) => !run.relics.includes(r.id));
  return {
    cards,
    relic: unowned.length ? { ...rng.pick(unowned), price: 165 } : null,
    potions: rng.shuffle(POTIONS).slice(0, 2).map((p) => ({ ...p, price: 42 })),
    removePrice: 75,
  };
}

export const EVENTS = [
  { id:'shrine', title:'Shrine of Coals', glyph:'♨',
    text:'A shrine still warm from someone else\'s prayer. The coals spell your name, then unspell it.',
    choices:[
      { label:'Offer 30 gold — gain a relic', apply(run, rng) {
          if (run.gold < 30) return 'Not enough gold.';
          run.gold -= 30;
          const unowned = RELICS.filter((r) => !run.relics.includes(r.id));
          if (!unowned.length) return 'The shrine is empty.';
          const r = rng.pick(unowned); run.relics.push(r.id);
          return `The coals give up the ${r.name}.`;
        } },
      { label:'Rest by the warmth — heal 18', apply(run) {
          run.hp = Math.min(run.maxHp, run.hp + 18); return 'You wake warmer, and lighter.';
        } },
      { label:'Walk on', apply: () => 'The coals spell someone else\'s name.' },
    ] },
  { id:'mirror', title:'The Glass Mirror', glyph:'◇',
    text:'Your reflection holds a card you do not own, and offers to trade.',
    choices:[
      { label:'Trade a random card for a rare one', apply(run, rng) {
          const i = rng.int(run.deck.length);
          const [gone] = run.deck.splice(i, 1);
          const rare = rng.pick(draftable.filter((c) => c.cost >= 2));
          run.deck.push({ id: rare.id, up: true });
          return `The mirror keeps your ${gone.id} and hands back ${rare.name}+.`;
        } },
      { label:'Shatter it — take a Doubt, gain 60 gold', apply(run) {
          run.deck.push({ id: 'doubt', up: false }); run.gold += 60;
          return 'Shards in your pockets, doubt in your deck.';
        } },
      { label:'Walk on', apply: () => 'Your reflection waves goodbye first.' },
    ] },
  { id:'smith', title:'The Void Smith\'s Anvil', glyph:'⚒',
    text:'An anvil with no smith, still ringing faintly. Your deck hums in answer.',
    choices:[
      { label:'Upgrade 2 random cards', apply(run, rng) {
          const plain = run.deck.filter((c) => !c.up);
          rng.shuffle(plain).slice(0, 2).forEach((c) => { c.up = true; });
          return 'Two cards ring brighter than before.';
        } },
      { label:'Forge yourself — +8 Max HP, lose 8 HP', apply(run) {
          run.maxHp += 8; run.hp = Math.max(1, run.hp - 8);
          return 'It hurts. It holds.';
        } },
      { label:'Walk on', apply: () => 'The ringing fades behind you.' },
    ] },
  { id:'gambler', title:'The Ash Gambler', glyph:'⚄',
    text:'"One roll, witch. The tower loves a wager." His dice are made of teeth.',
    choices:[
      { label:'Bet 40 gold — double or lose it', apply(run, rng) {
          if (run.gold < 40) return 'Not enough gold.';
          if (rng.chance(0.5)) { run.gold += 40; return 'Teeth up. You win 40 gold.'; }
          run.gold -= 40; return 'Teeth down. The tower keeps your 40.';
        } },
      { label:'Bet blood — lose 10 HP, gain a potion', apply(run, rng) {
          run.hp = Math.max(1, run.hp - 10);
          if (run.potions.length < 3) run.potions.push(rng.pick(POTIONS).id);
          return 'He bottles the red and hands you a vial.';
        } },
      { label:'Walk on', apply: () => '"The tower will collect anyway," he shrugs.' },
    ] },
];

export function advanceAct(run, rng) {
  run.act += 1;
  run.map = generateActMap(rng, run.act);
  run.currentNode = null;
  run.visited = [];
  run.hp = Math.min(run.maxHp, run.hp + Math.round(run.maxHp * 0.25));
}
