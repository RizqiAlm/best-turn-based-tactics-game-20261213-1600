// TERRACE GUARD — campaign progression: persistent save, mission stars,
// and the 1-of-3 upgrade draft between missions. All storage access is
// try/catch-guarded so private-mode browsers and headless shots still
// get a clean, playable default profile.

import { UPGRADE_DRAFT } from './data-missions.js';

const SAVE_KEY = 'terrace-guard-save';
const MISSION_COUNT = 6;

function freshProgress() {
  return { unlocked: 1, stars: {}, upgrades: [], squadLevel: 1 };
}

// Accept whatever shape the data table ships (array of upgrade objects,
// or an id -> upgrade map) and normalise to a list with stable ids.
function draftPool() {
  const raw = UPGRADE_DRAFT || [];
  const list = Array.isArray(raw) ? raw.slice() : Object.values(raw);
  return list
    .map(u => (typeof u === 'string' ? { id: u, name: u } : u))
    .filter(u => u && u.id != null);
}

// Load + validate: a corrupt or hand-edited save can never soft-lock
// the campaign — every field is clamped back into a sane range.
export function loadProgress() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return freshProgress();
    const p = JSON.parse(raw);
    if (!p || typeof p !== 'object') return freshProgress();
    const upgrades = Array.isArray(p.upgrades)
      ? [...new Set(p.upgrades.filter(id => typeof id === 'string'))]
      : [];
    const stars = {};
    if (p.stars && typeof p.stars === 'object') {
      for (const [mission, value] of Object.entries(p.stars)) {
        const n = Math.round(Number(value));
        if (Number.isFinite(n) && n > 0) stars[mission] = Math.min(3, n);
      }
    }
    return {
      unlocked: Math.max(1, Math.min(MISSION_COUNT,
        Math.round(Number(p.unlocked)) || 1)),
      stars,
      upgrades,
      squadLevel: Math.max(1, Math.round(Number(p.squadLevel)) ||
        1 + Math.floor(upgrades.length / 2)),
    };
  } catch (e) {
    return freshProgress();
  }
}

export function saveProgress(progress) {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(progress || freshProgress()));
    return true;
  } catch (e) {
    return false; // storage full/blocked: game continues unsaved
  }
}

export function resetProgress() {
  try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* no-op */ }
  return freshProgress();
}

// 1 star for winning at all, 2 for meeting the objective with the squad
// mostly standing, 3 for a clean, brisk clear: objective met, at least
// three quarters of the heroes alive, finished within 10 turns.
export function starsFor(result) {
  const { turnsUsed = 99, heroesAlive = 0, heroesTotal = 1,
    objectiveMet = false } = result || {};
  const total = Math.max(1, heroesTotal);
  const aliveRatio = Math.max(0, Math.min(1, heroesAlive / total));
  let stars = 1;
  if (objectiveMet && aliveRatio >= 0.5) stars = 2;
  if (objectiveMet && aliveRatio >= 0.75 && turnsUsed <= 10) stars = 3;
  return stars;
}

// Normalise the rng argument: a function returning 0..1 (the game's
// seeded mulberry32), a numeric seed, or nothing (Math.random).
function asRng(rng) {
  if (typeof rng === 'function') return rng;
  if (typeof rng === 'number' && Number.isFinite(rng)) {
    let a = rng >>> 0;
    return () => { // mulberry32, same family as the battle resolver
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  return Math.random;
}

function shuffled(list, rand) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1)) % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// Offer 3 distinct upgrades, preferring ones the squad does not own
// yet. Only when the unowned pool runs dry do owned upgrades reappear,
// so the draft screen always shows a full hand of three cards.
export function draftChoices(rng, ownedIds) {
  const rand = asRng(rng);
  const owned = new Set(ownedIds || []);
  const pool = draftPool();
  const fresh = shuffled(pool.filter(u => !owned.has(u.id)), rand);
  if (fresh.length >= 3) return fresh.slice(0, 3);
  const rest = shuffled(pool.filter(u => owned.has(u.id)), rand);
  return fresh.concat(rest).slice(0, 3);
}

// Pure update: returns a NEW progress object (the input is untouched,
// so callers can diff or discard). Squad level rises every 2 upgrades:
// level 1 at 0-1 upgrades, 2 at 2-3, 3 at 4-5, and so on.
export function applyUpgrade(progress, upgrade) {
  const base = progress && typeof progress === 'object'
    ? progress : freshProgress();
  const id = typeof upgrade === 'string' ? upgrade
    : upgrade && upgrade.id;
  const upgrades = Array.isArray(base.upgrades) ? base.upgrades.slice() : [];
  if (id != null && !upgrades.includes(id)) upgrades.push(id);
  return {
    ...base,
    stars: { ...(base.stars || {}) },
    upgrades,
    squadLevel: 1 + Math.floor(upgrades.length / 2),
  };
}
