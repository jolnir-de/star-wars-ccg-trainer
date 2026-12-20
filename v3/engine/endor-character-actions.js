'use strict';
// Quote and execute Reserve deployments through the normal deployment path.
// The source's allowance is consumed only after a real card was deployed.
function endorReserveDeployment(side,source,predicate,settings={},key='endorReserveDeploy',extraCost=0){
 if(seUsed(source,key)||forceBudget(side)<extraCost)return [];
 return jpDeployOptions(side,source,'deck',predicate,settings).filter(o=>(o.cost??0)+extraCost<=forceBudget(side)).map(o=>({...o,cost:(o.cost??0)+extraCost,seValue:3,resolve:actor=>{
  if(forceBudget(actor)<(o.cost??0)+extraCost)return false;
  const result=o.resolve(actor);if(result===false)return false;
  if(extraCost)spendForce(actor,extraCost);seMark(source,key);return true;
 }}));
}
endorProviders.push(side=>{
 const out=[],own=seOwn(side),enemy=PremiereGame.otherSide(side),active=state.activeSide===side,control=active&&state.phase===1&&!battleSession,deploy=active&&state.phase===2&&!battleSession;
 for(const e of endorActive(side)){
  const source=e.card,id=source.id,slot=e.slot;
  const search=(key,predicate,allowed)=>{if(allowed&&!seUsed(source,key)&&own.deck.some(predicate))out.push(sePayAction(source,key,[],'Reserve Deck durchsuchen und Karte auf die Hand nehmen',0,()=>{seSearch(side,source,'deck',predicate);return true;}));};
  if(id==='Light:1020')search('endorScoutSearch',c=>endorScout(c)&&cardAbility(c)<3,deploy);
  if(id==='Light:1895')search('endorNamedSearch',c=>seName(c,'Free Ride'),control);
  if(id==='Dark:540')search('endorNamedSearch',c=>seName(c,'Special Delivery'),control);
  if(deploy){
   if(id==='Light:407'&&endorSurface(slot))out.push(...endorReserveDeployment(side,source,c=>endorEwok(c)&&c.uniquenessLimit!==1,{site:slot}));
   if(id==='Light:396'&&endorSurface(slot))for(const target of ['Light:1610','Light:2835'])out.push(...endorReserveDeployment(side,source,c=>c.id===target,{site:slot,free:true},'endorChewieDeploy:'+target));
   if(id==='Dark:242')out.push(...endorReserveDeployment(side,source,endorBike,{site:slot}));
   if(id==='Light:536')out.push(...endorReserveDeployment(side,source,c=>c.type==='Device',{site:slot}));
   if(id==='Light:375'&&isSite(state.locations[slot]))out.push(...endorReserveDeployment(side,source,c=>HothRules.artillery(c)||seName(c,'Portable Fusion Generator'),{site:slot}));
   if(id==='Light:1695')out.push(...endorReserveDeployment(side,source,c=>c.type==='Character'&&c.subType==='Rebel'&&c.uniquenessLimit!==1));
  }
  if(id==='Dark:548'&&control&&!seUsed(source,'endorOberk'))for(const t of seUnits().filter(t=>t.side===enemy&&t.slot===slot&&t.card.type==='Character'&&t.card.missing))out.push(sePayAction(source,'endorOberk',[t.card.instanceId],t.card.name+' suchen und gefangen nehmen',0,()=>{
   const bonus=(source.weapons??[]).some(w=>/blaster/i.test(w.name))?2:0;
   drawDestinySeries(side,'endorOberk',1,bonus,draws=>{const total=draws.length?PremiereBattle.total(draws):null;if(total!==null&&total>cardAbility(t.card)){delete t.card.missing;captureCharacter(t.card,slot);}seRecord(source,'Oberk: Destiny '+total+' gegen Ability '+cardAbility(t.card)+'.');});return true;
  }));
 }
 return out;
});
