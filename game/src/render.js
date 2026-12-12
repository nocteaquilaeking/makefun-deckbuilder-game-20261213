// render.js — every screen as DOM: title with ascension tiers, branching
// map, combat (deck / hand / energy / intents / mini-map in one frame),
// card draft, shop, rest, event, deck view and run summary.

import { ARCHETYPES, cardDef, RELICS, POTIONS } from './cards.js';
import { ACTS, intentLabel } from './enemies.js';
import { currentIntent } from './combat.js';
import { ROOM } from './map.js';
import { ASCENSIONS } from './run.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export function cardHtml(entry, extraClass = '', data = '') {
  const card = cardDef(entry);
  const arch = ARCHETYPES[card.arch];
  return `<div class="card ${extraClass}" ${data} style="border-color:${arch.color}" title="${esc(card.name)}">
    <div class="cost">${card.unplayable ? '—' : card.cost}</div>
    <h4>${esc(card.name)}</h4>
    <div class="art" style="background:radial-gradient(circle at 50% 35%, ${arch.color}55, #2a1420 78%)">${card.glyph}</div>
    <div class="type" style="color:${arch.color === '#b48ce8' ? '#7a4fb0' : '#8a3b12'}">${arch.label} · ${card.type.toUpperCase()}</div>
    <p>${esc(card.text)}</p>
  </div>`;
}

function topbar(run, ui) {
  const relics = run.relics.map((id) => {
    const r = RELICS.find((x) => x.id === id);
    return r ? `<div class="relic" title="${esc(r.name)} — ${esc(r.text)}">${r.glyph}</div>` : '';
  }).join('');
  const potions = run.potions.map((id, i) => {
    const p = POTIONS.find((x) => x.id === id);
    return p ? `<button class="potion" data-potion="${i}" title="${esc(p.text)}">${p.glyph} ${esc(p.name)}</button>` : '';
  }).join('');
  return `<div class="topbar">
    <div class="logo">♨ EMBERFALL</div>
    <div class="stat">♥ <b>${run.hp}/${run.maxHp}</b></div>
    <div class="stat">◎ <b>${run.gold}</b> gold</div>
    <div class="stat">${ACTS[run.act - 1].name.split('—')[0]}</div>
    <div class="stat">🂡 Deck <b>${run.deck.length}</b></div>
    <div class="relic-row">${relics}</div>
    <div class="spacer"></div>
    ${potions}
    <button class="ghost-btn" data-action="deck">View Deck</button>
    <button class="ghost-btn" data-action="mute">${ui.muted ? 'Unmute' : 'Mute'}</button>
  </div>`;
}

export function renderTitle(app, ui) {
  app.innerHTML = `<div class="screen">
    <div style="font-size:54px;color:#ffb35c">♨ ♛ ♨</div>
    <h1>EMBERFALL DECK</h1>
    <p class="sub">You are the ash-witch. Climb the burning tower through
      <b>3 acts and 39 rooms</b>: draft from <b>48 cards</b> across Burn, Aegis and Flow,
      read every enemy <b>intent</b> before it lands, spend <b>energy</b> wisely,
      and face <b>Vaelith, the Ember Queen</b> at the top. Death shuffles you back to the stair.</p>
    <div class="asc-row">${ASCENSIONS.map((a) => `
      <button class="asc ${ui.ascension === a.n ? 'picked' : ''}" data-asc="${a.n}">
        <b>${a.name}</b><span>${a.text}</span></button>`).join('')}
    </div>
    <button class="big-btn" data-action="start">Begin the Climb</button>
    <p class="sub" style="font-size:15px">Mouse: click a card, then click its target · Keys 1–9 play cards ·
      E ends turn · D views deck · Seed ${esc(ui.seedLabel)}</p>
  </div>`;
}

export function renderMap(app, run, ui) {
  const map = run.map;
  const reachable = new Set(ui.reachable);
  const pos = (node) => ({ x: node.x * 100, y: 96 - (node.floor / 12) * 92 });
  let lines = '';
  for (const node of map.all) {
    for (const nextId of node.next) {
      const next = map.all.find((n) => n.id === nextId);
      const a = pos(node), b = pos(next);
      const hot = run.currentNode?.id === node.id && reachable.has(nextId);
      lines += `<line x1="${a.x}%" y1="${a.y}%" x2="${b.x}%" y2="${b.y}%"
        stroke="${hot ? '#ffd166' : '#6b3a26'}" stroke-width="${hot ? 3 : 2}" stroke-dasharray="5 5"/>`;
    }
  }
  const nodes = map.all.map((node) => {
    const room = ROOM[node.kind];
    const p = pos(node);
    const cls = ['map-node',
      node.kind === 'boss' ? 'boss-node' : '',
      node.done ? 'done' : '',
      reachable.has(node.id) ? 'reachable' : '',
      run.currentNode?.id === node.id ? 'here' : ''].join(' ');
    return `<button class="${cls}" data-node="${node.id}"
      style="left:${p.x}%;top:${p.y}%;color:${room.color}" title="${room.label}">
      ${room.glyph}${node.kind === 'boss' || reachable.has(node.id) ? `<small>${room.label.toUpperCase()}</small>` : ''}</button>`;
  }).join('');
  app.innerHTML = `${topbar(run, ui)}
    <div class="map-wrap">
      <div class="map-title"><h2>${ACTS[run.act - 1].name}</h2>
      <p>${ACTS[run.act - 1].sub} Choose your road — ⚔ battle · ♞ elite (relic) · ♨ rest · ⚖ shop · ? event · ◆ treasure · ♛ boss.</p></div>
      <div class="map-board"><svg>${lines}</svg>${nodes}</div>
    </div>${ui.toast ? `<div class="toast">${esc(ui.toast)}</div>` : ''}`;
}

function miniMap(run) {
  const rows = run.map.floors.map((row) => `<div class="mrow">${row.map((node) => {
    const cls = ['mnode', node.done ? 'done' : '',
      run.currentNode?.id === node.id ? 'here' : ''].join(' ');
    return `<div class="${cls}" title="${ROOM[node.kind].label}">${ROOM[node.kind].glyph}</div>`;
  }).join('')}</div>`).join('');
  const bossCls = run.currentNode?.kind === 'boss' ? 'mnode here' : 'mnode';
  return `<div class="minimap">${rows}<div class="mrow"><div class="${bossCls}" title="Boss">♛</div></div></div>`;
}

export function renderCombat(app, run, ui) {
  const c = run.combat;
  const enemies = c.enemies.map((e, i) => {
    const intent = currentIntent(e);
    const chips = [
      e.block ? `<span class="chip block">⛨ ${e.block}</span>` : '',
      e.burn ? `<span class="chip burn">♨ Burn ${e.burn}</span>` : '',
      e.weak ? `<span class="chip">Weak ${e.weak}</span>` : '',
      e.vuln ? `<span class="chip">Vuln ${e.vuln}</span>` : '',
      e.strength ? `<span class="chip">↑ STR +${e.strength}</span>` : '',
      e.boss ? `<span class="chip burn">PHASE ${e.phase === 1 ? 'I' : 'II'}</span>` : '',
    ].join('');
    return `<div class="enemy ${e.boss ? 'boss' : ''} ${e.alive ? 'targetable' : 'dead'}" data-enemy="${i}">
      <div class="intent ${intent.k}"><small>INTENT</small>${e.alive ? intentLabel(intent, e.strength) : 'ASH'}</div>
      <div class="enemy-art" style="border-color:${e.color};color:${e.color};
        background:radial-gradient(circle at 50% 30%, ${e.color}44, #1c0f16 78%)">${e.glyph}</div>
      <div class="nameplate">${esc(e.name)}</div>
      <div class="hpbar"><div style="width:${Math.max(0, (e.hp / e.maxHp) * 100)}%"></div>
        <span>♥ ${e.hp} / ${e.maxHp}</span></div>
      <div class="chips">${chips}</div>
    </div>`;
  }).join('');

  const hand = c.hand.map((entry, i) => {
    const card = cardDef(entry);
    const cls = [
      card.cost > c.energy || card.unplayable ? 'unaffordable' : '',
      ui.selectedCard === i ? 'selected' : '',
    ].join(' ');
    const tilt = (i - (c.hand.length - 1) / 2) * 2.4;
    return cardHtml(entry, cls, `data-card="${i}" style="transform:rotate(${tilt}deg)"`);
  }).join('');

  const playerChips = [
    c.block ? `<span class="chip block">⛨ Block ${c.block}</span>` : '',
    c.strength ? `<span class="chip">↑ STR +${c.strength}</span>` : '',
    c.thorns ? `<span class="chip">✿ Thorns ${c.thorns}</span>` : '',
    c.retainBlock ? `<span class="chip block">Block retained</span>` : '',
  ].join('');

  app.innerHTML = `${topbar(run, ui)}
  <div class="stage">
    <div class="battlefield">
      <div class="player-side">
        <div class="witch">♛</div>
        <div class="nameplate">THE ASH-WITCH</div>
        <div class="hpbar"><div style="width:${Math.max(0, (run.hp / run.maxHp) * 100)}%"></div>
          <span>♥ ${run.hp} / ${run.maxHp}</span></div>
        <div class="chips">${playerChips}</div>
      </div>
      <div class="enemies">${enemies}</div>
    </div>
    <div class="side-panel">
      <h3>MAP · ${ACTS[run.act - 1].name.split('—')[1]?.trim() || ''}</h3>
      ${miniMap(run)}
      <h3>TURN ${c.turn} LOG</h3>
      <div class="combat-log">${c.log.slice(-5).map((l) => `<div>${esc(l)}</div>`).join('')}</div>
    </div>
    <div class="hand-zone">
      <div class="energy-orb"><div><b>${c.energy}/${c.maxEnergy}</b><small>ENERGY</small></div></div>
      <div class="pile"><div class="stack">🂡</div>Draw pile<br><b>${c.drawPile.length}</b></div>
      <div class="hand">${hand}</div>
      <div class="pile"><div class="stack">♨</div>Discard<br><b>${c.discardPile.length}</b></div>
      <button class="end-turn" data-action="end-turn">END<br>TURN ▸</button>
    </div>
    ${ui.toast ? `<div class="toast">${esc(ui.toast)}</div>` : ''}
  </div>`;
}

export function renderReward(app, run, ui) {
  const r = run.reward;
  const relic = r.relic ? RELICS.find((x) => x.id === r.relic.id) : null;
  app.innerHTML = `${topbar(run, ui)}
  <div class="screen">
    <h2>✦ VICTORY — CHOOSE A CARD ✦</h2>
    <div class="reward-line">+${r.gold} gold${relic ? ` · Relic: ${relic.glyph} ${esc(relic.name)} (${esc(relic.text)})` : ''}${r.potion ? ` · Potion: ${r.potion.glyph} ${esc(r.potion.name)}` : ''}</div>
    <div class="draft-row">${r.cards.map((entry, i) =>
      cardHtml(entry, '', `data-draft="${i}"`)).join('')}</div>
    <button class="ghost-btn" data-action="skip-draft">Skip — keep the deck lean</button>
    <p class="sub" style="font-size:15px">Deck: ${run.deck.length} cards · Burn, Aegis and Flow combine into plans.</p>
  </div>`;
}

export function renderShop(app, run, ui) {
  const s = run.shop;
  app.innerHTML = `${topbar(run, ui)}
  <div class="screen" style="justify-content:flex-start;overflow-y:auto">
    <h2>⚖ THE ASH MERCHANT</h2>
    <p class="sub">"Gold melts, witch. Spend it before it does." You carry ◎ ${run.gold}.</p>
    <div class="panel-row">${s.cards.map((item, i) => `
      <div class="shop-item">${cardHtml(item)}
      <button class="price-btn" data-buy-card="${i}" ${run.gold < item.price || item.sold ? 'disabled' : ''}>
        ${item.sold ? 'SOLD' : `◎ ${item.price}`}</button></div>`).join('')}
    </div>
    <div class="panel-row">
      ${s.relic ? `<button class="choice" data-buy-relic ${run.gold < s.relic.price || s.relic.sold ? 'disabled' : ''}>
        <span class="glyph">${s.relic.glyph}</span>${esc(s.relic.name)}<br>
        <span style="font-size:15px;color:#d8c9a8">${esc(s.relic.text)}</span><br>
        <b style="color:#ffd166">${s.relic.sold ? 'SOLD' : `◎ ${s.relic.price}`}</b></button>` : ''}
      ${s.potions.map((p, i) => `<button class="choice" data-buy-potion="${i}"
        ${run.gold < p.price || p.sold ? 'disabled' : ''}>
        <span class="glyph">${p.glyph}</span>${esc(p.name)}<br>
        <span style="font-size:15px;color:#d8c9a8">${esc(p.text)}</span><br>
        <b style="color:#ffd166">${p.sold ? 'SOLD' : `◎ ${p.price}`}</b></button>`).join('')}
      <button class="choice" data-buy-remove ${run.gold < s.removePrice ? 'disabled' : ''}>
        <span class="glyph">✂</span>Burn a card from your deck<br>
        <span style="font-size:15px;color:#d8c9a8">Removes your weakest card forever.</span><br>
        <b style="color:#ffd166">◎ ${s.removePrice}</b></button>
    </div>
    <button class="big-btn" data-action="leave">Leave the Shop</button>
  </div>`;
}

export function renderRest(app, run, ui) {
  const heal = Math.round(run.maxHp * (run.ascension >= 4 ? 0.15 : 0.3));
  app.innerHTML = `${topbar(run, ui)}
  <div class="screen">
    <div style="font-size:64px;color:#7fd4c1">♨</div>
    <h2>A QUIET LANDING</h2>
    <p class="sub">The stair pauses. Embers bank low. Heal, or sharpen a card for the road above?</p>
    <div class="panel-row">
      <button class="choice" data-action="rest-heal"><span class="glyph">✚</span>
        Rest — heal ${heal} HP<br><span style="font-size:15px;color:#d8c9a8">♥ ${run.hp}/${run.maxHp}</span></button>
      <button class="choice" data-action="rest-upgrade"><span class="glyph">⚒</span>
        Smith — upgrade a card<br><span style="font-size:15px;color:#d8c9a8">A random unupgraded card gains +.</span></button>
    </div>
  </div>`;
}

export function renderEvent(app, run, ui) {
  const ev = run.event;
  app.innerHTML = `${topbar(run, ui)}
  <div class="screen">
    <div style="font-size:64px;color:#b48ce8">${ev.glyph}</div>
    <h2>${esc(ev.title.toUpperCase())}</h2>
    <p class="sub">${esc(ev.text)}</p>
    <div class="panel-row">${ev.choices.map((choice, i) =>
      `<button class="choice" data-event-choice="${i}">${esc(choice.label)}</button>`).join('')}
    </div>
    ${ui.toast ? `<div class="toast">${esc(ui.toast)}</div>` : ''}
  </div>`;
}

export function renderEnd(app, run, ui) {
  const won = run.screen === 'victory';
  const minutes = Math.max(1, Math.round((Date.now() - run.startedAt) / 60000));
  app.innerHTML = `<div class="screen">
    <div style="font-size:70px;color:${won ? '#ffd166' : '#8a8f98'}">${won ? '♛' : '☠'}</div>
    <h1 style="font-size:52px">${won ? 'THE TOWER IS YOURS' : 'ASHES TO ASHES'}</h1>
    <p class="sub">${won
      ? 'Vaelith\'s crown cools in your hands. The tower stops burning — for now. Ember V awaits.'
      : 'The stair keeps your name in soot. Shuffle, witch, and climb again.'}</p>
    <div class="summary-stats">
      <div><b>${run.act}</b>Acts reached</div>
      <div><b>${run.kills}</b>Enemies slain</div>
      <div><b>${run.elitesSlain}</b>Elites felled</div>
      <div><b>${run.deck.length}</b>Cards in deck</div>
      <div><b>${run.relics.length}</b>Relics held</div>
      <div><b>${minutes}m</b>Climb time</div>
    </div>
    <p class="sub" style="font-size:15px">${ASCENSIONS[run.ascension].name} · Seed ${esc(String(run.seed))}</p>
    <button class="big-btn" data-action="restart">Climb Again</button>
  </div>`;
}

export function renderDeckOverlay(app, run) {
  const sorted = [...run.deck].sort((a, b) =>
    cardDef(a).arch.localeCompare(cardDef(b).arch) || cardDef(a).name.localeCompare(cardDef(b).name));
  app.insertAdjacentHTML('beforeend', `<div class="deck-overlay">
    <h2>YOUR DECK — ${run.deck.length} CARDS</h2>
    <div class="deck-grid">${sorted.map((entry) => cardHtml(entry)).join('')}</div>
    <div style="text-align:center;margin-top:22px">
      <button class="big-btn" data-action="close-deck">Back</button></div>
  </div>`);
}
