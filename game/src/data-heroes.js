// TERRACE GUARD — hero classes and their abilities.
// Six terrace guardians, each with two active skills, one stance-like
// passive skill and one ultimate: 6 classes x 4 abilities = 24 entries.
// Stats are tuned so every class owns a job: the buffalo shoves, the
// heron spears soaked pests, the slinger arcs stones from high terraces,
// the irrigator works the sluice gates, the ducks swarm insects and the
// silat dancer rearranges the whole fight.

export const HERO_CLASSES = [
  {
    id: 'buffalo', name: 'Buffalo', sub: 'Kerbau — living bund wall',
    hp: 38, move: 3, speed: 5, range: [1, 1], dmg: [7, 10], hit: 80,
    color: '#8a6a4f', accent: '#f2c14e',
    abilities: ['charge', 'stomp', 'thick-hide', 'stampede'],
    passive: 'Thick Hide: takes 2 less damage from every hit.',
  },
  {
    id: 'heron', name: 'Heron Spear', sub: 'Bangau — reach over the canal',
    hp: 24, move: 4, speed: 8, range: [1, 2], dmg: [6, 9], hit: 85,
    color: '#f4f1e6', accent: '#2e8fa3',
    abilities: ['piercing-thrust', 'sky-step', 'soaked-hunter', 'rain-of-spears'],
    passive: 'Soaked Hunter: +4 damage against SOAKED foes.',
  },
  {
    id: 'slinger', name: 'Slinger', sub: 'Pengumban — stones from the top step',
    hp: 22, move: 4, speed: 7, range: [2, 4], dmg: [5, 8], hit: 80,
    color: '#c96f3b', accent: '#ffd166',
    abilities: ['lobbed-stone', 'scatter', 'high-perch', 'hailstorm'],
    passive: 'High Perch: +1 range and +10 hit from higher ground.',
  },
  {
    id: 'irrigator', name: 'Irrigator', sub: 'Pengairan — keeper of the gates',
    hp: 26, move: 4, speed: 6, range: [1, 2], dmg: [4, 7], hit: 85,
    color: '#3f9e6e', accent: '#f7e3a1',
    abilities: ['water-jet', 'mend-bund', 'gatekeeper', 'grand-flood'],
    passive: 'Gatekeeper: opens sluice gates from 2 tiles away.',
  },
  {
    id: 'ducks', name: 'Duck Flock', sub: 'Bebek — five beaks, one unit',
    hp: 28, move: 5, speed: 9, range: [1, 1], dmg: [4, 8], hit: 90,
    color: '#f7d154', accent: '#e8873a',
    abilities: ['peck-swarm', 'splash', 'pond-born', 'duck-stampede'],
    passive: 'Pond Born: immune to flood push, +3 damage on flooded tiles.',
  },
  {
    id: 'silat', name: 'Silat Dancer', sub: 'Pencak — the red sash flows',
    hp: 26, move: 5, speed: 10, range: [1, 1], dmg: [6, 9], hit: 90,
    color: '#b83a48', accent: '#ffd9a0',
    abilities: ['swap-step', 'counter-stance', 'flowing-step', 'whirlwind-kick'],
    passive: 'Flowing Step: +20% evade in a turn where she moved.',
  },
];

// Ability kinds: attack, push, heal, aoe, swap, buff, jet.
// `push` is tiles shoved away from the user; `aoe` is blast radius
// (0 = single tile, 1 = 3x3 around the target tile).
// Ultimates cost 2 AP; everything else costs 1 AP.
export const ABILITY_TABLE = {
  // --- Buffalo: shove pests into the water, then open the gate. ---
  'charge': {
    id: 'charge', name: 'Charge', icon: '🐃', ap: 1, range: [1, 3],
    dmg: [6, 9], hit: 5, kind: 'push', aoe: 0, push: 2, status: null,
    desc: 'Run in a straight line and ram a foe, pushing it 2 tiles. Into a canal hurts far more.',
  },
  'stomp': {
    id: 'stomp', name: 'Stomp', icon: '🦶', ap: 1, range: [0, 0],
    dmg: [4, 7], hit: 10, kind: 'aoe', aoe: 1, push: 0, status: 'slow',
    desc: 'Slam the mud around you: every adjacent foe takes damage and is slowed.',
  },
  'thick-hide': {
    id: 'thick-hide', name: 'Thick Hide', icon: '🛡', ap: 1, range: [0, 0],
    dmg: null, hit: 0, kind: 'buff', aoe: 0, push: 0, status: null,
    desc: 'Brace behind your horns: -2 damage taken until your next turn, on top of the passive.',
  },
  'stampede': {
    id: 'stampede', name: 'Stampede', icon: '💨', ap: 2, range: [1, 4],
    dmg: [8, 12], hit: 5, kind: 'push', aoe: 0, push: 2, status: 'stun',
    desc: 'Ultimate. Charge through a whole line of pests, pushing each 2 tiles and stunning survivors.',
  },
  // --- Heron Spear: reach 2, punish anything the water touched. ---
  'piercing-thrust': {
    id: 'piercing-thrust', name: 'Piercing Thrust', icon: '🗡', ap: 1, range: [1, 2],
    dmg: [7, 10], hit: 5, kind: 'attack', aoe: 0, push: 0, status: null,
    desc: 'A spear lunge that strikes through the first foe into the tile behind it.',
  },
  'sky-step': {
    id: 'sky-step', name: 'Sky Step', icon: '🪽', ap: 1, range: [0, 0],
    dmg: null, hit: 0, kind: 'buff', aoe: 0, push: 0, status: null,
    desc: 'Take wing: fly up to 4 tiles over canals and terrace cliffs this turn.',
  },
  'soaked-hunter': {
    id: 'soaked-hunter', name: 'Soaked Hunter', icon: '🎯', ap: 1, range: [1, 2],
    dmg: [6, 9], hit: 15, kind: 'attack', aoe: 0, push: 0, status: null,
    desc: 'Mark a dripping foe: +15 hit now, and the passive adds +4 damage while it stays SOAKED.',
  },
  'rain-of-spears': {
    id: 'rain-of-spears', name: 'Rain of Spears', icon: '🌧', ap: 2, range: [2, 4],
    dmg: [7, 11], hit: 5, kind: 'aoe', aoe: 1, push: 0, status: null,
    desc: 'Ultimate. Hurl a fan of spears that rains over a 3x3 patch of terrace.',
  },
  // --- Slinger: minimum range 2, loves the top step. ---
  'lobbed-stone': {
    id: 'lobbed-stone', name: 'Lobbed Stone', icon: '🪨', ap: 1, range: [2, 4],
    dmg: [5, 8], hit: 5, kind: 'attack', aoe: 0, push: 0, status: null,
    desc: 'Arc a stone over the tall rice: ignores cover, never misses because of it.',
  },
  'scatter': {
    id: 'scatter', name: 'Scatter', icon: '✨', ap: 1, range: [2, 4],
    dmg: [3, 6], hit: 0, kind: 'aoe', aoe: 1, push: 0, status: null,
    desc: 'A pouch of gravel bursts over a 3x3 patch — small hits, every pest included.',
  },
  'high-perch': {
    id: 'high-perch', name: 'High Perch', icon: '⛰', ap: 1, range: [0, 0],
    dmg: null, hit: 0, kind: 'buff', aoe: 0, push: 0, status: null,
    desc: 'Settle on the bund crest: +10 hit and +1 range until your next turn.',
  },
  'hailstorm': {
    id: 'hailstorm', name: 'Hailstorm', icon: '☄', ap: 2, range: [2, 5],
    dmg: [6, 10], hit: 5, kind: 'aoe', aoe: 1, push: 0, status: 'slow',
    desc: 'Ultimate. The sling never stops: a 3x3 hail of stones that slows everything it bruises.',
  },
  // --- Irrigator: the sluice is her weapon, the hoe is a backup. ---
  'water-jet': {
    id: 'water-jet', name: 'Water Jet', icon: '💦', ap: 1, range: [1, 3],
    dmg: [3, 6], hit: 10, kind: 'jet', aoe: 0, push: 1, status: 'soaked',
    desc: 'Blast a foe 1 tile back and leave it SOAKED (-25% hit for 2 turns).',
  },
  'mend-bund': {
    id: 'mend-bund', name: 'Mend Bund', icon: '🌿', ap: 1, range: [0, 2],
    dmg: [6, 9], hit: 100, kind: 'heal', aoe: 0, push: 0, status: null,
    desc: 'Patch up an ally (or a broken bund gap) and wash away SOAKED.',
  },
  'gatekeeper': {
    id: 'gatekeeper', name: 'Gatekeeper', icon: '🔑', ap: 1, range: [0, 0],
    dmg: null, hit: 0, kind: 'buff', aoe: 0, push: 0, status: null,
    desc: 'Work the gate wheels: the nearest sluice refills instantly and can open again.',
  },
  'grand-flood': {
    id: 'grand-flood', name: 'Grand Flood', icon: '🌊', ap: 2, range: [1, 3],
    dmg: [6, 9], hit: 10, kind: 'jet', aoe: 1, push: 2, status: 'soaked',
    desc: 'Ultimate. Throw every gate wide: a 3x3 flood front pushes foes 2 tiles and soaks them.',
  },
  // --- Duck Flock: insects fear the yellow tide. ---
  'peck-swarm': {
    id: 'peck-swarm', name: 'Peck Swarm', icon: '🦆', ap: 1, range: [1, 1],
    dmg: [4, 8], hit: 10, kind: 'attack', aoe: 0, push: 0, status: null,
    desc: 'Five beaks at once. +2 damage against insect pests — wereng beware.',
  },
  'splash': {
    id: 'splash', name: 'Splash', icon: '🫧', ap: 1, range: [0, 1],
    dmg: [2, 4], hit: 15, kind: 'aoe', aoe: 1, push: 0, status: 'soaked',
    desc: 'Beat the water with every wing: adjacent foes are splashed SOAKED.',
  },
  'pond-born': {
    id: 'pond-born', name: 'Pond Born', icon: '🪷', ap: 1, range: [0, 0],
    dmg: null, hit: 0, kind: 'buff', aoe: 0, push: 0, status: null,
    desc: 'Settle into the shallows: heal 4 HP and gain +3 damage on flooded tiles.',
  },
  'duck-stampede': {
    id: 'duck-stampede', name: 'Duck Stampede', icon: '🪿', ap: 2, range: [1, 3],
    dmg: [6, 10], hit: 10, kind: 'push', aoe: 0, push: 2, status: 'soaked',
    desc: 'Ultimate. The whole flock charges quacking, shoving a foe 2 tiles and soaking it.',
  },
  // --- Silat Dancer: positions are suggestions. ---
  'swap-step': {
    id: 'swap-step', name: 'Swap Step', icon: '🔀', ap: 1, range: [1, 3],
    dmg: null, hit: 100, kind: 'swap', aoe: 0, push: 0, status: null,
    desc: 'Trade places with a foe within 3 tiles. The canal edge is a lovely spot — for them.',
  },
  'counter-stance': {
    id: 'counter-stance', name: 'Counter Stance', icon: '🥋', ap: 1, range: [0, 0],
    dmg: [5, 8], hit: 0, kind: 'buff', aoe: 0, push: 0, status: null,
    desc: 'The sash stills. The next foe to strike you eats a counter kick.',
  },
  'flowing-step': {
    id: 'flowing-step', name: 'Flowing Step', icon: '🍃', ap: 1, range: [0, 0],
    dmg: null, hit: 0, kind: 'buff', aoe: 0, push: 0, status: null,
    desc: 'Never where the bite lands: +20% evade and +1 move this turn.',
  },
  'whirlwind-kick': {
    id: 'whirlwind-kick', name: 'Whirlwind Kick', icon: '🌀', ap: 2, range: [0, 0],
    dmg: [6, 9], hit: 10, kind: 'aoe', aoe: 1, push: 1, status: null,
    desc: 'Ultimate. A spinning kick that hits every adjacent foe and pushes each 1 tile out.',
  },
};

// Fresh copy of a class row so battles can mutate stats safely.
export function heroStats(id) {
  const hero = HERO_CLASSES.find((row) => row.id === id);
  if (!hero) return null;
  return {
    ...hero,
    range: [...hero.range],
    dmg: [...hero.dmg],
    abilities: [...hero.abilities],
  };
}

export function abilityById(id) {
  return ABILITY_TABLE[id] || null;
}
