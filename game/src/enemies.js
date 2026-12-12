// enemies.js — 18 enemy kinds across 3 acts, 3 elites and the final boss.
// Each kind has an intent pattern the player can read before the hit lands:
// attack (with damage), defend, buff, debuff or summon. Intents cycle, so
// planning around next turn is the core skill of the game.

export const ENEMIES = [
  // Act I — The Ashen Stair
  { id:'cinder-imp', name:'Cinder Imp', glyph:'♟', hp:22, act:1, color:'#ff8a5c',
    pattern:[{k:'attack',v:6},{k:'attack',v:6},{k:'buff',v:1}] },
  { id:'soot-hound', name:'Soot Hound', glyph:'♞', hp:28, act:1, color:'#c9a06c',
    pattern:[{k:'attack',v:5,hits:2},{k:'attack',v:8}] },
  { id:'ash-acolyte', name:'Ash Acolyte', glyph:'♝', hp:26, act:1, color:'#b48ce8',
    pattern:[{k:'debuff',v:1},{k:'attack',v:7},{k:'defend',v:8}] },
  { id:'slag-golem', name:'Slag Golem', glyph:'♜', hp:44, act:1, color:'#9aa3ad',
    pattern:[{k:'defend',v:10},{k:'attack',v:11},{k:'attack',v:11}] },
  { id:'ember-moth', name:'Ember Moth', glyph:'✿', hp:18, act:1, color:'#ffb35c',
    pattern:[{k:'attack',v:4},{k:'buff',v:2},{k:'attack',v:7}] },
  { id:'grave-bell', name:'Grave Bell', glyph:'♩', hp:34, act:1, color:'#7fd4c1',
    pattern:[{k:'debuff',v:2},{k:'attack',v:9}] },
  // Act II — The Glassworks
  { id:'glass-knight', name:'Glass Knight', glyph:'♞', hp:52, act:2, color:'#aee6f5',
    pattern:[{k:'attack',v:10},{k:'defend',v:12},{k:'attack',v:14}] },
  { id:'kiln-witch', name:'Kiln Witch', glyph:'♛', hp:46, act:2, color:'#ff6c9c',
    pattern:[{k:'buff',v:2},{k:'attack',v:8,hits:2},{k:'debuff',v:1}] },
  { id:'molten-jackal', name:'Molten Jackal', glyph:'♟', hp:40, act:2, color:'#ff7a3c',
    pattern:[{k:'attack',v:7,hits:2},{k:'attack',v:12}] },
  { id:'furnace-priest', name:'Furnace Priest', glyph:'♝', hp:58, act:2, color:'#ffd166',
    pattern:[{k:'defend',v:14},{k:'attack',v:13},{k:'buff',v:2}] },
  { id:'shard-swarm', name:'Shard Swarm', glyph:'✦', hp:30, act:2, color:'#c3f584',
    pattern:[{k:'attack',v:3,hits:3},{k:'attack',v:9}] },
  { id:'iron-warden', name:'Iron Warden', glyph:'♜', hp:74, act:2, color:'#8a93a6',
    pattern:[{k:'attack',v:12},{k:'attack',v:12},{k:'defend',v:16}] },
  // Act III — The Crown of Cinders
  { id:'cinder-seraph', name:'Cinder Seraph', glyph:'♛', hp:84, act:3, color:'#ffe9a8',
    pattern:[{k:'attack',v:11,hits:2},{k:'buff',v:2},{k:'attack',v:18}] },
  { id:'void-smith', name:'Void Smith', glyph:'⚒', hp:92, act:3, color:'#9d8cff',
    pattern:[{k:'defend',v:18},{k:'attack',v:16},{k:'debuff',v:2}] },
  { id:'pyre-tyrant', name:'Pyre Tyrant', glyph:'♚', hp:98, act:3, color:'#ff5c5c',
    pattern:[{k:'attack',v:15},{k:'attack',v:9,hits:2},{k:'buff',v:3}] },
  { id:'ashen-choir', name:'Ashen Choir', glyph:'♩', hp:66, act:3, color:'#7fd4c1',
    pattern:[{k:'debuff',v:2},{k:'attack',v:10,hits:2}] },
  { id:'magma-colossus', name:'Magma Colossus', glyph:'♜', hp:130, act:3, color:'#ff8a3c',
    pattern:[{k:'attack',v:18},{k:'defend',v:20},{k:'attack',v:22}] },
  { id:'last-lantern', name:'The Last Lantern', glyph:'◉', hp:72, act:3, color:'#fff3b0',
    pattern:[{k:'buff',v:2},{k:'attack',v:13},{k:'debuff',v:1},{k:'attack',v:16}] },
];

export const ELITES = [
  { id:'elite-ash-knight', name:'Ash Knight, Oathbreaker', glyph:'♞', hp:96, act:1, elite:true, color:'#e8e3d8',
    pattern:[{k:'attack',v:12},{k:'defend',v:14},{k:'attack',v:8,hits:2},{k:'buff',v:2}] },
  { id:'elite-glass-mother', name:'The Glass Mother', glyph:'♛', hp:128, act:2, elite:true, color:'#aee6f5',
    pattern:[{k:'debuff',v:2},{k:'attack',v:11,hits:2},{k:'defend',v:16},{k:'attack',v:18}] },
  { id:'elite-cinder-duke', name:'Cinder Duke', glyph:'♚', hp:164, act:3, elite:true, color:'#ff5c5c',
    pattern:[{k:'attack',v:16},{k:'buff',v:3},{k:'attack',v:10,hits:3},{k:'defend',v:20}] },
];

// The boss fights in two phases: at half HP it sheds its crown, gains
// Strength and its intents grow teeth. Shown on the boss screenshot.
export const BOSS = {
  id:'boss-ember-queen', name:'VAELITH, THE EMBER QUEEN', glyph:'♛', hp:260, act:3,
  boss:true, color:'#ffb35c',
  pattern:[{k:'attack',v:14,hits:2},{k:'debuff',v:2},{k:'attack',v:24},{k:'defend',v:24}],
  phase2:[{k:'attack',v:12,hits:3},{k:'buff',v:3},{k:'attack',v:30},{k:'debuff',v:2}],
};

export const ACTS = [
  { n:1, name:'ACT I — THE ASHEN STAIR', sub:'Imps and hounds nest in the soot.' },
  { n:2, name:'ACT II — THE GLASSWORKS', sub:'The kilns remember every name.' },
  { n:3, name:'ACT III — THE CROWN OF CINDERS', sub:'Vaelith waits at the burning top.' },
];

export function intentLabel(intent, strength = 0) {
  if (intent.k === 'attack') {
    const dmg = intent.v + strength;
    return intent.hits > 1 ? `⚔ ${dmg}×${intent.hits}` : `⚔ ${dmg}`;
  }
  if (intent.k === 'defend') return `⛨ ${intent.v}`;
  if (intent.k === 'buff') return `↑ +${intent.v} STR`;
  if (intent.k === 'debuff') return `☠ WEAK ${intent.v}`;
  return intent.k.toUpperCase();
}
