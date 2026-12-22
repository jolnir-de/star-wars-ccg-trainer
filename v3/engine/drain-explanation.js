/* Arithmetic provenance for V3. References are public scalars, never card objects. */
const V3DrainTrace=(()=>{
 const ref=card=>card?{id:card.jpRuleOriginalId??card.id,name:card.name,...(card.jpRuleOriginalId&&card.jpMindscan?.target?{copiedFrom:{id:card.jpMindscan.target.id,name:card.jpMindscan.target.name}}:{}),uid:card.instanceId,owner:card.controller??card.owner??card.side}:null;
 const term=(kind,amount,card,label,site,extra={})=>({kind,amount,source:ref(card),label,sourceSite:site,...extra});
 const active=row=>!row.status||row.status==='applied';
 const sum=rows=>rows.filter(active).reduce((n,row)=>n+row.amount,0);
 const append=(plan,rows)=>({...plan,trace:[...(plan.trace??[]),...rows]});
 function base(value,card,side,site,details=[]){return {base:value,modifier:0,optional:0,weapons:[],trace:[term('base',value,card,'Grundwert: wirksame Force-Icons von '+(side==='Light'?'Dark':'Light')+' Side',site,{details})]};}
 function modify(plan,rows){return {...append(plan,rows),modifier:plan.modifier+sum(rows)};}
 function optional(plan,rows,weapons){return {...append(plan,rows),optional:plan.optional+sum(rows),weapons:plan.weapons.concat(weapons)};}
 function cost(plan,rows){return {...append(plan,rows),cost:(plan.cost??0)+sum(rows)};}
 const key=row=>[row.kind,row.source?.uid??row.source?.id,row.sourceSite,row.label,row.amount].join('|');
 const original=()=>typeof currentGame==='function'&&typeof PremiereData!=='undefined'&&(currentGame()?.cardRulesVersion??0)>=40&&currentGame()?.playFormat===PremiereData.ORIGINAL_FORMAT;
 const sourceKey=row=>row.optionalKey??[row.source?.uid??row.source?.id,row.sourceSite,row.label].join('|');
 function optionalSources(plan){
  if(!(plan?.optional>0))return [];
  return (plan.trace??[]).filter(row=>row.kind==='optional'&&active(row)&&Number.isInteger(row.amount)&&row.amount>0).map((row,index)=>{
   const entry=plan.weapons.find(e=>e.weapon?.instanceId===row.source?.uid)??plan.weapons[index];
   return {key:sourceKey(row),amount:row.amount,lossCost:row.selfLossCost??0,source:row.source,label:row.label,sourceSite:row.sourceSite,
    hostUid:entry?.host?.instanceId??null,weaponUid:entry?.weapon?.instanceId??null,
    exclusiveGroup:entry?.weapon&&entry.host&&typeof PremiereUnits!=='undefined'&&!PremiereUnits.usesMultipleWeapons(entry.host)?entry.host.instanceId:null};
  });
 }
 function selection(plan,keys){
  if(!Array.isArray(keys)||keys.some(k=>typeof k!=='string')||new Set(keys).size!==keys.length)return null;
  const parts=optionalSources(plan),selected=parts.filter(p=>keys.includes(p.key));if(selected.length!==keys.length)return null;
  const groups=selected.map(p=>p.exclusiveGroup).filter(Boolean);if(new Set(groups).size!==groups.length)return null;
  const bonus=selected.reduce((n,p)=>n+p.amount,0);if(bonus>plan.optional)return null;
  return {sourceKeys:selected.map(p=>p.key),sources:selected,bonus,lossCost:selected.reduce((n,p)=>n+p.lossCost,0)};
 }
 function choices(plan){
  const groups=new Map();for(const part of optionalSources(plan)){const group=part.exclusiveGroup??part.key;if(!groups.has(group))groups.set(group,[]);groups.get(group).push(part);}
  let sums=new Map([[0,{sourceKeys:[],bonus:0,lossCost:0}]]);
  for(const parts of groups.values()){
   const next=new Map(sums);for(const previous of sums.values())for(const part of parts){const bonus=previous.bonus+part.amount,lossCost=previous.lossCost+part.lossCost;if(bonus>plan.optional)continue;const old=next.get(bonus);if(!old||lossCost<old.lossCost)next.set(bonus,{sourceKeys:[...previous.sourceKeys,part.key],bonus,lossCost});}sums=next;
  }
  return [...sums.values()].sort((a,b)=>a.bonus-b.bonus).map(p=>selection(plan,p.sourceKeys));
 }
 function replace(plan,rows,by){
  const remaining=rows.slice(),trace=(plan.trace??[]).map(row=>{
   if(!['modifier','optional'].includes(row.kind))return row;
   const index=remaining.findIndex(next=>key(next)===key(row));
   if(index>=0){remaining.splice(index,1);const {status,suppressedBy,...rest}=row;return rest;}
   return {...row,status:'canceled',suppressedBy:by.map(ref)};
  });
  if(original()){
   const optionalRows=rows.filter(row=>row.kind==='optional'),kept=new Set(optionalRows.map(sourceKey)),old=(plan.trace??[]).filter(row=>row.kind==='optional'&&active(row));
   return {...plan,modifier:sum(rows.filter(row=>row.kind!=='optional')),optional:sum(optionalRows),weapons:plan.weapons.filter((entry,index)=>kept.has(sourceKey(old.find(row=>row.source?.uid===entry.weapon?.instanceId)??old[index]??{}))),trace:trace.concat(remaining)};
  }
  return {...plan,modifier:sum(rows),optional:0,weapons:[],trace:trace.concat(remaining)};
 }
 function rebase(plan,value,details){return {...plan,base:value,trace:(plan.trace??[]).map(row=>row.kind==='base'?{...row,amount:value,details:details??row.details}:row)};}
 function snapshot(plan,bonus=0,keys){
  if(Array.isArray(keys)){
   const chosen=selection(plan,keys)??{sources:[],bonus:0,lossCost:0},selected=new Set(chosen.sources.map(p=>p.key));
   const rows=(plan.trace??[]).map(row=>row.kind==='optional'?{...row,selectionKey:sourceKey(row),chosen:active(row)&&selected.has(sourceKey(row))?row.amount:0,status:active(row)?selected.has(sourceKey(row))?'applied':'unused':row.status}:{...row});
   const raw=plan.base+plan.modifier+chosen.bonus,total=Math.max(0,raw);if(raw<0)rows.push(term('floor',-raw,null,'Force Drain kann nicht negativ sein'));
   for(const source of chosen.sources)if(source.lossCost)rows.push({kind:'selfLossCost',amount:source.lossCost,source:source.source,label:'Vor dem Drain '+source.lossCost+' Force verlieren (nicht modifizierbar)',sourceSite:source.sourceSite,selectionKey:source.key});
   return {base:plan.base,modifier:plan.modifier,bonus:chosen.bonus,total,cost:plan.cost??0,lossCost:chosen.lossCost,selectedSources:chosen.sources.map(p=>({...p})),rows};
  }
  let left=Math.min(bonus,plan.optional);const rows=(plan.trace??[]).map(row=>{
   if(row.kind!=='optional'||!active(row))return {...row};
   const chosen=Math.min(left,row.amount);left-=chosen;return {...row,chosen,status:chosen?'applied':'unused'};
  });
  const raw=plan.base+plan.modifier+Math.min(bonus,plan.optional),total=Math.max(0,raw);
  if(raw<0)rows.push(term('floor',-raw,null,'Force Drain kann nicht negativ sein'));
  return {base:plan.base,modifier:plan.modifier,bonus:Math.min(bonus,plan.optional),total,cost:plan.cost??0,rows};
 }
 return {ref,term,active,sum,append,base,modify,optional,cost,replace,rebase,snapshot,sourceKey,optionalSources,selection,choices};
})();
if(typeof module!=='undefined')module.exports=V3DrainTrace;
else globalThis.V3DrainTrace=V3DrainTrace;

function drainSuppressionSources(side){
 const cards=[];
 if(typeof dagobahEnabled==='function'&&dagobahEnabled()&&dagoCompleted(side,1))for(const entry of dagoJediCards())if(entry.side===side)cards.push(...(entry.card.attachments??[]).filter(card=>card.dagobahJediTest===1&&!PremiereUnits.textSuppressed(card)));
 if(typeof cloudCityEnabled==='function'&&cloudCityEnabled()&&ccDecree(side))cards.push(...ccEffects('Dark:1268',side).map(effect=>effect.card));
 return cards;
}
function drainRuleTerms(side,site,event='forceDrain'){
 return PremiereLocations.ruleEntriesAt(state,site,side,event).map(({rule,card,slot,via})=>V3DrainTrace.term('modifier',rule.amount,card,'Standort-Spieltext',slot,{via:V3DrainTrace.ref(via)}));
}

// Records are deterministic public summaries, not a second rules engine.
function currentDrainExplanation(side,site){return state?.drainExplanations?.findLast(item=>item.turn===state.game.timing.turn&&item.side===side&&item.site===site&&item.status==='announced');}
function announceDrainExplanation(side,site,plan,bonus,selection){
 const history=state.drainExplanations??=[],turn=state.game.timing.turn;
 const item={id:turn+':'+side+':'+site+':'+history.length,turn,side,site,location:V3DrainTrace.ref(state.locations[site]),status:'announced',announced:V3DrainTrace.snapshot(plan,bonus,selection),paid:0};
 history.push(item);if(history.length>12)history.splice(0,history.length-12);return item;
}
function resolvedDrainExplanation(side,site,plan,bonus,selection){
 const item=currentDrainExplanation(side,site);if(!item)return null;
 item.status='resolved';item.resolved=V3DrainTrace.snapshot(plan,bonus,selection);
 item.resolved.cost=item.announced.cost;item.resolved.rows.push(...item.announced.rows.filter(row=>row.kind==='cost'));
 if(Array.isArray(selection)){
  item.resolved.lossCost=item.selfCostPaid??0;item.resolved.rows=item.resolved.rows.filter(row=>row.kind!=='selfLossCost').concat(item.announced.rows.filter(row=>row.kind==='selfLossCost').map(row=>({...row,paid:item.selfCostPaid??0})));
  for(const row of item.announced.rows.filter(row=>row.kind==='optional'&&row.chosen))if(!item.resolved.rows.some(live=>live.kind==='optional'&&live.selectionKey===row.selectionKey))item.resolved.rows.push({...row,chosen:0,status:'canceled',label:row.label+' (gewählte Quelle nicht mehr anwendbar)'});
 }
 log('Drain-Berechnung: '+drainExplanationText(item.resolved)+'.');return item;
}
function drainExplanationText(snapshot){
 const sign=n=>(n>=0?'+':'')+n;
 const sources=snapshot.rows.filter(row=>V3DrainTrace.active(row)&&row.kind!=='base'&&row.kind!=='cost'&&row.kind!=='selfLossCost'&&(row.kind!=='optional'||row.chosen)).map(row=>sign(row.chosen??row.amount)+' '+(row.source?.name??row.label));
 return 'Grundwert '+snapshot.base+(sources.length?' '+sources.join(' '):'')+' = '+snapshot.total+' Force';
}
function recordDrainLoss(terms,payer,input,amount,loss){
 const item=state.drainExplanations?.findLast(item=>item.status==='resolved'&&item.site===terms.locationIndex&&item.side===PremiereGame.otherSide(payer));
 if(!item)return;
 terms.drainExplanationId=item.id;
 const rows=terms.drainLimits??[];
 if(amount!==input)rows.push({...V3DrainTrace.term('loss',amount-input,null,'We’re Doomed: halbierter Verlust'),source:state.doomedSource??null});
 if(loss!==amount)rows.push(V3DrainTrace.term('loss',loss-amount,null,'Auf vorhandene Hand und Life Force begrenzt'));
 item.loss={amount:loss,rows,from:terms.from??'choice',fromSource:terms.fromSource};item.status=loss?'paying':'complete';
 log('Force-Verlust: '+item.resolved.total+(rows.length?' '+rows.map(row=>(row.amount>=0?'+':'')+row.amount+' '+(row.source?.name??row.label)).join(' '):'')+' = '+loss+' Force. Ausführungskosten: '+item.resolved.cost+' Force.');
}
let drainActionSource=null,drainResolvingSource=null;
function withDrainAction(action,run){const previous=drainActionSource,resolving=drainResolvingSource;drainActionSource=action.card??null;drainResolvingSource=null;try{return run();}finally{drainActionSource=previous;drainResolvingSource=resolving;}}
if(typeof PremiereGame!=='undefined'){
 const pass=PremiereGame.passResponse,cancel=PremiereGame.cancelResponse;
 PremiereGame.passResponse=function(game,side){const result=pass(game,side);if(result&&result!==true)drainResolvingSource=result.card??null;return result;};
 PremiereGame.cancelResponse=function(game,frame){const result=cancel(game,frame);if(result&&frame.kind==='drain'){
  const item=currentDrainExplanation(frame.side,frame.site);if(item){item.status='canceled';item.canceledBy=V3DrainTrace.ref(drainResolvingSource??drainActionSource);log('Force Drain aufgehoben'+(item.canceledBy?' durch '+item.canceledBy.name:'')+'; kein Force-Verlust.');}
 }return result;};
}
