// TERRACE GUARD — the pest bestiary.
// Twelve foes, each with a readable job and a behavior the intent icons
// can telegraph honestly: chase the nearest guardian, march on the
// shrine, dive the weakest hero, ignore terrain on wings, or own the
// canal. The Old Tusker is the 2x2 boss: immune to stun, never to water.

export const BOSS_ID = 'tusker';

export const FOE_TABLE = [
  {
    id: 'planthopper', name: 'Planthopper Swarm', hp: 10, move: 3, speed: 7,
    range: [1, 1], dmg: [3, 5], hit: 75, color: '#9dbb4f', accent: '#5d7a2a',
    behavior: 'chase', size: 1,
    desc: 'Wereng. A hopping green cloud that drains young rice. Ducks eat them for breakfast.',
  },
  {
    id: 'rat', name: 'Rat Pack', hp: 14, move: 5, speed: 9,
    range: [1, 1], dmg: [4, 6], hit: 80, color: '#8d8577', accent: '#e8a2a2',
    behavior: 'weak', size: 1,
    desc: 'Fast, bold and always sniffing for the weakest guardian. Bites leave a bleeding nip.',
  },
  {
    id: 'snail', name: 'Golden Snail', hp: 22, move: 2, speed: 3,
    range: [1, 1], dmg: [3, 5], hit: 70, color: '#d9a441', accent: '#fff3c4',
    behavior: 'shrine', size: 1,
    desc: 'Keong mas. Slow, gold-shelled and hungry for the harvest shrine. Shove it, do not race it.',
  },
  {
    id: 'stinkbug', name: 'Stink Bug', hp: 16, move: 3, speed: 5,
    range: [1, 2], dmg: [3, 6], hit: 75, color: '#7a5c2e', accent: '#c9e265',
    behavior: 'chase', size: 1,
    desc: 'Walang sangit. Sprays a sour mist from 2 tiles that leaves guardians reeling and SOAKED.',
  },
  {
    id: 'locust', name: 'Locust Cloud', hp: 9, move: 6, speed: 10,
    range: [1, 1], dmg: [3, 5], hit: 75, color: '#b5a642', accent: '#6e5f1f',
    behavior: 'fly', size: 1,
    desc: 'Flies over canals and cliffs alike. Fragile alone, a green storm in numbers.',
  },
  {
    id: 'monkey', name: 'Monkey Raider', hp: 18, move: 6, speed: 11,
    range: [1, 1], dmg: [4, 7], hit: 85, color: '#a9744f', accent: '#f2d5b8',
    behavior: 'weak', size: 1,
    desc: 'Leaps behind your line, steals an action point with a slap, and grins about it.',
  },
  {
    id: 'boar', name: 'Boar', hp: 30, move: 4, speed: 6,
    range: [1, 1], dmg: [7, 11], hit: 75, color: '#6e4a3a', accent: '#e8dcc8',
    behavior: 'chase', size: 1,
    desc: 'Charges in a straight line and pushes like the buffalo. Answer with a canal, not a chest.',
  },
  {
    id: 'kitehawk', name: 'Kite Hawk', hp: 16, move: 6, speed: 12,
    range: [1, 1], dmg: [6, 9], hit: 85, color: '#c96a4a', accent: '#f7e8d8',
    behavior: 'fly', size: 1,
    desc: 'Circles high, then dives on the guardian with the least HP. Watch the intent icon.',
  },
  {
    id: 'tusker', name: 'Old Tusker', hp: 72, move: 3, speed: 5,
    range: [1, 1], dmg: [10, 15], hit: 80, color: '#5a3d33', accent: '#f5e6c8',
    behavior: 'chase', size: 2, boss: true,
    desc: 'Raja babi, the 2x2 king of the bunds. Charges through lines, calls boars at half HP, '
      + 'shrugs off stun — but a sluice flood still moves him.',
  },
  {
    id: 'crab', name: 'Terrace Crab', hp: 20, move: 3, speed: 4,
    range: [1, 1], dmg: [5, 8], hit: 80, color: '#d1603d', accent: '#ffb59a',
    behavior: 'swim', size: 1,
    desc: 'A sawah crab the size of a cooking pot. Sideways, armored, and it snips bunds open.',
  },
  {
    id: 'fireant', name: 'Fire Ant Column', hp: 8, move: 4, speed: 8,
    range: [1, 1], dmg: [2, 4], hit: 85, color: '#c23b2a', accent: '#ff9d5c',
    behavior: 'chase', size: 1,
    desc: 'A living red river of semut api. Tiny bites, endless patience, burns like chili.',
  },
  {
    id: 'catfish', name: 'Giant Catfish', hp: 34, move: 4, speed: 6,
    range: [1, 1], dmg: [7, 11], hit: 80, color: '#4a6b7a', accent: '#cfe8ef',
    behavior: 'swim', size: 1,
    desc: 'A lele raksasa that owns the canal and lunges at anything on the bank. Drain its water.',
  },
];

export function foeById(id) {
  return FOE_TABLE.find((row) => row.id === id) || null;
}
