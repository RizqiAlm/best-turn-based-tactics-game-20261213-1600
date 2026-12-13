// TERRACE GUARD pest bestiary: 40 foes, 5 captains, Old Tusker 2x2 boss
// (immune to stun, never to water); behaviors telegraphed by intent icons.

export const BOSS_ID = 'tusker';

export const FOE_TABLE = [
  {id:'planthopper',name:'Planthopper Swarm',hp:10,move:3,speed:7,range:[1,1],dmg:[3,5],hit:75,color:'#9dbb4f',accent:'#5d7a2a',behavior:'chase',size:1,desc:'Wereng hijau pengisap padi muda; bebek memakannya.'},
  {id:'rat',name:'Rat Pack',hp:14,move:5,speed:9,range:[1,1],dmg:[4,6],hit:80,color:'#8d8577',accent:'#e8a2a2',behavior:'weak',size:1,desc:'Cepat memburu guardian terlemah; gigitan berdarah.'},
  {id:'snail',name:'Golden Snail',hp:22,move:2,speed:3,range:[1,1],dmg:[3,5],hit:70,color:'#d9a441',accent:'#fff3c4',behavior:'shrine',size:1,desc:'Keong mas lambat menuju shrine; dorong, jangan lomba.'},
  {id:'stinkbug',name:'Stink Bug',hp:16,move:3,speed:5,range:[1,2],dmg:[3,6],hit:75,color:'#7a5c2e',accent:'#c9e265',behavior:'chase',size:1,desc:'Walang sangit; semprotan 2 petak membuat SOAKED.'},
  {id:'locust',name:'Locust Cloud',hp:9,move:6,speed:10,range:[1,1],dmg:[3,5],hit:75,color:'#b5a642',accent:'#6e5f1f',behavior:'fly',size:1,desc:'Terbang melewati kanal; rapuh sendiri, badai beramai.'},
  {id:'monkey',name:'Monkey Raider',hp:18,move:6,speed:11,range:[1,1],dmg:[4,7],hit:85,color:'#a9744f',accent:'#f2d5b8',behavior:'weak',size:1,desc:'Melompat ke belakang, mencuri action point sambil nyengir.'},
  {id:'boar',name:'Boar',hp:30,move:4,speed:6,range:[1,1],dmg:[7,11],hit:75,color:'#6e4a3a',accent:'#e8dcc8',behavior:'chase',size:1,desc:'Menyeruduk lurus dan mendorong; jawab dengan kanal.'},
  {id:'kitehawk',name:'Kite Hawk',hp:16,move:6,speed:12,range:[1,1],dmg:[6,9],hit:85,color:'#c96a4a',accent:'#f7e8d8',behavior:'fly',size:1,desc:'Berputar tinggi lalu menukik ke guardian HP terendah.'},
  {id:'tusker',name:'Old Tusker',hp:72,move:3,speed:5,range:[1,1],dmg:[10,15],hit:80,color:'#5a3d33',accent:'#f5e6c8',behavior:'chase',size:2,boss:true,desc:'Raja babi 2x2: kebal stun, memanggil boar, kalah oleh banjir.'},
  {id:'crab',name:'Terrace Crab',hp:20,move:3,speed:4,range:[1,1],dmg:[5,8],hit:80,color:'#d1603d',accent:'#ffb59a',behavior:'swim',size:1,desc:'Kepiting sawah sebesar panci; berzirah, menggunting pematang.'},
  {id:'fireant',name:'Fire Ant Column',hp:8,move:4,speed:8,range:[1,1],dmg:[2,4],hit:85,color:'#c23b2a',accent:'#ff9d5c',behavior:'chase',size:1,desc:'Sungai merah semut api; gigitan kecil membakar seperti cabai.'},
  {id:'catfish',name:'Giant Catfish',hp:34,move:4,speed:6,range:[1,1],dmg:[7,11],hit:80,color:'#4a6b7a',accent:'#cfe8ef',behavior:'swim',size:1,desc:'Lele raksasa penguasa kanal; keringkan airnya.'},
  {id:'brownhopper',name:'Brown Planthopper',hp:11,move:3,speed:7,range:[1,1],dmg:[3,6],hit:80,color:'#8a6b3a',accent:'#e8d9a8',behavior:'chase',size:1,desc:'Wereng coklat yang menguningkan sepetak padi semalam.'},
  {id:'armyworm',name:'Armyworm March',hp:12,move:3,speed:5,range:[1,1],dmg:[3,5],hit:75,color:'#6b8e4e',accent:'#2f4a1e',behavior:'shrine',size:1,desc:'Ulat grayak berbaris petak ke petak menuju shrine.'},
  {id:'shieldbug',name:'Green Shield Bug',hp:17,move:3,speed:5,range:[1,2],dmg:[4,6],hit:75,color:'#4e7a3a',accent:'#d8e86a',behavior:'chase',size:1,desc:'Kerabat walang sangit berzirah giok; semprotannya melengkung.'},
  {id:'bigfieldrat',name:'Giant Field Rat',hp:20,move:5,speed:8,range:[1,1],dmg:[5,8],hit:80,color:'#6e6257',accent:'#d9c8b8',behavior:'weak',size:1,desc:'Tikus sawah sebesar kucing, muncul di belakang yang luka.'},
  {id:'sparrowflock',name:'Sparrow Flock',hp:9,move:6,speed:11,range:[1,1],dmg:[2,5],hit:80,color:'#a88a6a',accent:'#f2e4c8',behavior:'fly',size:1,desc:'Awan burung pipit; sendiri sepele, bersama pajak panen.'},
  {id:'poisonsnail',name:'Poison Snail',hp:18,move:2,speed:3,range:[1,2],dmg:[3,6],hit:70,color:'#7a4a8a',accent:'#e2b8f2',behavior:'shrine',size:1,desc:'Keong racun berlendir ungu, meludah bisa ke penjaga shrine.'},
  {id:'leech',name:'Terrace Leech',hp:10,move:3,speed:6,range:[1,1],dmg:[3,5],hit:85,color:'#5a3a4a',accent:'#e88aa2',behavior:'swim',size:1,desc:'Lintah sawah menempel di pergelangan kaki tepi air.'},
  {id:'swampmosquito',name:'Swamp Mosquito Cloud',hp:8,move:5,speed:13,range:[1,1],dmg:[2,4],hit:90,color:'#8a9a8a',accent:'#e8f2d8',behavior:'fly',size:1,desc:'Nyamuk rawa menemukan setiap celah balutan guardian.'},
  {id:'rhinobeetle',name:'Rhino Beetle',hp:24,move:3,speed:4,range:[1,1],dmg:[6,9],hit:75,color:'#4a3428',accent:'#c98a4a',behavior:'chase',size:1,desc:'Kumbang tanduk pendobrak; pematang cuma saran baginya.'},
  {id:'weaverant',name:'Weaver Ant Swarm',hp:10,move:4,speed:9,range:[1,1],dmg:[3,5],hit:85,color:'#c97a2a',accent:'#ffe0a8',behavior:'chase',size:1,desc:'Semut rangrang jatuh dari sarang daun bagai hujan oranye.'},
  {id:'paddyspider',name:'Paddy Spider',hp:13,move:5,speed:10,range:[1,1],dmg:[4,7],hit:85,color:'#3a4a3a',accent:'#a8d88a',behavior:'weak',size:1,desc:'Laba-laba sawah meluncur di air menuju yang pincang.'},
  {id:'poisontoad',name:'Poison Toad',hp:15,move:3,speed:5,range:[1,2],dmg:[3,6],hit:75,color:'#6a8a3a',accent:'#f2e26a',behavior:'chase',size:1,desc:'Kodok beracun meludah lengkung menyengat dari leher kuning.'},
  {id:'watersnake',name:'Paddy Snake',hp:17,move:5,speed:9,range:[1,1],dmg:[5,8],hit:85,color:'#3a6b5a',accent:'#d8e8a8',behavior:'swim',size:1,desc:'Ular sawah menyambar lebih cepat dari riaknya.'},
  {id:'monitor',name:'Monitor Lizard',hp:22,move:5,speed:7,range:[1,1],dmg:[6,9],hit:80,color:'#5a6b4a',accent:'#e8e0b8',behavior:'weak',size:1,desc:'Biawak sabar berekor berat, mengincar guardian terkecil.'},
  {id:'civet',name:'Palm Civet',hp:18,move:6,speed:11,range:[1,1],dmg:[4,7],hit:85,color:'#7a5a42',accent:'#f2e8d8',behavior:'weak',size:1,desc:'Musang menyelinap gelap antar teras, menggigit barisan belakang.'},
  {id:'longtail',name:'Long-tailed Macaque',hp:19,move:6,speed:10,range:[1,1],dmg:[5,8],hit:80,color:'#8a7a6a',accent:'#e8c8a8',behavior:'weak',size:1,desc:'Monyet ekor panjang, lebih berani dan dua kali lebih berisik.'},
  {id:'youngboar',name:'Young Wild Boar',hp:24,move:5,speed:8,range:[1,1],dmg:[6,10],hit:75,color:'#7a5240',accent:'#f2e2c8',behavior:'chase',size:1,desc:'Babi hutan muda berlatih merebut mahkota Old Tusker.'},
  {id:'snakehead',name:'Snakehead',hp:21,move:4,speed:7,range:[1,1],dmg:[6,9],hit:80,color:'#3a5a6b',accent:'#b8d8c8',behavior:'swim',size:1,desc:'Ikan gabus berzirah, bisa menggeliat melewati pematang basah.'},
  {id:'dragonfly',name:'Predator Dragonfly',hp:11,move:7,speed:13,range:[1,1],dmg:[3,6],hit:90,color:'#3a8a9a',accent:'#c8f2f2',behavior:'fly',size:1,desc:'Capung predator bersayap kaca, menyambar topi dan percaya diri.'},
  {id:'waspswarm',name:'Wasp Swarm',hp:10,move:6,speed:12,range:[1,1],dmg:[4,6],hit:85,color:'#d8a82a',accent:'#3a2e1a',behavior:'fly',size:1,desc:'Simpul tawon amber yang menghukum siapa pun sendirian.'},
  {id:'termites',name:'Termite Column',hp:14,move:3,speed:4,range:[1,1],dmg:[3,5],hit:80,color:'#c8b898',accent:'#8a6b42',behavior:'shrine',size:1,desc:'Rayap mengincar kayu shrine balok demi balok, bukan padi.'},
  {id:'blastfungus',name:'Blast Fungus',hp:16,move:2,speed:3,range:[1,2],dmg:[3,6],hit:70,color:'#9a8a7a',accent:'#e8d8b8',behavior:'shrine',size:1,desc:'Jamur blas menyemburkan hawar abu-abu ke arah shrine.'},
  {id:'hyacinth',name:'Living Water Hyacinth',hp:26,move:2,speed:3,range:[1,1],dmg:[4,7],hit:70,color:'#5a8a6a',accent:'#c8a8e8',behavior:'swim',size:1,desc:'Eceng gondok hidup menyumbat kanal dan menarik kaki.'},
  {id:'ratking',name:'Rat King',hp:58,move:5,speed:9,range:[1,1],dmg:[8,12],hit:85,color:'#4a4238',accent:'#f2c84a',behavior:'weak',size:1,captain:true,desc:'Kapten: selusin tikus terikat ekor, bermahkota benang emas.'},
  {id:'locustmatriarch',name:'Locust Matriarch',hp:48,move:6,speed:11,range:[1,1],dmg:[7,11],hit:85,color:'#8a7a2a',accent:'#f2e28a',behavior:'fly',size:1,captain:true,desc:'Kapten: ibu agung awan belalang; langit mengikutinya.'},
  {id:'snailsovereign',name:'Golden Snail Sovereign',hp:80,move:2,speed:3,range:[1,1],dmg:[8,12],hit:75,color:'#b8862a',accent:'#fff8d8',behavior:'shrine',size:2,captain:true,desc:'Kapten: istana cangkang 2x2 meluncur lambat ke shrine.'},
  {id:'bundboar',name:'Boar of the Broken Bund',hp:66,move:4,speed:7,range:[1,1],dmg:[10,14],hit:80,color:'#5a3a2e',accent:'#f2d8a8',behavior:'chase',size:1,captain:true,desc:'Kapten: pembobol empat puluh pematang, penuh bekas luka.'},
  {id:'deepeel',name:'Eel of the Deep Canal',hp:55,move:5,speed:10,range:[1,1],dmg:[9,13],hit:85,color:'#2e4a5a',accent:'#a8e8f2',behavior:'swim',size:1,captain:true,desc:'Kapten: belut raksasa kanal dalam; airnya ikut menggigit.'},
];

export function foeById(id) { return FOE_TABLE.find((row) => row.id === id) || null; }
