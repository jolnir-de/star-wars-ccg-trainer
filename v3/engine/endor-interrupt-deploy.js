'use strict';
const endorInterruptDeployBase={pass:resolveResponsePass,cancel:settleCancelledResponse,presence:hasDeployPresence,crew:crewDeployCost,craft:craftDeployCost,limit:withinDeploymentLimit};
function endorSpecialDeployment(context,run){const prior=state.endorSpecialDeployment;state.endorSpecialDeployment=context;try{return run();}finally{if(prior===undefined)delete state.endorSpecialDeployment;else state.endorSpecialDeployment=prior;}}
hasDeployPresence=function(side,loc){const c=state.endorSpecialDeployment;return endorEnabled()&&c?.side===side&&c.presence&&c.site===state.locations.indexOf(loc)||endorInterruptDeployBase.presence(side,loc);};
function endorSpecialDiscount(card,side,value){const c=state.endorSpecialDeployment;return endorEnabled()&&c?.side===side&&c.discount?.(card)?costFloor(value+costTerm(-1,c.source,'Sonderdeploy: Deploy −1')):value;}
crewDeployCost=function(card,side,...args){return endorSpecialDiscount(card,side,endorInterruptDeployBase.crew(card,side,...args));};
craftDeployCost=function(card,loc,side,...args){const value=endorInterruptDeployBase.craft(card,loc,side,...args);return value===null?null:endorSpecialDiscount(card,side,value);};
withinDeploymentLimit=function(card,side){return !(endorEnabled()&&['Character','Starship'].includes(card.type)&&state.endorRapidLock?.[side]===state.game.timing.turn&&!state.endorSpecialDeployment?.rapid)&&endorInterruptDeployBase.limit(card,side);};
function endorDeployOffers(side,source,pile,filter,settings={},context={}){
 const scoped={side,source,...context};return endorSpecialDeployment(scoped,()=>jpDeployOptions(side,source,pile,filter,{...settings,shuffle:false})).map(offer=>({...offer,site:offer.site??settings.site,resolve:()=>endorSpecialDeployment(scoped,()=>offer.resolve(side))}));
}
// Location deployments queue their after-deploy window. Promote only windows
// caused by this action, above its still-resolving parent, before choosing again.
function endorAfterSpecialDeployment(previousQueue,done){
 const queued=(state.ruleResponses??[]).filter(frame=>!previousQueue.includes(frame)),next=()=>{
  const frame=queued.shift();if(!frame){done();return;}
  const at=state.ruleResponses?.indexOf(frame)??-1;if(at<0){next();return;}
  state.ruleResponses.splice(at,1);if(!hasInterruptResponse(frame)){finishQueuedRuleResponse(frame);next();return;}
  frame.endorDeployResume=next;PremiereGame.openResponse(state.game,frame);
 };
 seAfterDeployment(next);
}
function endorResumeDeployment(frame){if(frame?.endorDeployResume&&!state.game.responses.includes(frame)){const resume=frame.endorDeployResume;delete frame.endorDeployResume;resume();}}
resolveResponsePass=function(...args){
 const frame=PremiereGame.responseWindow(state.game);if(endorEnabled()&&frame?.endorReserveReact){const passed=PremiereGame.passResponse(state.game,args[0]);if(passed===frame){frame.endorReserveReact();return true;}return passed;}
 const result=endorInterruptDeployBase.pass(...args);if(endorEnabled())endorResumeDeployment(frame);return result;
};
settleCancelledResponse=function(...args){
 const frame=PremiereGame.responseWindow(state.game),reserve=endorEnabled()&&frame?.endorReserveReact,deploy=frame?.deploy;
 // A Reserve react has not selected or removed a physical card yet.
 if(reserve)frame.deploy=false;let result;try{result=endorInterruptDeployBase.cancel(...args);}finally{if(reserve&&state.game.responses.includes(frame))frame.deploy=deploy;}
 if(endorEnabled())endorResumeDeployment(frame);return result;
};
function endorReserveReactDeployment(side,source,site,offers,searched,done){
 const frame={kind:'react',side,site,card:source,deploy:true,endorDeployResume:done,endorReserveReact:()=>{
  delete frame.endorDeployResume;searched();const choices=offers().map((offer,i)=>({args:[i],card:offer.card,label:offer.label,offer}));if(!choices.length){done();return;}
  seChoose(side,source,'EndorReserveReact',choices,choice=>{const previous=(state.ruleResponses??[]).slice(),card=choice.offer.card;const result=choice.offer.resolve();if(result){(state.reactedThisTurn??=[]).push(card);PremiereGame.useOnce(state.game,'turn','react:'+card.instanceId);refreshBattleParticipants();hothAfterReact({kind:'react',side,site,card,deploy:true});queueRuleResponse({kind:'reactCompleted',side,site});}endorAfterSpecialDeployment(previous,done);});
 }};
 PremiereGame.openResponse(state.game,frame);return true;
}
function endorReactDeployOffer(side,offer,done){
 const action=offer.deployment,card=offer.card,pile=seOwn(side)[offer.endorPile],at=pile.indexOf(card);if(at<0){done();return false;}
 if(offer.endorPile!=='hand'){pile.splice(at,1);seOwn(side).hand.push(card);}
 const previous=(state.ruleResponses??[]).slice();ccDeployReact(side,card,offer.site,0);
 const frame=PremiereGame.responseWindow(state.game);
 if(action.kind==='equip')frame.mount=weaponMounts(side,true).find(m=>m.slot===offer.site&&m.host===action.host);
 if(action.kind==='transport'){frame.placement='crew';frame.item=action.carrier;frame.crewRole=action.args[5];}
 frame.endorDeployResume=()=>{refreshBattleParticipants();endorAfterSpecialDeployment(previous,done);};return true;
}
function endorDeploySequence(side,source,offers,{max=Infinity,min=0,shuffle=true,mode='EndorDeploy'}={},done=()=>{}){
 let count=0,finished=false;const finish=()=>{if(finished)return;finished=true;if(shuffle){const deck=seOwn(side).deck;deck.splice(0,deck.length,...PremiereGame.shuffleReserve(deck,state.game));}done();};
 const next=()=>{const options=count<max?offers():[];if(!options.length){finish();return;}
  const choices=options.map((offer,i)=>({args:[i],card:offer.card,label:offer.label,offer}));if(count>=min)choices.unshift({args:['done'],label:'Sonderdeployment beenden'});
  seChoose(side,source,mode,choices,choice=>{if(!choice.offer){finish();return;}const previous=(state.ruleResponses??[]).slice();if(choice.offer.resolve()!==false){count++;endorAfterSpecialDeployment(previous,next);}else next();});
 };next();
}
function endorLandedStarship(window,side){return window?.kind==='hothMoved'&&window.side===side&&window.card?.type==='Starship'&&isSite(state.locations[window.site])&&window.movement==='Landen';}
function endorRelatedSite(original,candidate){return endorStartingRelated({...original,kind:original.type},candidate);}
endorTiming.push(event=>event==='phase:start'&&state.phase===2?[done=>{queueRuleResponse({kind:'cloudCityEndorDeployStart',side:state.activeSide});done();}]:[]);
ccInterruptProviders.push(({card,index,side,enemy,own,window,add})=>{
 if(!endorEnabled()||card.set!=='8')return;
 const offer=(key,args,label,resolve,extra={})=>add(card,index,'jp:endor:'+key,args,label,{pile:'Used',jpResolve:resolve,...extra});
 if(card.id==='Light:581'&&endorLandedStarship(window,side)&&PremiereUnits.fighter(window.card)&&confirmedPresence(enemy,window.site)!==true){
  const host=window.card,scouts=new Set(),offers=()=>endorDeployOffers(side,card,'deck',c=>c.type==='Character'&&endorScout(c),{site:window.site,host}).concat([...scouts].filter(c=>seEntry(c)?.carriers.includes(host)).flatMap(scout=>endorDeployOffers(side,card,'deck',c=>c.type==='Weapon',{site:window.site,host:scout})));
  if(offers().length)offer('covertDeploy',[],'Scouts und ihre Waffen aus Reserve an Bord deployen',(_p,done)=>endorDeploySequence(side,card,()=>offers().map(o=>({...o,resolve:()=>{const result=o.resolve();if(result&&o.card.type==='Character')scouts.add(o.card);return result;}})),{},done),{pile:'Lost'});
 }
 if(card.id==='Light:1213'&&window?.kind==='battle'&&window.side===enemy){
  const totals=battleTotals(window.site),members=endorBattleEntries(side).filter(e=>e.card.type==='Character'&&cardAbility(e.card)>0),highest=Math.max(...members.map(e=>cardAbility(e.card)));
  if(totals[enemy.toLowerCase()+'Power']>2*totals[side.toLowerCase()+'Power']&&endorDeployOffers(side,card,'hand',c=>c.type==='Character',{site:window.site,free:true}).length)for(const target of members.filter(e=>cardAbility(e.card)===highest))offer('badFeeling',[target.card.instanceId],target.card.name+': Destiny gegen höchste Ability',(_p,done)=>drawDestinySeries(side,'endorBadFeeling',1,0,draws=>{const value=draws.some(d=>!d.cancelled&&Number.isFinite(d.value))?PremiereBattle.total(draws):null;if(value!==null&&value<cardAbility(target.card))endorDeploySequence(side,card,()=>endorDeployOffers(side,card,'hand',c=>c.type==='Character',{site:window.site,free:true}),{min:1,max:1,shuffle:false},done);else done();}),{target:target.card});
 }
 if(card.id==='Light:2386'&&window?.kind==='drain'&&window.side===enemy&&endorSite(state.locations[window.site])&&state.locations[window.site].locationTags.includes('Exterior'))offer('ewokCounterDrain',[],'Force Drain aufheben und nicht einzigartige Ewoks deployen',(parent,done)=>{PremiereGame.cancelResponse(state.game,parent);endorDeploySequence(side,card,()=>endorDeployOffers(side,card,'deck',c=>endorEwok(c)&&endorNonunique(c),{site:window.site,free:true}),{},()=>seEscapeToUsed(enemy,card,window.site,done));},{cost:4,pile:'Lost'});
 if(card.id==='Light:2022'&&window?.kind==='cloudCityEndorDeployStart'&&window.side===side&&!(state.deployedThisTurn??[]).some(c=>seOwner(c)===side&&['Character','Starship'].includes(c.type)))for(const [site,loc]of state.locations.entries())if(isSite(loc)&&(endorSite(loc)||['hoth','yavin 4'].includes(sitePlanet(loc)))&&seOccupy(side,site)){
  const offers=()=>endorDeployOffers(side,card,'deck',c=>c.type==='Character'&&seTrait(c,'trooper'),{site},{rapid:true,discount:c=>c.type==='Character'&&seTrait(c,'trooper')});
  if(offers().length)offer('rapidDeploy',[site],'Bis zu fünf Trooper nach '+loc.name+' deployen',(_p,done)=>{(state.endorRapidLock??={})[side]=state.game.timing.turn;endorDeploySequence(side,card,offers,{min:1,max:5},done);},{pile:'Lost'});
 }
 if(card.id==='Dark:1335'&&endorLandedStarship(window,enemy)&&state.locations[window.site].locationTags.includes('Exterior')){
  const origin=state.locations[window.site],offers=()=>endorDeployOffers(side,card,'deck',c=>isSite(c)&&endorRelatedSite(origin,c));
  if(offers().length)offer('olderSites',[],'Bis zu drei zugehörige Sites aus Reserve deployen',(_p,done)=>endorDeploySequence(side,card,offers,{min:1,max:3},done));
 }
 if(card.id==='Dark:1335'&&!window&&endorTopLevelInterrupt(side)&&seOwn(enemy).hand.length)offer('olderScan',[],'Gegnerische Hand aufdecken; optional ein Schiff nach Used legen',(_p,done)=>{
  const hand=seOwn(enemy).hand;seChoose(side,card,'EndorScan',[{args:['done'],label:'Kein Schiff verschieben'},...hand.filter(c=>c.type==='Starship').map(c=>({args:[c.instanceId],card:c,label:c.name+' in gegnerische Used Pile legen'}))],choice=>{if(choice.card&&hand.includes(choice.card)){hand.splice(hand.indexOf(choice.card),1);seOwn(enemy).used.push(choice.card);}done();},{shown:hand.slice(),publicView:true});
 },{cost:2,pile:'Lost'});
 if(card.id==='Light:963'&&!window&&!battleSession&&state.activeSide===side&&state.phase===2)for(const [site,loc]of state.locations.entries())if(isSystem(loc)){
  let shipDone=false,pilotDone=false;const offers=()=>endorDeployOffers(side,card,'hand',c=>!shipDone&&c.type==='Starship'||!pilotDone&&c.type==='Character'&&c.pilot,{site},{site,presence:true,discount:c=>c.type==='Starship'}).filter(o=>!pilotDone||o.deployment.kind!=='deployWithPilot').map(o=>({...o,resolve:()=>{const before=new Set(seUnits().map(e=>e.card)),result=o.resolve();if(result)for(const e of seUnits().filter(e=>!before.has(e.card))){if(e.card.type==='Starship')shipDone=true;if(e.card.type==='Character'&&e.card.pilot)pilotDone=true;}return result;}}));
  if(offers().length)offer('flyDeploy',[site],'Ein Schiff und/oder einen Piloten bei '+loc.name+' deployen',(_p,done)=>endorDeploySequence(side,card,offers,{min:1,max:2,shuffle:false},done));
 }
 if(card.id==='Light:1217'&&window?.kind==='battle'&&window.side===enemy&&endorBattleEntries(side).some(e=>ccPersona(e.card,'Han'))&&!endorReactBlocked(side,null,window.site)){
  let leiaDone=false,weaponDone=false,searched=false;const rawOffers=pile=>{
   const leias=endorBattleEntries(side).filter(e=>ccPersona(e.card,'Leia')).map(e=>e.card);
   const filter=c=>!leiaDone&&c.type==='Character'&&ccPersona(c,'Leia')||!weaponDone&&c.type==='Weapon'&&leias.some(leia=>ccMatchingWeapon(c,leia));
   return window.cancelled||endorReactBlocked(side,null,window.site)?[]:endorDeployOffers(side,card,pile,filter,{site:window.site,free:true}).filter(o=>!state.cancelledReactTitles?.includes(locationTitle(o.card))&&!reactMovementUsed(o.card)&&(o.card.type!=='Weapon'||leias.includes(o.deployment.host)));
  };
  const offers=()=>{
   const hand=rawOffers('hand').map(o=>({...o,resolve:()=>{if(o.card.type==='Character')leiaDone=true;else weaponDone=true;return endorReactDeployOffer(side,{...o,endorPile:'hand'},next);}})),reserve=rawOffers('deck');
   for(const [type,label]of [['Character','Leia'],['Weapon','Passende Leia-Waffe']])if(reserve.some(o=>o.card.type===type))hand.push({endorReserveType:type,label:label+' aus Reserve als React deployen',resolve:()=>endorReserveReactDeployment(side,card,window.site,()=>rawOffers('deck').filter(o=>o.card.type===type).map(o=>({...o,resolve:()=>{if(type==='Character')leiaDone=true;else weaponDone=true;return o.resolve();}})),()=>{searched=true;},()=>{if(type==='Character')leiaDone=true;else weaponDone=true;next();})});
   return hand;
  };
  let next=()=>{};if(offers().length)offer('knowReact',[],'Leia und/oder ihre passende Waffe kostenlos als React deployen',(_p,done)=>{
   let count=0;const finish=()=>{if(searched){const deck=own.deck;deck.splice(0,deck.length,...PremiereGame.shuffleReserve(deck,state.game));}done();};
   next=()=>{const options=count<2?offers():[];if(!options.length){finish();return;}const choices=options.map((o,i)=>({args:[i],card:o.card,label:o.label,endorReserveType:o.endorReserveType,offer:o}));if(count)choices.unshift({args:['done'],label:'React-Deployment beenden'});seChoose(side,card,'EndorKnowReact',choices,choice=>{if(!choice.offer){finish();return;}count++;choice.offer.resolve();});};next();
  },{pile:'Lost'});
 }
});
