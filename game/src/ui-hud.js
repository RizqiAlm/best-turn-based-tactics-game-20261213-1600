// TERRACE GUARD — HUD: turn order, SURGE, objective, preview, ability bar, overlays, floaters, log, banner (1280x800).
const CREAM='#fff6dd',CREAM_DIM='#f3e3b3',INK='#17351f',DARK='rgba(16,42,30,0.88)',DARK_SOFT='rgba(16,42,30,0.72)',GOLD='#f2b63c',GOLD_HI='#ffd873',TURQ='#18b8a6',TURQ_HI='#4fe3cf',CORAL='#ff6b57',LEAF='#35b558',LEAF_DK='#1e7a3c',FONT='"Trebuchet MS","Segoe UI",system-ui,sans-serif';
const KIND_GLYPH=[[/buffalo|kerbau/,'🐃'],[/heron|bangau/,'🕊️'],[/sling|pengumban/,'🪃'],[/irrigat|pengairan/,'👒'],[/duck|bebek/,'🦆'],[/silat|pencak|dancer/,'🥋'],[/hopper|wereng/,'🦗'],[/rat|tikus/,'🐀'],[/snail|keong/,'🐌'],[/stink|walang/,'🪲'],[/locust|belalang/,'🦟'],[/monkey|monyet/,'🐒'],[/tusker|boss/,'🐗'],[/boar|babi/,'🐖'],[/hawk|kite|elang/,'🦅']];
function glyphFor(unit){const k=String((unit&&(unit.kind||unit.name))||'').toLowerCase();
for(const [re,g] of KIND_GLYPH)if(re.test(k))return g;return unit&&unit.side==='hero'?'🌾':'👾';}
const STATUS_GLYPH={soaked:'💧',poison:'☠',bleed:'🩸',stun:'💫',slow:'🐌',counter:'🌀'};
function isLight(color){const m=/^#([0-9a-f]{6})$/i.exec(String(color||''));if(!m)return true;
const n=parseInt(m[1],16);return (0.299*(n>>16)+0.587*((n>>8)&255)+0.114*(n&255))>140;}
export function panel(ctx,x,y,w,h,r,fill,stroke){
const rr=Math.max(0,Math.min(r||0,w/2,h/2));ctx.beginPath();ctx.moveTo(x+rr,y);
ctx.arcTo(x+w,y,x+w,y+h,rr);ctx.arcTo(x+w,y+h,x,y+h,rr);ctx.arcTo(x,y+h,x,y,rr);ctx.arcTo(x,y,x+w,y,rr);ctx.closePath();
if(fill){ctx.fillStyle=fill;ctx.fill();}if(stroke){ctx.lineWidth=2.5;ctx.strokeStyle=stroke;ctx.stroke();}}
export function text(ctx,str,x,y,size,color,align,weight){
ctx.save();ctx.font=`${weight||700} ${size}px ${FONT}`;ctx.textAlign=align||'left';ctx.textBaseline='middle';
ctx.lineJoin='round';ctx.lineWidth=Math.max(2,size/6);
ctx.strokeStyle=isLight(color)?'rgba(18,44,28,0.72)':'rgba(255,246,221,0.55)';ctx.strokeText(String(str),x,y);
ctx.fillStyle=color||CREAM;ctx.fillText(String(str),x,y);ctx.restore();}
function fitSize(ctx,str,maxW,size,weight){let s=size;ctx.font=`${weight||800} ${s}px ${FONT}`;
while(s>15&&ctx.measureText(String(str)).width>maxW){s-=2;ctx.font=`${weight||800} ${s}px ${FONT}`;}return s;}
function trunc(str,n){str=String(str==null?'':str);return str.length>n?str.slice(0,n-1)+'…':str;}
export function drawTurnOrder(ctx,queue,activeId,x,y,w){
const units=(queue||[]).slice(0,8),h=104;panel(ctx,x,y,w,h,16,DARK,'rgba(242,182,60,0.55)');
text(ctx,'TURN ORDER',x+16,y+17,15,CREAM_DIM,'left',800);text(ctx,'⏳',x+w-20,y+17,17,CREAM,'center');
if(!units.length){text(ctx,'—',x+w/2,y+64,28,CREAM_DIM,'center');return {w,h};}
const slot=Math.min(84,(w-24)/units.length),startX=x+(w-slot*units.length)/2;
units.forEach((u,i)=>{const active=u.id===activeId,size=active?70:54,cx=startX+slot*i+slot/2,cy=y+62,px=cx-size/2,py=cy-size/2;
const grad=ctx.createRadialGradient(cx,cy-size*0.18,4,cx,cy,size*0.72);
grad.addColorStop(0,u.side==='hero'?'#dff5c8':'#ffe0d2');grad.addColorStop(1,u.side==='hero'?'#8fd07a':'#f2a184');
panel(ctx,px,py,size,size,13,grad,active?GOLD:(u.side==='hero'?LEAF:CORAL));
if(active){panel(ctx,px-4,py-4,size+8,size+8,16,null,GOLD_HI);ctx.fillStyle=GOLD;ctx.beginPath();
ctx.moveTo(cx-9,py-16);ctx.lineTo(cx+9,py-16);ctx.lineTo(cx,py-5);ctx.closePath();ctx.fill();}
ctx.save();ctx.font=`${Math.round(size*0.62)}px ${FONT}`;ctx.textAlign='center';ctx.textBaseline='middle';
ctx.fillText(glyphFor(u),cx,cy+2);ctx.restore();
if(!u.alive){panel(ctx,px,py,size,size,13,'rgba(30,30,30,0.55)');text(ctx,'✕',cx,cy,30,'#ffb3a3','center',900);}
const bw=size-8,pct=Math.max(0,Math.min(1,u.hp/Math.max(1,u.maxHp)));
panel(ctx,cx-bw/2,py+size+3,bw,6,3,'rgba(0,0,0,0.55)');
if(pct>0)panel(ctx,cx-bw/2,py+size+3,bw*pct,6,3,pct>0.35?LEAF:CORAL);});
return {w,h};}
export function drawSurgeMeter(ctx,surge,max,x,y,w){
const cap=Math.max(1,max||5),val=Math.max(0,Math.min(cap,surge||0)),full=val>=cap,h=62;
panel(ctx,x,y,w,h,16,full?'rgba(94,58,4,0.92)':DARK,full?GOLD_HI:'rgba(24,184,166,0.6)');
text(ctx,full?'🌾 HARVEST SURGE!':'🌊 SURGE',x+16,y+h/2,full?30:32,full?GOLD_HI:TURQ_HI,'left',900);
const segAreaX=x+(full?w*0.56:168),segAreaW=x+w-64-segAreaX,gap=6,segW=Math.max(14,(segAreaW-gap*(cap-1))/cap);
for(let i=0;i<cap;i++){const sx=segAreaX+i*(segW+gap);
panel(ctx,sx,y+13,segW,h-26,8,'rgba(255,246,221,0.16)','rgba(255,246,221,0.35)');
if(i<val){const t=cap<=1?1:i/(cap-1),grad=ctx.createLinearGradient(sx,y,sx,y+h);
grad.addColorStop(0,t>0.6?GOLD_HI:TURQ_HI);grad.addColorStop(1,t>0.6?GOLD:TURQ);
panel(ctx,sx+2,y+15,segW-4,h-30,6,grad);text(ctx,'💧',sx+segW/2,y+h/2+1,19,CREAM,'center');}}
text(ctx,`${val}/${cap}`,x+w-30,y+h/2,28,full?GOLD_HI:CREAM,'center',900);return {w,h};}
export function drawObjectiveBanner(ctx,str,turn,x,y,w){
const h=56,label=`🎯 ${str} — Turn ${turn}`;
panel(ctx,x,y,w,h,16,'rgba(255,246,221,0.94)',GOLD);panel(ctx,x,y,12,h,6,GOLD);
const size=fitSize(ctx,label,w-44,31,900);text(ctx,label,x+w/2+4,y+h/2+1,size,INK,'center',900);return {w,h};}
export function drawPreviewPanel(ctx,bd,attackerName,targetName,x,y){
const w=392,h=132;bd=bd||{total:0,parts:[],dmgMin:0,dmgMax:0};
const total=Math.round(Math.max(0,Math.min(100,bd.total||0)));
panel(ctx,x,y,w,h,18,DARK,GOLD);panel(ctx,x,y,w,10,5,GOLD);
const chanceColor=total>=75?'#7ee787':total>=50?GOLD_HI:'#ff9d8a';
text(ctx,`${total}% HIT`,x+22,y+44,42,chanceColor,'left',900);
text(ctx,`· ${bd.dmgMin}–${bd.dmgMax} DMG`,x+218,y+44,38,CREAM,'left',900);
const who=`${trunc(attackerName,18)}  ➜  ${trunc(targetName,18)}`;text(ctx,who,x+22,y+80,24,CREAM_DIM,'left',800);
const parts=(bd.parts||[]).map(p=>{const v=p.value;
const shown=typeof v==='number'?(v>0?`+${v}`:`${v}`.replace('-','−')):v;return `${p.label} ${shown}`;}).join('  ·  ');
if(parts){const size=fitSize(ctx,parts,w-40,20,700);text(ctx,parts,x+22,y+110,size,'#bfe8d8','left',700);}
return {w,h};}
export function drawAbilityBar(ctx,hero,abilities,selIdx,x,y){
const list=(abilities||[]).slice(0,5),bw=150,bh=62,gap=6,rects=[];
list.forEach((ab,i)=>{const bx=x+i*(bw+gap),by=y,sel=i===selIdx,afford=!hero||(hero.ap||0)>=(ab.ap||0),locked=!!ab.locked;
ctx.save();if(!afford||locked)ctx.globalAlpha=0.55;
panel(ctx,bx,by,bw,bh,16,sel?'rgba(94,58,4,0.94)':DARK,sel?GOLD_HI:'rgba(255,246,221,0.4)');
if(sel)panel(ctx,bx-3,by-3,bw+6,bh+6,19,null,GOLD);
const grad=ctx.createRadialGradient(bx+26,by+24,4,bx+26,by+31,24);
grad.addColorStop(0,'#fff3cf');grad.addColorStop(1,'#e8b34b');
ctx.beginPath();ctx.arc(bx+27,by+31,21,0,Math.PI*2);ctx.fillStyle=grad;ctx.fill();
ctx.lineWidth=2.5;ctx.strokeStyle=sel?GOLD_HI:'rgba(23,53,31,0.5)';ctx.stroke();
ctx.font=`26px ${FONT}`;ctx.textAlign='center';ctx.textBaseline='middle';
ctx.fillText(locked?'🔒':(ab.icon||'⚔️'),bx+27,by+33);
const name=trunc(ab.name||'Ability',11),ns=fitSize(ctx,name,bw-58,19,900);
text(ctx,name,bx+54,by+20,ns,sel?GOLD_HI:CREAM,'left',900);
const sub=[ab.range!=null?`R${ab.range}`:null,ab.dmg!=null?`${ab.dmg} dmg`:null].filter(Boolean).join(' · ');
if(sub)text(ctx,trunc(sub,18),bx+54,by+40,14,CREAM_DIM,'left',700);
panel(ctx,bx+54,by+44,48,16,8,afford?TURQ:CORAL);text(ctx,`${ab.ap||0} AP`,bx+78,by+53,13,'#ffffff','center',900);
ctx.restore();panel(ctx,bx+bw-34,by+8,26,26,8,CREAM,GOLD);
text(ctx,String(i+1),bx+bw-21,by+22,19,INK,'center',900);rects.push({x:bx,y:by,w:bw,h:bh,idx:i});});
return rects;}
export function drawUnitOverlays(ctx,units,view,intents){
const {ox,oy,tile}=view,intentOf=id=>{if(!intents)return null;
return typeof intents.get==='function'?intents.get(id):intents[id];};
for(const u of units||[]){if(!u.alive)continue;
const size=u.size||1,cx=ox+(u.x+size/2)*tile,top=oy+u.y*tile,bw=Math.max(58,tile*size*0.94);
const pct=Math.max(0,Math.min(1,u.hp/Math.max(1,u.maxHp)));
const statusList=Array.isArray(u.statuses)?u.statuses:Object.entries(u.statuses||{}).filter(([,n])=>n>0).map(([k])=>k);
const statuses=statusList.map(s=>STATUS_GLYPH[String(typeof s==='string'?s:s.id||s.kind||'').toLowerCase()]).filter(Boolean);
if(statuses.length){const sw=statuses.length*26+8;panel(ctx,cx-sw/2,top-40,sw,26,13,DARK_SOFT);
statuses.forEach((g,i)=>text(ctx,g,cx-sw/2+21+i*26,top-26,19,CREAM,'center'));}
const by=top-14;panel(ctx,cx-bw/2-2,by-2,bw+4,17,8,'rgba(10,30,18,0.85)');
panel(ctx,cx-bw/2,by,bw,13,6,'rgba(255,246,221,0.25)');
if(pct>0){const grad=ctx.createLinearGradient(cx-bw/2,by,cx+bw/2,by);
if(u.side==='hero'){grad.addColorStop(0,LEAF_DK);grad.addColorStop(1,'#5fd97a');}
else{grad.addColorStop(0,'#c93b2a');grad.addColorStop(1,CORAL);}
if(pct<=0.3){grad.addColorStop(0,'#c93b2a');grad.addColorStop(1,'#ff8a5c');}
panel(ctx,cx-bw/2,by,Math.max(10,bw*pct),13,6,grad);}
text(ctx,`${Math.max(0,Math.ceil(u.hp))}`,cx,by+7,20,'#ffffff','center',900);
const intent=u.side!=='hero'?intentOf(u.id):null;
if(intent){const label=intent.dmg!=null?`${intent.icon||'⚔️'} ${intent.dmg}`:(intent.icon||'⚔️');
ctx.font=`900 30px ${FONT}`;const iw=Math.max(64,ctx.measureText(label).width+26),iy=top-(statuses.length?92:66);
panel(ctx,cx-iw/2,iy,iw,46,14,'rgba(120,26,16,0.92)',CORAL);ctx.beginPath();
ctx.moveTo(cx-8,iy+46);ctx.lineTo(cx+8,iy+46);ctx.lineTo(cx,iy+56);
ctx.closePath();ctx.fillStyle='rgba(120,26,16,0.92)';ctx.fill();text(ctx,label,cx,iy+24,30,'#ffe9e2','center',900);}
if(u.side==='hero'){const ap=Math.max(0,Math.min(4,u.ap||0)),fy=oy+(u.y+size)*tile-12;
for(let i=0;i<Math.max(2,ap);i++){ctx.beginPath();
ctx.arc(cx-(Math.max(2,ap)-1)*11+i*22,fy,8,0,Math.PI*2);
ctx.fillStyle=i<ap?GOLD_HI:'rgba(20,40,25,0.45)';ctx.fill();
ctx.lineWidth=2;ctx.strokeStyle='rgba(23,53,31,0.8)';ctx.stroke();}}}}
export function drawFloaters(ctx,floaters,view){
const {ox,oy,tile}=view;
for(const f of floaters||[]){const age=Math.max(0,Math.min(1,f.age||0)),cx=ox+(f.x+0.5)*tile,cy=oy+(f.y+0.5)*tile-30-age*64;
const pop=age<0.16?0.7+(age/0.16)*0.42:1.12-Math.min(0.12,(age-0.16)*0.3),size=Math.round((f.big?46:31)*pop);
ctx.save();ctx.globalAlpha=age<0.65?1:Math.max(0,1-(age-0.65)/0.35);
ctx.font=`900 ${size}px ${FONT}`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';
ctx.lineWidth=Math.max(5,size/5.5);ctx.strokeStyle='rgba(16,38,24,0.92)';ctx.strokeText(String(f.text),cx,cy);
ctx.fillStyle=f.color||GOLD_HI;ctx.fillText(String(f.text),cx,cy);ctx.restore();}}
export function drawLog(ctx,log,x,y,w){
const lines=(log||[]).slice(-4),h=26+Math.max(1,lines.length)*25;
panel(ctx,x,y,w,h,14,DARK_SOFT,'rgba(255,246,221,0.25)');text(ctx,'📜 BATTLE LOG',x+14,y+16,14,CREAM_DIM,'left',800);
lines.forEach((line,i)=>{ctx.save();ctx.globalAlpha=0.55+0.45*((i+1)/lines.length);
const size=fitSize(ctx,line,w-40,19,700);text(ctx,`• ${line}`,x+14,y+42+i*25,size,CREAM,'left',700);ctx.restore();});
return {w,h};}
export function drawBanner(ctx,str,W,H,age){
const a=Math.max(0,Math.min(1,age==null?0.5:age));
const scale=a<0.18?0.6+(a/0.18)*0.48:1.08-Math.min(0.08,(a-0.18)*0.2);
const alpha=a>0.78?Math.max(0,1-(a-0.78)/0.22):Math.min(1,a/0.1+0.2),label=String(str||'');
ctx.save();ctx.globalAlpha=alpha;ctx.translate(W/2,H*0.4);ctx.scale(scale,scale);
const size=fitSize(ctx,label,W-300,54,900);ctx.font=`900 ${size}px ${FONT}`;
const bw=Math.min(W-140,ctx.measureText(label).width+130);
panel(ctx,-bw/2,-58,bw,116,22,'rgba(14,44,32,0.92)',GOLD);
panel(ctx,-bw/2,-58,bw,8,4,GOLD);panel(ctx,-bw/2,50,bw,8,4,TURQ);
text(ctx,'🌊',-bw/2+42,2,40,TURQ_HI,'center');text(ctx,'🌾',bw/2-42,2,40,GOLD_HI,'center');
text(ctx,label,0,2,size,GOLD_HI,'center',900);ctx.restore();}
