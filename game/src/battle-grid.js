// battle-grid.js — pure grid geometry for TERRACE GUARD.
// No DOM, no canvas, no network. Terrain chars:
// '.' paddy  'C' canal  'F' flooded  'T' tall rice (cover)
// 'M' mud (move cost 2)  'B' bamboo (blocks move + sight)
// 'P' bund path  'S' sluice gate (blocks)  'H' shrine (blocks)
// 'G' gap in the bund  'W' pond

export const COLS = 10;
export const ROWS = 8;

export function key(x, y) {
  return x + ',' + y;
}

export function inBounds(x, y) {
  return x >= 0 && x < COLS && y >= 0 && y < ROWS;
}

export function tileAt(state, x, y) {
  if (!inBounds(x, y)) return '.';
  const row = state.terrain && state.terrain[y];
  const ch = row && row[x];
  return ch || '.';
}

export function elevAt(state, x, y) {
  if (!inBounds(x, y)) return 0;
  const row = state.elev && state.elev[y];
  const v = row && row[x];
  return typeof v === 'number' ? v : 0;
}

export function manhattan(a, b) {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

// Tiles a unit's body covers. Size-2 units (the Old Tusker) anchor at
// their top-left tile and cover a 2x2 block.
export function occupiedTiles(unit) {
  const tiles = [{ x: unit.x, y: unit.y }];
  if (unit.size === 2) {
    tiles.push({ x: unit.x + 1, y: unit.y });
    tiles.push({ x: unit.x, y: unit.y + 1 });
    tiles.push({ x: unit.x + 1, y: unit.y + 1 });
  }
  return tiles;
}

export function unitAt(state, x, y) {
  for (const unit of state.units || []) {
    if (!unit.alive) continue;
    for (const t of occupiedTiles(unit)) {
      if (t.x === x && t.y === y) return unit;
    }
  }
  return null;
}

// Shortest Manhattan distance between two units' bodies.
export function unitDistance(a, b) {
  let best = Infinity;
  for (const ta of occupiedTiles(a)) {
    for (const tb of occupiedTiles(b)) {
      best = Math.min(best, manhattan(ta, tb));
    }
  }
  return best;
}

function kindIs(unit, names) {
  const kind = String(unit.kind || '').toLowerCase();
  return names.some((n) => kind === n || kind.includes(n));
}

export function isFlying(unit) {
  return unit.flying === true || unit.fly === true ||
    kindIs(unit, ['locust', 'kite', 'hawk', 'eagle']);
}

export function isDuck(unit) {
  return kindIs(unit, ['duck']);
}

export function isCatfish(unit) {
  return kindIs(unit, ['catfish']);
}

// Can this unit's body rest on / pass through one terrain tile?
// Occupancy is handled by isPassable / canStand, not here.
export function terrainAllowed(unit, ch) {
  if (ch === 'B' || ch === 'S' || ch === 'H') return false;
  if (isFlying(unit)) return true; // hovers over canal and pond
  if (isCatfish(unit)) return ch === 'C' || ch === 'F' || ch === 'W';
  if (ch === 'C') return false; // deep channel: nobody wades it,
  // ducks included — ducks swim flooded paddy and pond, not the canal
  if (ch === 'W') return isDuck(unit);
  return true; // '.', 'F', 'T', 'M', 'P', 'G'
}

// May the unit pass through this tile? Friends may be passed through
// (but not stopped on — moveRange enforces that); enemies block.
export function isPassable(state, x, y, unit) {
  if (!inBounds(x, y)) return false;
  const ch = tileAt(state, x, y);
  if (isFlying(unit) && (ch === 'B' || ch === 'S' || ch === 'H')) {
    return true; // flies over, though it cannot land there
  }
  if (!terrainAllowed(unit, ch)) return false;
  const other = unitAt(state, x, y);
  if (other && other !== unit && other.side !== unit.side) return false;
  return true;
}

// May the unit END its move anchored at (x, y)? Whole footprint must
// fit, rest on allowed terrain, and overlap no other unit.
export function canStand(state, unit, x, y) {
  const probe = { x, y, size: unit.size };
  for (const t of occupiedTiles(probe)) {
    if (!inBounds(t.x, t.y)) return false;
    if (!terrainAllowed(unit, tileAt(state, t.x, t.y))) return false;
    const other = unitAt(state, t.x, t.y);
    if (other && other !== unit) return false;
  }
  return true;
}

function enterCost(state, unit, x, y, fromElev) {
  if (isFlying(unit)) return 1;
  const probe = { x, y, size: unit.size };
  let cost = 1;
  for (const t of occupiedTiles(probe)) {
    if (tileAt(state, t.x, t.y) === 'M') cost = Math.max(cost, 2);
  }
  const climb = elevAt(state, x, y) - fromElev;
  if (climb > 0) cost += climb; // +1 per terrace level climbed
  return cost;
}

// Dijkstra over anchor positions within unit.move budget.
// Returns Map key -> {x, y, cost, path:[{x,y}...]} including the
// start tile at cost 0. Paths list every anchor stepped on,
// starting tile first.
export function moveRange(state, unit) {
  const result = new Map();
  if (!unit.alive) return result;
  const budget = typeof unit.move === 'number' ? unit.move : 0;
  const startKey = key(unit.x, unit.y);
  const best = new Map([[startKey, 0]]);
  const cameFrom = new Map();
  const frontier = [{ x: unit.x, y: unit.y, cost: 0 }];

  while (frontier.length > 0) {
    frontier.sort((a, b) => a.cost - b.cost);
    const cur = frontier.shift();
    if (cur.cost > best.get(key(cur.x, cur.y))) continue;
    const dirs = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    for (const [dx, dy] of dirs) {
      const nx = cur.x + dx;
      const ny = cur.y + dy;
      // Whole footprint must be traversable to step there.
      const probe = { x: nx, y: ny, size: unit.size };
      let ok = true;
      for (const t of occupiedTiles(probe)) {
        if (!isPassable(state, t.x, t.y, unit)) { ok = false; break; }
      }
      if (!ok) continue;
      const step = enterCost(state, unit, nx, ny, elevAt(state, cur.x, cur.y));
      const total = cur.cost + step;
      if (total > budget) continue;
      const k = key(nx, ny);
      if (best.has(k) && best.get(k) <= total) continue;
      best.set(k, total);
      cameFrom.set(k, key(cur.x, cur.y));
      frontier.push({ x: nx, y: ny, cost: total });
    }
  }

  for (const [k, cost] of best) {
    const [x, y] = k.split(',').map(Number);
    if (k !== startKey && !canStand(state, unit, x, y)) continue;
    const path = [];
    let cursor = k;
    while (cursor) {
      const [px, py] = cursor.split(',').map(Number);
      path.unshift({ x: px, y: py });
      cursor = cameFrom.get(cursor);
    }
    result.set(k, { x, y, cost, path });
  }
  return result;
}

// Bamboo between the two tiles blocks sight. Tall rice between them
// blocks sight too, unless the viewer stands on higher ground than
// that rice. The target tile itself never blocks (shooting INTO tall
// rice is allowed, at the -20 cover penalty handled in resolve).
export function lineOfSight(state, x0, y0, x1, y1) {
  const dx = Math.abs(x1 - x0);
  const dy = Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1;
  const sy = y0 < y1 ? 1 : -1;
  let err = dx - dy;
  let x = x0;
  let y = y0;
  const viewerElev = elevAt(state, x0, y0);
  for (let guard = 0; guard < 64; guard++) {
    if (x === x1 && y === y1) return true;
    const e2 = 2 * err;
    if (e2 > -dy) { err -= dy; x += sx; }
    if (e2 < dx) { err += dx; y += sy; }
    if (x === x1 && y === y1) return true;
    const ch = tileAt(state, x, y);
    if (ch === 'B') return false;
    if (ch === 'T' && viewerElev <= elevAt(state, x, y)) return false;
  }
  return true;
}

// Every tile the unit could target with this ability from where it
// stands: Manhattan distance inside ability.range, with line of
// sight required when the ability reaches beyond arm's length.
// Lobbed / area abilities arc over bamboo and rice.
export function attackTiles(state, unit, ability) {
  const range = (ability && ability.range) || unit.range || [1, 1];
  const min = range[0];
  const max = range[1];
  const lobbed = ability &&
    (ability.lobbed === true || ability.ignoreCover === true ||
     (ability.kind === 'aoe' && max > 1));
  const tiles = [];
  for (let y = 0; y < ROWS; y++) {
    for (let x = 0; x < COLS; x++) {
      let dist = Infinity;
      let from = null;
      for (const t of occupiedTiles(unit)) {
        const d = manhattan(t, { x, y });
        if (d < dist) { dist = d; from = t; }
      }
      if (dist < min || dist > max) continue;
      if (max > 1 && !lobbed &&
          !lineOfSight(state, from.x, from.y, x, y)) continue;
      tiles.push({ x, y });
    }
  }
  return tiles;
}

// Is target within ability range (and sight) of attacker right now?
export function inAttackRange(state, attacker, target, ability) {
  const range = (ability && ability.range) || attacker.range || [1, 1];
  const dist = unitDistance(attacker, target);
  if (dist < range[0] || dist > range[1]) return false;
  if (range[1] <= 1) return true;
  const lobbed = ability &&
    (ability.lobbed === true || ability.ignoreCover === true ||
     (ability.kind === 'aoe' && range[1] > 1));
  if (lobbed) return true;
  for (const ta of occupiedTiles(attacker)) {
    for (const tb of occupiedTiles(target)) {
      if (manhattan(ta, tb) === dist &&
          lineOfSight(state, ta.x, ta.y, tb.x, tb.y)) return true;
    }
  }
  return false;
}
