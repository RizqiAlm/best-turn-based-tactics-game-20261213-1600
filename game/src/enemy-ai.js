// enemy-ai.js — foe decisions; honest intent, dry high ground preferred over flooded sluice paths.
import{key,tileAt,elevAt,moveRange,unitDistance,inAttackRange,occupiedTiles,isFlying,isCatfish,manhattan}from'./battle-grid.js';
function behaviorOf(foe){
 if(foe.behavior)return foe.behavior;
 const kind=String(foe.kind||'').toLowerCase();
 if(kind.includes('snail')||kind.includes('monkey'))return'shrine';
 if(kind.includes('locust')||kind.includes('kite')||kind.includes('hawk')||kind.includes('eagle'))return'fly';
 if(kind.includes('catfish')||kind.includes('frog')||kind.includes('crab'))return'swim';
 if(kind.includes('rat')||kind.includes('boar')||kind.includes('tusker')||kind.includes('stink'))return'weak';
 return'chase';
}
function livingHeroes(state){return(state.units||[]).filter(u=>u.alive&&u.side==='hero');}
function shrineTile(state){
 for(let y=0;y<(state.terrain||[]).length;y++){
  const row=state.terrain[y]||'';
  const x=row.indexOf('H');
  if(x>=0)return{x,y};
 }
 return null;
}
function nearWater(state,unit){
 for(const t of occupiedTiles(unit)){
  const spots=[t,{x:t.x+1,y:t.y},{x:t.x-1,y:t.y},{x:t.x,y:t.y+1},{x:t.x,y:t.y-1}];
  for(const s of spots){
   const ch=tileAt(state,s.x,s.y);
   if(ch==='C'||ch==='F'||ch==='W')return true;
   if(state.flooded&&typeof state.flooded.has==='function'&&state.flooded.has(key(s.x,s.y)))return true;
  }
 }
 return false;
}
function nearest(foe,heroes){
 let best=null;
 for(const hero of heroes){
  const d=unitDistance(foe,hero);
  if(!best||d<best.d||(d===best.d&&hero.hp<best.hero.hp))best={hero,d};
 }
 return best?best.hero:null;
}
function weakest(heroes){
 let best=null;
 for(const hero of heroes)if(!best||hero.hp<best.hp||(hero.hp===best.hp&&hero.maxHp<best.maxHp))best=hero;
 return best;
}
export function chooseTarget(state,foe){
 const heroes=livingHeroes(state);
 if(heroes.length===0)return null;
 const behavior=behaviorOf(foe);
 const rangeMax=(foe.range&&foe.range[1])||1;
 const reach=(foe.move||0)+rangeMax;
 if(behavior==='weak'){
  const inReach=heroes.filter(h=>unitDistance(foe,h)<=reach);
  return inReach.length?weakest(inReach):nearest(foe,heroes);
 }
 if(behavior==='fly')return weakest(heroes);
 if(behavior==='swim'){
  const wet=heroes.filter(h=>nearWater(state,h));
  return wet.length?nearest(foe,wet):nearest(foe,heroes);
 }
 if(behavior==='shrine'){
  const shrine=shrineTile(state);
  if(shrine){
   const guards=heroes.filter(h=>occupiedTiles(h).some(t=>manhattan(t,shrine)<=1)&&unitDistance(foe,h)<=reach);
   if(guards.length)return nearest(foe,guards);
   return null;
  }
  return nearest(foe,heroes);
 }
 return nearest(foe,heroes);
}
function midDmg(foe){
 const dmg=foe.dmg||[0,0];
 return Math.round((dmg[0]+dmg[1])/2);
}
export function foeIntent(state,foe){
 const dmg=midDmg(foe);
 if(!foe.alive)return{icon:'💨',label:'',dmg:0,targetId:null};
 if(foe.statuses&&foe.statuses.stun>0)return{icon:'💨',label:'Stunned',dmg:0,targetId:null};
 const behavior=behaviorOf(foe);
 const target=chooseTarget(state,foe);
 if(!target){
  if(behavior==='shrine'&&shrineTile(state))return{icon:'🌾',label:'→ Shrine',dmg,targetId:null};
  return{icon:'💨',label:'',dmg:0,targetId:null};
 }
 const rangeMax=(foe.range&&foe.range[1])||1;
 const canStrike=inAttackRange(state,foe,target,null);
 let icon=rangeMax>1?'🎯':'⚔';
 if(!canStrike&&behavior==='fly')icon='💨';
 const name=target.name||target.kind||'hero';
 return{icon,label:(canStrike?'⚔ ':'→ ')+name,dmg,targetId:target.id};
}
function isFloodedTile(state,x,y){
 return tileAt(state,x,y)==='F'||(state.flooded&&typeof state.flooded.has==='function'&&state.flooded.has(key(x,y)));
}
function scoreTile(state,foe,tile,target,shrine){
 const flying=isFlying(foe);
 const probe={...foe,x:tile.x,y:tile.y};
 let score=0;
 if(target){
  const dist=unitDistance(probe,target);
  if(inAttackRange(state,probe,target,null)){
   score+=1000;
   if(foe.range&&foe.range[1]>1)score+=dist*2;
  }
  score-=dist*18;
 }else if(shrine){
  const dist=Math.min(...occupiedTiles(probe).map(t=>manhattan(t,shrine)));
  score-=dist*18;
  if(dist===1)score+=1000;
 }
 if(!flying){
  score+=elevAt(state,tile.x,tile.y)*6;
  const ch=tileAt(state,tile.x,tile.y);
  if(ch==='T')score+=10;
  if(ch==='P')score+=3;
  if(ch==='M')score-=4;
  if(ch==='C'||ch==='W')score+=isCatfish(foe)?12:-80;
  if(isFloodedTile(state,tile.x,tile.y)){
   score+=behaviorOf(foe)==='swim'||isCatfish(foe)?10:-55;
  }else if(behaviorOf(foe)!=='swim'&&!isCatfish(foe)){
   const bank=[[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dy])=>tileAt(state,tile.x+dx,tile.y+dy)==='C');
   if(bank)score-=8;
  }
  if(behaviorOf(foe)==='swim'&&nearWater(state,probe))score+=12;
 }
 const tank=foe.size===2||String(foe.kind||'').toLowerCase().includes('boar');
 let neighbours=0;
 for(const hero of livingHeroes(state))if(unitDistance(probe,hero)===1)neighbours+=1;
 if(neighbours>1)score-=(neighbours-1)*(tank?2:7);
 score-=tile.cost*1.5;
 if(tile.x===foe.x&&tile.y===foe.y)score+=4;
 return score;
}
export function planFoeTurn(state,foe){
 const idle={path:[],targetId:null,ability:null};
 if(!foe.alive)return idle;
 if(foe.statuses&&foe.statuses.stun>0)return idle;
 const behavior=behaviorOf(foe);
 const target=chooseTarget(state,foe);
 const shrine=behavior==='shrine'?shrineTile(state):null;
 if(!target&&!shrine)return idle;
 if(target&&inAttackRange(state,foe,target,null))return{path:[],targetId:target.id,ability:null};
 if(!target&&shrine){
  const dist=Math.min(...occupiedTiles(foe).map(t=>manhattan(t,shrine)));
  if(dist===1)return idle;
 }
 const options=[...moveRange(state,foe).values()];
 let best=null;
 for(const tile of options){
  const score=scoreTile(state,foe,tile,target,shrine);
  if(!best||score>best.score||(score===best.score&&(tile.cost<best.tile.cost||(tile.cost===best.tile.cost&&(tile.y<best.tile.y||(tile.y===best.tile.y&&tile.x<best.tile.x))))))best={tile,score};
 }
 if(!best)return{path:[],targetId:target?target.id:null,ability:null};
 const path=best.tile.path.slice(1);
 return{path,targetId:target?target.id:null,ability:null};
}
export function avoidFloodPath(state,foe,path){
 if(isFlying(foe)||isCatfish(foe))return true;
 return(path||[]).every(t=>!isFloodedTile(state,t.x,t.y));
}
