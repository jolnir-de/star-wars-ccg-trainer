// V3 arithmetic provenance. Collection is opt-in and never changes numeric results.
const V3CombatTrace=(()=>{
 let frame=null;
 const drainRef=typeof V3DrainTrace==='undefined'?require('./drain-explanation.js').ref:V3DrainTrace.ref;
 const ref=card=>card?.uid?card:drainRef(card);
 function term(channel,value,source,label,site,extra={}){
  if(frame?.channel===channel)frame.rows.push({kind:'term',value,source:ref(source),label,site,...extra});
  return value;
 }
 function reset(channel,value,source,label,site){
  if(frame?.channel===channel){for(const row of frame.rows)if(!row.canceled)row.canceled=true;term(channel,value,source,label,site);}
  return value;
 }
 const sum=rows=>rows.filter(row=>!row.canceled).reduce((n,row)=>n+(Number.isFinite(row.value)?row.value:0),0);
 function group(channel,label,source,run,field){
  if(!frame){const result=run();return field?result[field]:result;}
  const parent=frame,entry={kind:'group',channel,label,source:ref(source),rows:[]};frame=entry;
  try{
   const result=run();entry.value=field?result[field]:result;
   if(Number.isFinite(entry.value)&&Math.abs(entry.value-sum(entry.rows))>1e-8)entry.rows.push({kind:'gap',value:entry.value-sum(entry.rows),source:null,label:'Weitere Änderung aus dem Regelpfad'});
   parent.rows.push(entry);return field?result[field]:result;
  }finally{frame=parent;}
 }
 function capture(run){
  const previous=frame,root={channel:'root',rows:[]};frame=root;
  try{return {totals:run(),rows:root.rows};}finally{frame=previous;}
 }
 function fixed(channel,printed,value,source,label){term(channel,printed,source,'Grundwert');term(channel,value-(printed??0),source,label);return value;}
 function receipts(channel,field,side,value,session=battleSession){
  if(frame?.channel!==channel)return value;
  const entries=(session?.v3PowerSources??[]).filter(row=>row.field===field&&row.side===side);
  for(const row of entries)term(channel,row.amount,row.source,row.label);
  const rest=value-entries.reduce((n,row)=>n+row.amount,0);if(rest)term(channel,rest,null,'Kampfmodifikator / Lernübung');return value;
 }
 function record(session,field,side,amount,card,label){if(session)(session.v3PowerSources??=[]).push({field,side,amount,source:ref(card),label});}
 function replacePrinted(channel,card,printed,source,label){
  if(frame?.channel!==channel)return;const row=frame.rows.find(row=>row.label==='Grundwert Ability'&&row.source?.uid===card.instanceId);if(row){const change=row.value-printed;row.value=printed;term(channel,change,source,label);}
 }
 function suspend(run){const previous=frame;frame=null;try{return run();}finally{frame=previous;}}
 const active=()=>!!frame;
 return {term,reset,group,capture,fixed,sum,receipts,record,ref,active,replacePrinted,suspend};
})();
if(typeof module!=='undefined')module.exports=V3CombatTrace;
else globalThis.V3CombatTrace=V3CombatTrace;
// Only public catalog templates are consulted for an already-public rule flag.
function combatSource(id){
 if(String(id).startsWith('enh:weapon:'))id=id.slice('enh:weapon:'.length);
 const lists=[catalog,typeof aNewHopeCatalog==='undefined'?null:aNewHopeCatalog,typeof hothCatalog==='undefined'?null:hothCatalog,typeof dagobahCatalog==='undefined'?null:dagobahCatalog,typeof cloudCityCatalog==='undefined'?null:cloudCityCatalog,typeof jabbasPalaceCatalog==='undefined'?null:jabbasPalaceCatalog,typeof specialEditionCatalog==='undefined'?null:specialEditionCatalog,typeof endorCatalog==='undefined'?null:endorCatalog,typeof deathStarIICatalog==='undefined'?null:deathStarIICatalog,typeof enhancedCatalog==='undefined'?null:enhancedCatalog];
 if(!combatSource.lists||lists.some((list,i)=>list!==combatSource.lists[i])){combatSource.lists=lists;combatSource.cards=new Map(lists.flatMap(list=>list??[]).map(c=>[c.id,c]));}return combatSource.cards.get(id);
}
const combatTerm=(value,source,label='Karten-Spieltext',channel='modifierPower',site)=>V3CombatTrace.term(channel,value,source,label,site);
function explainCombatTotals(site,initiator){
 const participants=initiator&&battleSession?.site!==site?Object.fromEntries(PremiereGame.sides.map(side=>[side,battleParticipantsAt(side,site)])):undefined;
 const result=V3CombatTrace.capture(()=>battleTotals(site,initiator,participants));result.site=site;
 if(battleSession?.site===site){result.powerSources=(battleSession.v3PowerSources??[]).map(row=>({...row}));result.multiplierSources={...battleSession.v3PowerMultiplierSource};result.swapPower=!!battleSession.cloudCitySwapPower;result.swapPowerSource=battleSession.v3SwapPowerSource;}
 const attacker=initiator===undefined?(battleSession?.site===site?battleSession.initiator:null):initiator;
 if(attacker)result.draws=Object.fromEntries(PremiereGame.sides.map(side=>[side,battleDestinyDrawCount(side,site,result.totals[side.toLowerCase()+'Ability'],attacker)]));
 const units=new Set(result.rows.filter(row=>row.channel==='teamPower').flatMap(row=>row.rows.filter(row=>row.channel==='unitPower').map(row=>row.source?.uid)));
 const view=PremiereGame.playerView(state,playerSide()),visible=new Set();
 const visit=value=>{if(!value||typeof value!=='object')return;if(value.instanceId&&value.id)visible.add(value.instanceId);for(const field of ['occupants','attachments','weapons','cloudCityStored'])for(const child of value[field]??[])visit(child.card??child);};
 for(const side of PremiereGame.sides)for(const card of view.players[side].board[site]??[])visit(card);
 result.excluded=PremiereGame.sides.flatMap(side=>PremiereLocations.entries(state,side).filter(entry=>entry.slot===site&&visible.has(entry.card.instanceId)&&!units.has(entry.card.instanceId)).map(entry=>{
  const card=entry.card,reason=card.captured?'Gefangen':card.missing?'Vermisst':card.switchedOff?'Ausgeschaltet':card.undercover?'Undercover: kein normaler Einheitenbeitrag':entry.carriers.length?'Besatzung / mitgeführt: Beitrag wird beim Träger geprüft':excludedAtBattle(card,site)||participants&&!participants[side].includes(card)?'Für diesen Kampf nicht teilnahmeberechtigt':!PremiereUnits.active(card)?'Nicht einsatzbereit':['Weapon','Device','Effect','Creature'].includes(card.type)?'Wirkt über Träger oder Spieltext, keine eigene Kampf-Power':'Keine eigenständige Kampfteilnahme';
  return {side,card:V3CombatTrace.ref(card),reason};
 }));
 return result;
}
