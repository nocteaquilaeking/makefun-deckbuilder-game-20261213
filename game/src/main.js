// main.js — wiring: screens, clicks, keys, room flow and the deterministic
// screenshot storyboard (?shot=combat|map|reward|boss&seed=7).

import { makeRng, seedFromString } from './random.js';
import { cardDef, RELICS } from './cards.js';
import { BOSS, ELITES, ENEMIES } from './enemies.js';
import { nodeById } from './map.js';
import { startCombat, playCard, endTurn, usePotion, drawCards } from './combat.js';
import { newRun, encounterFor, rollReward, rollShop, EVENTS, advanceAct } from './run.js';
import {
  renderTitle, renderMap, renderCombat, renderReward, renderShop,
  renderRest, renderEvent, renderEnd, renderDeckOverlay,
} from './render.js';
import { sfx, setMuted, isMuted } from './audio.js';

const app = document.getElementById('app');
const params = new URLSearchParams(location.search);
const seedLabel = params.get('seed') || 'EMBER-7';
let rng = makeRng(seedFromString(seedLabel));
let run = null;
const ui = { ascension: 2, selectedCard: null, toast: '', muted: false, seedLabel, reachable: [] };

function toast(message) {
  ui.toast = message;
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => { ui.toast = ''; draw(); }, 3400);
}

function reachableNodes() {
  if (!run.currentNode) return run.map.floors[0].map((n) => n.id);
  return run.currentNode.next;
}

function draw() {
  if (!run) { renderTitle(app, ui); return; }
  ui.reachable = reachableNodes();
  if (run.screen === 'map') renderMap(app, run, ui);
  else if (run.screen === 'combat') renderCombat(app, run, ui);
  else if (run.screen === 'reward') renderReward(app, run, ui);
  else if (run.screen === 'shop') renderShop(app, run, ui);
  else if (run.screen === 'rest') renderRest(app, run, ui);
  else if (run.screen === 'event') renderEvent(app, run, ui);
  else renderEnd(app, run, ui);
  if (ui.deckOpen) renderDeckOverlay(app, run);
}

function startRun() {
  rng = makeRng(seedFromString(seedLabel + ':' + Date.now()));
  run = newRun(rng, seedLabel, ui.ascension);
  ui.selectedCard = null;
  draw();
}

function enterNode(node) {
  run.currentNode = node;
  node.done = true;
  run.visited.push(node.id);
  ui.toast = '';
  if (node.kind === 'battle' || node.kind === 'elite' || node.kind === 'boss') {
    run.combat = startCombat(run, encounterFor(run, node.kind, rng), rng);
    run.screen = 'combat';
    sfx.burn();
  } else if (node.kind === 'shop') {
    run.shop = rollShop(run, rng);
    run.screen = 'shop';
  } else if (node.kind === 'rest') {
    run.screen = 'rest';
  } else if (node.kind === 'treasure') {
    const unowned = RELICS.filter((r) => !run.relics.includes(r.id));
    if (unowned.length) {
      const relic = rng.pick(unowned);
      run.relics.push(relic.id);
      toast(`Treasure! Relic gained: ${relic.glyph} ${relic.name} — ${relic.text}`);
      sfx.coin();
    } else { run.gold += 80; toast('Treasure! +80 gold.'); sfx.coin(); }
    run.screen = 'map';
  } else {
    run.event = rng.pick(EVENTS);
    run.screen = 'event';
  }
  draw();
}

function afterCombat() {
  const c = run.combat;
  run.kills += c.enemies.filter((e) => !e.alive).length;
  if (c.enemies.some((e) => e.elite && !e.alive)) run.elitesSlain += 1;
  if (!c.won) { run.screen = 'defeat'; sfx.lose(); draw(); return; }
  sfx.win();
  if (run.relics.includes('ashen-locket')) {
    run.hp = Math.min(run.maxHp, run.hp + 6);
  }
  const kind = run.currentNode.kind;
  if (kind === 'boss' && run.act === 3) { run.screen = 'victory'; draw(); return; }
  run.reward = rollReward(run, rng, kind);
  run.gold += run.reward.gold;
  if (run.reward.relic) run.relics.push(run.reward.relic.id);
  if (run.reward.potion && run.potions.length < 3) run.potions.push(run.reward.potion.id);
  run.screen = 'reward';
  draw();
}

function leaveRoom() {
  if (run.currentNode?.kind === 'boss' && run.act < 3) {
    advanceAct(run, rng);
    toast(`Act ${run.act} — the tower grows hotter. Healed 25%.`);
  }
  run.screen = 'map';
  draw();
}

function tryPlay(index, targetIdx) {
  const c = run.combat;
  const entry = c.hand[index];
  if (!entry) return;
  const card = cardDef(entry);
  const needsTarget = !card.aoe &&
    (card.dmg || card.burn || card.weak || card.vuln || card.dmgPerBurn || card.dmgPerBlock);
  if (needsTarget && targetIdx == null) {
    ui.selectedCard = index;
    toast(`${card.name}: now click an enemy.`);
    draw();
    return;
  }
  const alive = c.enemies.findIndex((e) => e.alive);
  const result = playCard(run, c, index, targetIdx ?? alive, rng);
  ui.selectedCard = null;
  if (!result.ok) { toast(`Cannot play: ${result.why}.`); draw(); return; }
  if (card.type === 'Attack') sfx.hit(); else if (card.block) sfx.block(); else sfx.card();
  if (c.over) afterCombat(); else draw();
}

app.addEventListener('click', (event) => {
  const el = event.target.closest('[data-action],[data-asc],[data-node],[data-card],' +
    '[data-enemy],[data-draft],[data-potion],[data-buy-card],[data-buy-relic],' +
    '[data-buy-potion],[data-buy-remove],[data-event-choice]');
  if (!el) return;
  const d = el.dataset;
  if (d.asc != null) { ui.ascension = Number(d.asc); draw(); return; }
  if (d.node) {
    const node = nodeById(run.map, d.node);
    if (reachableNodes().includes(node.id)) enterNode(node);
    else toast('That room is not on your road yet.');
    return;
  }
  if (d.card != null) { tryPlay(Number(d.card), null); return; }
  if (d.enemy != null && ui.selectedCard != null) { tryPlay(ui.selectedCard, Number(d.enemy)); return; }
  if (d.draft != null) {
    const entry = run.reward.cards[Number(d.draft)];
    run.deck.push(entry);
    run.cardsDrafted += 1;
    toast(`Drafted ${cardDef(entry).name}. Deck: ${run.deck.length} cards.`);
    sfx.card();
    leaveRoom();
    return;
  }
  if (d.potion != null && run.screen === 'combat') {
    const id = run.potions[Number(d.potion)];
    const target = run.combat.enemies.findIndex((e) => e.alive);
    const result = usePotion(run, run.combat, id, target);
    if (result === 'draw') drawCards(run, run.combat, 3, rng);
    if (result) { run.potions.splice(Number(d.potion), 1); sfx.coin(); }
    if (run.combat.over) afterCombat(); else draw();
    return;
  }
  if (d.buyCard != null) {
    const item = run.shop.cards[Number(d.buyCard)];
    if (run.gold >= item.price && !item.sold) {
      run.gold -= item.price; item.sold = true;
      run.deck.push({ id: item.id, up: item.up });
      sfx.coin(); toast(`Bought ${cardDef(item).name}.`);
    }
    draw(); return;
  }
  if (d.buyRelic != null) {
    const item = run.shop.relic;
    if (item && run.gold >= item.price && !item.sold) {
      run.gold -= item.price; item.sold = true; run.relics.push(item.id);
      if (item.id === 'stone-idol') { run.maxHp += 12; run.hp += 12; }
      sfx.coin(); toast(`Relic: ${item.name}.`);
    }
    draw(); return;
  }
  if (d.buyPotion != null) {
    const item = run.shop.potions[Number(d.buyPotion)];
    if (run.gold >= item.price && !item.sold && run.potions.length < 3) {
      run.gold -= item.price; item.sold = true; run.potions.push(item.id);
      sfx.coin();
    } else if (run.potions.length >= 3) toast('Potion belt full (3).');
    draw(); return;
  }
  if (d.buyRemove != null) {
    if (run.gold >= run.shop.removePrice) {
      run.gold -= run.shop.removePrice;
      const weakest = run.deck.findIndex((c) => c.id === 'strike' && !c.up);
      const [gone] = run.deck.splice(weakest >= 0 ? weakest : 0, 1);
      toast(`Burned ${cardDef(gone).name} from your deck.`);
      sfx.burn();
    }
    draw(); return;
  }
  if (d.eventChoice != null) {
    const choice = run.event.choices[Number(d.eventChoice)];
    toast(choice.apply(run, rng));
    sfx.coin();
    leaveRoom();
    return;
  }
  switch (d.action) {
    case 'start': case 'restart': startRun(); break;
    case 'deck': ui.deckOpen = true; draw(); break;
    case 'close-deck': ui.deckOpen = false; draw(); break;
    case 'mute': ui.muted = !isMuted(); setMuted(ui.muted); draw(); break;
    case 'end-turn': {
      const hpBefore = run.hp;
      endTurn(run, run.combat, rng);
      if (run.hp < hpBefore) sfx.hurt(); else sfx.card();
      ui.selectedCard = null;
      if (run.combat.over) afterCombat(); else draw();
      break;
    }
    case 'skip-draft': leaveRoom(); break;
    case 'leave': leaveRoom(); break;
    case 'rest-heal': {
      const heal = Math.round(run.maxHp * (run.ascension >= 4 ? 0.15 : 0.3));
      run.hp = Math.min(run.maxHp, run.hp + heal);
      toast(`Rested. Healed ${heal} HP.`);
      leaveRoom();
      break;
    }
    case 'rest-upgrade': {
      const plain = run.deck.filter((c) => !c.up && cardDef(c).arch !== 'curse');
      if (plain.length) {
        const pick = rng.pick(plain);
        pick.up = true;
        toast(`Smith upgraded ${cardDef(pick).name}.`);
      } else toast('Every card already shines.');
      sfx.block();
      leaveRoom();
      break;
    }
  }
});

document.addEventListener('keydown', (event) => {
  if (!run) { if (event.key === 'Enter') startRun(); return; }
  if (event.key === 'd' || event.key === 'D') { ui.deckOpen = !ui.deckOpen; draw(); }
  if (run.screen !== 'combat') return;
  if (event.key === 'e' || event.key === 'E') {
    endTurn(run, run.combat, rng);
    if (run.combat.over) afterCombat(); else draw();
  }
  const n = Number(event.key);
  if (n >= 1 && n <= 9) tryPlay(n - 1, null);
});

// ---- deterministic screenshot storyboard ---------------------------------
function shotSetup(kind) {
  rng = makeRng(seedFromString('shot-' + kind));
  run = newRun(rng, 'EMBER-7', 2);
  run.deck.push(
    { id: 'immolate', up: true }, { id: 'detonate', up: false },
    { id: 'bulwark', up: false }, { id: 'flicker', up: true },
    { id: 'cinder-rain', up: false }, { id: 'shield-slam', up: false },
    { id: 'premonition', up: false }, { id: 'stoke', up: false },
  );
  run.relics = ['ember-charm', 'coal-heart', 'iron-bell', 'swift-boots'];
  run.potions = ['fire', 'energy'];
  run.gold = 187;
  // Walk a real road (following the map's own links) so progress shows.
  let node = run.map.floors[0][1] || run.map.floors[0][0];
  for (let f = 0; f < 5 && node; f++) {
    node.done = true;
    run.currentNode = node;
    node = nodeById(run.map, node.next[f % node.next.length]);
  }
  if (kind === 'map') { run.screen = 'map'; draw(); return; }
  if (kind === 'reward') {
    run.reward = {
      cards: [{ id: 'wildfire', up: true }, { id: 'iron-root', up: false }, { id: 'grand-finale', up: false }],
      gold: 42, relic: RELICS.find((r) => r.id === 'mirror-shard'),
      potion: { id: 'swift', name: 'Swift Potion', glyph: '≋' }, kind: 'elite',
    };
    run.screen = 'reward'; draw(); return;
  }
  const foes = kind === 'boss'
    ? [BOSS]
    : [ENEMIES.find((e) => e.id === 'kiln-witch'),
       ENEMIES.find((e) => e.id === 'glass-knight'),
       ENEMIES.find((e) => e.id === 'molten-jackal')];
  if (kind === 'boss') { run.act = 3; run.map = newRun(rng, 'x', 2).map; }
  if (kind === 'combat') run.act = 2;
  run.combat = startCombat(run, foes, rng);
  const c = run.combat;
  c.turn = kind === 'boss' ? 7 : 3;
  c.energy = 2; c.block = 9; c.strength = 1;
  c.hand = [
    { id: 'immolate', up: true }, { id: 'detonate', up: false },
    { id: 'bulwark', up: false }, { id: 'flicker', up: true },
    { id: 'cinder-rain', up: false },
  ];
  c.discardPile = [{ id: 'strike', up: false }, { id: 'kindle', up: false }, { id: 'guard', up: false }];
  c.enemies[0].burn = kind === 'boss' ? 14 : 8;
  c.enemies[0].vuln = 2;
  c.enemies[0].hp = Math.round(c.enemies[0].maxHp * (kind === 'boss' ? 0.44 : 0.62));
  if (kind === 'boss') { c.enemies[0].phase = 2; c.enemies[0].strength = 3; c.enemies[0].intentIdx = 0; }
  if (c.enemies[1]) { c.enemies[1].block = 12; c.enemies[1].burn = 3; }
  if (c.enemies[2]) c.enemies[2].weak = 1;
  run.hp = kind === 'boss' ? 41 : 58;
  c.log = [
    'Turn 2 — Kindle stacked Burn on the front foe.',
    'Mirror Ward drew into Detonate.',
    'Burn sears for 8. The stair glows.',
    `— Turn ${c.turn}: read the intents, spend 2 energy well.`,
  ];
  run.screen = 'combat';
  draw();
}

const shot = params.get('shot');
if (shot) shotSetup(shot);
else draw();
