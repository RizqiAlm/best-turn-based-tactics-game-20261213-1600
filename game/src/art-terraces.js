// art-terraces.js — TERRACE GUARD: backdrop, teras berelevasi, sluice, overlay.
// Canvas 2D murni, deterministik (hash per petak).
export const PALETTES = {
  dawn: { skyTop:'#7ec8e8', skyMid:'#cdeef2', skyBot:'#fff3cf', sun:'#ffd94d', sunGlow:'rgba(255,214,90,.45)',
    mountainFar:'#8d9fd6', mountainMid:'#5f74b8', mountainNear:'#3f5496', cloud:'rgba(255,252,244,.92)',
    cloudShade:'rgba(214,226,245,.75)', terrace:['#4d9e4f','#69b95c','#93cf6b'],
    terraceDeep:['#35703c','#4a8a46','#6cab52'], cliff:'#f2e2b8', cliffShade:'#cdb27e', cliffLine:'#a98f57',
    water:'#2fc4c0', waterDeep:'#159a9e', waterLight:'#8fe8e2', foam:'#fff', cream:'#fff6dd',
    gold:'#f4b942', coral:'#ff7a5c', grid:'rgba(35,84,44,.22)' },
  day: { skyTop:'#4fb3e8', skyMid:'#a5ddf5', skyBot:'#eafbe8', sun:'#ffe45c', sunGlow:'rgba(255,228,92,.5)',
    mountainFar:'#7f97cf', mountainMid:'#546fae', mountainNear:'#374f8c', cloud:'rgba(255,255,255,.95)',
    cloudShade:'rgba(205,225,245,.8)', terrace:['#43a047','#62bb55','#8fd45f'],
    terraceDeep:['#2e7038','#42853f','#63a94b'], cliff:'#f6e7bd', cliffShade:'#d3b982', cliffLine:'#b0955c',
    water:'#22bfc4', waterDeep:'#0f8f9c', waterLight:'#7fe6e0', foam:'#fff', cream:'#fff8e2',
    gold:'#f6bc3f', coral:'#ff7250', grid:'rgba(30,80,40,.24)' },
  dusk: { skyTop:'#5a6fc0', skyMid:'#e8a37c', skyBot:'#ffe3ae', sun:'#ffab4a', sunGlow:'rgba(255,150,70,.5)',
    mountainFar:'#7a7fc0', mountainMid:'#4c549c', mountainNear:'#2f386e', cloud:'rgba(255,226,200,.9)',
    cloudShade:'rgba(190,170,220,.7)', terrace:['#3f8a4a','#579c50','#7fb85c'],
    terraceDeep:['#2c6136','#3a783e','#558f46'], cliff:'#eed9ac', cliffShade:'#c2a26e', cliffLine:'#9a7c4a',
    water:'#2aa8b8', waterDeep:'#146e8c', waterLight:'#6fd2da', foam:'#fff6e8', cream:'#ffefc8',
    gold:'#f0a83a', coral:'#ff6a4d', grid:'rgba(24,64,36,.26)' },
};
const pal = (p) => (!p ? PALETTES.day : typeof p === 'string' ? PALETTES[p] || PALETTES.day : p);
function hash(x, y, s = 0) { let n = (x * 374761393 + y * 668265263 + s * 2246822519) | 0;
  n = Math.imul(n ^ (n >> 13), 1274126177); return ((n ^ (n >> 16)) >>> 0) / 4294967295; }
function rr(c, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function ell(c, x, y, rx, ry, f, rot = 0) { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, 6.2832);
  c.fillStyle = f; c.fill(); }
function line(c, x1, y1, x2, y2, s, w) { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2);
  c.strokeStyle = s; c.lineWidth = w; c.lineCap = 'round'; c.stroke(); }
function shade(hex, amt) { const n = parseInt(hex.slice(1), 16), cl = (v) => Math.max(0, Math.min(255, v));
  return `rgb(${cl((n >> 16) + amt)},${cl(((n >> 8) & 255) + amt)},${cl((n & 255) + amt)})`; }
function grad(c, x0, y0, x1, y1, stops) { const g = c.createLinearGradient(x0, y0, x1, y1);
  for (const [o, col] of stops) g.addColorStop(o, col); return g; }

export function drawBackdrop(ctx, W, H, palette, t = 0) {
  const p = pal(palette);
  ctx.fillStyle = grad(ctx, 0, 0, 0, H, [[0, p.skyTop], [.55, p.skyMid], [1, p.skyBot]]);
  ctx.fillRect(0, 0, W, H);
  const sx = W * .82, sy = H * .16, gr = H * (.24 + Math.sin(t * .7) * .008);
  const glow = ctx.createRadialGradient(sx, sy, 0, sx, sy, gr);
  glow.addColorStop(0, p.sunGlow); glow.addColorStop(1, 'rgba(255,220,120,0)');
  ctx.fillStyle = glow; ctx.fillRect(sx - gr, sy - gr, gr * 2, gr * 2);
  ell(ctx, sx, sy, H * .055, H * .055, p.sun);
  cloud(ctx, ((W * .14 + t * 6) % (W + 260)) - 130, H * .12, H * .045, p);
  cloud(ctx, ((W * .55 + t * 4) % (W + 340)) - 170, H * .07, H * .034, p);
  mountain(ctx, W, H, H * .52, H * .2, p.mountainFar, 1.7, .4);
  mountain(ctx, W, H, H * .62, H * .24, p.mountainMid, 2.6, 2.1);
  mountain(ctx, W, H, H * .74, H * .22, p.mountainNear, 3.9, 4.4);
  for (let i = 0; i < 3; i++) { const by = H * (.84 + i * .06);
    const yAt = (x) => by + Math.sin(x / W * 5.2 + i * 1.6) * H * .012;
    ctx.beginPath(); ctx.moveTo(0, H); ctx.lineTo(0, yAt(0));
    for (let x = 0; x <= W; x += W / 16) ctx.lineTo(x, yAt(x));
    ctx.lineTo(W, H); ctx.closePath(); ctx.globalAlpha = .6 + i * .18;
    ctx.fillStyle = p.terraceDeep[i]; ctx.fill(); ctx.globalAlpha = 1;
    ctx.strokeStyle = p.cliff; ctx.lineWidth = 2.5; ctx.stroke(); }
}
function cloud(c, x, y, s, p) {
  ell(c, x, y + s * .28, s * 2.5, s * .62, p.cloudShade);
  ell(c, x - s * .9, y, s * 1.5, s * .85, p.cloud);
  ell(c, x + s * .9, y - s * .1, s * 1.45, s * .8, p.cloud);
}
function mountain(c, W, H, baseY, amp, color, freq, phase) {
  const yAt = (i) => { const f = i / 48;
    return baseY - (Math.abs(Math.sin(f * Math.PI * freq + phase)) * .72
      + Math.abs(Math.sin(f * Math.PI * freq * 2.7 + phase * 2)) * .28) * amp; };
  c.beginPath(); c.moveTo(0, H);
  for (let i = 0; i <= 48; i++) c.lineTo(i / 48 * W, yAt(i));
  c.lineTo(W, H); c.closePath();
  c.fillStyle = grad(c, 0, baseY - amp, 0, H, [[0, color], [1, shade(color, -34)]]); c.fill();
  c.strokeStyle = 'rgba(255,244,214,.5)'; c.lineWidth = 2; c.stroke();
}

export function drawTerraceGrid(ctx, state, view, palette, t = 0) {
  const p = pal(palette), { ox, oy, tile } = view;
  const terrain = state.terrain || [], elev = state.elev || [];
  const rows = terrain.length || 8, cols = (terrain[0] || '..........').length || 10;
  const elevAt = (x, y) => Math.max(0, Math.min(2, (elev[y] && elev[y][x]) || 0));
  ctx.save(); ctx.shadowColor = 'rgba(20,50,30,.45)';
  ctx.shadowBlur = tile * .32; ctx.shadowOffsetY = tile * .14;
  rr(ctx, ox - tile * .14, oy - tile * .14, cols * tile + tile * .28, rows * tile + tile * .28, tile * .22);
  ctx.fillStyle = p.cliffShade; ctx.fill(); ctx.restore();
  rr(ctx, ox - tile * .14, oy - tile * .14, cols * tile + tile * .28, rows * tile + tile * .28, tile * .22);
  ctx.strokeStyle = p.cliffLine; ctx.lineWidth = 3; ctx.stroke();
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const px = ox + x * tile, py = oy + y * tile, e = elevAt(x, y);
    ctx.fillStyle = grad(ctx, px, py, px, py + tile, [[0, shade(p.terrace[e], 16)], [1, p.terraceDeep[e]]]);
    ctx.fillRect(px, py, tile, tile);
    if ((x + y) % 2 === 0) { ctx.fillStyle = 'rgba(255,255,225,.055)'; ctx.fillRect(px, py, tile, tile); }
    ctx.fillStyle = 'rgba(255,255,230,.14)'; ctx.fillRect(px, py, tile, Math.max(2, tile * .035));
    detail(ctx, (terrain[y] || '')[x] || '.', px, py, tile, x, y, p, t);
  }
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const e = elevAt(x, y), below = y + 1 < rows ? elevAt(x, y + 1) : -1;
    if (e > below) cliff(ctx, ox + x * tile, oy + y * tile, tile, e - below, x, y, p);
  }
  ctx.strokeStyle = p.grid; ctx.lineWidth = 1.6;
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    ctx.strokeRect(ox + x * tile + .8, oy + y * tile + .8, tile - 1.6, tile - 1.6);
    for (let i = 0; i < elevAt(x, y); i++) { // segitiga penanda elevasi
      const cx = ox + x * tile + tile * .1 + i * tile * .11, cy = oy + y * tile + tile * .09;
      ctx.beginPath(); ctx.moveTo(cx, cy + tile * .055);
      ctx.lineTo(cx + tile * .045, cy - tile * .045); ctx.lineTo(cx + tile * .09, cy + tile * .055);
      ctx.closePath(); ctx.fillStyle = 'rgba(255,246,214,.85)'; ctx.fill();
    }
  }
  if (state.flooded && state.flooded.size) for (const key of state.flooded) {
    const [fx, fy] = key.split(',').map(Number);
    if (Number.isFinite(fx) && Number.isFinite(fy))
      floodedTile(ctx, ox + fx * tile, oy + fy * tile, tile, fx, fy, t);
  }
}
function cliff(c, px, py, tile, drop, x, y, p) {
  const h = tile * (.13 + drop * .07), top = py + tile - h;
  c.fillStyle = grad(c, 0, py + tile, 0, py + tile + tile * .16,
    [[0, 'rgba(18,52,26,.34)'], [1, 'rgba(18,52,26,0)']]);
  c.fillRect(px, py + tile, tile, tile * .16); // bayangan jatuh
  c.fillStyle = grad(c, 0, top, 0, py + tile, [[0, p.cliff], [.55, shade(p.cliff, -16)], [1, p.cliffShade]]);
  c.fillRect(px, top, tile, h);
  c.fillStyle = 'rgba(255,255,240,.75)'; c.fillRect(px, top, tile, Math.max(2, tile * .03));
  line(c, px, top + h * .55, px + tile, top + h * .55, 'rgba(150,118,66,.55)', 1.4);
  for (let i = 0; i < 3; i++) { const gx = px + hash(x, y, 60 + i) * tile;
    line(c, gx, top + 1, gx, top + tile * .09, 'rgba(70,150,60,.85)', Math.max(1.6, tile * .024)); }
}
function tuft(c, cx, cy, s, lean, gold) {
  for (let i = -2; i <= 2; i++) { const bend = lean + i * .22;
    const tx = cx + Math.sin(bend) * s, ty = cy - Math.cos(bend) * s;
    line(c, cx, cy, tx, ty, gold && i % 2 === 0 ? '#e9c94f' : i === 0 ? '#7cc653' : '#4e9c46',
      Math.max(1.5, s * .13));
    if (gold) ell(c, tx, ty, s * .1, s * .2, '#f4d35e', bend); }
}
function water(c, px, py, tile, x, y, p, t, inset, deep) {
  const ix = px + inset, iy = py + inset, iw = tile - inset * 2, ih = tile - inset * 2;
  rr(c, ix, iy, iw, ih, tile * .14);
  c.fillStyle = grad(c, ix, iy, ix + iw, iy + ih,
    [[0, p.waterLight], [.45, p.water], [1, deep ? p.waterDeep : p.water]]); c.fill();
  c.save(); rr(c, ix, iy, iw, ih, tile * .14); c.clip();
  c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = Math.max(1.6, tile * .028); c.lineCap = 'round';
  for (let i = 0; i < 2; i++) { const ry = iy + ih * (.3 + i * .34);
    const off = Math.sin(t * 2.2 + x * 1.3 + y + i * 2.1) * tile * .05;
    c.beginPath(); c.moveTo(ix + iw * .14 + off, ry);
    c.quadraticCurveTo(ix + iw * .38 + off, ry - tile * .05, ix + iw * .58 + off, ry);
    c.quadraticCurveTo(ix + iw * .76 + off, ry + tile * .04, ix + iw * .9 + off, ry); c.stroke(); }
  const shine = ((t * .14 + hash(x, y, 9)) % 1.4) - .2;
  c.fillStyle = 'rgba(255,255,235,.3)';
  c.beginPath(); c.moveTo(ix + iw * shine, iy + ih); c.lineTo(ix + iw * (shine + .3), iy);
  c.lineTo(ix + iw * (shine + .48), iy); c.lineTo(ix + iw * (shine + .18), iy + ih);
  c.closePath(); c.fill(); c.restore();
  rr(c, ix, iy, iw, ih, tile * .14);
  c.strokeStyle = 'rgba(10,110,115,.5)'; c.lineWidth = 1.8; c.stroke();
}
function detail(c, ch, px, py, tile, x, y, p, t) {
  const cx = px + tile / 2, cy = py + tile / 2;
  if (ch === 'C') { water(c, px, py, tile, x, y, p, t, tile * .03, true);
    c.fillStyle = p.cliff; c.fillRect(px, py, tile, tile * .07); c.fillRect(px, py + tile * .93, tile, tile * .07);
    c.fillStyle = 'rgba(255,255,245,.8)'; c.fillRect(px, py + tile * .07, tile, 2);
    for (let i = 0; i < 3; i++) ell(c, px + ((hash(x, y, 20 + i) + t * .09) % 1) * tile,
      py + tile * (.35 + i * .18), tile * .055, tile * .022, 'rgba(255,255,255,.75)');
  } else if (ch === 'F' || ch === 'W') {
    water(c, px, py, tile, x, y, p, t, tile * (ch === 'F' ? .05 : .04), ch === 'W');
    if (ch === 'F') for (let i = 0; i < 6; i++)
      tuft(c, px + tile * (.16 + hash(x, y, 100 + i) * .68), py + tile * (.3 + hash(x, y, 110 + i) * .55),
        tile * .17, (hash(x, y, 120 + i) - .5) * .5, false);
    else { for (let i = 0; i < 3; i++) {
        const lx = px + tile * (.26 + hash(x, y, 130 + i) * .5), ly = py + tile * (.3 + hash(x, y, 140 + i) * .45);
        ell(c, lx, ly, tile * .13, tile * .09, '#3f9e57'); }
      ell(c, px + tile * .55, py + tile * .45, tile * .06, tile * .05, '#ffb7d5');
      ell(c, px + tile * .55, py + tile * .45, tile * .03, tile * .03, p.gold); }
  } else if (ch === 'T') { ell(c, cx, py + tile * .88, tile * .44, tile * .12, 'rgba(25,75,32,.45)');
    for (let i = 0; i < 9; i++)
      tuft(c, px + tile * (.13 + hash(x, y, 160 + i) * .74), py + tile * (.72 + hash(x, y, 170 + i) * .22),
        tile * (.42 + hash(x, y, 180 + i) * .2), (hash(x, y, 190 + i) - .5) * .45, true);
  } else if (ch === 'M') { rr(c, px + tile * .05, py + tile * .07, tile * .9, tile * .86, tile * .18);
    c.fillStyle = '#855c38'; c.fill();
    for (let i = 0; i < 5; i++)
      ell(c, px + tile * (.2 + hash(x, y, 200 + i) * .6), py + tile * (.25 + hash(x, y, 210 + i) * .55),
        tile * .11, tile * .05, i % 2 ? 'rgba(70,44,22,.5)' : 'rgba(255,240,210,.4)');
  } else if (ch === 'B') { ell(c, cx, py + tile * .9, tile * .42, tile * .11, 'rgba(20,65,28,.5)');
    for (let i = 0; i < 6; i++) {
      const bx = px + tile * (.18 + i * .13 + (hash(x, y, 230 + i) - .5) * .05);
      const topY = py + tile * (.06 + hash(x, y, 240 + i) * .2), botY = py + tile * .92, w = tile * .055;
      c.fillStyle = grad(c, bx - w, 0, bx + w, 0, [[0, '#2e7d46'], [.45, '#63c274'], [1, '#256b3a']]);
      c.fillRect(bx - w, topY, w * 2, botY - topY); c.fillStyle = 'rgba(230,255,215,.75)';
      c.fillRect(bx - w, topY + (botY - topY) * .45, w * 2, Math.max(2, tile * .025));
      for (let lf = 0; lf < 2; lf++) { const ly = topY + tile * (.1 + lf * .16), dir = lf ? -1 : 1;
        c.beginPath(); c.moveTo(bx, ly);
        c.quadraticCurveTo(bx + dir * tile * .2, ly - tile * .06, bx + dir * tile * .3, ly + tile * .08);
        c.quadraticCurveTo(bx + dir * tile * .15, ly + tile * .04, bx, ly + tile * .03);
        c.closePath(); c.fillStyle = lf ? '#4caf5e' : '#37934e'; c.fill(); } }
  } else if (ch === 'P') { rr(c, px + tile * .04, py + tile * .1, tile * .92, tile * .8, tile * .16);
    c.fillStyle = '#f7e8b8'; c.fill();
    c.strokeStyle = 'rgba(165,132,72,.6)'; c.lineWidth = 2; c.stroke();
    for (let i = 0; i < 6; i++)
      ell(c, px + tile * (.18 + hash(x, y, 250 + i) * .64), py + tile * (.28 + hash(x, y, 260 + i) * .46),
        tile * .07, tile * .045, 'rgba(190,160,105,.75)');
    tuft(c, px + tile * .12, py + tile * .96, tile * .2, -.2, true);
  } else if (ch === 'S') { water(c, px, py, tile, x, y, p, t, tile * .03, true);
    c.fillStyle = '#8a5a33';
    c.fillRect(px + tile * .04, py, tile * .1, tile); c.fillRect(px + tile * .86, py, tile * .1, tile);
  } else if (ch === 'H') { ell(c, cx, py + tile * .9, tile * .4, tile * .1, 'rgba(25,70,30,.45)');
    c.fillStyle = '#7c4f2a';
    c.fillRect(px + tile * .3, py + tile * .72, tile * .07, tile * .2);
    c.fillRect(px + tile * .63, py + tile * .72, tile * .07, tile * .2);
    rr(c, px + tile * .24, py + tile * .42, tile * .52, tile * .34, tile * .04);
    c.fillStyle = '#eed49c'; c.fill();
    rr(c, cx - tile * .09, py + tile * .52, tile * .18, tile * .24, tile * .03);
    c.fillStyle = '#5a3a1e'; c.fill();
    tuft(c, px + tile * .85, py + tile * .9, tile * .34, .15, true);
    c.beginPath(); c.moveTo(px + tile * .1, py + tile * .46); c.lineTo(cx, py + tile * .12);
    c.lineTo(px + tile * .9, py + tile * .46); c.lineTo(px + tile * .78, py + tile * .5);
    c.lineTo(cx, py + tile * .26); c.lineTo(px + tile * .22, py + tile * .5); c.closePath();
    c.fillStyle = '#d9a03c'; c.fill();
    c.strokeStyle = 'rgba(120,78,25,.7)'; c.lineWidth = 2; c.stroke();
    ell(c, cx, py + tile * .12, tile * .05, tile * .05, p.coral);
  } else if (ch === 'G') { c.beginPath();
    [[.08,.2],[.38,.42],[.3,.62],[.58,.8],[.92,.72],[.7,.48],[.86,.26],[.52,.34],[.34,.12]]
      .forEach(([fx, fy], i) => i === 0 ? c.moveTo(px + tile * fx, py + tile * fy)
        : c.lineTo(px + tile * fx, py + tile * fy));
    c.closePath();
    c.fillStyle = '#382a1c'; c.fill();
    c.strokeStyle = p.cliff; c.lineWidth = Math.max(2, tile * .035); c.stroke();
    ell(c, cx, py + tile * .68, tile * .2, tile * .07, 'rgba(90,190,190,.7)');
  } else for (let rI = 0; rI < 3; rI++) for (let cI = 0; cI < 3; cI++)
    tuft(c, px + tile * (.22 + cI * .28) + (hash(x, y, 300 + rI * 3 + cI) - .5) * tile * .06,
      py + tile * (.38 + rI * .26), tile * (.24 + hash(x, y, 320 + rI * 3 + cI) * .08),
      (hash(x, y, 340 + rI * 3 + cI) - .5) * .35, rI === 2 && cI === 1);
}
function floodedTile(c, px, py, tile, x, y, t) {
  const inset = tile * .045;
  rr(c, px + inset, py + inset, tile - inset * 2, tile - inset * 2, tile * .13);
  c.fillStyle = grad(c, px, py, px + tile, py + tile,
    [[0, 'rgba(120,235,228,.62)'], [1, 'rgba(24,165,175,.62)']]); c.fill();
  for (let i = 0; i < 7; i++) { const f = (i + .5) / 7; // busa tepi scallop
    const wob = Math.sin(t * 3 + x * 2 + y + i * 1.4) * tile * .012;
    ell(c, px + f * tile, py + inset + wob, tile * .045, tile * .028, 'rgba(255,255,255,.8)');
    ell(c, px + f * tile, py + tile - inset - wob, tile * .045, tile * .028, 'rgba(255,255,255,.8)');
    ell(c, px + inset + wob, py + f * tile, tile * .028, tile * .045, 'rgba(255,255,255,.7)'); }
  c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = Math.max(1.6, tile * .026); c.lineCap = 'round';
  c.beginPath(); c.moveTo(px + tile * .22, py + tile * .5);
  c.quadraticCurveTo(px + tile * .48, py + tile * .44, px + tile * .74, py + tile * .5); c.stroke();
}

export function drawSluiceGate(ctx, gx, gy, view, cd = 0, t = 0) {
  const { ox, oy, tile } = view;
  const px = ox + gx * tile, py = oy + gy * tile, cx = px + tile / 2, ready = !cd || cd <= 0;
  ctx.save();
  if (ready) { const pulse = .55 + Math.sin(t * 4) * .25;
    const glow = ctx.createRadialGradient(cx, py + tile * .45, tile * .1, cx, py + tile * .45, tile * .85);
    glow.addColorStop(0, `rgba(255,205,70,${.5 * pulse})`); glow.addColorStop(1, 'rgba(255,205,70,0)');
    ctx.fillStyle = glow; ctx.fillRect(px - tile * .4, py - tile * .4, tile * 1.8, tile * 1.8); }
  for (const sideX of [px + tile * .03, px + tile * .82]) {
    ctx.fillStyle = '#8a5f36';
    rr(ctx, sideX, py - tile * .16, tile * .15, tile * 1.12, tile * .04); ctx.fill();
    ctx.strokeStyle = 'rgba(60,38,18,.7)'; ctx.lineWidth = 2; ctx.stroke(); }
  ctx.fillStyle = '#96653a';
  rr(ctx, px - tile * .02, py - tile * .2, tile * 1.04, tile * .17, tile * .05); ctx.fill();
  ctx.strokeStyle = 'rgba(60,38,18,.7)'; ctx.stroke();
  const lift = ready ? tile * .16 + Math.sin(t * 2) * tile * .015 : 0;
  const doorX = px + tile * .18, doorW = tile * .64, doorY = py + tile * .02 - lift, doorH = tile * .78;
  ctx.save(); ctx.beginPath(); ctx.rect(px, py - tile * .22, tile, tile * 1.2); ctx.clip();
  for (let i = 0; i < 4; i++) { const plankX = doorX + doorW * i / 4;
    ctx.fillStyle = i % 2 ? '#a87344' : '#b9854e';
    ctx.fillRect(plankX, doorY, doorW / 4, doorH);
    ctx.strokeStyle = 'rgba(62,40,18,.65)'; ctx.lineWidth = 1.8;
    ctx.strokeRect(plankX, doorY, doorW / 4, doorH); }
  for (const fy of [.18, .62]) { ctx.fillStyle = '#4c5866';
    ctx.fillRect(doorX - tile * .02, doorY + doorH * fy, doorW + tile * .04, tile * .07);
    for (let i = 0; i < 3; i++) ell(ctx, doorX + doorW * (.2 + i * .3),
      doorY + doorH * fy + tile * .035, tile * .022, tile * .022, '#d7e2ec'); }
  ctx.restore();
  for (let i = 0; i < (ready ? 9 : 4); i++) { const fall = (t * (ready ? 1.5 : .8) + hash(gx, gy, 410 + i)) % 1;
    ell(ctx, doorX + hash(gx, gy, 400 + i) * doorW, doorY + doorH + fall * tile * .18,
      tile * .02, tile * (.03 + fall * .03), 'rgba(140,235,235,.9)'); }
  ell(ctx, cx, py + tile * .94, tile * .34, tile * .055, 'rgba(255,255,255,.75)');
  const wheelR = tile * .21, wx = cx, wy = py - tile * .12; // roda putar
  ctx.save(); ctx.translate(wx, wy); ctx.rotate(ready ? t * .7 : .4);
  ctx.beginPath(); ctx.arc(0, 0, wheelR, 0, 6.2832);
  ctx.strokeStyle = '#7c4f2a'; ctx.lineWidth = tile * .055; ctx.stroke();
  for (let i = 0; i < 4; i++) { const a = i / 4 * 6.2832;
    line(ctx, 0, 0, Math.cos(a) * wheelR, Math.sin(a) * wheelR, '#8a5a33', tile * .04);
    ell(ctx, Math.cos(a) * wheelR, Math.sin(a) * wheelR, tile * .04, tile * .04, '#a87344'); }
  ctx.restore();
  ell(ctx, wx, wy, tile * .055, tile * .055, ready ? '#f4b942' : '#8d99a8');
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  if (ready) { const bw = tile * .78, bh = tile * .3, bx = cx - bw / 2, by = py + tile * .98;
    rr(ctx, bx, by, bw, bh, bh / 2);
    ctx.fillStyle = grad(ctx, 0, by, 0, by + bh, [[0, '#ffd94d'], [1, '#f09a26']]); ctx.fill();
    ctx.strokeStyle = '#9a6414'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.font = `900 ${Math.round(tile * .2)}px system-ui, sans-serif`;
    ctx.fillStyle = '#5a3a05'; ctx.fillText('OPEN', cx, by + bh / 2 + 1);
  } else { const r = tile * .27, cyB = py + tile * .42;
    ell(ctx, cx, cyB, r, r, '#2e4a5e');
    ctx.beginPath(); ctx.arc(cx, cyB, r, 0, 6.2832);
    ctx.strokeStyle = '#9fd8e8'; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cyB, r - 5, -1.5708, -1.5708 + (1 - Math.min(1, cd / 3)) * 6.2832);
    ctx.strokeStyle = '#2fc4c0'; ctx.lineWidth = 4; ctx.stroke();
    ctx.font = `900 ${Math.round(tile * .34)}px system-ui, sans-serif`;
    ctx.fillStyle = '#fff'; ctx.fillText(String(Math.ceil(cd)), cx, cyB + 1); }
  ctx.restore();
}

export function drawFloodWave(ctx, tiles, view, progress) {
  if (!tiles || !tiles.length) return;
  const { ox, oy, tile } = view, pr = Math.max(0, Math.min(1, progress));
  const alpha = pr < .15 ? pr / .15 : 1 - Math.max(0, (pr - .7) / .3) * .55;
  ctx.save();
  tiles.forEach((tp, i) => { const local = Math.max(0, Math.min(1, pr * 1.35 - i * .045));
    if (local <= 0) return;
    const cx = ox + (tp.x + .5) * tile, cy = oy + (tp.y + .5) * tile;
    const w = tile * 1.04 * (.35 + local * .65);
    ctx.globalAlpha = alpha * (.35 + local * .65);
    const g = ctx.createRadialGradient(cx, cy, tile * .08, cx, cy, tile * .72);
    g.addColorStop(0, 'rgba(170,245,240,.95)'); g.addColorStop(.55, 'rgba(47,196,192,.88)');
    g.addColorStop(1, 'rgba(18,140,160,.75)');
    rr(ctx, cx - w / 2, cy - w / 2, w, w, tile * .2); ctx.fillStyle = g; ctx.fill();
    ctx.globalAlpha = alpha;
    for (let s = 0; s < 10; s++) { const a = s / 10 * 6.2832 + hash(tp.x, tp.y, s) * .3;
      const fr = tile * (.055 + hash(tp.x, tp.y, 20 + s) * .05) * (.6 + local * .6);
      ell(ctx, cx + Math.cos(a) * w * .48, cy + Math.sin(a) * w * .48, fr, fr * .75, 'rgba(255,255,255,.92)'); }
    for (let d = 0; d < 4; d++) ell(ctx, cx + (hash(tp.x, tp.y, 40 + d) - .5) * tile * .7,
      cy - Math.sin(local * Math.PI) * tile * .25, tile * .028, tile * .045, 'rgba(220,252,250,.95)');
    ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = Math.max(2, tile * .035); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(cx - w * .32, cy);
    ctx.quadraticCurveTo(cx, cy - tile * .09, cx + w * .32, cy); ctx.stroke(); });
  ctx.restore();
}

export function drawOverlays(ctx, view, moveTiles, attackTiles, hover, selected) {
  const { ox, oy, tile } = view;
  ctx.save();
  if (moveTiles) for (const mt of (moveTiles instanceof Map ? moveTiles.values() : moveTiles)) {
    if (!mt) continue; const px = ox + mt.x * tile, py = oy + mt.y * tile;
    rr(ctx, px + 3, py + 3, tile - 6, tile - 6, tile * .14);
    ctx.fillStyle = 'rgba(56,150,255,.3)'; ctx.fill();
    ctx.strokeStyle = 'rgba(25,105,220,.95)'; ctx.lineWidth = 3.5;
    rr(ctx, px + 5, py + 5, tile - 10, tile - 10, tile * .12); ctx.stroke();
    ell(ctx, px + tile / 2, py + tile / 2, tile * .05, tile * .05, '#dcefff'); }
  if (attackTiles) for (const at of attackTiles) {
    if (!at) continue; const px = ox + at.x * tile, py = oy + at.y * tile;
    rr(ctx, px + 3, py + 3, tile - 6, tile - 6, tile * .14);
    ctx.fillStyle = 'rgba(255,64,48,.2)'; ctx.fill();
    const m = tile * .09, len = tile * .24;
    ctx.strokeStyle = '#e8321e'; ctx.lineWidth = Math.max(3.5, tile * .055); ctx.lineCap = 'round';
    for (const [qx, qy, dx, dy] of [[px + m, py + m, 1, 1], [px + tile - m, py + m, -1, 1],
      [px + m, py + tile - m, 1, -1], [px + tile - m, py + tile - m, -1, -1]]) {
      ctx.beginPath(); ctx.moveTo(qx + dx * len, qy); ctx.lineTo(qx, qy);
      ctx.lineTo(qx, qy + dy * len); ctx.stroke(); } }
  if (hover) { const px = ox + hover.x * tile, py = oy + hover.y * tile;
    rr(ctx, px + 1.5, py + 1.5, tile - 3, tile - 3, tile * .13);
    ctx.strokeStyle = 'rgba(30,50,35,.75)'; ctx.lineWidth = 6; ctx.stroke();
    rr(ctx, px + 1.5, py + 1.5, tile - 3, tile - 3, tile * .13);
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 3.5; ctx.stroke(); }
  if (selected) { const size = selected.size === 2 ? 2 : 1;
    const cx = ox + (selected.x + size / 2) * tile, cy = oy + (selected.y + size) * tile - tile * .12;
    const rx = tile * .46 * size, ry = tile * .17 * size;
    const ring = (rX, rY, col, w) => { ctx.beginPath(); ctx.ellipse(cx, cy, rX, rY, 0, 0, 6.2832);
      ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke(); };
    ring(rx + 4, ry + 3, 'rgba(120,80,0,.65)', 7); ring(rx, ry, '#ffc92e', 4.5);
    ctx.beginPath(); ctx.moveTo(cx - tile * .09, cy - ry - tile * .16);
    ctx.lineTo(cx + tile * .09, cy - ry - tile * .16); ctx.lineTo(cx, cy - ry - tile * .02);
    ctx.closePath(); ctx.fillStyle = '#ffc92e'; ctx.fill();
    ctx.strokeStyle = '#9a6414'; ctx.lineWidth = 2; ctx.stroke(); }
  ctx.restore();
}
