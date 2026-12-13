// TERRACE GUARD — sluice tactics on rice terraces. Canvas 2D.
import{HERO_CLASSES,ABILITY_TABLE}from'./data-heroes.js';
import{FOE_TABLE,foeById}from'./data-foes.js';
import{MISSION_TABLE,UPGRADE_DRAFT,CONTENT_COUNTS}from'./data-missions.js';
import{COLS,ROWS,key,tileAt,unitAt,moveRange,attackTiles,manhattan}from'./battle-grid.js';
import{hitChanceBreakdown,resolveAttack,applyPush,openSluice,tickStatuses,mulberry32}from'./battle-resolve.js';
import{foeIntent,planFoeTurn}from'./enemy-ai.js';
import{drawBackdrop,drawTerraceGrid,drawSluiceGate,drawFloodWave,drawOverlays}from'./art-terraces.js';
import{drawUnit,drawHeroPortrait,drawFoePortrait}from'./art-units.js';
import{drawTurnOrder,drawSurgeMeter,drawObjectiveBanner,drawPreviewPanel,drawAbilityBar,drawUnitOverlays,drawFloaters,drawLog,drawBanner,panel,text}from'./ui-hud.js';
import{sfx,toggleMute,isMuted}from'./audio-synth.js';
import{loadProgress,saveProgress,starsFor,draftChoices,applyUpgrade}from'./campaign.js';
const W=1280,H=800,canvas=document.getElementById('game'),ctx=canvas.getContext('2d');
const params=new URLSearchParams(location.search),SHOT=params.get('shot');
const SEED=parseInt(params.get('seed')||'7',10)||7,VIEW={ox:64,oy:170,tile:66};
const FOOTER=`${CONTENT_COUNTS.heroes} Hero Classes · ${CONTENT_COUNTS.abilities} Abilities · ${CONTENT_COUNTS.foes} Foes · ${FOE_TABLE.filter(f=>f.captain||f.boss).length} Captains · ${CONTENT_COUNTS.missions} Missions · ${UPGRADE_DRAFT.length} Upgrades`;
const WEATHER={rain:'🌧 Rain — sluice recharges fast',dry:'☀ Dry — sluice is slow',storm:'⛈ Storm — SURGE charged',mist:'🌫 Mist — foes strike blind',night:'🌙 Night — pests slower'};
const FOE_ALIAS={cutworm:'armyworm','gall-midge':'swampmosquito',hispa:'rhinobeetle',eel:'deepeel',sparrow:'sparrowflock',snake:'watersnake',bullfrog:'poisontoad',fungus:'blastfungus',aphid:'brownhopper',mite:'termites',weed:'hyacinth','locust-queen':'locustmatriarch','mole-cricket':'weaverant','stem-borer':'bigfieldrat','leaf-folder':'shieldbug',thrips:'dragonfly'};
let screen='title',progress=loadProgress(),rng=mulberry32(SEED),state=null,queue=[];
let activeIdx=0,selAbility=0,hover=null,cursor={x:0,y:0},floaters=[],banner=null;
let floodFx=null,busy=false,result=null,abilityRects=[],buttons=[],t0=performance.now();
const active=()=>queue[activeIdx]||null;
const heroes=()=>state.units.filter(u=>u.side==='hero'&&u.alive);
const foes=()=>state.units.filter(u=>u.side==='foe'&&u.alive);
const log=(s)=>{state.log.push(s);if(state.log.length>30)state.log.shift();};
const floater=(x,y,txt,color,big)=>floaters.push({x,y,text:txt,color,big:!!big,age:0});
const showBanner=(txt)=>{banner={text:txt,age:0};};
function makeUnit(side,kind,x,y,id){
const base=side==='hero'?HERO_CLASSES.find(h=>h.id===kind):foeById(FOE_ALIAS[kind]||kind);
return{id,side,kind,name:base.name,x,y,hp:base.hp,maxHp:base.hp,ap:2,move:base.move,speed:base.speed,range:base.range,dmg:base.dmg,hit:base.hit,alive:true,size:base.size||1,behavior:base.behavior||null,captain:!!base.captain,boss:!!base.boss,movedThisTurn:false,statuses:{soaked:0,poison:0,bleed:0,stun:0,slow:0}};
}
function squadFor(idx){
if(idx<8)return HERO_CLASSES.slice(0,6);
if(idx<16)return HERO_CLASSES.slice(6,12);
return[0,6,1,7,4,10].map(i=>HERO_CLASSES[i]);
}
function startMission(idx){
const m=MISSION_TABLE[idx];rng=mulberry32(SEED+idx*131);
state={mission:m,missionIdx:idx,terrain:m.map,elev:m.elev.map(r=>[...r].map(Number)),units:[],turn:1,surge:m.weather==='storm'?2:0,sluiceCd:0,weather:m.weather||'dry',flooded:new Set(),log:[],shrineHp:20,repaired:0,over:false};
const squad=squadFor(idx);
m.heroes.forEach((p,i)=>state.units.push(makeUnit('hero',squad[i].id,p[0],p[1],'h'+i)));
m.foes.forEach((f,i)=>state.units.push(makeUnit('foe',f.kind,f.x,f.y,'f'+i)));
if(state.weather==='night')for(const f of foes())f.speed=Math.max(1,f.speed-1);
queue=[...state.units].sort((a,b)=>b.speed-a.speed||(a.side==='hero'?-1:1));
activeIdx=0;selAbility=0;floaters=[];banner=null;busy=false;screen='battle';
log(`${m.name} — ${m.objective.text.split('(')[0].trim()}`);log(WEATHER[state.weather]||'');
beginTurn();
}
function beginTurn(){
const u=active();if(!u||state.over)return;
if(!u.alive)return nextUnit();
u.ap=2+(state.surgeBonus?1:0);u.movedThisTurn=false;
const wasStunned=u.statuses.stun>0;
for(const f of tickStatuses(state,u))floater(f.x,f.y,f.text,f.color,f.big);
if(!u.alive){checkEnd();if(!state.over)nextUnit();return;}
if(wasStunned){log(`${u.name} is stunned, loses turn.`);floater(u.x,u.y,'STUNNED','#ffe066',true);return setTimeout(nextUnit,SHOT?0:650);}
if(u.side==='foe'){if(SHOT){busy=false;return;}busy=true;setTimeout(()=>foeAct(u),520);}
else{busy=false;selAbility=0;sfx('pluck');}
}
function nextUnit(){
if(state.over)return;
activeIdx++;
if(activeIdx>=queue.length){
activeIdx=0;state.turn++;state.surgeBonus=false;
if(state.sluiceCd>0)state.sluiceCd--;
const heal=state.weather==='rain'?5:3;
for(const h of heroes())if(state.flooded.has(key(h.x,h.y))&&h.hp<h.maxHp){h.hp=Math.min(h.maxHp,h.hp+heal);floater(h.x,h.y,'+'+heal,'#7bf1a8');}
if(checkEnd())return;
log(`— Turn ${state.turn} —`);
}
queue=queue.filter(u=>u.alive||u===active());
if(activeIdx>=queue.length)activeIdx=0;
beginTurn();
}
function endHeroTurn(){
const u=active();
if(!u||u.side!=='hero'||busy||state.over)return;
sfx('select');nextUnit();
}
function heroAbilities(u){
const cls=HERO_CLASSES.find(h=>h.id===u.kind),list=cls.abilities.map(id=>ABILITY_TABLE[id]);
const nearGate=state.mission.sluice.some(([gx,gy])=>manhattan(u,{x:gx,y:gy})<=(u.kind==='irrigator'?2:1));
if(nearGate&&state.sluiceCd===0)list.push({id:'sluice',name:'OPEN SLUICE',icon:'🌊',ap:1,range:[0,0],dmg:null,hit:0,kind:'sluice',desc:'Flood terraces: push + soak'});
if(state.mission.objective.type==='repair'&&[[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>tileAt(state,u.x+dx,u.y+dy)==='G'))
list.push({id:'repair',name:'MEND BUND',icon:'🧱',ap:1,range:[0,0],dmg:null,hit:0,kind:'repair',desc:'Close a broken bund gap'});
return list;
}
function currentMoveTiles(u){
if(!u||u.side!=='hero'||u.ap<1)return new Map();
return moveRange(state,u);
}
function currentAttackTiles(u,ab){
if(!u||!ab||ab.kind==='sluice'||ab.kind==='repair'||ab.kind==='buff')return[];
return attackTiles(state,u,ab);
}
function doSluice(u){
const[gx,gy]=state.mission.sluice[0],res=openSluice(state,gx,gy);
state.sluiceCd=state.weather==='rain'?2:state.weather==='dry'?4:3;
floodFx={tiles:res.flooded,age:0};
for(const f of res.floaters)floater(f.x,f.y,f.text,f.color,f.big);
state.surge=Math.min(5,state.surge+res.surgeGain);
showBanner('SLUICE OPEN!');sfx('splash');
log(`${u.name} opens sluice — ${res.pushedIds.length} foe(s) swept! SURGE ${state.surge}/5`);
if(state.surge>=5){
state.surge=0;state.surgeBonus=true;
for(const h of heroes())h.ap+=1;
setTimeout(()=>{showBanner('HARVEST SURGE! +1 AP');sfx('surge');},900);
log('HARVEST SURGE: every hero +1 AP!');
}
u.ap-=1;checkEnd();
}
function heroClickTile(x,y){
const u=active();
if(!u||u.side!=='hero'||busy||state.over)return;
const abilities=heroAbilities(u),ab=abilities[Math.min(selAbility,abilities.length-1)];
const target=unitAt(state,x,y);
if(ab&&u.ap>=ab.ap&&ab.kind!=='sluice'&&ab.kind!=='repair'){
const tiles=currentAttackTiles(u,ab);
if(tiles.some(t=>t.x===x&&t.y===y)){
if(ab.kind==='heal'){
if(target&&target.side==='hero'){
target.hp=Math.min(target.maxHp,target.hp+8);target.statuses.soaked=0;
floater(x,y,'+8 HP','#7bf1a8',true);sfx('pluck');
log(`${u.name} mends ${target.name} (+8 HP).`);u.ap-=ab.ap;return;
}
}else if(ab.kind==='swap'){
if(target&&target.side==='foe'){
[u.x,target.x]=[target.x,u.x];[u.y,target.y]=[target.y,u.y];
floater(x,y,'SWAP!','#ffd166',true);sfx('push');
log(`${u.name} swaps places with ${target.name}!`);u.ap-=ab.ap;return;
}
}else if(target&&target.side==='foe'){
const res=resolveAttack(state,u,target,ab,rng);
for(const f of res.floaters)floater(f.x,f.y,f.text,f.color,f.big);
log(res.reason);sfx(res.hit?'hit':'miss');
if(ab.aoe)for(const o of foes())if(o!==target&&manhattan(o,target)<=ab.aoe){
const r2=resolveAttack(state,u,o,ab,rng);
for(const f of r2.floaters)floater(f.x,f.y,f.text,f.color,f.big);
}
u.ap-=ab.ap;checkEnd();return;
}else if(ab.kind==='aoe'||ab.kind==='jet'){
let any=false;
for(const o of foes())if(manhattan(o,{x,y})<=(ab.aoe||1)){
const r2=resolveAttack(state,u,o,ab,rng);
for(const f of r2.floaters)floater(f.x,f.y,f.text,f.color,f.big);
any=true;
}
if(any){log(`${u.name} uses ${ab.name}!`);sfx('splash');u.ap-=ab.ap;checkEnd();return;}
}
}
}
if(ab&&ab.kind==='buff'&&u.ap>=ab.ap&&target===u){
u.ap-=ab.ap;floater(u.x,u.y,ab.name.toUpperCase()+'!','#ffd166',true);
log(`${u.name}: ${ab.name}.`);sfx('bell');return;
}
const moves=currentMoveTiles(u),dest=moves.get(key(x,y));
if(dest&&u.ap>=1&&!target){
u.x=x;u.y=y;u.ap-=1;u.movedThisTurn=true;
sfx('select');log(`${u.name} moves to the ${tileName(x,y)}.`);
if(state.mission.objective.type==='escort'&&u.kind==='ducks'&&tileAt(state,x,y)==='W')return winMission();
return;
}
if(target&&target.side==='hero'&&target!==u){
const i=queue.indexOf(target);
if(i>=0&&target.ap>0){activeIdx=i;selAbility=0;}
}
}
function tileName(x,y){
return{'.':'paddy',C:'canal',F:'flooded paddy',T:'tall rice',M:'mud',B:'bamboo',P:'bund path',S:'sluice gate',H:'shrine',G:'broken bund',W:'pond'}[tileAt(state,x,y)]||'terrace';
}
function useSpecial(u,ab){
if(u.ap<ab.ap)return;
if(ab.kind==='sluice')doSluice(u);
else if(ab.kind==='repair'){
const gap=[[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dy])=>[u.x+dx,u.y+dy]).find(([x,y])=>tileAt(state,x,y)==='G');
if(gap){
state.terrain=state.terrain.map((row,ry)=>ry===gap[1]?row.substring(0,gap[0])+'P'+row.substring(gap[0]+1):row);
state.repaired++;u.ap-=1;
floater(gap[0],gap[1],'BUND MENDED!','#7bf1a8',true);sfx('bell');
log(`Bund mended (${state.repaired}/3).`);
if(state.repaired>=3)winMission();
}
}else if(ab.kind==='buff'){
u.ap-=ab.ap;floater(u.x,u.y,ab.name.toUpperCase()+'!','#ffd166',true);
log(`${u.name}: ${ab.name}.`);sfx('bell');
}
}
function foeAct(u){
if(state.over||!u.alive){busy=false;return nextUnit();}
const plan=planFoeTurn(state,u),steps=plan.path||[];
let i=0;
const stepMove=()=>{
if(i<steps.length){u.x=steps[i].x;u.y=steps[i].y;i++;return setTimeout(stepMove,170);}
const target=state.units.find(v=>v.id===plan.targetId&&v.alive),obj=state.mission.objective;
if(obj.type==='defend'&&state.mission.terrain){}
const shrine=findTile('H');
if(obj.type==='defend'&&shrine&&manhattan(u,shrine)<=1&&(!target||manhattan(u,target)>u.range[1])){
state.shrineHp-=4;floater(shrine.x,shrine.y,'SHRINE −4','#ff6b6b',true);
log(`${u.name} gnaws the shrine! (${state.shrineHp} HP left)`);sfx('hit');
}else if(target&&manhattan(u,target)>=u.range[0]&&manhattan(u,target)<=u.range[1]){
const ab={id:'bite',name:'Attack',ap:1,range:u.range,dmg:u.dmg,hit:state.weather==='mist'?-15:0,kind:'attack',aoe:0,push:u.captain||u.kind==='boar'||u.kind==='tusker'?1:0,status:u.kind==='rat'?'bleed':u.kind==='stinkbug'?'poison':null};
const res=resolveAttack(state,u,target,ab,rng);
for(const f of res.floaters)floater(f.x,f.y,f.text,f.color,f.big);
log(res.reason);sfx(res.hit?'hit':'miss');
if(u.kind==='tusker'&&u.hp<=u.maxHp/2&&!u.summoned){
u.summoned=true;showBanner('OLD TUSKER CALLS THE BOARS!');
const spot=[[u.x-1,u.y],[u.x+2,u.y+1],[u.x,u.y+2]].find(([x,y])=>x>=0&&y>=0&&x<COLS&&y<ROWS&&!unitAt(state,x,y));
if(spot){const b=makeUnit('foe','boar',spot[0],spot[1],'summon'+state.turn);state.units.push(b);queue.push(b);}
}
}else log(`${u.name} prowls the terraces.`);
busy=false;
if(!checkEnd())setTimeout(nextUnit,420);
};
stepMove();
}
function findTile(ch){
for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++)if(tileAt(state,x,y)===ch)return{x,y};
return null;
}
function checkEnd(){
if(!state||state.over)return true;
const obj=state.mission.objective;
if(heroes().length===0)return loseMission('The terrace guard has fallen.');
if(obj.type==='defend'&&state.shrineHp<=0)return loseMission('The harvest shrine is ruined.');
if((obj.type==='rout'||obj.type==='boss')&&foes().length===0)return winMission();
if((obj.type==='defend'||obj.type==='survive')&&state.turn>(obj.turns||6))return winMission();
if(obj.type==='repair'&&state.repaired>=3)return winMission();
return false;
}
function winMission(){
if(state.over)return true;
state.over=true;sfx('victory');showBanner('MISSION COMPLETE!');
const stars=starsFor({turnsUsed:state.turn,heroesAlive:heroes().length,heroesTotal:6,objectiveMet:true});
result={mission:state.mission,stars,turns:state.turn,loot:40+stars*25+state.turn*2,draft:draftChoices(rng,progress.upgrades),picked:null};
progress.stars[state.mission.id]=Math.max(progress.stars[state.mission.id]||0,stars);
progress.unlocked=Math.max(progress.unlocked,state.missionIdx+2);
saveProgress(progress);
setTimeout(()=>{screen='victory';},SHOT?0:1100);
return true;
}
function loseMission(why){
if(state.over)return true;
state.over=true;sfx('defeat');showBanner('THE TERRACES FALL…');log(why);
result={mission:state.mission,stars:0,turns:state.turn,loot:0,draft:[],picked:null,lost:why};
setTimeout(()=>{screen='victory';},SHOT?0:1100);
return true;
}
function drawFooter(){
ctx.fillStyle='rgba(16,42,30,0.92)';ctx.fillRect(0,H-34,W,34);
text(ctx,FOOTER,18,H-11,21,'#ffe9a8','left','700');
text(ctx,'Click move/target · 1–5 ability · Space end · M mute',W-18,H-11,17,'#cfe8d8','right');
}
function drawBattle(t){
const m=state.mission;
drawBackdrop(ctx,W,H,m.palette,t);
drawTurnOrder(ctx,queue.filter(u=>u.alive),active()&&active().id,64,8,660);
drawObjectiveBanner(ctx,m.objective.text.split('(')[0].trim(),state.turn,64,116,660);
const u=active(),heroTurn=u&&u.side==='hero'&&!busy&&!state.over;
const abilities=heroTurn?heroAbilities(u):[];
const ab=abilities[Math.min(selAbility,Math.max(0,abilities.length-1))];
drawTerraceGrid(ctx,state,VIEW,m.palette,t);
for(const[gx,gy]of m.sluice)drawSluiceGate(ctx,gx,gy,VIEW,state.sluiceCd,t);
if(floodFx)drawFloodWave(ctx,floodFx.tiles,VIEW,Math.min(1,floodFx.age));
drawOverlays(ctx,VIEW,heroTurn?currentMoveTiles(u):new Map(),heroTurn?currentAttackTiles(u,ab):[],hover,heroTurn?u:null);
const sorted=[...state.units].filter(v=>v.alive).sort((a,b)=>a.y-b.y);
for(const v of sorted)drawUnit(ctx,v,VIEW,t,{active:v===u});
const intents=new Map();
for(const f of foes())intents.set(f.id,foeIntent(state,f));
drawUnitOverlays(ctx,state.units,VIEW,intents);
drawFloaters(ctx,floaters,VIEW);
if(state.weather==='rain'||state.weather==='storm'){
ctx.strokeStyle='rgba(174,243,255,0.55)';ctx.lineWidth=2;ctx.beginPath();
for(let i=0;i<90;i++){
const rx=VIEW.ox+((i*173+Math.floor(t*260))%660),ry=VIEW.oy+((i*211+Math.floor(t*420))%528);
ctx.moveTo(rx,ry);ctx.lineTo(rx-5,ry+16);
}
ctx.stroke();
}
panel(ctx,730,8,520,686,14,'rgba(255,248,230,0.94)','#8a6d3b');
text(ctx,m.name.toUpperCase(),754,48,30,'#274d33','left','800');
text(ctx,m.sub,754,76,18,'#6b7c5e','left');
text(ctx,WEATHER[state.weather]||'',1226,76,17,'#2e6d8f','right','700');
drawSurgeMeter(ctx,state.surge,5,754,92,472);
if(u){
const px=754,py=172;
if(u.side==='hero')drawHeroPortrait(ctx,u.kind,px+32,py+32,32);
else drawFoePortrait(ctx,u.kind,px+32,py+32,32);
text(ctx,u.name,px+82,py+28,28,'#274d33','left','800');
text(ctx,`HP ${Math.max(0,u.hp)}/${u.maxHp} · AP ${u.ap} · Move ${u.move}`,px+82,py+56,19,'#5c6e52','left');
}
let previewed=false;
if(heroTurn&&hover&&ab&&ab.dmg){
const target=unitAt(state,hover.x,hover.y);
if(target&&target.side==='foe'&&currentAttackTiles(u,ab).some(tt=>tt.x===hover.x&&tt.y===hover.y)){
const bd=hitChanceBreakdown(state,u,target,ab);
drawPreviewPanel(ctx,bd,u.name,target.name,754,262);previewed=true;
}
}
if(!previewed&&heroTurn&&ab)text(ctx,`${ab.icon} ${ab.name} — ${ab.desc||''}`,754,292,18,'#5c6e52','left');
if(state.mission.objective.type==='defend')text(ctx,`🏯 Shrine HP ${state.shrineHp}`,754,428,20,'#b3541e','left','700');
if(state.mission.objective.type==='repair')text(ctx,`🧱 Bunds mended ${state.repaired}/3`,754,428,20,'#b3541e','left','700');
drawLog(ctx,state.log,754,452,472);
buttons=[];
if(heroTurn){
abilityRects=drawAbilityBar(ctx,u,abilities,selAbility,64,702);
buttons.push({x:856,y:702,w:190,h:52,label:'END TURN ⏭',action:endHeroTurn});
buttons.push({x:1054,y:702,w:196,h:52,label:isMuted()?'🔇 UNMUTE':'🔊 SOUND',action:()=>toggleMute()});
}else if(state.over){
buttons.push({x:730,y:702,w:520,h:52,label:'CONTINUE ▶',action:()=>{screen='victory';}});
}else text(ctx,'Enemy phase…',70,736,24,'#fff8e6','left','700');
for(const b of buttons){
panel(ctx,b.x,b.y,b.w,b.h,10,'#2e7d4f','#ffe9a8');
text(ctx,b.label,b.x+b.w/2,b.y+29,20,'#ffffff','center','800');
}
drawFooter();
if(banner)drawBanner(ctx,banner.text,W,H,Math.min(1,banner.age));
}
function drawTitle(t){
drawBackdrop(ctx,W,H,'dawn',t);
const fake={terrain:['....C.....','..TT.C.F..','....C.....','.F..C..T..','....C.....','..T.C.F...','....C.....','....C.....'],elev:Array.from({length:8},(_,y)=>Array(10).fill(y<3?2:y<6?1:0)),units:[],flooded:new Set(['5,1','5,2','6,2']),sluiceCd:0,turn:1};
drawTerraceGrid(ctx,fake,{ox:210,oy:452,tile:86},'dawn',t);
const view={ox:210,oy:452,tile:86};
const heroesFake=HERO_CLASSES.map((h,i)=>({id:'t'+i,side:'hero',kind:h.id,x:i%10,y:i<10?1:2,hp:10,maxHp:10,alive:true,size:1,statuses:{}}));
const foesFake=['boar','snail','monkey','kitehawk'].map((kind,i)=>({id:'tf'+i,side:'foe',kind,x:6+i,y:0,hp:10,maxHp:10,alive:true,size:1,statuses:{}}));
for(const v of[...foesFake,...heroesFake])drawUnit(ctx,v,view,t,{});
text(ctx,'TERRACE GUARD',W/2,150,92,'#fff8e6','center','900');
text(ctx,'Sluice Tactics of the Green Steps',W/2,200,34,'#ffe9a8','center','700');
text(ctx,'Open the sluice. Flood the steps. Sweep pests away.',W/2,244,24,'#eafff2','center');
buttons=[{x:W/2-170,y:292,w:340,h:62,label:'▶  CAMPAIGN',action:()=>{screen='campaign';}},{x:W/2-170,y:368,w:340,h:52,label:'⚔  QUICK BATTLE',action:()=>startMission(0)}];
for(const b of buttons){
panel(ctx,b.x,b.y,b.w,b.h,14,'#2e7d4f','#ffe9a8');
text(ctx,b.label,b.x+b.w/2,b.y+b.h/2+9,28,'#ffffff','center','800');
}
drawFooter();
}
function drawCampaign(t){
drawBackdrop(ctx,W,H,'day',t);
text(ctx,'THE GREEN STEPS',60,64,44,'#fff8e6','left','900');
text(ctx,`${MISSION_TABLE.length} missions up the terraces. Total stars ${Object.values(progress.stars).reduce((a,b)=>a+b,0)}/${MISSION_TABLE.length*3}`,60,96,20,'#eafff2','left');
buttons=[];
MISSION_TABLE.forEach((m,i)=>{
const col=i%5,row=Math.floor(i/5),x=60+col*236,y=118+row*96,w=220,h=86;
const locked=i+1>progress.unlocked,stars=progress.stars[m.id]||0;
panel(ctx,x,y,w,h,12,locked?'rgba(90,100,90,0.88)':'rgba(255,248,230,0.95)','#8a6d3b');
text(ctx,`${i+1}. ${m.name}`,x+12,y+28,19,locked?'#d8d8d8':'#274d33','left','800');
text(ctx,`${m.objective.type.toUpperCase()} · ${WEATHER[m.weather||'dry'].split(' —')[0]}`,x+12,y+52,14,locked?'#c8c8c8':'#6b7c5e','left');
if(locked)text(ctx,'🔒 Locked',x+12,y+76,19,'#e8a13a','left','800');
else{text(ctx,'★'.repeat(stars),x+12,y+76,19,'#e8a13a','left','800');
text(ctx,'☆'.repeat(3-stars),x+12+stars*20,y+76,19,'#b9c4b2','left','800');}
if(m.objective.type==='boss')drawFoePortrait(ctx,'tusker',x+w-34,y+52,28);
if(!locked)buttons.push({x,y,w,h,label:'',action:()=>startMission(i)});
});
panel(ctx,60,606,1160,118,16,'rgba(16,42,30,0.88)','#ffe9a8');
text(ctx,`YOUR GUARD — 12 classes · Squad Level ${progress.squadLevel}`,84,636,22,'#ffe9a8','left','800');
HERO_CLASSES.forEach((h,i)=>{
const cx=108+(i%6)*192,cy=672+Math.floor(i/6)*34;
drawHeroPortrait(ctx,h.id,cx,cy,15);
text(ctx,h.name,cx+20,cy-2,15,'#ffffff','left','700');
text(ctx,h.promotions?'→ '+h.promotions[2].name:'',cx+20,cy+14,11,'#cfe8d8','left');
});
drawFooter();
}
function drawVictory(t){
drawBackdrop(ctx,W,H,result&&result.stars?'dawn':'dusk',t);
buttons=[];
if(!result){screen='campaign';return;}
if(result.stars===0){
text(ctx,'THE TERRACES FALL…',W/2,220,64,'#fff8e6','center','900');
text(ctx,result.lost||'',W/2,272,26,'#ffe9a8','center');
buttons.push({x:W/2-320,y:360,w:300,h:60,label:'↻ RETRY MISSION',action:()=>startMission(state.missionIdx)});
buttons.push({x:W/2+20,y:360,w:300,h:60,label:'CAMPAIGN MAP',action:()=>{screen='campaign';}});
}else{
text(ctx,'MISSION COMPLETE!',W/2,120,64,'#fff8e6','center','900');
text(ctx,'★★★'.slice(0,result.stars)+'☆☆☆'.slice(0,3-result.stars),W/2,190,56,'#ffd166','center','900');
text(ctx,`${result.mission.name} cleared in ${result.turns} turns · Loot 🌾 ${result.loot} rice`,W/2,238,26,'#eafff2','center');
text(ctx,result.picked?'Upgrade claimed!':'Choose 1 upgrade:',W/2,292,26,'#ffe9a8','center','700');
result.draft.forEach((up,i)=>{
const x=190+i*310,y=322,w=282,h=210,picked=result.picked===up.id;
panel(ctx,x,y,w,h,18,picked?'#ffe9a8':'rgba(255,248,230,0.95)','#8a6d3b');
text(ctx,up.icon,x+w/2,y+74,54,'#274d33','center');
text(ctx,up.name,x+w/2,y+124,25,'#274d33','center','800');
const words=up.desc.split(' ');let line1='',line2='';
for(const word of words)(line1.length<30?line1+=word+' ':line2+=word+' ');
text(ctx,line1.trim(),x+w/2,y+154,16,'#5c6e52','center');
if(line2)text(ctx,line2.trim(),x+w/2,y+176,16,'#5c6e52','center');
if(!result.picked)buttons.push({x,y,w,h,label:'',action:()=>{result.picked=up.id;progress=applyUpgrade(progress,up);saveProgress(progress);sfx('bell');}});
});
HERO_CLASSES.forEach((h,i)=>{
const cx=150+i*88;
drawHeroPortrait(ctx,h.id,cx,600,30);
text(ctx,h.name.split(' ')[0],cx,652,14,'#ffffff','center','700');
});
buttons.push({x:W/2-320,y:696,w:300,h:54,label:'CAMPAIGN MAP',action:()=>{screen='campaign';}});
if(state.missionIdx+1<MISSION_TABLE.length)buttons.push({x:W/2+20,y:696,w:300,h:54,label:'NEXT MISSION ▶',action:()=>startMission(state.missionIdx+1)});
}
for(const b of buttons)if(b.label){
panel(ctx,b.x,b.y,b.w,b.h,14,'#2e7d4f','#ffe9a8');
text(ctx,b.label,b.x+b.w/2,b.y+b.h/2+9,24,'#ffffff','center','800');
}
drawFooter();
}
function stageShot(name){
if(name==='title'){screen='title';return;}
if(name==='campaign'){
progress={unlocked:19,stars:{[MISSION_TABLE[0].id]:3,[MISSION_TABLE[1].id]:3,[MISSION_TABLE[2].id]:2,[MISSION_TABLE[3].id]:3,[MISSION_TABLE[4].id]:2,[MISSION_TABLE[5].id]:3,[MISSION_TABLE[6].id]:2,[MISSION_TABLE[7].id]:3,[MISSION_TABLE[8].id]:2,[MISSION_TABLE[9].id]:3,[MISSION_TABLE[10].id]:2},upgrades:['a','b'],squadLevel:5};
screen='campaign';return;
}
if(name==='victory'){
startMission(2);state.turn=5;
result={mission:state.mission,stars:3,turns:5,loot:125,draft:UPGRADE_DRAFT.slice(0,3),picked:null};
screen='victory';return;
}
startMission(2);
state.weather='rain';state.turn=4;state.surge=4;state.sluiceCd=2;state.repaired=1;
const[gx,gy]=state.mission.sluice[0],res=openSluice(state,gx,gy);
floodFx={tiles:res.flooded,age:0.55};
const heron=state.units.find(u=>u.kind==='heron'),boar=state.units.find(u=>u.kind==='boar')||foes()[0];
if(boar){boar.hp=Math.max(4,boar.hp-9);boar.statuses.soaked=2;floater(boar.x,boar.y,'-9 PUSHED!','#ffdf6b',true);}
floater(gx,gy,'SLUICE OPEN!','#aef3ff',true);
const foe=foes().find(f=>f!==boar)||boar;
if(heron&&foe){
let best=null;
for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++){
const d=Math.abs(x-foe.x)+Math.abs(y-foe.y);
if(d<1||d>2||unitAt(state,x,y))continue;
if(['C','B','S'].includes(tileAt(state,x,y)))continue;
const score=state.elev[y][x]*10-d;
if(!best||score>best.score)best={x,y,score};
}
if(best){heron.x=best.x;heron.y=best.y;}
const ducks=state.units.find(u=>u.kind==='ducks');
const flankSpot=[[foe.x+1,foe.y],[foe.x,foe.y+1],[foe.x-1,foe.y],[foe.x,foe.y-1]].find(([x,y])=>x>=0&&y>=0&&x<COLS&&y<ROWS&&!unitAt(state,x,y)&&!['C','B','S'].includes(tileAt(state,x,y)));
if(ducks&&flankSpot){ducks.x=flankSpot[0];ducks.y=flankSpot[1];}
hover={x:foe.x,y:foe.y};
}
for(const f of foes())if(f.y<1&&!unitAt(state,f.x,f.y+1))f.y+=1;
const hi=queue.indexOf(heron);
if(hi>=0)activeIdx=hi;
if(heron){heron.ap=2;selAbility=0;}
busy=false;
log('Irrigator opens sluice — boar swept away! SURGE 4/5');
log('Heron Spear: flank + high ground vs soaked foe.');
}
function canvasPos(e){
const r=canvas.getBoundingClientRect();
return{x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height};
}
canvas.addEventListener('mousemove',(e)=>{
const p=canvasPos(e),tx=Math.floor((p.x-VIEW.ox)/VIEW.tile),ty=Math.floor((p.y-VIEW.oy)/VIEW.tile);
hover=(screen==='battle'&&tx>=0&&ty>=0&&tx<COLS&&ty<ROWS)?{x:tx,y:ty}:hover;
});
canvas.addEventListener('click',(e)=>{
const p=canvasPos(e);
for(const b of buttons)if(p.x>=b.x&&p.x<=b.x+b.w&&p.y>=b.y&&p.y<=b.y+b.h){sfx('select');b.action();return;}
if(screen!=='battle')return;
for(const r of abilityRects)if(p.x>=r.x&&p.x<=r.x+r.w&&p.y>=r.y&&p.y<=r.y+r.h){
const u=active(),abilities=heroAbilities(u);
selAbility=r.idx;
const ab=abilities[r.idx];
if(ab&&(ab.kind==='sluice'||ab.kind==='repair'||ab.kind==='buff'))useSpecial(u,ab);
sfx('select');return;
}
const tx=Math.floor((p.x-VIEW.ox)/VIEW.tile),ty=Math.floor((p.y-VIEW.oy)/VIEW.tile);
if(tx>=0&&ty>=0&&tx<COLS&&ty<ROWS)heroClickTile(tx,ty);
});
addEventListener('keydown',(e)=>{
if(e.key==='m'||e.key==='M')toggleMute();
if(screen==='title'&&(e.key==='Enter'||e.key===' '))screen='campaign';
if(screen!=='battle')return;
const u=active();
if(e.key===' '||e.key==='Enter'&&e.shiftKey){e.preventDefault();endHeroTurn();}
if(e.key>='1'&&e.key<='5'&&u&&u.side==='hero'){
selAbility=Math.min(parseInt(e.key,10)-1,heroAbilities(u).length-1);
const ab=heroAbilities(u)[selAbility];
if(ab&&(ab.kind==='sluice'||ab.kind==='repair'||ab.kind==='buff'))useSpecial(u,ab);
}
const dirs={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]};
if(dirs[e.key]){
cursor.x=Math.max(0,Math.min(COLS-1,cursor.x+dirs[e.key][0]));
cursor.y=Math.max(0,Math.min(ROWS-1,cursor.y+dirs[e.key][1]));
hover={...cursor};e.preventDefault();
}
if(e.key==='Enter')heroClickTile(cursor.x,cursor.y);
if(e.key==='Tab'){
e.preventDefault();
const hs=heroes().filter(h=>h.ap>0&&h!==u);
if(hs.length){activeIdx=queue.indexOf(hs[0]);selAbility=0;}
}
});
let last=performance.now();
function frame(now){
const dt=Math.min(0.05,(now-last)/1000);last=now;
const t=SHOT?1.35:(now-t0)/1000;
if(!SHOT){
for(const f of floaters)f.age+=dt*0.55;
floaters=floaters.filter(f=>f.age<1);
if(banner){banner.age+=dt*0.5;if(banner.age>1.6)banner=null;}
if(floodFx){floodFx.age+=dt*0.8;if(floodFx.age>2.2)floodFx=null;}
}
ctx.clearRect(0,0,W,H);
if(screen==='title')drawTitle(t);
else if(screen==='campaign')drawCampaign(t);
else if(screen==='battle')drawBattle(t);
else if(screen==='victory')drawVictory(t);
requestAnimationFrame(frame);
}
if(SHOT)stageShot(SHOT);
requestAnimationFrame(frame);
