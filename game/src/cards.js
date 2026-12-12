// cards.js — the 48-card pool, 12 relics and 6 potions of EMBERFALL DECK.
// Three archetypes share the pool: BURN (stacks that tick and detonate),
// AEGIS (block that converts to damage) and FLOW (draw / discard engines).
// Every card is plain data; combat.js interprets the effect fields.

export const ARCHETYPES = {
  burn:  { label: 'BURN',  color: '#ff7a3c', glyph: '♨' },
  aegis: { label: 'AEGIS', color: '#57c7e3', glyph: '⛨' },
  flow:  { label: 'FLOW',  color: '#b48ce8', glyph: '≋' },
  curse: { label: 'CURSE', color: '#8a8f98', glyph: '☠' },
};

// fields: cost, type, dmg, hits, block, draw, energy, burn, weak, vuln,
// heal, strength, aoe, exhaust, discard, gainBlockPerBurn, dmgPerBlock,
// dmgPerBurn, doubleBurn, retain, selfDmg, gold, upgrade (delta object)
export const CARDS = [
  // ---- starter / basics -------------------------------------------------
  { id:'strike', name:'Ember Strike', arch:'burn', type:'Attack', cost:1, glyph:'⚔', dmg:6,
    text:'Deal 6 damage.', up:{ dmg:9, text:'Deal 9 damage.' } },
  { id:'guard', name:'Ash Guard', arch:'aegis', type:'Skill', cost:1, glyph:'⛨', block:5,
    text:'Gain 5 Block.', up:{ block:8, text:'Gain 8 Block.' } },
  { id:'kindle', name:'Kindle', arch:'burn', type:'Skill', cost:1, glyph:'♨', burn:3,
    text:'Apply 3 Burn.', up:{ burn:5, text:'Apply 5 Burn.' } },
  { id:'spark', name:'Spark Jab', arch:'flow', type:'Attack', cost:0, glyph:'✦', dmg:3, draw:1,
    text:'Deal 3 damage. Draw 1 card.', up:{ dmg:5, text:'Deal 5 damage. Draw 1 card.' } },
  // ---- BURN archetype ---------------------------------------------------
  { id:'immolate', name:'Immolate', arch:'burn', type:'Attack', cost:2, glyph:'🔥', dmg:11, burn:4,
    text:'Deal 11 damage. Apply 4 Burn.', up:{ dmg:15, burn:6, text:'Deal 15 damage. Apply 6 Burn.' } },
  { id:'cinder-rain', name:'Cinder Rain', arch:'burn', type:'Attack', cost:1, glyph:'☄', dmg:4, hits:2, aoe:true,
    text:'Deal 4 damage to ALL enemies twice.', up:{ dmg:6, text:'Deal 6 damage to ALL enemies twice.' } },
  { id:'detonate', name:'Detonate', arch:'burn', type:'Attack', cost:1, glyph:'✸', dmgPerBurn:3,
    text:'Deal damage equal to 3× the target\'s Burn.', up:{ dmgPerBurn:4, text:'Deal damage equal to 4× the target\'s Burn.' } },
  { id:'stoke', name:'Stoke the Pyre', arch:'burn', type:'Power', cost:1, glyph:'♜', doubleBurn:true, exhaust:true,
    text:'Double every enemy\'s Burn. Exhaust.', up:{ cost:0, text:'Double every enemy\'s Burn. Exhaust.' } },
  { id:'pyre-heart', name:'Pyre Heart', arch:'burn', type:'Power', cost:2, glyph:'♥', strength:2, selfDmg:3,
    text:'Lose 3 HP. Gain 2 Strength.', up:{ strength:3, text:'Lose 3 HP. Gain 3 Strength.' } },
  { id:'searing-arc', name:'Searing Arc', arch:'burn', type:'Attack', cost:1, glyph:'⌒', dmg:7, vuln:1,
    text:'Deal 7 damage. Apply 1 Vulnerable.', up:{ dmg:10, vuln:2, text:'Deal 10 damage. Apply 2 Vulnerable.' } },
  { id:'ashen-wind', name:'Ashen Wind', arch:'burn', type:'Skill', cost:1, glyph:'≋', burn:2, aoe:true, weak:1,
    text:'Apply 2 Burn and 1 Weak to ALL enemies.', up:{ burn:3, weak:2, text:'Apply 3 Burn and 2 Weak to ALL enemies.' } },
  { id:'brand', name:'Brand of Coals', arch:'burn', type:'Attack', cost:0, glyph:'♨', burn:2,
    text:'Apply 2 Burn.', up:{ burn:4, text:'Apply 4 Burn.' } },
  { id:'wildfire', name:'Wildfire', arch:'burn', type:'Attack', cost:3, glyph:'♨', dmg:9, burn:6, aoe:true, exhaust:true,
    text:'Deal 9 damage and apply 6 Burn to ALL enemies. Exhaust.',
    up:{ dmg:13, burn:9, text:'Deal 13 damage and apply 9 Burn to ALL enemies. Exhaust.' } },
  { id:'ember-dance', name:'Ember Dance', arch:'burn', type:'Attack', cost:1, glyph:'♞', dmg:4, hits:3,
    text:'Deal 4 damage 3 times.', up:{ dmg:6, text:'Deal 6 damage 3 times.' } },
  { id:'smoulder', name:'Smoulder', arch:'burn', type:'Skill', cost:1, glyph:'☁', burn:4, block:4,
    text:'Gain 4 Block. Apply 4 Burn.', up:{ burn:6, block:7, text:'Gain 7 Block. Apply 6 Burn.' } },
  { id:'phoenix-oath', name:'Phoenix Oath', arch:'burn', type:'Power', cost:2, glyph:'♛', heal:8, burn:5, aoe:true, exhaust:true,
    text:'Heal 8 HP. Apply 5 Burn to ALL enemies. Exhaust.',
    up:{ heal:13, burn:7, text:'Heal 13 HP. Apply 7 Burn to ALL enemies. Exhaust.' } },
  // ---- AEGIS archetype --------------------------------------------------
  { id:'bulwark', name:'Bulwark', arch:'aegis', type:'Skill', cost:2, glyph:'♜', block:14,
    text:'Gain 14 Block.', up:{ block:19, text:'Gain 19 Block.' } },
  { id:'shield-slam', name:'Shield Slam', arch:'aegis', type:'Attack', cost:1, glyph:'⛨', dmgPerBlock:1,
    text:'Deal damage equal to your Block.', up:{ cost:0, text:'Deal damage equal to your Block.' } },
  { id:'mirror-ward', name:'Mirror Ward', arch:'aegis', type:'Skill', cost:1, glyph:'◇', block:6, draw:1,
    text:'Gain 6 Block. Draw 1 card.', up:{ block:9, draw:2, text:'Gain 9 Block. Draw 2 cards.' } },
  { id:'iron-root', name:'Iron Root', arch:'aegis', type:'Power', cost:2, glyph:'♣', block:8, retain:true,
    text:'Gain 8 Block. Your Block no longer expires this combat.',
    up:{ block:12, cost:1, text:'Gain 12 Block. Your Block no longer expires this combat.' } },
  { id:'riposte', name:'Riposte', arch:'aegis', type:'Attack', cost:1, glyph:'⚔', dmg:5, block:5,
    text:'Deal 5 damage. Gain 5 Block.', up:{ dmg:8, block:8, text:'Deal 8 damage. Gain 8 Block.' } },
  { id:'aegis-surge', name:'Aegis Surge', arch:'aegis', type:'Skill', cost:1, glyph:'↑', gainBlockPerBurn:1, block:3,
    text:'Gain 3 Block, plus 1 for each Burn on all enemies.',
    up:{ block:6, text:'Gain 6 Block, plus 1 for each Burn on all enemies.' } },
  { id:'stone-skin', name:'Stone Skin', arch:'aegis', type:'Skill', cost:0, glyph:'⬢', block:4,
    text:'Gain 4 Block.', up:{ block:7, text:'Gain 7 Block.' } },
  { id:'fortress', name:'Walking Fortress', arch:'aegis', type:'Power', cost:3, glyph:'♜', block:18, strength:1,
    text:'Gain 18 Block and 1 Strength.', up:{ block:26, strength:2, text:'Gain 26 Block and 2 Strength.' } },
  { id:'thorns', name:'Thornmail', arch:'aegis', type:'Power', cost:1, glyph:'✿', thorns:3,
    text:'Whenever you are attacked, deal 3 damage back.',
    up:{ thorns:5, text:'Whenever you are attacked, deal 5 damage back.' } },
  { id:'second-wind', name:'Second Wind', arch:'aegis', type:'Skill', cost:1, glyph:'✚', heal:6, block:4,
    text:'Heal 6 HP. Gain 4 Block.', up:{ heal:10, block:6, text:'Heal 10 HP. Gain 6 Block.' } },
  { id:'taunt', name:'Ember Taunt', arch:'aegis', type:'Skill', cost:1, glyph:'◎', weak:2, block:6,
    text:'Apply 2 Weak. Gain 6 Block.', up:{ weak:3, block:9, text:'Apply 3 Weak. Gain 9 Block.' } },
  { id:'crushing-wall', name:'Crushing Wall', arch:'aegis', type:'Attack', cost:2, glyph:'▦', dmg:10, block:8,
    text:'Deal 10 damage. Gain 8 Block.', up:{ dmg:15, block:12, text:'Deal 15 damage. Gain 12 Block.' } },
  // ---- FLOW archetype ---------------------------------------------------
  { id:'flicker', name:'Flicker', arch:'flow', type:'Skill', cost:0, glyph:'≋', draw:2, discard:1,
    text:'Draw 2 cards. Discard 1 card.', up:{ draw:3, text:'Draw 3 cards. Discard 1 card.' } },
  { id:'momentum', name:'Momentum', arch:'flow', type:'Skill', cost:1, glyph:'➤', energy:1, draw:1,
    text:'Gain 1 Energy. Draw 1 card.', up:{ draw:2, text:'Gain 1 Energy. Draw 2 cards.' } },
  { id:'twin-fang', name:'Twin Fang', arch:'flow', type:'Attack', cost:1, glyph:'⚔', dmg:5, hits:2,
    text:'Deal 5 damage twice.', up:{ dmg:7, text:'Deal 7 damage twice.' } },
  { id:'smoke-step', name:'Smoke Step', arch:'flow', type:'Skill', cost:1, glyph:'☁', block:5, draw:2,
    text:'Gain 5 Block. Draw 2 cards.', up:{ block:8, draw:3, text:'Gain 8 Block. Draw 3 cards.' } },
  { id:'gambit', name:'Ash Gambit', arch:'flow', type:'Attack', cost:2, glyph:'⚄', dmg:16, discard:2,
    text:'Deal 16 damage. Discard 2 cards.', up:{ dmg:22, discard:1, text:'Deal 22 damage. Discard 1 card.' } },
  { id:'overclock', name:'Overclock', arch:'flow', type:'Power', cost:1, glyph:'⚙', energy:2, exhaust:true,
    text:'Gain 2 Energy. Exhaust.', up:{ energy:3, text:'Gain 3 Energy. Exhaust.' } },
  { id:'sleight', name:'Sleight of Ash', arch:'flow', type:'Skill', cost:0, glyph:'✋', draw:1, energy:1, exhaust:true,
    text:'Draw 1 card. Gain 1 Energy. Exhaust.', up:{ draw:2, text:'Draw 2 cards. Gain 1 Energy. Exhaust.' } },
  { id:'needle-rain', name:'Needle Rain', arch:'flow', type:'Attack', cost:2, glyph:'☂', dmg:3, hits:5,
    text:'Deal 3 damage 5 times.', up:{ dmg:4, text:'Deal 4 damage 5 times.' } },
  { id:'premonition', name:'Premonition', arch:'flow', type:'Skill', cost:1, glyph:'◉', draw:3, weak:1,
    text:'Draw 3 cards. Apply 1 Weak.', up:{ draw:4, weak:2, text:'Draw 4 cards. Apply 2 Weak.' } },
  { id:'draining-touch', name:'Draining Touch', arch:'flow', type:'Attack', cost:1, glyph:'☾', dmg:7, heal:3,
    text:'Deal 7 damage. Heal 3 HP.', up:{ dmg:10, heal:5, text:'Deal 10 damage. Heal 5 HP.' } },
  { id:'echo-strike', name:'Echo Strike', arch:'flow', type:'Attack', cost:1, glyph:'♩', dmg:6, draw:1, vuln:1,
    text:'Deal 6 damage. Apply 1 Vulnerable. Draw 1 card.',
    up:{ dmg:9, vuln:2, text:'Deal 9 damage. Apply 2 Vulnerable. Draw 1 card.' } },
  { id:'grand-finale', name:'Grand Finale', arch:'flow', type:'Attack', cost:3, glyph:'★', dmg:24, exhaust:true,
    text:'Deal 24 damage. Exhaust.', up:{ dmg:32, text:'Deal 32 damage. Exhaust.' } },
  { id:'catalyst', name:'Catalyst', arch:'flow', type:'Skill', cost:1, glyph:'⚗', doubleBurn:true, draw:1,
    text:'Double every enemy\'s Burn. Draw 1 card.', up:{ cost:0, text:'Double every enemy\'s Burn. Draw 1 card.' } },
  { id:'ward-weave', name:'Ward Weave', arch:'flow', type:'Skill', cost:1, glyph:'✧', block:4, energy:1,
    text:'Gain 4 Block and 1 Energy.', up:{ block:7, text:'Gain 7 Block and 1 Energy.' } },
  { id:'ashen-blade', name:'Ashen Blade', arch:'burn', type:'Attack', cost:1, glyph:'🗡', dmg:8, burn:2,
    text:'Deal 8 damage. Apply 2 Burn.', up:{ dmg:12, burn:3, text:'Deal 12 damage. Apply 3 Burn.' } },
  { id:'sunder', name:'Sunder', arch:'aegis', type:'Attack', cost:2, glyph:'⚒', dmg:13, vuln:2,
    text:'Deal 13 damage. Apply 2 Vulnerable.', up:{ dmg:18, vuln:3, text:'Deal 18 damage. Apply 3 Vulnerable.' } },
  { id:'scavenge', name:'Scavenge', arch:'flow', type:'Skill', cost:1, glyph:'⚖', gold:18, draw:1, exhaust:true,
    text:'Gain 18 gold. Draw 1 card. Exhaust.', up:{ gold:30, draw:2, text:'Gain 30 gold. Draw 2 cards. Exhaust.' } },
  { id:'tower-fall', name:'Tower Fall', arch:'burn', type:'Attack', cost:2, glyph:'♜', dmg:14, aoe:true, selfDmg:2,
    text:'Deal 14 damage to ALL enemies. Lose 2 HP.',
    up:{ dmg:19, text:'Deal 19 damage to ALL enemies. Lose 2 HP.' } },
  // ---- curses -----------------------------------------------------------
  { id:'doubt', name:'Doubt', arch:'curse', type:'Curse', cost:9, glyph:'?', unplayable:true,
    text:'Unplayable. Clogs your hand until discarded.', up:{} },
  { id:'lead-heart', name:'Lead Heart', arch:'curse', type:'Curse', cost:9, glyph:'♥', unplayable:true, selfDmg:2,
    text:'Unplayable. At end of turn, lose 2 HP.', up:{} },
];

export const cardById = (id) => CARDS.find((c) => c.id === id);

// A deck entry is { id, up } — the definition plus its upgrade flag.
export function cardDef(entry) {
  const base = cardById(entry.id);
  if (!entry.up || !base.up) return base;
  return { ...base, ...base.up, name: base.name + '+' };
}

export const RELICS = [
  { id:'ember-charm', name:'Ember Charm', glyph:'♨', text:'Start each combat with 1 extra Energy.' },
  { id:'ashen-locket', name:'Ashen Locket', glyph:'♥', text:'Heal 6 HP after every combat.' },
  { id:'iron-bell', name:'Iron Bell', glyph:'♩', text:'Gain 4 Block at the start of each turn.' },
  { id:'coal-heart', name:'Coal Heart', glyph:'⬢', text:'Burn ticks for +1 damage.' },
  { id:'gamblers-coin', name:"Gambler's Coin", glyph:'◎', text:'Enemies drop 40% more gold.' },
  { id:'swift-boots', name:'Swift Boots', glyph:'➤', text:'Draw 1 extra card on turn 1.' },
  { id:'thorn-crown', name:'Thorn Crown', glyph:'♛', text:'Deal 2 damage back when attacked.' },
  { id:'vial-rack', name:'Vial Rack', glyph:'⚗', text:'Potions are twice as strong.' },
  { id:'war-banner', name:'War Banner', glyph:'⚑', text:'Gain 1 Strength in elite and boss fights.' },
  { id:'stone-idol', name:'Stone Idol', glyph:'♜', text:'+12 Max HP. Heal 12 now.' },
  { id:'mirror-shard', name:'Mirror Shard', glyph:'◇', text:'The first Attack each combat hits twice.' },
  { id:'phoenix-feather', name:'Phoenix Feather', glyph:'✿', text:'Once per run, revive at 30% HP instead of dying.' },
];

export const POTIONS = [
  { id:'fire', name:'Fire Potion', glyph:'🔥', text:'Deal 20 damage to an enemy.' },
  { id:'block', name:'Block Potion', glyph:'⛨', text:'Gain 12 Block.' },
  { id:'energy', name:'Energy Potion', glyph:'⚡', text:'Gain 2 Energy.' },
  { id:'swift', name:'Swift Potion', glyph:'≋', text:'Draw 3 cards.' },
  { id:'heal', name:'Ember Tonic', glyph:'✚', text:'Heal 15 HP.' },
  { id:'strength', name:'Strength Draught', glyph:'↑', text:'Gain 2 Strength.' },
];

export const STARTER_DECK = [
  'strike', 'strike', 'strike', 'strike', 'strike',
  'guard', 'guard', 'guard', 'guard', 'kindle',
];
