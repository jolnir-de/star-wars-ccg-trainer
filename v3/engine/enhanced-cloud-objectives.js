'use strict';
// Printed ECC objectives; AR 2023 Appendix B (All Too Easy is triggered on
// initiation), glossary supplement (reacts still cancel protected drains).
// https://res.starwarsccg.org/rules/SWCCG_2023_AdvancedRulebook.pdf
// https://res.starwarsccg.org/rules/swccgglossarysupplement.pdf
const enhCloudIds={mining:'Light:5817',deal:'Dark:6699'};
const enhCloudBase={setup:seSetupObjective,loss:beginForceLoss,immunity:battleImmunity,cost:craftDeployCost,crew:crewDeployCost,drain:forceDrainEffects,cancel:PremiereGame.cancelResponse,effects:seActiveEffects,announce:announceHothEffect,table:cancelTableEffect,location:cancelLocationEffect,total:hothBattleDestinyResult,interrupts:hothInterruptOptions};
const enhCloudObjective=(side,id,back)=>{const o=seObjective(side);return enhEnabled()&&o&&!o.outOfPlay&&o.card.id===id&&(back===undefined||o.flipped===back)?o:null;};
const enhBespin=c=>!!c&&sePlanet(c,'bespin');
const enhCity=c=>!!c&&isSite(c)&&CloudCityRules.city(c);
const enhAlien=c=>c?.type==='Character'&&String(c.subType).split('/').includes('Alien');
const enhImperial=c=>c?.type==='Character'&&String(c.subType).split('/').includes('Imperial');
const enhIndependent=c=>c?.type==='Starship'&&(c.cardIcons??[]).some(i=>/^Independent(?: \(starship\))?$/i.test(i));
function enhCloudStartingSite(side,source,done){
 const own=enhOwn(side),choices=own.deck.filter(c=>enhCity(c)&&(c.lightSideIcons??0)>0&&(c.darkSideIcons??0)>0);
 enhPick(side,source,'CloudStartingSite',choices.map(card=>({card,args:[card.instanceId],label:card.name})),choice=>{if(!choice)throw Error('Enhanced-Objective benötigt eine Cloud-City-Battleground-Site im Startdeck');own.deck.splice(own.deck.indexOf(choice.card),1);seSetupLocation(side,choice.card);done();});
}
seSetupObjective=function(side,done){const o=seObjective(side);if(!enhEnabled()||!o||!Object.values(enhCloudIds).includes(o.card.id))return enhCloudBase.setup(side,done);
 if(o.card.id===enhCloudIds.mining)return seSetupNamed(side,'Bespin',o.card,()=>enhCloudStartingSite(side,o.card,done));
 return enhCloudStartingSite(side,o.card,()=>seSetupNamed(side,'Secret Plans',o.card,()=>seSetupNamed(side,'All Wrapped Up',o.card,done,true),true));
};
enhContinuousProviders.push(()=>{
 if(state.seStarting)return;
 const mining=enhCloudObjective('Light',enhCloudIds.mining),deal=enhCloudObjective('Dark',enhCloudIds.deal),system=state.locations.findIndex(c=>isSystem(c)&&enhBespin(c));
 const destroyed=system>=0&&state.locations[system].blownAway;
 if(mining){if(destroyed)seObjectiveOut('Light','Bespin zerstört');else if(!mining.flipped){
  const enemy=state.locations.some((c,i)=>enhBespin(c)&&enhControl('Dark',i)),sector=state.locations.some((c,i)=>CloudCityRules.sector(c)&&enhBespin(c)&&enhControl('Light',i)),sites=state.locations.filter((c,i)=>enhCity(c)&&enhControl('Light',i)).length;
  const leader=enhAll('Light').some(e=>enhCity(state.locations[e.slot])&&(ccPersona(e.card,'Lando')||ccPersona(e.card,'Lobot')));
  if(!enemy&&sector&&sites>=(leader?1:2))seObjectiveChange('Light',true,'Bespin: Cloud City und genügend Sites kontrolliert; Gegner kontrolliert keinen Bespin-Ort');
 }else if(system>=0&&enhControl('Dark',system)||state.locations.filter((c,i)=>(enhCity(c)||CloudCityRules.cloud(c)&&enhBespin(c))&&enhControl('Dark',i)).length>=3)seObjectiveChange('Light',false,'Gegner kontrolliert Bespin oder drei Sites/Cloud-Sektoren');}
 if(deal){if(deal.flipped){if(destroyed||system>=0&&enhControl('Light',system)||deal.darkDealCanceled){delete deal.darkDealCanceled;seObjectiveChange('Dark',false,'Dark Deal aufgehoben oder Bespin gegnerisch kontrolliert/zerstört');}}
 else if(!destroyed&&enhEffects('Dark:614','Dark').length&&system>=0&&enhOccupy('Dark',system)&&state.locations.some((c,i)=>CloudCityRules.sector(c)&&enhBespin(c)&&enhOccupy('Dark',i)))seObjectiveChange('Dark',true,'Dark Deal und Bespin-System sowie Cloud-City-Sektor besetzt');}
});
function enhCloudLocationOptions(side,o){
 const own=enhOwn(side),source=o.card,cost=o.flipped?0:1,out=[];
 if(forceBudget(side)<cost)return out;
 for(const card of own.deck){if(PremiereGame.isReserveInsert(card)||!(o.flipped?isSite(card)&&/docking bay/i.test(card.name):enhBespin(card)&&(isSite(card)||CloudCityRules.cloud(card))))continue;
  if(o.flipped&&SpecialEditionRules.generic(card))for(const offer of seGenericDeployOptions(side,card,0,'deck'))out.push(enhOption(source,'cloudDeploy',['generic',...offer.args],offer.label,()=>{if(enhUsed(source,'cloudDeploy','phase')||!own.deck.includes(card))return false;const result=offer.resolve(side);if(result!==false)enhMark(source,'cloudDeploy','phase');return result;},{card,site:offer.site,cost}));
  // Deploying a location includes converting the opponent's corresponding
  // version. Use the normal conversion guard and retain the covered card.
  const index=own.hand.length;own.hand.push(card);let conversion;try{conversion=conversionTarget(side,index);}finally{own.hand.pop();}
  if(conversion>=0)out.push(enhOption(source,'cloudDeploy',[card.instanceId,'convert',conversion],card.name+' aus Reserve konvertieren',()=>{if(enhUsed(source,'cloudDeploy','phase')||!own.deck.includes(card)||forceBudget(side)<cost)return false;const at=own.hand.length;own.hand.push(card);if(conversionTarget(side,at)!==conversion){own.hand.pop();return false;}own.deck.splice(own.deck.indexOf(card),1);spendForce(side,cost);const result=convertLocation(side,at,conversion);if(result!==false){enhMark(source,'cloudDeploy','phase');seShuffle(side);}return result;},{card,site:conversion,cost}));
  for(const position of locationPositionsForCard(side,card))out.push(enhOption(source,'cloudDeploy',[card.instanceId,position],card.name+' aus Reserve deployen'+(cost?' (1 Force)':''),()=>{
   if(enhUsed(source,'cloudDeploy','phase')||!own.deck.includes(card)||!locationPositionsForCard(side,card).includes(position)||forceBudget(side)<cost)return false;
   spendForce(side,cost);own.deck.splice(own.deck.indexOf(card),1);placeLocationCard(side,card,position);enhMark(source,'cloudDeploy','phase');seShuffle(side);return true;
  },{card,site:position,cost}));
 }return out;
}
enhProviders.push(side=>{
 if(state.seStarting||battleSession||state.activeSide!==side||state.phase!==2)return [];
 const mining=enhCloudObjective(side,enhCloudIds.mining),deal=enhCloudObjective(side,enhCloudIds.deal,false);
 if(mining&&!enhUsed(mining.card,'cloudDeploy','phase'))return enhCloudLocationOptions(side,mining);
 if(deal&&!enhUsed(deal.card,'cloudSearch','phase'))return [enhOption(deal.card,'cloudSearch',[],'Bespin / Cloud City / Dark Deal / Cloud City Occupation aus Reserve auf die Hand',()=>{if(enhUsed(deal.card,'cloudSearch','phase'))return false;enhMark(deal.card,'cloudSearch','phase');enhSearch(side,deal.card,'deck',c=>['bespin','bespin: cloud city','dark deal','cloud city occupation'].includes(enhTitle(c)));return true;})];
 return [];
});
beginForceLoss=function(payer,amount,terms){const o=enhCloudObjective(PremiereGame.otherSide(payer),enhCloudIds.mining,false);if(o&&terms.reason==='drain'&&enhBespin(state.locations[terms.locationIndex])){const before=amount;amount=Math.min(1,amount);(terms.drainLimits??=[]).push(V3DrainTrace.term('loss',amount-before,o.card,'Quiet Mining Colony: höchstens 1 Force Verlust',terms.locationIndex));}return enhCloudBase.loss(payer,amount,terms);};
battleImmunity=function(side,card,slot,...args){let value=enhCloudBase.immunity(side,card,slot,...args);const o=enhCloudObjective(side,enhCloudIds.mining,true);if(o&&(enhAlien(card)||enhIndependent(card)||card.type==='Vehicle'&&/cloud car/i.test(card.subType??'')))value=V3Protection.max(value,4,o.card,'Independent Operation: immun gegen Attrition < 4');return value;};
craftDeployCost=function(card,loc,side,...args){let n=enhCloudBase.cost(card,loc,side,...args);const o=enhCloudObjective(side,enhCloudIds.mining,true);if(n!==null&&o&&enhIndependent(card))n=costFloor(n+costTerm(-1,o.card,'Independent Operation: Independent-Starship deploy −1'));return n;};
// Remove Goo Nee Tay at its provider, preserving cost floors and all other costs.
seActiveEffects=function(id,side){const effects=enhCloudBase.effects(id,side);if(!enhEnabled())return effects;const ctx=state.enhCloudCrewQuote;if(!ctx)return effects;return effects.filter(e=>!(e.card.id==='Light:1056'&&ctx.side!==enhOwner(e.card)));};
crewDeployCost=function(card,side,loc,...args){const previous=state.enhCloudCrewQuote,protectedCard=enhCloudObjective(side,enhCloudIds.deal,false)&&enhBespin(loc)&&card.type==='Character'&&(card.cardIcons??[]).some(i=>['Cloud City',"Jabba’s Palace","Jabba's Palace",'Special Edition'].includes(i));if(protectedCard)state.enhCloudCrewQuote={side};try{return enhCloudBase.crew(card,side,loc,...args);}finally{state.enhCloudCrewQuote=previous;}};
function enhCloudDrainProtected(side,slot,cancellation=false){
 if(typeof enhBoushhDrainProtected==='function'&&enhBoushhDrainProtected(side,slot))return true;
 if(!enhEnabled()||!enhBespin(state.locations[slot])||!enhControl(side,slot))return false;
 return !!(enhCloudObjective(side,enhCloudIds.mining,true)&&enhAt(side,slot).some(e=>enhAlien(e.card))||!cancellation&&enhCloudObjective(side,enhCloudIds.deal,true)&&enhAt(side,slot).some(e=>enhImperial(e.card)));
}
// Planet That It's Farthest From remains on table but has no game text while
// targeting Bespin. Filtering its active provider also removes its suppression.
seActiveEffects=((prior)=>function(id,side){const effects=prior(id,side);return !enhCloudObjective('Dark',enhCloudIds.deal,true)?effects:effects.filter(e=>e.card.id!=='Light:2536'||!enhBespin(state.locations[e.targetSystem]));})(seActiveEffects);
forceDrainEffects=function(side,slot,...args){const plan=enhCloudBase.drain(side,slot,...args);if(!plan||!enhCloudDrainProtected(side,slot))return plan;const enemy=PremiereGame.otherSide(side),o=seObjective(side),source=o&&Object.values(enhCloudIds).includes(o.card.id)?o.card:enhUnits().find(e=>e.side===side&&e.card.id==='Light:317')?.card;
 let modifier=plan.modifier,optional=plan.optional;
 const trace=(plan.trace??[]).map(row=>{if(!['modifier','optional'].includes(row.kind))return row;
  if(V3DrainTrace.active(row)&&row.source?.owner===enemy&&!state.locations.some(c=>c&&(row.source?.uid?c.instanceId===row.source.uid:c.id===row.source?.id))){if(row.kind==='optional')optional-=row.amount;else modifier-=row.amount;return {...row,status:'canceled',suppressedBy:[V3DrainTrace.ref(source)]};}
  if(!V3DrainTrace.active(row)&&row.source?.owner!==enemy&&row.suppressedBy?.length&&row.suppressedBy.every(s=>s.owner===enemy)){if(row.kind==='optional')optional+=row.amount;else modifier+=row.amount;const {status,suppressedBy,...rest}=row;return rest;}return row;});
 const weapons=(plan.weapons??[]).slice();for(const host of PremiereLocations.presentCards(state,side,slot))if(saberTraining(host)&&trace.some(row=>row.kind==='optional'&&V3DrainTrace.active(row)&&(host.attachments??[]).some(c=>c.instanceId===row.source?.uid))&&!weapons.some(w=>w.host===host))weapons.push({host});
 return {...plan,modifier,optional,weapons,trace};
};
PremiereGame.cancelResponse=function(game,frame){const source=drainResolvingSource??drainActionSource;if(game===state?.game&&frame?.kind==='drain'&&enhCloudDrainProtected(frame.side,frame.site,true)&&!state.enResolvingReact&&(!source||enhOwner(source)!==frame.side))return false;return enhCloudBase.cancel(game,frame);};
hothInterruptOptions=function(side,window=null){const offers=enhCloudBase.interrupts(side,window);if(!window||window.kind!=='drain'||window.side===side||!enhCloudDrainProtected(window.side,window.site,true))return offers;return offers.filter(o=>!['Light:521','Dark:520'].includes(o.card?.id)&&!/(?:cancelDrain|counterDrain)$/i.test(o.mode??''));};
function enhDealCancelBlocked(effect,source){return !!enhCloudObjective('Dark',enhCloudIds.deal,true)&&effect?.card.id==='Dark:614'&&enhTitle(source)==='surreptitious glance';}
function enhCloudCancelSource(){return [...(state.hothResolvingInterrupts??[]),...(state.resolvingInterrupts??[]),PremiereGame.responseWindow(state.game)].filter(Boolean).findLast(f=>f.card)?.card;}
function enhDealCanceled(effect,had){const o=enhCloudObjective('Dark',enhCloudIds.deal,true);if(had&&o&&effect.card.id==='Dark:614'){o.darkDealCanceled=true;seObjectiveChange('Dark',false,'Dark Deal aufgehoben');delete o.darkDealCanceled;}}
cancelTableEffect=function(effect,...args){if(enhDealCancelBlocked(effect,enhCloudCancelSource()))return false;const had=state.tableEffects?.includes(effect),r=enhCloudBase.table(effect,...args);enhDealCanceled(effect,had&&!state.tableEffects?.includes(effect));return r;};
cancelLocationEffect=function(slot,effect,...args){if(enhDealCancelBlocked(effect,enhCloudCancelSource()))return false;const had=state.locationEffects[slot]?.includes(effect),r=enhCloudBase.location(slot,effect,...args);enhDealCanceled(effect,had&&!state.locationEffects[slot]?.includes(effect));return r;};
announceHothEffect=function(side,option,window=null,...args){
 if(!enhCloudObjective(side,enhCloudIds.deal,true)||option.card?.id!=='Dark:87')return enhCloudBase.announce(side,option,window,...args);
 if(window&&(PremiereGame.responseWindow(state.game)!==window||window.priority!==side))return false;
 const own=enhOwn(side);if(own.hand[option.index]!==option.card)return false;
 // Commit the physical play first, then resolve the mandatory initiation loss
 // before responses/aftereffects. A subsequent cancellation cannot undo it.
 const frame={...option,side,hothEffect:true,kind:Number.isInteger(option.site)&&!option.host?'locationEffect':'tableEffect'};
 own.hand.splice(option.index,1);spendForce(side,option.cost);log(side+' spielt '+option.label+'.');
 hothForceLoss(PremiereGame.otherSide(side),8,'Pray I Don’t Alter It Any Further: All Too Easy gespielt',()=>{
  if(window)PremiereGame.answer(state.game,side,frame);else if(hasInterruptResponse(frame))PremiereGame.openResponse(state.game,frame);else settleHothEffect(frame);
 });return true;
};
hothBattleDestinyResult=function(side,draws,totals,...args){const r=enhCloudBase.total(side,draws,totals,...args),o=enhCloudObjective(side,enhCloudIds.deal,true);if(o&&battleSession&&draws.some(d=>!d.cancelled&&Number.isFinite(d.value))){const members=activeBattleUnits(side),aliens=members.filter(enhAlien),imperials=members.filter(enhImperial);if(aliens.some(a=>imperials.some(i=>i!==a))){const n=aliens.some(a=>/ugnaught/i.test((a.characteristics??[]).join(' ')+a.name))?4:2,key=side.toLowerCase()+'Destiny';if(Number.isFinite(battleSession[key])){battleSession[key]+=n;(battleSession.enhDestinyTerms??=[]).push(V3Battle.row(n,o.card,'Pray I Don’t Alter It Any Further: Alien/Imperial-Paar'));}}}return r;};
const EnhancedCloudObjectivesImplemented=new Set(['Light:5817','Dark:6699']);
