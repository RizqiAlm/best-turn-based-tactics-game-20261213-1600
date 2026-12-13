// art-units.js — 6 hero + 12 foe; alas y=0, atas y=-1, +x; foe dicerminkan.

const OUT = 'rgba(43,32,20,.38)';
function E(c, x, y, rx, ry, f, rot = 0) {
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, 6.2832);
  c.fillStyle = f; c.fill(); c.strokeStyle = OUT; c.lineWidth = .018; c.stroke();
}
function N(c, x, y, rx, ry, f, rot = 0) { // tanpa outline
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, 6.2832); c.fillStyle = f; c.fill();
}
function L(c, x1, y1, x2, y2, s, w) {
  c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.strokeStyle = s; c.lineWidth = w; c.lineCap = 'round'; c.stroke();
}
function Q(c, x1, y1, qx, qy, x2, y2, s, w) { // lengkung kuadrat
  c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo(qx, qy, x2, y2);
  c.strokeStyle = s; c.lineWidth = w; c.lineCap = 'round'; c.stroke();
}
function P(c, pts, f) {
  c.beginPath(); pts.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y));
  c.closePath(); c.fillStyle = f; c.fill();
  c.strokeStyle = OUT; c.lineWidth = .018; c.stroke();
}
function eye(c, x, y, r = .028) {
  N(c, x, y, r, r * 1.15, '#26221e'); N(c, x + r * .35, y - r * .4, r * .38, r * .38, '#fff');
}
function rim(c, x, y, rx, ry, col = 'rgba(255,248,215,.85)') { // rim light punggung
  c.beginPath(); c.ellipse(x, y, rx, ry, 0, Math.PI * 1.08, Math.PI * 1.72);
  c.strokeStyle = col; c.lineWidth = .03; c.lineCap = 'round'; c.stroke();
}
function leg(c, x, yTop, col, w = .075, hoof = '#4a3a2c') {
  L(c, x, yTop, x, -.03, col, w); E(c, x + .015, -.025, w * .62, .032, hoof);
}

function buffalo(c, t) {
  const sway = Math.sin(t * 2.2) * .02;
  Q(c, -.42, -.62, -.56, -.4, -.5 + sway, -.14, '#5d5148', .045); // ekor
  N(c, -.5 + sway, -.11, .05, .09, '#3c332c');
  leg(c, -.3, -.34, '#66594d'); leg(c, .24, -.34, '#66594d');
  leg(c, -.16, -.32, '#7a6a5c'); leg(c, .36, -.32, '#7a6a5c');
  E(c, -.02, -.56, .44, .27, '#7d6c5e'); // badan raksasa
  N(c, -.06, -.44, .36, .17, '#8d7c6c'); // perut terang
  rim(c, -.02, -.56, .43, .26);
  P(c, [[-.2, -.82], [.06, -.86], [.1, -.6], [-.16, -.58]], '#c93b32'); // kain pelana
  E(c, .38, -.52, .21, .2, '#6e5d4f'); // kepala
  E(c, .52, -.42, .13, .11, '#97826f'); // moncong
  N(c, .57, -.43, .028, .04, '#4a3a30');
  Q(c, .3, -.68, .06, -.92, -.08, -.78, '#e9dfc8', .075); // tanduk
  Q(c, .44, -.7, .62, -.95, .78, -.8, '#f4ecd6', .075);
  E(c, .2, -.62, .09, .05, '#5d4d40', -.5); E(c, .55, -.64, .08, .045, '#5d4d40', .5);
  N(c, .38, -.76, .13, .07, '#4e4238'); // jambul
  eye(c, .44, -.56, .032);
  Q(c, .3, -.36, .38, -.26, .46, -.34, '#c93b32', .04); // tali lonceng
  E(c, .38, -.24 + Math.sin(t * 3) * .012, .055, .065, '#f4b942');
}
function heron(c, t) {
  const sway = Math.sin(t * 1.8) * .015;
  L(c, -.05, -.42, -.08, -.02, '#e8973c', .035); L(c, .08, -.42, .12, -.02, '#e8973c', .035);
  L(c, -.08, -.02, -.17, 0, '#e8973c', .03); L(c, .12, -.02, .21, 0, '#e8973c', .03);
  P(c, [[-.3, -.62], [-.52, -.44], [-.34, -.4]], '#7fb6c9'); // ekor
  E(c, -.05, -.58, .3, .17, '#f4f8f6', -.18); // badan ramping
  E(c, -.1, -.6, .22, .12, '#a8d4de', -.35); // sayap
  rim(c, -.05, -.58, .29, .16, 'rgba(255,255,255,.95)');
  Q(c, .16, -.66, .34 + sway, -.78, .24 + sway, -.92, '#f4f8f6', .085); // leher S
  Q(c, .24 + sway, -.92, .3 + sway, -1.0, .4 + sway, -1.0, '#f4f8f6', .075);
  E(c, .42 + sway, -1.0, .1, .075, '#fbfdfc');
  P(c, [[.5 + sway, -1.03], [.86 + sway, -.96], [.5 + sway, -.94]], '#f08c28'); // paruh panjang
  Q(c, .36 + sway, -1.06, .24 + sway, -1.14, .14 + sway, -1.08, '#2e6f8e', .03); // jambul
  eye(c, .44 + sway, -1.02, .026);
  L(c, -.34, -.18, .52, -.86, '#8a5a33', .04); // tombak panjang diagonal
  P(c, [[.52, -.86], [.68, -.99], [.58, -.78]], '#cfd8de');
}
function slinger(c, t) {
  L(c, -.06, -.3, -.12, -.02, '#a06a42', .07); L(c, .08, -.3, .16, -.02, '#a06a42', .07);
  E(c, -.13, -.015, .07, .03, '#6e4525'); E(c, .18, -.015, .07, .03, '#6e4525');
  P(c, [[-.14, -.48], [.14, -.48], [.12, -.28], [-.12, -.28]], '#3f7d5a'); // celana
  E(c, 0, -.6, .16, .17, '#f0a832'); // baju kuning
  N(c, 0, -.52, .13, .1, '#f7c65c');
  E(c, -.2, -.42, .09, .12, '#8a5a33', .3); // kantong batu
  L(c, -.13, -.68, -.28, -.5, '#a06a42', .06); // lengan kiri
  L(c, .13, -.68, .24, -.92, '#a06a42', .06); // lengan kanan ke atas
  E(c, .02, -.86, .145, .15, '#b57a4e'); // kepala
  c.beginPath(); c.ellipse(.0, -.93, .15, .11, 0, Math.PI, 6.2832); c.fillStyle = '#2c2119'; c.fill();
  eye(c, .08, -.86, .026); Q(c, .05, -.78, .1, -.75, .14, -.78, '#7c4a2a', .02);
  const a = t * 7; // ketapel berputar di atas kepala
  const hx = .24, hy = -.92, px2 = hx + Math.cos(a) * .3, py2 = hy + Math.sin(a) * .17;
  L(c, hx, hy, px2, py2, '#5d3a1f', .022);
  L(c, hx, hy, hx + Math.cos(a + .5) * .3, hy + Math.sin(a + .5) * .17, '#5d3a1f', .018);
  E(c, px2, py2, .055, .045, '#c93b32');
  N(c, px2, py2, .03, .03, '#8d99a8');
  c.beginPath(); c.ellipse(hx, hy, .3, .17, 0, a - 1.1, a - .15);
  c.strokeStyle = 'rgba(255,240,200,.55)'; c.lineWidth = .03; c.stroke();
}
function irrigator(c, t) {
  L(c, -.07, -.3, -.11, -.02, '#5a4632', .075); L(c, .09, -.3, .15, -.02, '#5a4632', .075);
  E(c, -.12, -.015, .07, .03, '#3c2c1e'); E(c, .17, -.015, .07, .03, '#3c2c1e');
  P(c, [[-.15, -.52], [.15, -.52], [.17, -.27], [-.13, -.27]], '#7a4a8e'); // sarung
  E(c, 0, -.64, .17, .18, '#2e6f9e'); // baju indigo
  N(c, -.02, -.56, .13, .1, '#3f8ab8');
  L(c, -.14, -.72, -.3, -.46, '#a06a42', .06);
  L(c, .14, -.72, .3, -.58, '#a06a42', .06);
  L(c, -.34, -.16, -.18, -.72, '#8a5a33', .045); // cangkul
  P(c, [[-.2, -.74], [-.02, -.8], [-.06, -.66], [-.16, -.64]], '#9aa3ab');
  E(c, .02, -.84, .13, .135, '#b57a4e'); // wajah di bawah caping
  eye(c, .07, -.83, .024);
  P(c, [[-.44, -.9], [.02, -1.14], [.48, -.9], [.3, -.84], [-.26, -.84]], '#e3c078'); // caping lebar
  Q(c, -.4, -.9, .02, -1.02, .44, -.9, '#b98f3e', .025);
  const ky = -.56 + Math.sin(t * 2.4) * .015; // kunci emas
  c.beginPath(); c.arc(.36, ky, .075, 0, 6.2832);
  c.strokeStyle = '#f4b942'; c.lineWidth = .04; c.stroke();
  L(c, .36, ky + .07, .36, ky + .24, '#f4b942', .045);
  L(c, .36, ky + .17, .45, ky + .17, '#f4b942', .04);
  L(c, .36, ky + .24, .44, ky + .24, '#f4b942', .04);
  E(c, -.24, -.52, .07, .1, '#2fc4c0'); // kendi air
}
function oneDuck(c, x, y, s, flap) {
  E(c, x, y, .15 * s, .105 * s, '#fdfdf8');
  N(c, x - .02 * s, y + .04 * s, .11 * s, .06 * s, '#f2ecd8');
  P(c, [[x - .13 * s, y - .03 * s], [x - .22 * s, y - .12 * s - flap], [x - .1 * s, y + .02 * s]], '#f7e9b8');
  E(c, x - .01 * s, y - .015 * s, .09 * s, .055 * s, '#ffe98a', -.25); // sayap kuning
  E(c, x + .13 * s, y - .11 * s, .075 * s, .075 * s, '#fffdf2');
  P(c, [[x + .19 * s, y - .13 * s], [x + .3 * s, y - .09 * s], [x + .19 * s, y - .06 * s]], '#f08c28');
  eye(c, x + .15 * s, y - .13 * s, .02 * s);
  L(c, x, y + .1 * s, x, y + .15 * s, '#f08c28', .03 * s);
}
function ducks(c, t) {
  const b = (i) => Math.abs(Math.sin(t * 5 + i * 1.3)) * .035;
  oneDuck(c, -.3, -.42 - b(0), .82, b(0));
  oneDuck(c, .28, -.44 - b(1), .86, b(1));
  oneDuck(c, -.34, -.2 - b(2), .95, b(2));
  oneDuck(c, .32, -.18 - b(3), .98, b(3));
  oneDuck(c, -.02, -.3 - b(4), 1.22, b(4)); // pemimpin di depan
}
function silat(c, t) {
  const wave = Math.sin(t * 3.2) * .05;
  Q(c, -.1, -.72, -.5, -.95 + wave, -.62, -.55 + wave, '#e0342c', .09); // selendang merah
  Q(c, -.08, -.66, -.44, -.6 - wave, -.58, -.3 - wave, '#f0563c', .07);
  Q(c, .06, -.7, .42, -.98 - wave, .58, -.78 - wave, '#e0342c', .075);
  L(c, -.02, -.42, -.08, -.02, '#8a5a3a', .07); // kaki tumpu
  E(c, -.09, -.015, .07, .03, '#8a5a3a');
  L(c, .04, -.44, .34, -.52, '#8a5a3a', .07); // tendangan melayang
  L(c, .34, -.52, .52, -.46, '#8a5a3a', .06);
  E(c, .55, -.45, .07, .035, '#8a5a3a', -.2);
  P(c, [[-.16, -.62], [.14, -.64], [.2, -.36], [-.1, -.34]], '#7a2e6e'); // rok tari
  E(c, 0, -.74, .145, .15, '#c93b6e'); // kebaya
  N(c, -.02, -.68, .1, .09, '#e05a8a');
  L(c, -.12, -.8, -.34, -.66, '#a06a42', .055); // lengan pose
  L(c, .12, -.8, .3, -.92, '#a06a42', .055);
  E(c, -.36, -.65, .045, .045, '#b57a4e'); E(c, .32, -.94, .045, .045, '#b57a4e');
  E(c, .03, -.97, .125, .13, '#b57a4e');
  c.beginPath(); c.ellipse(.01, -1.03, .13, .09, 0, Math.PI, 6.2832); c.fillStyle = '#241a14'; c.fill();
  E(c, -.06, -1.12, .06, .06, '#241a14'); // sanggul
  eye(c, .08, -.97, .024); Q(c, .04, -.9, .09, -.875, .13, -.9, '#7c2a3a', .02);
}

const SK='#b57a4e',GD='#f4b942',BN='#7a5230';
function scarecrow(c,t){const s=Math.sin(t*2)*.03;
L(c,0,-.8,0,0,BN,.06);L(c,-.5,-.7+s,.5,-.76-s,BN,.05);
P(c,[[-.2,-.8],[.2,-.8],[.3,-.14],[-.3,-.14]],'#c53');
P(c,[[-.15,-.62],[0,-.62],[-.02,-.46],[-.16,-.47]],GD);
L(c,-.2,-.76,-.5,-.7+s,'#a43',.11);L(c,.2,-.76,.5,-.76-s,'#a43',.11);
E(c,-.56,-.7+s,.1,.07,'#ec5');E(c,.56,-.76-s,.1,.07,'#ec5');
E(c,0,-.92,.16,.17,'#ed9');eye(c,-.06,-.95,.03);eye(c,.07,-.95,.03);
P(c,[[-.36,-1],[0,-1.24],[.36,-1],[.2,-.96],[-.2,-.96]],'#ec7');}
function eelKeeper(c,t){const w=Math.sin(t*6)*.03;
N(c,0,-.07,.46,.12,'#6cc');
P(c,[[-.16,-.54],[.16,-.54],[.18,-.12],[-.14,-.12]],'#276');
E(c,0,-.66,.17,.18,'#f72');
L(c,.14,-.74,.34,-.84,'#a64',.06);
Q(c,.3,-.86,.58,-1.02+w,.6,-.68,'#286',.11);
Q(c,.6,-.68,.56,-.38,.3,-.44+w,'#3a7',.09);
E(c,.61,-.66,.09,.07,'#286');eye(c,.64,-.7,.026);
for(let i=0;i<3;i++)L(c,.45+i*.12,-.95+(i%2)*.3,.52+i*.12,-.82+(i%2)*.3,'#fd4',.035);
E(c,.02,-.9,.14,.14,SK);eye(c,.07,-.9,.026);
P(c,[[-.13,-.99],[.16,-.99],[.16,-.92],[-.13,-.92]],'#c33');}
function kiteRunner(c,t){const r=Math.sin(t*8)*.06;
L(c,-.02,-.34,-.36,-.12+r,'#a64',.065);L(c,.04,-.34,.26,-.16-r,'#a64',.065);
P(c,[[-.13,-.48],[.13,-.48],[.11,-.3],[-.11,-.3]],'#c33');
E(c,0,-.58,.15,.16,'#3a5');
L(c,-.12,-.66,-.3,-.5+r,'#a64',.055);L(c,.12,-.66,.28,-.8,'#a64',.055);
E(c,.02,-.82,.13,.14,SK);eye(c,.08,-.82,.026);
P(c,[[-.12,-.93],[.15,-.93],[.15,-.86],[-.12,-.86]],GD);
const x=.5+Math.sin(t*2.4)*.04,y=-.98+Math.cos(t*3)*.03;
L(c,.28,-.8,x,y+.14,'#554',.014);Q(c,x,y+.18,x-.16,y+.34,x-.32,y+.3,'#554',.014);
P(c,[[x,y-.2],[x+.17,y],[x,y+.18],[x-.17,y]],'#e33');
L(c,x,y-.2,x,y+.18,BN,.018);}
function frogPrince(c,t){const b=Math.sin(t*2.6)*.012;
E(c,0,-.05,.52,.1,'#394');
P(c,[[-.28,-.64],[-.6,-.24],[-.36,-.1],[-.18,-.4]],'#c33');
E(c,.38,-.2,.17,.13,'#4a4',-.4);
E(c,0,-.4+b,.42,.34,'#5b4');E(c,.04,-.32+b,.27,.23,'#efc');
L(c,.2,-.36,.34,-.12,'#4a4',.07);
E(c,-.15,-.76,.12,.12,'#fff');E(c,.19,-.78,.12,.12,'#fff');
N(c,-.12,-.77,.05,.065,'#222');N(c,.22,-.79,.05,.065,'#222');
Q(c,-.16,-.56,.04,-.46,.26,-.57,'#262',.03);
for(let i=-1;i<2;i++)E(c,.02+i*.11,-.94-(i?0:.05),.055,.12,i?'#394':GD,i*.45);}
function riceWitch(c,t){const s=Math.sin(t*2.2)*.02;
P(c,[[-.17,-.74],[.15,-.74],[.3,-.04],[-.33,-.04]],'#639');
L(c,-.2,-.56,.2,-.58,GD,.045);
L(c,-.16,-.72,-.38,-.52+s,'#a64',.055);L(c,.16,-.72,.32,-.62,'#a64',.055);
L(c,.38,-1.02,.34,-.08,BN,.045);
for(let i=-1;i<2;i++)E(c,.38+i*.12,-1.06,.05,.13,'#fd5',i*.6);
E(c,0,-.9,.13,.14,SK);E(c,-.13,-1.02,.065,.065,'#ddd');eye(c,.06,-.9,.025);
P(c,[[.16,-.24],[.6,-.24],[.54,-.02],[.22,-.02]],'#743');
E(c,.38,-.24,.22,.055,'#a74');N(c,.38,-.25,.16,.038,'#ffe');}
function oxCart(c,t){
P(c,[[-.6,-.64],[-.06,-.6],[-.08,-.4],[-.58,-.42]],'#a74');
E(c,-.32,-.68,.26,.14,'#ed9');
c.beginPath();c.arc(-.34,-.3,.29,0,6.2832);c.strokeStyle=BN;c.lineWidth=.075;c.stroke();
L(c,-.61,-.3,-.07,-.3,'#a74',.04);L(c,-.34,-.57,-.34,-.03,'#a74',.04);
E(c,-.34,-.3,.07,.07,'#532');
leg(c,.16,-.3,'#976',.075);leg(c,.46,-.3,'#976',.075);
E(c,.3,-.5,.31,.23,'#ba7');E(c,.44,-.68,.13,.1,'#a86');
E(c,.58,-.52,.14,.15,'#a86');E(c,.68,-.44,.09,.09,'#ca8');
Q(c,.52,-.64,.38,-.84,.26,-.78,'#fec',.055);Q(c,.62,-.65,.72,-.86,.84,-.8,'#fec',.055);
eye(c,.6,-.56,.028);}
function planthopper(c, t) {
  const hop = Math.abs(Math.sin(t * 4)) * .05;
  for (const [ox, oy, s] of [[-.32, -.18, .62], [.3, -.14, .58]]) { // pengikut kecil
    E(c, ox, oy - hop * s, .16 * s, .2 * s, '#7cc653', -.4);
    N(c, ox - .06 * s, oy - .16 * s - hop * s, .12 * s, .07 * s, 'rgba(220,245,255,.75)', -.7);
    eye(c, ox + .1 * s, oy - .12 * s - hop * s, .035 * s);
  }
  for (const sx of [-.16, -.02, .14]) { // kaki belalang
    Q(c, sx, -.3, sx - .14, -.16, sx - .1, -.02, '#3f7d2e', .04);
    Q(c, sx + .06, -.3, sx + .2, -.18, sx + .22, -.02, '#3f7d2e', .04);
  }
  E(c, -.02, -.48 - hop, .24, .3, '#69b93c', -.35); // badan wereng
  N(c, -.08, -.38 - hop, .16, .2, '#93d65e', -.35);
  const flap = Math.sin(t * 22) * .06;
  N(c, -.2, -.72 - hop - flap, .3, .11, 'rgba(215,245,255,.72)', -.65); // sayap bening
  N(c, -.12, -.78 - hop + flap, .26, .09, 'rgba(190,235,250,.6)', -.45);
  E(c, .18, -.66 - hop, .13, .13, '#7cc653');
  E(c, .24, -.7 - hop, .05, .065, '#c93b32'); N(c, .255, -.73 - hop, .018, .022, '#fff');
  Q(c, .24, -.78 - hop, .36, -.95 - hop, .48, -.92 - hop, '#3f7d2e', .028); // antena
  Q(c, .18, -.79 - hop, .26, -.98 - hop, .38, -1.0 - hop, '#3f7d2e', .028);
  P(c, [[.28, -.58 - hop], [.42, -.52 - hop], [.27, -.48 - hop]], '#3f7d2e');
}
function rat(c, t) {
  Q(c, -.36, -.3, -.62, -.34, -.58, -.06 + Math.sin(t * 3) * .03, '#e8a8a8', .045); // ekor panjang
  leg(c, -.24, -.22, '#8d9299', .06, '#e8a8a8'); leg(c, .2, -.22, '#8d9299', .06, '#e8a8a8');
  E(c, -.04, -.4, .38, .24, '#9aa1a8'); // badan abu
  N(c, -.02, -.3, .3, .14, '#c3c9cf');
  rim(c, -.04, -.4, .37, .23, 'rgba(255,255,255,.8)');
  P(c, [[.22, -.58], [.56, -.38], [.24, -.24]], '#aab1b8'); // moncong runcing
  N(c, .54, -.38, .035, .03, '#e87a8a');
  E(c, .2, -.66, .1, .11, '#8d9299'); E(c, .2, -.66, .06, .07, '#f2b8c4'); // telinga
  eye(c, .3, -.5, .034);
  for (let i = 0; i < 3; i++) Q(c, .48, -.4 + i * .03, .62, -.44 + i * .07, .72, -.4 + i * .09, 'rgba(255,255,255,.85)', .014);
  L(c, .28, -.24, .42, -.1, '#8d9299', .055); E(c, .44, -.09, .05, .035, '#e8a8a8');
}
function snail(c, t) {
  const bob = Math.sin(t * 2) * .012;
  E(c, .02, -.14, .44, .15, '#c9b458'); // kaki keong
  N(c, .04, -.1, .38, .09, '#e0cc7a');
  E(c, -.1, -.52 + bob, .36, .36, '#e8a81c'); // cangkang emas raksasa
  E(c, -.1, -.52 + bob, .27, .27, '#f4c542');
  E(c, -.1, -.52 + bob, .185, .185, '#d98e12');
  E(c, -.1, -.52 + bob, .11, .11, '#f7d774');
  E(c, -.1, -.52 + bob, .05, .05, '#b96f08');
  c.beginPath(); c.arc(-.1, -.52 + bob, .31, Math.PI * .9, Math.PI * 1.7);
  c.strokeStyle = 'rgba(255,246,200,.9)'; c.lineWidth = .045; c.stroke();
  E(c, .34, -.3 + bob, .15, .17, '#d9c268'); // kepala
  Q(c, .38, -.44 + bob, .44, -.66, .5, -.72, '#c9b458', .04); // tangkai mata
  Q(c, .28, -.45 + bob, .3, -.68, .36, -.76, '#c9b458', .04);
  E(c, .51, -.74, .05, .05, '#fff'); eye(c, .52, -.74, .028);
  E(c, .37, -.78, .05, .05, '#fff'); eye(c, .38, -.78, .028);
  Q(c, .4, -.24 + bob, .46, -.2 + bob, .5, -.25 + bob, '#8a6f2a', .02);
}
function stinkbug(c, t) {
  for (const sx of [-.24, -.05, .16]) {
    Q(c, sx, -.28, sx - .2, -.16, sx - .24, -.02, '#4a3626', .04);
    Q(c, sx + .08, -.28, sx + .26, -.16, sx + .3, -.02, '#4a3626', .04);
  }
  const puff = (t * .7) % 1; // semprotan bau
  N(c, -.48 - puff * .18, -.52 + Math.sin(t * 3) * .03, .1 + puff * .12, .09 + puff * .1,
    `rgba(140,200,90,${.5 - puff * .35})`);
  P(c, [[-.42, -.34], [-.3, -.72], [.12, -.86], [.38, -.66], [.42, -.34], [.1, -.2], [-.24, -.2]], '#8a5f36');
  P(c, [[-.3, -.72], [.12, -.86], [.38, -.66], [.2, -.5], [-.18, -.52]], '#a87848'); // perisai
  L(c, -.02, -.82, -.02, -.26, '#5d3f22', .03);
  Q(c, -.3, -.66, -.05, -.56, .3, -.62, '#5d3f22', .025);
  for (const [sx, sy] of [[-.2, -.62], [.16, -.7], [.02, -.56]]) N(c, sx, sy, .045, .04, '#6e4a28');
  rim(c, 0, -.52, .4, .33, 'rgba(255,230,180,.8)');
  E(c, .4, -.52, .13, .12, '#6e4a28');
  E(c, .45, -.58, .04, .05, '#26221e'); N(c, .46, -.6, .015, .018, '#fff');
  Q(c, .46, -.62, .6, -.8, .72, -.76, '#4a3626', .03);
  Q(c, .4, -.64, .48, -.86, .6, -.88, '#4a3626', .03);
}
function locust(c, t) {
  const flap = Math.sin(t * 26) * .07;
  N(c, -.18, -.78 - flap, .36, .1, 'rgba(220,245,255,.65)', -.5); // sayap blur
  N(c, -.14, -.72 + flap, .33, .09, 'rgba(190,235,250,.55)', -.35);
  Q(c, -.34, -.3, -.52, -.08, -.3, -.04, '#5a7d2e', .055); // kaki belakang besar
  Q(c, -.3, -.36, -.08, -.5, -.02, -.3, '#7aa83c', .09);
  L(c, .12, -.34, .02, -.06, '#5a7d2e', .04); L(c, .24, -.36, .3, -.08, '#5a7d2e', .04);
  E(c, -.04, -.5, .4, .19, '#8ab83c', -.16); // badan panjang
  N(c, -.06, -.42, .32, .11, '#b5d65e', -.16);
  E(c, .34, -.58, .14, .16, '#7aa83c');
  E(c, .4, -.64, .055, .075, '#7a3a1e'); N(c, .42, -.67, .02, .028, '#ffd94d');
  Q(c, .42, -.72, .56, -.92, .7, -.9, '#5a7d2e', .028);
  Q(c, .36, -.73, .46, -.95, .6, -.98, '#5a7d2e', .028);
  rim(c, -.04, -.5, .39, .18, 'rgba(255,250,200,.85)');
}
function monkey(c, t) {
  const curl = Math.sin(t * 2.6) * .04;
  c.beginPath(); c.arc(-.44, -.52 + curl, .17, Math.PI * .4, Math.PI * 2.15);
  c.strokeStyle = '#7a5230'; c.lineWidth = .055; c.lineCap = 'round'; c.stroke();
  L(c, -.08, -.3, -.2, -.04, '#7a5230', .075); L(c, .12, -.3, .24, -.06, '#7a5230', .075);
  E(c, -.22, -.03, .08, .035, '#5d3f22'); E(c, .27, -.05, .08, .035, '#5d3f22');
  E(c, 0, -.52, .24, .28, '#8a5f36'); // badan
  E(c, .04, -.46, .16, .2, '#e8cba0'); // perut krem
  L(c, -.2, -.68, -.42, -.42, '#7a5230', .07);
  E(c, -.44, -.4, .055, .055, '#c9a06a');
  L(c, .2, -.7, .42, -.86, '#7a5230', .07); // lengan mencuri ke atas
  E(c, .45, -.88, .055, .055, '#c9a06a');
  for (let i = -1; i <= 1; i++) { L(c, .5, -.82, .5 + i * .06, -1.04, '#c9a83c', .03);
    N(c, .5 + i * .06, -1.06, .032, .055, '#f4d35e', i * .2); }
  E(c, -.17, -.88, .09, .09, '#7a5230'); E(c, .31, -.88, .09, .09, '#7a5230'); // telinga
  E(c, .07, -.88, .19, .18, '#8a5f36');
  E(c, .1, -.86, .14, .13, '#e8cba0'); // wajah krem
  eye(c, .14, -.92, .03); eye(c, .02, -.92, .026);
  Q(c, .02, -.76, .1, -.72, .18, -.77, '#7c4a2a', .025); // seringai
}
function boarBody(c, t, boss) {
  const main = boss ? '#5d4636' : '#6e5540', dark = boss ? '#463325' : '#54402e';
  Q(c, -.44, -.6, -.58, -.42, -.52, -.2 + Math.sin(t * 4) * .02, dark, .04);
  leg(c, -.3, -.3, dark, .09, '#33261a'); leg(c, .22, -.3, dark, .09, '#33261a');
  leg(c, -.15, -.28, main, .09, '#33261a'); leg(c, .34, -.28, main, .09, '#33261a');
  E(c, -.04, -.56, .45, .29, main);
  N(c, -.06, -.42, .36, .17, boss ? '#6e5540' : '#7f6650');
  for (let i = 0; i < 7; i++) { // bulu kasar punggung
    const bx = -.4 + i * .12;
    P(c, [[bx, -.78], [bx + .05, -.95 - (boss ? .05 : 0)], [bx + .1, -.77]], dark);
  }
  rim(c, -.04, -.56, .44, .28, 'rgba(255,225,180,.75)');
  P(c, [[.24, -.82], [.58, -.66], [.6, -.36], [.28, -.3]], main); // kepala baji
  E(c, .58, -.48, .11, .13, '#c98a7a'); // moncong
  N(c, .62, -.52, .026, .04, '#6e4238'); N(c, .62, -.42, .026, .04, '#6e4238');
  Q(c, .48, -.34, .66, -.3, .68, -.5 - (boss ? .1 : 0), '#f7efdc', boss ? .07 : .05); // taring
  Q(c, .42, -.36, .54, -.34, .54, -.48, '#e9dfc8', .04);
  P(c, [[.26, -.8], [.34, -.98], [.42, -.78]], dark); // telinga
  E(c, .38, -.62, .04, .05, '#c93b32'); N(c, .39, -.64, .015, .018, '#fff'); // mata merah
  Q(c, .3, -.72, .4, -.76, .48, -.7, dark, .035); // alis marah
  if (boss) {
    for (let i = 0; i < 5; i++) { // mahkota daun
      const a = -2.4 + i * .55, lx = .34 + Math.cos(a) * .16, ly = -.88 + Math.sin(a) * .1;
      E(c, lx, ly - .06, .055, .11, i % 2 ? '#4caf5e' : '#37934e', a + 1.57);
    }
    c.beginPath(); c.arc(.58, -.36, .07, 0, 6.2832);
    c.strokeStyle = '#f4b942'; c.lineWidth = .035; c.stroke(); // cincin hidung emas
    Q(c, -.24, -.68, -.12, -.56, -.2, -.44, '#e8cba0', .03); // bekas luka
  }
}
function boar(c, t) { boarBody(c, t, false); }
function tusker(c, t) { boarBody(c, t, true); }
function kitehawk(c, t) {
  const flap = Math.sin(t * 3.4) * .09;
  for (const dir of [-1, 1]) { // sayap lebar
    P(c, [[dir * .08, -.68], [dir * .62, -.92 - flap], [dir * .78, -.8 - flap],
      [dir * .6, -.66 - flap * .6], [dir * .72, -.56 - flap * .4], [dir * .46, -.52],
      [dir * .52, -.42], [dir * .14, -.46]], '#7a5a3a');
    P(c, [[dir * .1, -.66], [dir * .5, -.84 - flap], [dir * .44, -.6 - flap * .5], [dir * .16, -.52]], '#9c7a4e');
  }
  P(c, [[-.12, -.34], [.12, -.34], [.2, -.12], [.06, -.18], [0, -.1], [-.06, -.18], [-.2, -.12]], '#6e4f30');
  E(c, 0, -.56, .19, .27, '#8a6844');
  E(c, .02, -.5, .13, .2, '#f2e4c8'); // dada krem
  E(c, .06, -.86, .13, .12, '#f7f2e4'); // kepala putih
  P(c, [[.16, -.9], [.3, -.84], [.17, -.76], [.22, -.84]], '#3c3c44'); // paruh kait
  N(c, .17, -.87, .045, .03, '#f4b942');
  eye(c, .1, -.88, .032);
  for (const dir of [-1, 1]) { // cakar
    L(c, dir * .07, -.32, dir * .1, -.2, '#f0a832', .04);
    for (let i = -1; i <= 1; i++) Q(c, dir * .1, -.2, dir * .1 + i * .05, -.14, dir * .1 + i * .07, -.18, '#3c3c44', .025);
  }
}
function crab(c, t) {
  const snap = Math.sin(t * 5) * .04;
  for (const dir of [-1, 1]) for (let i = 0; i < 3; i++) // kaki
    Q(c, dir * .3, -.3 - i * .08, dir * .52, -.34 - i * .1, dir * .56, -.08 - i * .05, '#d95436', .045);
  E(c, 0, -.46, .4, .26, '#f06a48'); // cangkang koral lebar
  N(c, 0, -.36, .32, .16, '#f78a64');
  rim(c, 0, -.46, .39, .25, 'rgba(255,240,210,.9)');
  Q(c, -.3, -.52, 0, -.62, .3, -.52, '#c2432a', .025);
  for (const dir of [-1, 1]) { // capit besar
    const cx2 = dir * .48, cy2 = -.66 + (dir > 0 ? snap : -snap);
    L(c, dir * .3, -.5, cx2, cy2 + .08, '#e85a3c', .09);
    E(c, cx2, cy2, .15, .17, '#f4764e', dir * .4);
    P(c, [[cx2, cy2 - .1], [cx2 + dir * .16, cy2 - .24], [cx2 + dir * .05, cy2 - .02]], '#f78a64');
  }
  L(c, -.1, -.68, -.13, -.86, '#d95436', .04); L(c, .1, -.68, .13, -.86, '#d95436', .04);
  E(c, -.14, -.9, .055, .055, '#fff'); E(c, .14, -.9, .055, .055, '#fff');
  eye(c, -.13, -.9, .03); eye(c, .15, -.9, .03);
}
function fireant(c, t) {
  for (const sx of [-.22, -.02, .18]) {
    Q(c, sx, -.34, sx - .18, -.18, sx - .2, -.02, '#8e2a1e', .04);
    Q(c, sx + .06, -.34, sx + .22, -.18, sx + .26, -.02, '#8e2a1e', .04);
  }
  E(c, -.34, -.52, .24, .2, '#c93b26', -.3); // perut besar
  N(c, -.4, -.44, .15, .12, '#e0563c', -.3);
  Q(c, -.44, -.66, -.3, -.5, -.4, -.36, '#8e2a1e', .03);
  P(c, [[-.56, -.44], [-.72, -.38], [-.55, -.32]], '#5d1a12'); // sengat
  E(c, -.02, -.52, .16, .15, '#d94a30'); // dada
  E(c, .3, -.62, .19, .18, '#e0563c'); // kepala besar
  N(c, .24, -.7, .11, .09, '#f0765a');
  E(c, .36, -.68, .045, .06, '#3c1a12'); N(c, .37, -.7, .016, .02, '#ffd94d');
  const bite = Math.sin(t * 6) * .03;
  Q(c, .46, -.56, .62, -.62 + bite, .66, -.46 + bite, '#8e2a1e', .05); // rahang
  Q(c, .44, -.48, .58, -.38 - bite, .62, -.52 - bite, '#8e2a1e', .05);
  Q(c, .34, -.78, .42, -.98, .56, -1.0, '#8e2a1e', .03); // antena bersiku
  Q(c, .24, -.79, .26, -1.0, .4, -1.06, '#8e2a1e', .03);
  rim(c, -.34, -.52, .23, .19, 'rgba(255,220,190,.85)');
}
function catfish(c, t) {
  N(c, 0, -.1, .52, .14, 'rgba(47,196,192,.75)'); // genangan
  N(c, -.1, -.12, .38, .09, 'rgba(140,235,228,.8)');
  for (let i = 0; i < 3; i++) { c.beginPath();
    c.arc(-.35 + i * .3, -.1 - ((t * .5 + i * .3) % 1) * .12, .03, 0, 6.2832);
    c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = .016; c.stroke(); }
  const sway = Math.sin(t * 3) * .03;
  P(c, [[-.34, -.34], [-.58, -.52 + sway], [-.56, -.18 + sway]], '#2e5e63'); // ekor
  E(c, -.04, -.36, .4, .2, '#3a7378'); // badan lele
  N(c, -.06, -.28, .32, .12, '#5b9aa0');
  rim(c, -.04, -.36, .39, .19, 'rgba(210,250,245,.85)');
  E(c, .3, -.4, .2, .17, '#2e5e63'); // kepala lebar
  N(c, .34, -.32, .14, .1, '#4a8a90');
  E(c, .16, -.24, .13, .07, '#f0a868', .5); // sirip dada
  eye(c, .38, -.48, .032);
  Q(c, .34, -.3, .44, -.26, .5, -.31, '#1e3f43', .025); // mulut lebar
  Q(c, .46, -.36, .68, -.3, .78, -.44 + sway, '#e8f4f0', .03); // kumis panjang
  Q(c, .44, -.28, .64, -.16, .76, -.2 - sway, '#e8f4f0', .03);
  Q(c, .4, -.44, .58, -.52, .7, -.62 + sway, '#d5ece8', .026);
  Q(c, .36, -.24, .5, -.1, .62, -.12, '#d5ece8', .026);
}

// GEN: bentuk+warna+aksen per foe generik.
const GEN={armyworm:'w6b3372',sparrow:'ba74ec9',leech:'w736c7a',crab:'hf64c42',snake:'n4a5efc',boar:'t654432',monkey:'t853ec9',eel:'n287fd4',fungus:'pc53fe9',weed:'p5b4372',spider:'u435c36',wasp:'ffb4332',termite:'uec9b85',mosquito:'f89a567',beetle:'h358fb4',ant:'uc32821','brown-planthopper':'fa73642',lizard:'t7a3efc',civet:'t899334',catfish:'n367eff',dragonfly:'f2bc749',toad:'g894562',hyacinth:'p96cecf',blast:'pbba675'};
function foeGen(c,t,g,boss){const sh=g[0],col='#'+g.slice(1,4),ac='#'+g.slice(4),w=Math.sin(t*5)*.03;
if(boss)c.scale(1.15,1.15);
const hd=(x,y,r)=>{E(c,x,y,r,r,col);eye(c,x+r*.3,y,r*.22);};
const lg=n=>{for(let i=0;i<n;i++)L(c,-.2+i*.14,-.3,-.42+i*.22,0,ac,.04);};
const SH={
w(){for(let i=0;i<5;i++)E(c,-.36+i*.16,-.2-Math.sin(i*.8)*.16,.13,.15,i%2?ac:col);eye(c,.32,-.24,.035);},
b(){E(c,-.02,-.56,.3,.19,col,-.2);E(c,-.08,-.58,.2,.11,ac,-.4);hd(.3,-.78,.14);P(c,[[.42,-.82],[.62,-.76],[.42,-.7]],'#e92');},
n(){E(c,-.1,-.18,.38,.17,col);Q(c,.14,-.3,.34,-.6,.3,-.82,col,.13);hd(.34,-.85,.13);L(c,.46,-.83,.6,-.79,'#e33',.025);},
f(){lg(3);E(c,-.24,-.52,.3,.15,col,.35);N(c,-.14,-.78+w,.28,.09,'#cfe',-.55);hd(.24,-.62,.15);},
h(){lg(3);E(c,-.02,-.44,.4,.3,col);N(c,-.16,-.52,.08,.06,ac);hd(.4,-.42,.13);},
u(){lg(4);E(c,-.32,-.5,.24,.2,col);hd(.28,-.56,.18);Q(c,.34,-.7,.44,-.9,.58,-.92,ac,.03);},
t(){leg(c,-.24,-.3,ac,.08);leg(c,.24,-.3,ac,.08);Q(c,-.4,-.58,-.58,-.44,-.52,-.2+w,ac,.045);E(c,-.04,-.54,.42,.27,col);hd(.4,-.62,.17);},
p(){Q(c,0,-.05,.04,-.4,0,-.62,ac,.07);E(c,-.24,-.34,.2,.09,'#394',-.6);E(c,0,-.8,.3,.19,col);eye(c,.07,-.72,.03);},
g(){E(c,0,-.38,.42,.32,col);E(c,-.14,-.72,.1,.1,'#fff');E(c,.18,-.74,.1,.1,'#fff');eye(c,-.14,-.72,.045);eye(c,.18,-.74,.045);}
};
SH[sh]&&SH[sh]();
if(boss)P(c,[[0,-.9],[.1,-1.1],[.2,-.9],[.3,-1.1],[.4,-.9]],GD);
}
const HEROES = { buffalo, heron, slinger, irrigator, ducks, silat, scarecrow,
  'eel-keeper': eelKeeper, 'kite-runner': kiteRunner, 'frog-prince': frogPrince,
  'rice-witch': riceWitch, 'ox-cart': oxCart };
const FOES = { planthopper, rat, snail, stinkbug, locust, monkey, boar, kitehawk, tusker, crab, fireant, catfish };
const FLYING = new Set(['kitehawk', 'locust', 'sparrow', 'wasp', 'mosquito', 'dragonfly']);
function pick(k,h,b){return (h?HEROES:FOES)[k]||(GEN[k]&&((c,t)=>foeGen(c,t,GEN[k],b)));}
const BG = { buffalo:'#cdeac0', heron:'#c8ecf2', slinger:'#fdeec0', irrigator:'#d8e6f7', ducks:'#fff3c4',
  silat:'#fbd9e2', planthopper:'#dff2c8', rat:'#e4e7ea', snail:'#fdeec0', stinkbug:'#efe0c8',
  locust:'#e6f2c0', monkey:'#f2e2c8', boar:'#e8d8c8', kitehawk:'#d4ecfa', tusker:'#f2d4c0',
  crab:'#ffd9cc', fireant:'#fbd2c4', catfish:'#c8ecf2' };

export function drawUnit(ctx, unit, view, t = 0, opts = {}) {
  if (!unit || unit.alive === false) return;
  const { ox, oy, tile } = view;
  const size = unit.size === 2 ? 2 : 1;
  const cx = ox + (unit.x + size / 2) * tile;
  const baseY = oy + (unit.y + size) * tile - tile * .1;
  const isHero = unit.kind in HEROES;
  const boss = unit.boss || unit.captain || unit.elite;
  const draw = pick(unit.kind, isHero, boss && GEN[unit.kind] && !FOES[unit.kind]) || buffalo;
  const phase = ([...String(unit.id || unit.kind)].reduce((a, c) => a + c.charCodeAt(0), 0) * 1.37) % 6.2832;
  const flying = FLYING.has(unit.kind);
  const bob = Math.sin(t * (flying ? 3.4 : 2.2) + phase) * tile * (flying ? .045 : .018);
  const lift = flying ? tile * .3 : 0;
  ctx.save();
  if (opts.dim) ctx.globalAlpha = .5;
  const shScale = flying ? .72 : 1; // bayangan
  ctx.beginPath();
  ctx.ellipse(cx, baseY + tile * .04, tile * .42 * size * shScale, tile * .13 * size * shScale, 0, 0, 6.2832);
  ctx.fillStyle = 'rgba(20,55,30,.32)'; ctx.fill();
  if (opts.active) { // cincin aktif emas berdenyut
    const pulse = 1 + Math.sin(t * 4.5) * .05;
    ctx.beginPath();
    ctx.ellipse(cx, baseY + tile * .03, tile * .47 * size * pulse, tile * .16 * size * pulse, 0, 0, 6.2832);
    ctx.strokeStyle = '#ffc92e'; ctx.lineWidth = 4; ctx.stroke();
  }
  const u = tile * (size === 2 ? 1.9 : 1.05);
  ctx.translate(cx, baseY - lift + bob);
  ctx.scale(isHero ? u : -u, u);
  draw(ctx, t + phase);
  ctx.restore();
  if (unit.statuses && unit.statuses.soaked) { // basah
    ctx.save();
    if (opts.dim) ctx.globalAlpha = .5;
    ctx.beginPath();
    ctx.ellipse(cx, baseY - tile * .42 * size, tile * .4 * size, tile * .44 * size, 0, 0, 6.2832);
    ctx.fillStyle = 'rgba(70,170,255,.18)'; ctx.fill();
    for (let i = 0; i < 6; i++) {
      const fx = cx + Math.sin(i * 2.4 + phase) * tile * .34 * size;
      const fall = (t * 1.6 + i * .37 + phase) % 1;
      const fy = baseY - tile * (.75 - fall * .7) * size;
      ctx.beginPath();
      ctx.ellipse(fx, fy, tile * .022, tile * .04, 0, 0, 6.2832);
      ctx.fillStyle = 'rgba(140,220,255,.95)'; ctx.fill();
    }
    ctx.restore();
  }
}

function portrait(ctx, kind, cx, cy, r, hero) {
  const draw = pick(kind, hero, false) || (hero ? buffalo : boar);
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, 6.2832);
  ctx.fillStyle = BG[kind] || '#e8f2d8'; ctx.fill();
  ctx.clip();
  ctx.beginPath(); ctx.ellipse(cx, cy + r * .82, r * .8, r * .2, 0, 0, 6.2832);
  ctx.fillStyle = 'rgba(90,180,90,.5)'; ctx.fill();
  const u = r * (kind === 'ducks' || kind === 'tusker' ? 1.34 : 1.52);
  ctx.translate(cx, cy + r * .8);
  ctx.scale(hero ? u : -u, u);
  draw(ctx, 1.2);
  ctx.restore();
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, 6.2832);
  ctx.strokeStyle = hero ? '#d99a1e' : '#e05a3c'; ctx.lineWidth = Math.max(2.5, r * .09); ctx.stroke();
}
export function drawHeroPortrait(ctx, kind, cx, cy, r) { portrait(ctx, kind, cx, cy, r, true); }
export function drawFoePortrait(ctx, kind, cx, cy, r) { portrait(ctx, kind, cx, cy, r, false); }
