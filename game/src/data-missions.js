// TERRACE GUARD — campaign missions, upgrade draft and terrain legend.
// Every map is a 10x8 terrace: elevation bands step down from the top
// rows, a canal runs downhill from each sluice gate, guardians start on
// the left bunds and pests gather on the right. Tile letters:
//   . paddy   C canal   F flooded   T tall rice   M mud    B bamboo
//   P bund path   S sluice gate   H harvest shrine   G broken gap
//   W pond
// Hero start tiles follow HERO_CLASSES order:
// buffalo, heron, slinger, irrigator, ducks, silat.

import { HERO_CLASSES, ABILITY_TABLE } from './data-heroes.js';
import { FOE_TABLE } from './data-foes.js';

export const MISSION_TABLE = [
  {
    id: 'first-flood', name: 'First Flood', sub: 'Wereng in the young rice',
    palette: 'dawn',
    objective: { type: 'rout', turns: null, text: 'Rout every pest. Try the sluice gate!' },
    map: [
      'TT..SC..T.',
      '.T..C...T.',
      '..P.C.F...',
      '.PP.C.F.T.',
      '..PFC....T',
      '.P.FF...M.',
      'PP..FF.M..',
      'P...F...TT',
    ],
    elev: [
      '2222222222', '2222222222', '1111111111', '1111111111',
      '1111111111', '0000000000', '0000000000', '0000000000',
    ],
    heroes: [[2, 4], [1, 5], [0, 6], [2, 6], [1, 7], [2, 3]],
    foes: [
      { kind: 'planthopper', x: 7, y: 2 },
      { kind: 'planthopper', x: 8, y: 4 },
      { kind: 'planthopper', x: 9, y: 6 },
      { kind: 'rat', x: 6, y: 1 },
      { kind: 'rat', x: 7, y: 5 },
    ],
    sluice: [[4, 0]],
  },
  {
    id: 'guard-the-shrine', name: 'Guard the Shrine', sub: 'Golden snails want the harvest',
    palette: 'day',
    objective: { type: 'defend', turns: 6, text: 'Protect the Harvest Shrine for 6 turns.' },
    map: [
      '..T..S.T..',
      '.T...C..T.',
      '..F.PC.F..',
      '.T.HPC..M.',
      '..F.PC.FT.',
      '.PP.FC....',
      'PP..FF..M.',
      'P...F...T.',
    ],
    elev: [
      '2222222222', '2222211111', '1111111111', '1111111111',
      '1111100000', '0000000000', '0000000000', '0000000000',
    ],
    heroes: [[4, 3], [2, 3], [2, 5], [4, 5], [2, 2], [1, 6]],
    foes: [
      { kind: 'snail', x: 8, y: 2 },
      { kind: 'snail', x: 7, y: 4 },
      { kind: 'monkey', x: 9, y: 1 },
      { kind: 'monkey', x: 9, y: 6 },
      { kind: 'rat', x: 7, y: 0 },
      { kind: 'planthopper', x: 9, y: 3 },
    ],
    sluice: [[5, 0]],
  },
  {
    id: 'broken-bund', name: 'Broken Bund', sub: 'Three gaps, one rising canal',
    palette: 'day',
    objective: { type: 'repair', turns: null, text: 'Repair all 3 broken bund gaps (stand beside one).' },
    map: [
      'T..SC..T..',
      '.T..C..F..',
      '..P.C.F.T.',
      'PPPGPPGPPG',
      '.F..C..M..',
      '..FFC.T...',
      '.P.FF..M.T',
      'PP..F...T.',
    ],
    elev: [
      '2222222222', '2222211111', '1111111111', '1111111111',
      '1111110000', '1111000000', '0000000000', '0000000000',
    ],
    heroes: [[1, 6], [2, 5], [0, 7], [3, 6], [1, 7], [0, 5]],
    foes: [
      { kind: 'boar', x: 8, y: 1 },
      { kind: 'rat', x: 7, y: 2 },
      { kind: 'stinkbug', x: 6, y: 0 },
      { kind: 'planthopper', x: 9, y: 4 },
      { kind: 'monkey', x: 9, y: 0 },
      { kind: 'snail', x: 6, y: 2 },
    ],
    sluice: [[3, 0]],
  },
  {
    id: 'duckling-escort', name: 'Duckling Escort', sub: 'A yellow parade to the far pond',
    palette: 'dawn',
    objective: { type: 'escort', turns: 8, text: 'Escort the ducklings to the pond within 8 turns.' },
    map: [
      'TT..SC..WW',
      '.T..C...WW',
      '..P.C.F.W.',
      '.PP.C.F...',
      '..PFC..T..',
      '.P.FF.M...',
      'PP..FF..T.',
      'P...F...M.',
    ],
    elev: [
      '2222222222', '2222222222', '2222111111', '1111111111',
      '1111111111', '1111000000', '0000000000', '0000000000',
    ],
    heroes: [[2, 4], [1, 5], [0, 6], [2, 6], [1, 7], [2, 3]],
    foes: [
      { kind: 'rat', x: 7, y: 3 },
      { kind: 'planthopper', x: 6, y: 2 },
      { kind: 'stinkbug', x: 8, y: 4 },
      { kind: 'monkey', x: 7, y: 6 },
      { kind: 'kitehawk', x: 9, y: 5 },
    ],
    sluice: [[4, 0]],
  },
  {
    id: 'night-of-locusts', name: 'Night of Locusts', sub: 'Wings over the tall rice',
    palette: 'dusk',
    objective: { type: 'survive', turns: 7, text: 'Survive 7 turns of locust waves.' },
    map: [
      'TT.SCT.TT.',
      'T..TC.T..T',
      '.T.PC.TT..',
      'TT.PC..T.T',
      '.F.PC.T..T',
      '..FFC..TT.',
      '.P.FF.T...',
      'PP..F..T..',
    ],
    elev: [
      '2222222222', '2222211111', '1111111111', '1111111111',
      '1111100000', '0000000000', '0000000000', '0000000000',
    ],
    heroes: [[1, 6], [2, 5], [0, 7], [3, 6], [1, 7], [0, 5]],
    foes: [
      { kind: 'locust', x: 6, y: 0 },
      { kind: 'locust', x: 8, y: 1 },
      { kind: 'locust', x: 9, y: 2 },
      { kind: 'locust', x: 6, y: 3 },
      { kind: 'locust', x: 8, y: 4 },
      { kind: 'stinkbug', x: 8, y: 5 },
      { kind: 'rat', x: 9, y: 6 },
    ],
    sluice: [[3, 0]],
  },
  {
    id: 'crab-canal', name: 'Crab Canal', sub: 'Something huge owns the water',
    palette: 'day',
    objective: { type: 'rout', turns: null, text: 'Rout the canal crew — mind the catfish.' },
    map: [
      '..T.SC.T..',
      '.T...C..T.',
      '..F.PC.F..',
      '.T..PC.M..',
      '..F.FC.FT.',
      '.PP.FC..W.',
      'PP..FF.WW.',
      'P...F..WW.',
    ],
    elev: [
      '2222222222', '2222221111', '1111111111', '1111111111',
      '1111110000', '0000000000', '0000000000', '0000000000',
    ],
    heroes: [[0, 6], [1, 5], [2, 2], [4, 5], [2, 6], [0, 7]],
    foes: [
      { kind: 'catfish', x: 5, y: 3 },
      { kind: 'catfish', x: 5, y: 5 },
      { kind: 'crab', x: 7, y: 4 },
      { kind: 'crab', x: 6, y: 6 },
      { kind: 'crab', x: 8, y: 2 },
      { kind: 'fireant', x: 9, y: 3 },
      { kind: 'snail', x: 7, y: 1 },
    ],
    sluice: [[4, 0]],
  },
  {
    id: 'monkey-market', name: 'Monkey Market', sub: 'They came for the harvest fair',
    palette: 'day',
    objective: { type: 'defend', turns: 6, text: 'Defend the market shrine for 6 turns.' },
    map: [
      '.B.TSC.B..',
      '..B..C.B.T',
      '.T.P.C.F..',
      '..P.HC.PB.',
      '.F.P.C.F..',
      '..PPFC.B..',
      'PP..FF..M.',
      'P.B.F...T.',
    ],
    elev: [
      '2222211111', '2222111111', '1111111111', '1111111111',
      '1111000000', '0000000000', '0000000000', '0000000000',
    ],
    heroes: [[3, 3], [2, 5], [1, 4], [4, 5], [0, 6], [3, 2]],
    foes: [
      { kind: 'monkey', x: 8, y: 1 },
      { kind: 'monkey', x: 9, y: 3 },
      { kind: 'monkey', x: 9, y: 5 },
      { kind: 'rat', x: 7, y: 2 },
      { kind: 'kitehawk', x: 9, y: 0 },
      { kind: 'boar', x: 9, y: 6 },
    ],
    sluice: [[4, 0]],
  },
  {
    id: 'old-tusker', name: 'Old Tusker', sub: 'The king of the bunds, at dusk',
    palette: 'dusk',
    objective: { type: 'boss', turns: null, text: 'Bring down the Old Tusker. Water moves what spears cannot.' },
    map: [
      'TT.SC.TSC.',
      '.T..C..C.T',
      '..P.C..C..',
      '.PP.C.FF..',
      '..PFC.F...',
      '.P.FF....T',
      'PP..FF....',
      'P...F...TT',
    ],
    elev: [
      '2222222222', '2222222222', '1111111111', '1111111111',
      '1111111111', '0000000000', '0000000000', '0000000000',
    ],
    heroes: [[0, 6], [1, 5], [2, 2], [3, 5], [1, 7], [0, 7]],
    foes: [
      { kind: 'tusker', x: 7, y: 5 },
      { kind: 'boar', x: 9, y: 3 },
      { kind: 'boar', x: 6, y: 2 },
      { kind: 'kitehawk', x: 8, y: 1 },
      { kind: 'monkey', x: 9, y: 4 },
    ],
    sluice: [[3, 0], [7, 0]],
  },
];

// Between missions the squad drafts 1 of 3: unlock an ultimate,
// grow a stat, or take a village item.
export const UPGRADE_DRAFT = [
  { id: 'ult-buffalo', name: 'Unlock Stampede', icon: '🐃', kind: 'ult', desc: 'The buffalo learns Stampede: charge through a line, push 2, stun.' },
  { id: 'ult-heron', name: 'Unlock Rain of Spears', icon: '🌧', kind: 'ult', desc: 'The heron learns Rain of Spears: a 3x3 spearfall at range.' },
  { id: 'ult-slinger', name: 'Unlock Hailstorm', icon: '☄', kind: 'ult', desc: 'The slinger learns Hailstorm: a slowing 3x3 stone hail.' },
  { id: 'ult-irrigator', name: 'Unlock Grand Flood', icon: '🌊', kind: 'ult', desc: 'The irrigator learns Grand Flood: a 3x3 flood front, push 2, SOAKED.' },
  { id: 'ult-ducks', name: 'Unlock Duck Stampede', icon: '🦆', kind: 'ult', desc: 'The flock learns Duck Stampede: quacking charge, push 2, SOAKED.' },
  { id: 'ult-silat', name: 'Unlock Whirlwind Kick', icon: '🌀', kind: 'ult', desc: 'The dancer learns Whirlwind Kick: hit and push every neighbour.' },
  { id: 'stat-hp', name: 'Second Harvest', icon: '🍚', kind: 'stat', desc: 'The whole squad eats well: +4 max HP for every guardian.' },
  { id: 'stat-move', name: 'Bund Runner', icon: '👣', kind: 'stat', desc: 'Bare feet, firm bunds: +1 move for every guardian.' },
  { id: 'stat-hit', name: 'Steady Hands', icon: '🎯', kind: 'stat', desc: 'Practice at dawn: +5 hit for every guardian.' },
  { id: 'item-caping', name: 'Woven Caping', icon: '👒', kind: 'item', desc: 'A wide farmer hat: its wearer ignores SOAKED hit penalties.' },
  { id: 'item-sabit', name: 'Golden Sickle', icon: '🌾', kind: 'item', desc: 'Sabit emas: its wearer deals +2 damage in melee.' },
  { id: 'item-lonceng', name: 'Buffalo Bell', icon: '🔔', kind: 'item', desc: 'Lonceng kerbau: pushes by its wearer also build +1 SURGE.' },
];

export const TERRAIN_INFO = {
  '.': { name: 'Paddy', desc: 'Young green rice. Plain, honest footing.' },
  'C': { name: 'Canal', desc: 'Deep water. Walkers cannot enter; being pushed in hurts and stuns.' },
  'F': { name: 'Flooded Paddy', desc: 'Shallow water. Heroes heal 3 HP here; ducks hit harder.' },
  'T': { name: 'Tall Rice', desc: 'Cover: -20% hit against a unit hiding in tall rice.' },
  'M': { name: 'Mud', desc: 'Thick mud: entering costs double movement.' },
  'B': { name: 'Bamboo', desc: 'A bamboo clump. Blocks movement and line of sight.' },
  'P': { name: 'Bund Path', desc: 'The raised earthen path between terraces. Fast, dry footing.' },
  'S': { name: 'Sluice Gate', desc: 'Stand beside it and spend 1 AP to open the flood downhill.' },
  'H': { name: 'Harvest Shrine', desc: 'The village granary shrine. Pests march on it; you defend it.' },
  'G': { name: 'Broken Bund Gap', desc: 'A breached bund. Stand beside it to repair the gap.' },
  'W': { name: 'Pond', desc: 'Still pond water. Ducklings dream of this place.' },
};

// Footer numbers, counted from the real tables — never typed by hand.
export const CONTENT_COUNTS = {
  heroes: HERO_CLASSES.length,
  foes: FOE_TABLE.length,
  missions: MISSION_TABLE.length,
  abilities: Object.keys(ABILITY_TABLE).length,
};
