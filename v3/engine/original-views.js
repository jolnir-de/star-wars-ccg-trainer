'use strict';
// These helpers never expose the physical inventory through the player view.
const OriginalPhysicalInventory=(()=>{
 const sides=['Light','Dark'],arrays=['weapons','attachments','support','salt','cloudCityStored','originalStack','originalJarJar','originalCombatCards','corCreditsCards','corClearanceCards','originalRepStack'];
 const cardLike=c=>!!c&&typeof c.id==='string'&&typeof c.name==='string'&&typeof c.type==='string';
 function collect(position){
  const entries=[],expanded=new WeakSet(),onBoard=new WeakSet(),onBoardIds=new Set();
  const add=(c,side,zone,path)=>{if(!cardLike(c))return;entries.push({card:c,side:c.owner??c.side??side,zone,path,instanceId:c.instanceId??null});if(expanded.has(c))return;expanded.add(c);for(const key of arrays)for(const [i,t]of (Array.isArray(c[key])?c[key]:[]).entries())add(t?.card&&!cardLike(t)?t.card:t,side,zone,path+'.'+key+'['+i+']');for(const [i,o]of (c.occupants??[]).entries())add(o.card,side,zone,path+'.occupants['+i+'].card');for(const key of ['escortedCaptive','corStoredSenator','corWattoPending'])add(c[key],side,zone,path+'.'+key);for(const [i,t]of (c.additionalCaptives??[]).entries())add(t,side,zone,path+'.additionalCaptives['+i+']');};
  if(!position)return {entries,total:0,bySide:{Light:0,Dark:0},duplicates:[],missingInstanceIds:[],ids:[]};
  const markBoard=c=>{if(!cardLike(c)||onBoard.has(c))return;onBoard.add(c);if(c.instanceId)onBoardIds.add(c.instanceId);for(const t of [...c.weapons??[],...c.attachments??[],...(c.occupants??[]).map(o=>o.card),c.escortedCaptive,...c.additionalCaptives??[]])markBoard(t);};
  for(const side of sides){const dark=side==='Dark',prefix=dark?'bot':'',board=position[dark?'dark':'light']??[];for(const [slot,row]of board.entries())for(const [i,c]of row.entries()){add(c,side,'board',(dark?'dark':'light')+'['+slot+']['+i+']');markBoard(c);}for(const pile of ['hand','deck','force','used','lost']){const key=prefix?prefix+pile[0].toUpperCase()+pile.slice(1):pile;for(const [i,c]of (position[key]??[]).entries())add(c,side,pile,key+'['+i+']');}}
  for(const [i,c]of (position.locations??[]).entries())add(c,c?.side,'locations','locations['+i+']');
  for(const [slot,cards]of Object.entries(position.convertedLocations??{}))for(const [i,c]of cards.entries())add(c,c?.side,'convertedLocations','convertedLocations['+slot+']['+i+']');
  const effect=(e,path)=>{if(!e)return;const c=e.card,side=c?.owner??c?.side??e.target;if(!onBoard.has(c)&&!(c?.instanceId&&onBoardIds.has(c.instanceId)))add(c,side,'effects',path+'.card');for(const key of ['support','weapons','devices','stored'])if(e[key]!==c?.[key])for(const [i,t]of (Array.isArray(e[key])?e[key]:[]).entries()){const physical=t?.card&&!cardLike(t)?t.card:t;if(physical?.instanceId&&(c?.[key]??[]).some(a=>a.instanceId===physical.instanceId))continue;add(physical,side,'support',path+'.'+key+'['+i+']');}};
  for(const [i,e]of (position.tableEffects??[]).entries())effect(e,'tableEffects['+i+']');
  for(const [slot,records]of Object.entries(position.locationEffects??{}))for(const [i,e]of records.entries())effect(e,'locationEffects['+slot+']['+i+']');
  for(const [i,e]of (position.lostPileEffects??[]).entries())effect(e,'lostPileEffects['+i+']');
  for(const [slot,cards]of Object.entries(position.locationWeapons??{}))for(const [i,c]of cards.entries())add(c,c.side,'locationWeapons','locationWeapons['+slot+']['+i+']');
  for(const [i,e]of (position.buriedMines??[]).entries())add(e.card??e,e.side,'buriedMines','buriedMines['+i+']');
  for(const [i,e]of (position.capturedShips??[]).entries())if(!onBoard.has(e.ship)&&!onBoardIds.has(e.ship?.instanceId))add(e.ship,e.side,'capturedShips','capturedShips['+i+'].ship');
  for(const [i,e]of (position.pendingCustody??[]).entries())add(e.card,e.side,'pendingCustody','pendingCustody['+i+'].card');
  for(const side of sides){const o=position.se?.objectives?.[side];if(o){add(o.card,side,'objectives','se.objectives.'+side+'.card');for(const [i,c]of (o.originalRepStack??[]).entries())add(c,side,'representatives','se.objectives.'+side+'.originalRepStack['+i+']');for(const [i,p]of (o.probes??[]).entries())add(p.card,p.side,'probes','se.objectives.'+side+'.probes['+i+'].card');}for(const [i,c]of (position.originalExternalBySide?.[side]??[]).entries())add(c,side,'external','originalExternalBySide.'+side+'['+i+']');for(const [i,c]of (position.originalShieldStackBySide?.[side]??[]).entries())add(c,side,'shieldStack','originalShieldStackBySide.'+side+'['+i+']');for(const [i,c]of (position.cloudCitySabacc?.hands?.[side]??[]).entries())add(c,side,'sabacc','cloudCitySabacc.hands.'+side+'['+i+']');}
  const race=position.originalPodrace;for(const [i,p]of (race?.pods??[]).entries()){add(p.card,p.side,'podracer','originalPodrace.pods['+i+'].card');for(const [j,d]of (p.stack??[]).entries())add(d.card,p.side,'raceDestiny','originalPodrace.pods['+i+'].stack['+j+'].card');}for(const side of sides)for(const [i,d]of (race?.generic?.[side]??[]).entries())add(d.card,side,'raceDestiny','originalPodrace.generic.'+side+'['+i+'].card');
  for(const [i,c]of (position.outOfPlay??[]).entries())add(c,c?.side,'outOfPlay','outOfPlay['+i+']');
  // A response or reveal holds a card only when no persistent physical zone holds it.
  const fallback=(c,side,path)=>{if(!cardLike(c)||!c.instanceId||entries.some(e=>e.instanceId===c.instanceId))return;add(c,side,'unresolved',path);};
  const frames=[...(position.game?.responses??[]),...(position.hothResolvingInterrupts??[]),...(position.resolvingInterrupts??[])],unresolvedIds=new Set(),primary=(c,side,path)=>{if(!cardLike(c)||!c.instanceId||unresolvedIds.has(c.instanceId))return;unresolvedIds.add(c.instanceId);add(c,side,'unresolved',path);};for(const [i,f]of frames.entries()){if(f.kind==='interrupt'&&f.card?.type==='Interrupt'&&!f.cloudCityScanLost)primary(f.card,f.side,'responses['+i+'].card');else fallback(f.card,f.side,'responses['+i+'].card');fallback(f.pilot,f.side,'responses['+i+'].pilot');if(f.kind==='destiny'&&!f.draw?.originalR3Held&&!f.draw?.substituted&&!f.draw?.cloudCityReplacement)primary(f.draw?.card,f.side,'responses['+i+'].draw.card');else fallback(f.draw?.card,f.side,'responses['+i+'].draw.card');}
  const pending=position.pendingCardView;fallback(pending?.card,pending?.side,'pendingCardView.card');fallback(pending?.interruptFrame?.card,pending?.side,'pendingCardView.interruptFrame.card');fallback(pending?.draw?.card,pending?.side,'pendingCardView.draw.card');for(const [i,c]of (pending?.shown??[]).entries())fallback(c,pending.side,'pendingCardView.shown['+i+']');
  for(const key of ['revealedCards','temporaryRevealedCards','originalRevealedCards','pendingRevealedCards'])for(const [i,c]of (position[key]??[]).entries())fallback(c?.card??c,c?.side,key+'['+i+']');
  const byId=new Map(),bySide={Light:0,Dark:0};for(const e of entries){if(e.side in bySide)bySide[e.side]++;if(e.instanceId){const a=byId.get(e.instanceId)??[];a.push(e.path);byId.set(e.instanceId,a);}}
  return {entries,total:entries.length,bySide,ids:entries.map(e=>e.instanceId).filter(Boolean).sort(),missingInstanceIds:entries.filter(e=>!e.instanceId).map(e=>({id:e.card.id,path:e.path})),duplicates:[...byId].filter(([,paths])=>paths.length>1).map(([instanceId,paths])=>({instanceId,paths}))};
 }
 function compare(position,expected){const actual=collect(position),ids=expected.map(c=>typeof c==='string'?c:c.instanceId),wanted=new Set(ids),found=new Set(actual.ids);return {...actual,missing:[...wanted].filter(id=>!found.has(id)),unexpected:[...found].filter(id=>!wanted.has(id))};}
 return Object.freeze({collect,compare});
})();

const OriginalViews=(()=>{
 const sides=['Light','Dark'],back=()=>({faceDown:true}),owner=(c,fallback)=>c?.owner??c?.side??fallback;
 const enabled=p=>!!p?.game&&(p.game.cardRulesVersion??0)>=40&&p.game.playFormat===(typeof PremiereData!=='undefined'?PremiereData.ORIGINAL_FORMAT:'premiere-a-new-hope-hoth-dagobah-cloud-city-jabbas-palace-special-edition-endor-death-star-ii-enhanced-original');
 function clone(value,viewer,inheritedOwner,allowFaceDown=false,seen=new WeakMap()){
  if(value===null||typeof value!=='object')return typeof value==='function'?undefined:value;
  if(value.faceDown===true&&!allowFaceDown&&!(value.card&&value.side===viewer&&Number.isInteger(value.site)))return back();if(seen.has(value))return {reference:true};seen.set(value,true);const who=owner(value,inheritedOwner);
  if(Array.isArray(value)){const items=value.map(v=>clone(v,viewer,inheritedOwner,allowFaceDown,seen));seen.delete(value);return items;}const out={};
  for(const [key,v]of Object.entries(value)){
   if(typeof v==='function')continue;
   if(key==='corCreditsCards'){out[key]=(v??[]).map(back);continue;}
   if(key==='corWattoPending'){out[key]=who===viewer||value.corWattoRevealed?clone(v,viewer,who,true,seen):back();continue;}
   if(key==='originalCombatCards'){out[key]=(v??[]).map(c=>who===viewer?clone(c,viewer,who,true,seen):back());continue;}
   if(key==='originalRep'&&(v?.faceDown||v?.hidden)){out[key]=back();continue;}
   if(key==='originalRepStack'){out[key]=(v??[]).map(c=>clone(c,viewer,who,false,seen));continue;}
   out[key]=clone(v,viewer,who,allowFaceDown,seen);
  }seen.delete(value);return out;
 }
 function build(position,viewer){
  const result={shields:{},race:null,stacks:[],representatives:[]},seenSources=new WeakSet(),seenSourceIds=new Set(),stack=(source,side,label,cards,visibility='public')=>{if(!cards?.length)return;const src=clone(source,viewer,side),publicSource=src?.faceDown!==true;result.stacks.push({source:src,owner:side,label:publicSource?label:'Verdeckter Kartenstapel',count:cards.length,cards:cards.map(c=>!publicSource||visibility==='hidden'||visibility==='owner'&&side!==viewer?back():clone(c,viewer,side,visibility==='owner'))});};
  const sourceCard=(c,side)=>{if(!c||seenSources.has(c)||c.instanceId&&seenSourceIds.has(c.instanceId))return;seenSources.add(c);if(c.instanceId)seenSourceIds.add(c.instanceId);const who=owner(c,side);stack(c,who,'Kredite',c.corCreditsCards,'hidden');stack(c,who,'Senator',c.corStoredSenator?[c.corStoredSenator]:[]);stack(c,who,'Code Clearance',c.corClearanceCards);stack(c,who,'Watto-Karte',c.corWattoPending?[c.corWattoPending]:[],c.corWattoRevealed?'public':'owner');stack(c,who,'Lightsaber-Combat-Karten',c.originalCombatCards,'owner');stack(c,who,'Gestapelte Karten',c.originalStack);stack(c,who,'Jar Jar',c.originalJarJar);stack(c,who,'Unterstützung',c.support,['Light:1207','Dark:1315'].includes(c.id)?'hidden':'public');stack(c,who,'Geräte',c.attachments);stack(c,who,'Waffen',c.weapons);for(const t of [...c.attachments??[],...c.weapons??[],...(c.occupants??[]).map(o=>o.card),c.escortedCaptive,...c.additionalCaptives??[]])sourceCard(t,who);};
  const effect=e=>{if(!e?.card)return;const who=owner(e.card,e.target);sourceCard(e.card,who);if(e.support!==e.card.support)stack(e.card,who,'Unterstützung',e.support,['Light:1207','Dark:1315'].includes(e.card.id)?'hidden':'public');if(e.weapons!==e.card.weapons)stack(e.card,who,'Waffen im Lager',e.weapons);};
  for(const side of sides){const cards=position.originalShieldStackBySide?.[side]??[];result.shields[side]={count:cards.length,plays:position.originalR3ShieldPlays?.[side]??0,limit:3,cards:cards.map(c=>side===viewer?clone(c,viewer,side,true):back())};for(const row of position[side==='Light'?'light':'dark']??[])for(const c of row)sourceCard(c,side);const o=position.se?.objectives?.[side];if(o){sourceCard(o.card,side);stack(o.card,side,'Repräsentanten',o.originalRepStack);if(o.originalRep)result.representatives.push({owner:side,source:clone(o.card,viewer,side),representative:o.originalRep.faceDown||o.originalRep.hidden?back():clone(o.originalRep,viewer,side)});}}
  for(const e of position.tableEffects??[])effect(e);for(const records of Object.values(position.locationEffects??{}))for(const e of records)effect(e);for(const e of position.lostPileEffects??[])effect(e);
  const r=position.originalPodrace;if(r){const bonus={'Dark:220':1,'Dark:795':1,'Dark:2195':3,'Dark:2493':2},total=p=>(p.stack??[]).reduce((n,d)=>n+(Number.isFinite(d.value)?d.value:0)+(bonus[p.card?.id]??0),0),draw=d=>({card:clone(d.card,viewer,d.card?.side),value:d.value}),pods=(r.pods??[]).map(p=>({card:clone(p.card,viewer,p.side),side:p.side,damaged:!!p.damaged,total:total(p),stack:(p.stack??[]).map(draw)})),generic=Object.fromEntries(sides.map(side=>[side,(r.generic?.[side]??[]).map(draw)])),totals=Object.fromEntries(sides.map(side=>[side,Math.max(0,...(r.pods??[]).filter(p=>p.side===side).map(total),...(r.pods??[]).some(p=>p.side===side)?[]:[total({stack:r.generic?.[side]??[]})]) ]));result.race={started:!!r.started,finished:!!r.finished,resolving:!!r.resolving,winner:r.winner??null,pods,generic,totals};}
  return result;
 }
 return Object.freeze({enabled,clone,build});
})();
if(typeof PremiereGame!=='undefined'){
 const originalPublicViewBase=PremiereGame.playerView;
 PremiereGame.playerView=function(position,viewer){const view=originalPublicViewBase(position,viewer);if(!view||!OriginalViews.enabled(position))return view;const safe=OriginalViews.clone(view,viewer);safe.original=OriginalViews.build(position,viewer);return safe;};
}
if(typeof module!=='undefined')module.exports={OriginalViews,OriginalPhysicalInventory};
