// battle-resolve.js — combat resolution; preview and roll share hitChanceBreakdown, rng passed in.
import{COLS,ROWS,key,inBounds,tileAt,elevAt,unitAt,occupiedTiles,isFlying,isDuck,isCatfish}from'./battle-grid.js';
export function mulberry32(seed){
 let a=seed>>>0;
 return function rng(){
  a|=0;
  a=(a+0x6D2B79F5)|0;
  let t=Math.imul(a^(a>>>15),1|a);
  t=(t+Math.imul(t^(t>>>7),61|t))^t;
  return((t^(t>>>14))>>>0)/4294967296;
 };
}
function statusesOf(unit){
 if(!unit.statuses)unit.statuses={soaked:0,poison:0,bleed:0,stun:0,slow:0};
 return unit.statuses;
}
function isSilat(unit){return String(unit.kind||'').toLowerCase().includes('silat');}
function centerOf(unit){
 const tiles=occupiedTiles(unit);
 let x=0,y=0;
 for(const t of tiles){x+=t.x;y+=t.y;}
 return{x:x/tiles.length,y:y/tiles.length};
}
export function findFlanker(state,attacker,target){
 const tc=centerOf(target),ac=centerOf(attacker);
 const ax=ac.x-tc.x,ay=ac.y-tc.y;
 const aLen=Math.hypot(ax,ay)||1;
 for(const ally of state.units||[]){
  if(!ally.alive||ally===attacker||ally===target)continue;
  if(ally.side!==attacker.side)continue;
  let adjacent=false;
  for(const ta of occupiedTiles(ally))for(const tt of occupiedTiles(target)){
   if(Math.abs(ta.x-tt.x)+Math.abs(ta.y-tt.y)===1)adjacent=true;
  }
  if(!adjacent)continue;
  const lc=centerOf(ally);
  const lx=lc.x-tc.x,ly=lc.y-tc.y;
  const lLen=Math.hypot(lx,ly)||1;
  const dot=(ax*lx+ay*ly)/(aLen*lLen);
  if(dot<=-0.7)return ally;
 }
 return null;
}
export function hitChanceBreakdown(state,attacker,target,ability){
 const parts=[];
 const base=(attacker.hit||0)+((ability&&ability.hit)||0);
 parts.push({label:'Base',value:base});
 let total=base;
 const atkElev=elevAt(state,attacker.x,attacker.y);
 const tgtElev=elevAt(state,target.x,target.y);
 if(atkElev>tgtElev){
  const bonus=10*(atkElev-tgtElev);
  parts.push({label:'High ground',value:bonus});
  total+=bonus;
 }
 const inRice=occupiedTiles(target).some(t=>tileAt(state,t.x,t.y)==='T');
 if(inRice&&atkElev<=tgtElev){
  parts.push({label:'Tall rice cover',value:-20});
  total-=20;
 }
 let dmgBonus=0;
 if(findFlanker(state,attacker,target)){
  parts.push({label:'Flank',value:12});
  total+=12;
  dmgBonus=2;
 }
 if(statusesOf(attacker).soaked>0){
  parts.push({label:'Soaked',value:-25});
  total-=25;
 }
 if(isSilat(target)&&target.movedThisTurn){
  parts.push({label:'Silat evade',value:-20});
  total-=20;
 }
 const dmg=(ability&&ability.dmg)||attacker.dmg||[0,0];
 const hasDmg=!(ability&&ability.dmg===null);
 const sure=ability&&(ability.kind==='heal'||ability.kind==='buff');
 return{
  total:sure?100:Math.max(5,Math.min(100,total)),
  parts,
  dmgMin:hasDmg?dmg[0]+dmgBonus:0,
  dmgMax:hasDmg?dmg[1]+dmgBonus:0,
 };
}
function applyStatus(unit,status){
 if(!status)return null;
 const defaults={soaked:2,poison:2,bleed:2,stun:1,slow:1};
 const entries=[];
 if(typeof status==='string'){
  entries.push([status,defaults[status]||1]);
 }else if(Array.isArray(status)){
  for(const s of status){
   const applied=applyStatus(unit,s);
   if(applied)entries.push(applied);
  }
  return entries[0]||null;
 }else if(typeof status==='object'){
  if(status.kind||status.name){
   const name=status.kind||status.name;
   entries.push([name,status.turns||status.duration||defaults[name]||1]);
  }else{
   for(const[name,turns]of Object.entries(status))entries.push([name,turns]);
  }
 }
 const st=statusesOf(unit);
 for(const[name,turns]of entries)if(name in st)st[name]=Math.max(st[name]||0,turns);
 return entries.length?entries[0][0]:null;
}
function logLine(state,text){if(Array.isArray(state.log))state.log.push(text);}
export function applyPush(state,unit,dx,dy,dist,rng){
 const out={moved:0,dmg:0,stunned:false,floaters:[],pushedIntoWater:false};
 if(!unit.alive||!dist||dist<1)return out;
 let stepX=0,stepY=0;
 if(Math.abs(dx)>=Math.abs(dy))stepX=Math.sign(dx);
 else stepY=Math.sign(dy);
 if(stepX===0&&stepY===0)return out;
 const waterKind=isDuck(unit)||isCatfish(unit)||isFlying(unit);
 const stunImmune=unit.boss===true||unit.stunImmune===true||String(unit.kind||'').toLowerCase().includes('tusker');
 for(let i=0;i<dist;i++){
  const nx=unit.x+stepX,ny=unit.y+stepY;
  const probe={x:nx,y:ny,size:unit.size};
  let blocked=false;
  for(const t of occupiedTiles(probe)){
   if(!inBounds(t.x,t.y)){blocked=true;break;}
   const ch=tileAt(state,t.x,t.y);
   if(ch==='B'||ch==='S'||ch==='H'){blocked=true;break;}
   const other=unitAt(state,t.x,t.y);
   if(other&&other!==unit){blocked=true;break;}
  }
  if(blocked)break;
  const wasWater=occupiedTiles(unit).some(t=>{
   const ch=tileAt(state,t.x,t.y);
   return ch==='C'||ch==='W';
  });
  const fromElev=elevAt(state,unit.x,unit.y);
  unit.x=nx;unit.y=ny;
  out.moved+=1;
  const nowWater=occupiedTiles(unit).some(t=>{
   const ch=tileAt(state,t.x,t.y);
   return ch==='C'||ch==='W';
  });
  const splashed=nowWater&&!wasWater&&!waterKind;
  if(splashed){
   let splash;
   if(typeof rng==='function'){
    splash=6+Math.floor(rng()*4);
   }else{
    const hash=Math.abs((unit.x*31+unit.y*17+(state.turn||0)*13+String(unit.id).length*7)%4);
    splash=6+hash;
   }
   out.dmg+=splash;
   out.pushedIntoWater=true;
   out.floaters.push({x:unit.x,y:unit.y,text:'-'+splash+' PUSHED!',color:'#19b8c9',big:true});
   if(!stunImmune){
    const st=statusesOf(unit);
    st.stun=Math.max(st.stun||0,1);
    out.stunned=true;
    out.floaters.push({x:unit.x,y:unit.y,text:'STUNNED',color:'#ffd94d',big:false});
   }
  }
  const drop=fromElev-elevAt(state,unit.x,unit.y);
  if(drop>=1&&!isFlying(unit)){
   out.dmg+=4;
   out.floaters.push({x:unit.x,y:unit.y,text:'-4 FALL!',color:'#ff8a3c',big:true});
  }
  if(splashed)break;
 }
 if(out.dmg>0){
  unit.hp-=out.dmg;
  if(unit.hp<=0){
   unit.hp=0;unit.alive=false;
   out.floaters.push({x:unit.x,y:unit.y,text:'KO!',color:'#ff5a3c',big:true});
  }
 }
 return out;
}
export function resolveAttack(state,attacker,target,ability,rng){
 const roll=typeof rng==='function'?rng:Math.random;
 const floaters=[];
 if(!attacker.alive||!target.alive)return{hit:false,dmg:0,killed:false,reason:'No target',floaters};
 const bd=hitChanceBreakdown(state,attacker,target,ability);
 const hitRoll=roll()*100;
 const hit=hitRoll<bd.total;
 const atkName=attacker.name||attacker.kind||'Unit';
 const tgtName=target.name||target.kind||'unit';
 const abName=(ability&&ability.name)||'attack';
 if(!hit){
  let worst=null;
  for(const part of bd.parts)if(part.value<0&&(!worst||part.value<worst.value))worst=part;
  const blame=worst?worst.label.toLowerCase():'wide';
  const reason='MISS — '+blame;
  floaters.push({x:target.x,y:target.y,text:reason,color:'#eaf6ff',big:false});
  logLine(state,atkName+' '+abName+' missed '+tgtName+' ('+reason+', '+bd.total+'%)');
  return{hit:false,dmg:0,killed:false,reason,floaters};
 }
 let dmg=0;
 if(bd.dmgMax>0||bd.dmgMin>0)dmg=bd.dmgMin+Math.floor(roll()*(bd.dmgMax-bd.dmgMin+1));
 if(ability&&ability.kind==='heal'){
  const healed=Math.min(dmg,target.maxHp-target.hp);
  target.hp+=healed;
  floaters.push({x:target.x,y:target.y,text:'+'+healed,color:'#5ee06e',big:healed>=8});
  logLine(state,atkName+' '+abName+' healed '+tgtName+' for '+healed);
  return{hit:true,dmg:-healed,killed:false,reason:'Healed '+healed,floaters};
 }
 if(dmg>0){
  target.hp-=dmg;
  floaters.push({x:target.x,y:target.y,text:'-'+dmg,color:'#ff5a3c',big:dmg>=9});
 }
 const statusName=ability?applyStatus(target,ability.status):null;
 if(statusName)floaters.push({x:target.x,y:target.y,text:statusName.toUpperCase()+'!',color:'#19b8c9',big:false});
 let pushNote='';
 if(ability&&ability.push&&target.hp>0){
  const ac=centerOf(attacker),tc=centerOf(target);
  const pushed=applyPush(state,target,Math.round(tc.x-ac.x),Math.round(tc.y-ac.y),ability.push,roll);
  dmg+=pushed.dmg;
  floaters.push(...pushed.floaters);
  if(pushed.pushedIntoWater)pushNote=' — pushed into the channel!';
  else if(pushed.moved>0)pushNote=' — shoved back';
 }
 let killed=false;
 if(target.hp<=0){
  target.hp=0;
  if(target.alive){
   target.alive=false;killed=true;
   if(!floaters.some(f=>f.text==='KO!'))floaters.push({x:target.x,y:target.y,text:'KO!',color:'#ff5a3c',big:true});
  }
 }
 const reason=dmg>0?'Hit for '+dmg+pushNote:'Hit'+pushNote;
 logLine(state,atkName+' '+abName+' hit '+tgtName+' for '+dmg+pushNote);
 return{hit:true,dmg,killed,reason,floaters};
}
export function openSluice(state,gx,gy){
 if(!state.flooded||typeof state.flooded.add!=='function')state.flooded=new Set(state.flooded||[]);
 const floaters=[{x:gx,y:gy,text:'SLUICE OPEN!',color:'#19b8c9',big:true}];
 const flooded=[];
 const seen=new Set([key(gx,gy)]);
 const passable=new Set(['C','F','.','T','M','P','W']);
 let frontier=[{x:gx,y:gy,elev:elevAt(state,gx,gy),dist:0}];
 while(frontier.length>0&&flooded.length<18){
  frontier.sort((a,b)=>{
   const ca=tileAt(state,a.x,a.y)==='C'?0:1;
   const cb=tileAt(state,b.x,b.y)==='C'?0:1;
   if(ca!==cb)return ca-cb;
   if(a.elev!==b.elev)return a.elev-b.elev;
   return a.dist-b.dist;
  });
  const cur=frontier.shift();
  const dirs=[[1,0],[-1,0],[0,1],[0,-1]];
  for(const[dx,dy]of dirs){
   if(flooded.length>=18)break;
   const nx=cur.x+dx,ny=cur.y+dy;
   if(!inBounds(nx,ny))continue;
   const k=key(nx,ny);
   if(seen.has(k))continue;
   const ch=tileAt(state,nx,ny);
   if(!passable.has(ch))continue;
   const ne=elevAt(state,nx,ny);
   if(ne>cur.elev)continue;
   seen.add(k);
   flooded.push({x:nx,y:ny});
   state.flooded.add(k);
   frontier.push({x:nx,y:ny,elev:ne,dist:cur.dist+1});
  }
 }
 const floodedKeys=new Set(flooded.map(t=>key(t.x,t.y)));
 const caught=(state.units||[]).filter(unit=>unit.alive&&unit.side==='foe'&&occupiedTiles(unit).some(t=>floodedKeys.has(key(t.x,t.y))));
 caught.sort((a,b)=>(Math.abs(b.x-gx)+Math.abs(b.y-gy))-(Math.abs(a.x-gx)+Math.abs(a.y-gy)));
 const pushedIds=[];
 for(const foe of caught){
  const st=statusesOf(foe);
  st.soaked=Math.max(st.soaked||0,2);
  const dx=foe.x-gx,dy=foe.y-gy;
  const pushed=applyPush(state,foe,dx===0&&dy===0?0:dx,dx===0&&dy===0?1:dy,1);
  floaters.push(...pushed.floaters);
  floaters.push({x:foe.x,y:foe.y,text:'SOAKED!',color:'#19b8c9',big:false});
  if(pushed.moved>0)pushedIds.push(foe.id);
 }
 logLine(state,'Sluice opened — '+flooded.length+' tiles flooded, '+pushedIds.length+' foes shoved');
 return{flooded,pushedIds,floaters,surgeGain:pushedIds.length};
}
export function tickStatuses(state,unit){
 const floaters=[];
 if(!unit.alive)return floaters;
 const st=statusesOf(unit);
 let bite=0;
 if(st.poison>0)bite+=2;
 if(st.bleed>0)bite+=2;
 if(bite>0){
  unit.hp-=bite;
  floaters.push({x:unit.x,y:unit.y,text:'-'+bite,color:'#b45ee0',big:false});
  if(unit.hp<=0){
   unit.hp=0;unit.alive=false;
   floaters.push({x:unit.x,y:unit.y,text:'KO!',color:'#ff5a3c',big:true});
  }
 }
 if(unit.alive&&unit.side==='hero'){
  const inFlood=occupiedTiles(unit).some(t=>(state.flooded&&typeof state.flooded.has==='function'&&state.flooded.has(key(t.x,t.y)))||tileAt(state,t.x,t.y)==='F');
  if(inFlood&&unit.hp<unit.maxHp){
   const healed=Math.min(3,unit.maxHp-unit.hp);
   unit.hp+=healed;
   floaters.push({x:unit.x,y:unit.y,text:'+'+healed,color:'#5ee06e',big:false});
  }
 }
 if(st.stun>0)floaters.push({x:unit.x,y:unit.y,text:'STUNNED',color:'#ffd94d',big:false});
 for(const name of Object.keys(st))if(st[name]>0)st[name]-=1;
 return floaters;
}
export{COLS,ROWS};
