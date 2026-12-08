'use strict';
const seSearchInterrupts={
 'Light:88':c=>PremiereUnits.fighter(c)&&c.uniquenessLimit!==1,'Dark:6640':c=>PremiereUnits.fighter(c)&&c.uniquenessLimit!==1,
 'Light:118':c=>seName(c,'Corellian Slip'),'Light:187':c=>seTrait(c,'admiral')||seTrait(c,'general'),
 'Light:1564':c=>CloudCityRules.car(c)||c.type==='Starship'&&c.characteristics?.includes('Independent (starship)'),
 'Dark:33':c=>ccPersona(c,'Lobot'),'Dark:1653':c=>holoEligible(c)||seName(c,'Imperial Holotable'),
 'Dark:2485':c=>seName(c,'Stop Motion')||seName(c,'Yaggle Gakkle')
};
const seCancelInterrupts={'Light:732':['dark maneuvers'],'Light:2396':['walker garrison'],'Dark:576':['surprise assault'],'Dark:1653':['mantellian savrip'],'Dark:2562':['a few maneuvers']};
function seBattleModifier(side,kind,value,source){const x=battleSession;if(!x)return;(x.seModifiers??=[]).push({side,kind,value,source:V3Battle.ref(source)});}
function sePowerOnlyDestiny(side,source,done){
 drawDestinySeries(side,'sePower',1,0,d=>{seBattleModifier(side,'power',PremiereBattle.total(d)??0,source);done();});
}
ccInterruptProviders.push(ctx=>{
 const {card,index,side,enemy,own,all,window,add}=ctx;if(!seEnabled()||card.set!=='7')return;
 const out=(key,args,label,resolve,extra={})=>add(card,index,'jp:se:'+key,args,label,{jpResolve:resolve,seSenseImmune:extra.seSenseImmune??/immune to sense/i.test(card.gametext??''),...extra});
 const search=seSearchInterrupts[card.id],site=window?.site??battleSession?.site,members=battleSession?activeBattleUnits(side):[],opponents=battleSession?activeBattleUnits(enemy):[],active=state.activeSide===side,space=Number.isInteger(site)&&!isSite(state.locations[site]);
 const personas=(...names)=>names.every(name=>members.some(c=>ccPersona(c,name)));
 if(!window&&search&&own.deck.some(search))out('search',[],'Passende Karte aus Reserve auf die Hand',(_p,done)=>dagoSearch(side,card,'deck',search,done),{cost:card.id==='Dark:1653'?1:0,pile:'Used',seSenseImmune:false});
 if(window?.card&&(seCancelInterrupts[card.id]??[]).includes(seTitle(window.card)))out('cancel',[],'Gerade gespielte Karte aufheben',(parent,done)=>{PremiereGame.cancelResponse(state.game,parent);done();},{pile:card.subType==='Lost'?'Lost':'Used'});
 if(window?.kind==='drain'&&window.side===enemy&&card.id==='Dark:1653'&&isHoloSite(state.locations[window.site]))out('cancelDrain',[],'Force Drain an Holosite aufheben',(parent,done)=>{PremiereGame.cancelResponse(state.game,parent);done();},{pile:'Used'});
 if(!window&&['Light:88','Dark:6640'].includes(card.id)&&!PremiereGame.wasUsed(state.game,'game','se:starfighterRetrieve:'+side)){
  for(const entry of all.filter(e=>!e.unavailable&&PremiereUnits.fighter(e.card)&&e.card.uniquenessLimit!==1)){
   const amount=seAll(side).filter(e=>e.card.id===entry.card.id&&seContributesRetrieval(e.card)).length;
   out('retrieveFighters',[entry.card.instanceId],entry.card.name+' · Destiny < '+amount+' birgt '+amount+' Force',(_p,done)=>{PremiereGame.useOnce(state.game,'game','se:starfighterRetrieve:'+side);drawDestinySeries(side,'seAllWings',1,0,d=>{if(d.length&&PremiereBattle.total(d)<amount)PremiereGame.retrieveForce(state,side,amount,()=>done());else done();});},{pile:'Used',seSenseImmune:true});
  }
 }
 if(!window&&battleSession&&!battleSession.damage){
  if(card.id==='Light:118'&&space&&personas('Luke','Wedge'))for(const target of opponents.filter(c=>(PremiereUnits.fighter(c)||c.type==='Vehicle'&&/^Combat/i.test(c.subType))&&PremiereLocations.present(state,c,site)))out('exclude',[target.instanceId],target.name+' aus dem Battle ausschließen',(_p,done)=>{(battleSession.excludedUnits??=new Set()).add(target);refreshBattleParticipants();done();},{pile:'Used'});
  if(card.id==='Light:187'){const classes=new Set(members.filter(PremiereUnits.fighter).map(c=>(c.subType??'').match(/\b(?:[ABXY]-wing|Z-95)/i)?.[0]?.toLowerCase()).filter(Boolean));if(classes.size>1)out('balanced',[],'Attrition gegen Gegner +'+(classes.size+(members.some(c=>ccPersona(c,'Falcon'))?2:0)),(_p,done)=>{seBattleModifier(side,'attrition',classes.size+(members.some(c=>ccPersona(c,'Falcon'))?2:0),card);done();},{pile:'Used'});}
  if(card.id==='Light:1111'&&personas('Luke')&&(personas('Owen')||personas('Beru')))out('harvestBattle',[],'Eine oder zwei Battle Destiny addieren',(_p,done)=>{scheduleBattleDestiny(side,'battle',personas('Owen','Beru')?2:1);done();},{pile:'Lost'});
  if(card.id==='Light:1133'&&personas('Luke','Chewie','Han'))out('heroes',[],'Destiny von gegnerischer Power und Attrition abziehen',(_p,done)=>drawDestinySeries(side,'seHeroes',1,0,d=>{const amount=PremiereBattle.total(d)??0;seBattleModifier(enemy,'power',-amount,card);seBattleModifier(side,'incomingReduction',amount,card);done();}),{pile:'Used'});
  if(card.id==='Light:1133'&&members.some(c=>seName(c,'Red 5'))&&members.some(c=>ccPersona(c,'Falcon')))out('heroesShips',[],'Eine Battle Destiny addieren',(_p,done)=>{scheduleBattleDestiny(side,'battle',1);done();},{pile:'Used'});
  if(card.id==='Light:1829'&&personas('Luke','Biggs')&&(battleSession.initiator!==side||sitePlanet(state.locations[site])==='tatooine'))out('oldTimes',[],'Eine Battle Destiny addieren',(_p,done)=>{scheduleBattleDestiny(side,'battle',1);done();},{pile:'Used'});
  if(card.id==='Dark:33'&&seCity(site)&&personas('Lando'))out('realHero',[],'Zwei Battle Destiny addieren',(_p,done)=>{scheduleBattleDestiny(side,'battle',2);done();},{pile:'Lost'});
  if(card.id==='Light:718'&&isSite(state.locations[site])&&members.some(c=>(c.weapons??[]).some(w=>w.subType==='Vehicle'||/^Artillery/i.test(w.subType))))out('desperateImmunity',[],'Gegnerische Attrition-Immunität für diesen Battle aufheben',(_p,done)=>{for(const target of opponents)(battleSession.seNoImmunity??=[]).push({card:target,source:V3Battle.ref(card)});done();},{pile:'Used'});
  if(['Dark:2485'].includes(card.id))for(const target of own.lost.filter(c=>c.type==='Character'&&!isDroid(c)||c.type==='Creature'||c.type==='Vehicle'&&c.subType==='Creature'))out('skull',[target.instanceId],target.name+' aus dem Spiel entfernen · Destiny auf Power addieren',(_p,done)=>{const at=own.lost.indexOf(target);if(at>=0){own.lost.splice(at,1);(state.outOfPlay??=[]).push(target);seBattleModifier(side,'power',printedBattleDestiny(target)??0,card);}done();},{pile:'Used'});
 }
 if(window?.kind==='battle'){
  if(['Light:1858','Dark:86'].includes(card.id))out('formation',[],'Anwesende Jäger verstärken und immun machen',(parent,done)=>{for(const c of battleCandidates(side,parent.site).filter(c=>card.id==='Light:1858'?/\b[XY]-wing/i.test(c.subType??''):PremiereUnits.tie(c)))(state.seFormation??=[]).push({card:c,turn:state.game.timing.turn,power:card.id==='Light:1858'?1:2,source:V3Battle.ref(card)});done();},{pile:'Used'});
  if(card.id==='Light:2031'&&isSite(state.locations[site]))out('ambush',[],'Trooper verstärken und immun machen',(parent,done)=>{for(const c of battleCandidates(side,parent.site).filter(c=>seTrait(c,'trooper')))(state.seFormation??=[]).push({card:c,turn:state.game.timing.turn,power:state.locations[site].locationTags?.includes('Rebel Base')?2:1,source:V3Battle.ref(card)});done();},{pile:'Used'});
  if(card.id==='Light:1564'&&window.side===enemy&&state.locations[site]?.subType==='Sector'&&!battleCandidates(side,site).some(c=>(c.subType==='Rebel'||c.characteristics?.includes('Rebel (starship)'))&&battleAbilityAt(c,site)>0))out('localDefense',[],'Eine Battle Destiny addieren',(_p,done)=>{scheduleBattleDestiny(side,'battle',1);done();},{pile:'Used'});
  if(card.id==='Light:5614'&&window.side===enemy&&isSite(state.locations[site]))for(const target of battleCandidates(side,site).filter(c=>c.type==='Character'))out('notMyFault',[target.instanceId],target.name+' immun gegen Attrition für diesen Kampf',(_p,done)=>{(battleSession.seProtected??=[]).push({card:target,source:V3Battle.ref(card)});done();},{cost:ccPersona(target,'Han')||ccPersona(target,'Lando')?0:cardAbility(target),pile:'Used'});
 }
 if(!window&&['Light:1858','Dark:86'].includes(card.id)&&lifeForceRemaining(side)>0&&own.deck.some(c=>c.uniquenessLimit!==1&&(card.id==='Light:1858'?/\b[XY]-wing/i.test(c.subType??''):PremiereUnits.tie(c))))out('searchThree',[],'1 Force verlieren; bis zu drei Jäger aus Reserve holen',(_p,done)=>dagoSearch(side,card,'deck',c=>c.uniquenessLimit!==1&&(card.id==='Light:1858'?/\b[XY]-wing/i.test(c.subType??''):PremiereUnits.tie(c)),done,3),{pile:'Lost',lossCost:1});
});
const seInterruptModifiers={power:hothBattlePower,attrition:battleAttritionAgainst,stats:craftStats,immunity:battleImmunity,counter:counterResponses};
hothBattlePower=function(side,slot,...args){
 let n=seInterruptModifiers.power(side,slot,...args);
 if(seEnabled())for(const row of battleSession?.seModifiers??[])if(row.side===side&&row.kind==='power')n+=combatTerm(row.value,row.source,'Interrupt: Änderung der gesamten Battle-Power','teamPower');
 return n;
};
battleAttritionAgainst=function(side,...args){
 let n=seInterruptModifiers.attrition(side,...args);if(!seEnabled()||n===null)return n;
 for(const row of battleSession?.seModifiers??[])if(row.kind==='attrition'&&row.side===PremiereGame.otherSide(side))n+=row.value;else if(row.kind==='incomingReduction'&&row.side===side)n-=row.value;
 return Math.max(0,n);
};
craftStats=function(card,slot,...args){const result=seInterruptModifiers.stats(card,slot,...args);if(seEnabled()&&result.powered)for(const e of state.seFormation??[])if(e.card===card&&e.turn===state.game.timing.turn)result.power+=combatTerm(e.power,e.source,'Jägerformation bis Zugende','craftPower');return result;};
battleImmunity=function(side,card,slot,...args){
 let value=seInterruptModifiers.immunity(side,card,slot,...args);if(!seEnabled())return value;
 const canceled=battleSession?.seNoImmunity?.find(e=>e.card===card);if(canceled)return V3Protection.set(0,canceled.source,'Desperate Tactics: Immunität aufgehoben');
 const protection=battleSession?.seProtected?.find(e=>e.card===card)??state.seFormation?.find(e=>e.card===card&&e.turn===state.game.timing.turn);
 return protection?V3Protection.max(value,Infinity,protection.source,'Interrupt: Immun gegen Attrition'):value;
};
counterResponses=function(side,window){
 if(seEnabled()&&window?.card?.set==='7'&&window.seSenseImmune===false)return seInterruptModifiers.counter(side,{...window,card:{...window.card,gametext:window.card.gametext.replace(/\(?Immune to Sense\.?\)?/gi,'')}});
 return seInterruptModifiers.counter(side,window);
};
