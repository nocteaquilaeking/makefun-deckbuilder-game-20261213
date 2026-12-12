// map.js — branching room map: 3 acts × 12 floors. Each floor holds 2–4
// rooms (battle / elite / rest / shop / event / treasure) wired to the next
// floor, ending in the act boss. Choosing a road is choosing a risk budget:
// elites pay relics, rests heal or upgrade, shops convert gold into power.

export const ROOM = {
  battle:   { glyph: '⚔', label: 'Battle',   color: '#ff8a5c' },
  elite:    { glyph: '♞', label: 'Elite',    color: '#ff5c5c' },
  rest:     { glyph: '♨', label: 'Rest',     color: '#7fd4c1' },
  shop:     { glyph: '⚖', label: 'Shop',     color: '#ffd166' },
  event:    { glyph: '?', label: 'Event',    color: '#b48ce8' },
  treasure: { glyph: '◆', label: 'Treasure', color: '#ffe9a8' },
  boss:     { glyph: '♛', label: 'BOSS',     color: '#ffb35c' },
  start:    { glyph: '✦', label: 'Start',    color: '#e8e3d8' },
};

const FLOORS = 12;

function roomKind(rng, floor) {
  if (floor === 0) return 'battle';
  if (floor === 5) return rng.chance(0.5) ? 'treasure' : 'rest';
  if (floor === FLOORS - 1) return 'rest';
  const roll = rng.next();
  if (roll < 0.46) return 'battle';
  if (roll < 0.58) return 'elite';
  if (roll < 0.72) return 'event';
  if (roll < 0.84) return 'rest';
  if (roll < 0.94) return 'shop';
  return 'treasure';
}

export function generateActMap(rng, act) {
  const floors = [];
  for (let f = 0; f < FLOORS; f++) {
    const count = f === 0 ? 3 : rng.range(2, 4);
    const row = [];
    for (let i = 0; i < count; i++) {
      row.push({
        id: `${act}-${f}-${i}`, floor: f, col: i, cols: count,
        kind: roomKind(rng, f), next: [], done: false,
        x: count === 1 ? 0.5 : 0.24 + (0.52 * i) / (count - 1),
      });
    }
    floors.push(row);
  }
  // Wire each room to 1–2 rooms on the next floor, nearest columns first,
  // and guarantee every room above has at least one road into it.
  for (let f = 0; f < FLOORS - 1; f++) {
    const cur = floors[f], nxt = floors[f + 1];
    for (const node of cur) {
      const sorted = [...nxt].sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.next.push(sorted[0].id);
      if (sorted[1] && rng.chance(0.55)) node.next.push(sorted[1].id);
    }
    for (const node of nxt) {
      if (!cur.some((c) => c.next.includes(node.id))) {
        const nearest = [...cur].sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x))[0];
        nearest.next.push(node.id);
      }
    }
  }
  const boss = { id: `${act}-boss`, floor: FLOORS, col: 0, cols: 1, kind: 'boss',
    next: [], done: false, x: 0.5 };
  for (const node of floors[FLOORS - 1]) node.next = [boss.id];
  return { floors, boss, all: [...floors.flat(), boss] };
}

export const nodeById = (map, id) => map.all.find((n) => n.id === id);
