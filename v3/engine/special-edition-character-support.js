'use strict';
const seSentries={'Light:1164':['Light:1024','hoth'],'Light:2860':['Light:1082','yavin 4'],'Dark:665':['Dark:542','death star']};
function seSentryEmpowered(card){const spec=seSentries[card?.id];return !!spec&&seAll(seOwner(card),spec[0]).some(e=>seOnPlanet(e.slot,spec[1]));}
const seExtraCharacterBase={sentry:sentryModifier,unique:cardUniquenessLimit,locationRule:locationEffectRule,alter:alterTarget,remove:PremiereUnits.remove,
 settle:PremiereBattle.settle,loss:loseOwnedCard,mission:missionTargets,retrieve:retrieveLocationMission,relocation:groupRelocationOptions,weather:hothMakeMissing,
 power:hothBattlePower,damage:prepareDamageSegment,destiny:drawDestinySeries,view:PremiereGame.playerView};
sentryModifier=function(side,slot,mode){
 if(!seEnabled())return seExtraCharacterBase.sentry(side,slot,mode);
 const candidates=seTable().filter(e=>seSentries[e.card.id]&&seLive(e.card)&&Number.isInteger(e.site)&&(e.site===slot||adjacentSites(e.site,slot))&&
  (mode==='power'?seOwner(e.card)===side:seOwner(e.card)!==side)&&(e.sentryMode===mode||seSentryEmpowered(e.card)));
 const best=candidates.sort((a,b)=>Number(seSentryEmpowered(b.card))-Number(seSentryEmpowered(a.card)))[0];if(!best)return 0;
 const amount=seSentryEmpowered(best.card)?2:1;
 return mode==='power'?combatTerm(amount,best.card,'Sentry'+(amount===2?' durch Kommandeur verdoppelt':''),'teamPower',best.site):mode==='deploy'?costTerm(amount,best.card,'Sentry: Deploy-Aufschlag',best.site):amount;
};
cardUniquenessLimit=function(card){return seEnabled()&&seSentryEmpowered(card)?Infinity:seExtraCharacterBase.unique(card);};
function seAdjustedLocationEffectRule(card,rule){return rule&&seEnabled()&&seSentryEmpowered(card)?{...rule,cost:0}:rule;}
alterTarget=function(card){
 if(seEnabled()){
  if(seSentryEmpowered(card))return false;
  if(seTable().some(e=>e.card===card&&e.target?.id==='Light:313'&&seEntry(e.target)))return false;
  if(seName(card,'Crash Site Memorial')&&seTable().some(e=>e.card===card&&e.support?.some(c=>c.id==='Light:145')))return false;
 }
 return seExtraCharacterBase.alter(card);
};
missionTargets=function(mission,side){const out=seExtraCharacterBase.mission(mission,side);if(!seEnabled()||mission!=='death-star-plans')return out;
 for(const [targetIndex,e]of PremiereLocations.entries(state,side).entries())if(e.card.id==='Light:313'&&!e.unavailable&&locationGroup(state.locations[e.slot])!=='death star')out.push({target:e.card,targetIndex});return out;};
retrieveLocationMission=function(site,effect,count){
 if(seEnabled()&&seName(effect.card,'Death Star Plans')&&effect.target?.id==='Light:313'&&!effect.seBothanDrawn){effect.seBothanDrawn=true;drawDestinySeries(seOwner(effect.card),'seBothanRetrieval',1,0,d=>seExtraCharacterBase.retrieve(site,effect,count+(PremiereBattle.total(d)??0)));return;}
 return seExtraCharacterBase.retrieve(site,effect,count);
};
groupRelocationOptions=function(side){
 const out=seExtraCharacterBase.relocation(side);if(!seEnabled())return out;
 const blocked=slot=>seAll(null,'Dark:1560').some(e=>e.slot===slot||adjacentSites(e.slot,slot));
 return out.filter(o=>!blocked(o.site)).map(o=>({...o,targets:o.targets.filter(e=>!(e.card.id==='Light:313'&&seName(o.card,'Nabrun Leids'))),destinations:o.destinations.filter(slot=>!blocked(slot))})).filter(o=>o.targets.length&&o.destinations.length);
};
hothMakeMissing=function(card,side,slot,source){if(seEnabled()&&seName(source,'Ice Storm')&&seTrait(card,'snowtrooper')&&seAll(side,'Dark:2237').some(e=>seOnPlanet(e.slot,'hoth')))return false;return seExtraCharacterBase.weather(card,side,slot,source);};
function seReleaseJam(card){for(const c of card.cloudCityStored??[])seOwn(c.owner??c.side).used.push(c);delete card.cloudCityStored;}
function seResetLeavingUnit(card){
 if(card.id==='Light:1396')seReleaseJam(card);
 for(const name of ['movedThisTurn','battledCardsThisTurn','weaponUsersThisTurn','reactedThisTurn','deployedThisTurn'])if(state[name])state[name]=state[name].filter(c=>c!==card);
 for(const [scope,uses]of Object.entries(state.game?.timing.used??{}))if(scope!=='game')state.game.timing.used[scope]=uses.filter(key=>!String(key).includes(card.instanceId));
 for(const key of Object.keys(card))if(/^se[A-Z]/.test(key))delete card[key];
 state.seFormation=state.seFormation?.filter(row=>row.card!==card);
 state.seWeaponTargets=state.seWeaponTargets?.filter(row=>row.target!==card.instanceId&&row.weapon!==card.instanceId);
 if(battleSession)for(const key of ['seProtected','seNoImmunity','seZeroPower'])if(battleSession[key])battleSession[key]=battleSession[key].filter(row=>row.card!==card);
}
PremiereUnits.remove=function(card,process,survive){return seExtraCharacterBase.remove(card,unit=>{if(seEnabled())seResetLeavingUnit(unit);process(unit);},survive);};
PremiereBattle.settle=function(piles,draw){
 if(seEnabled()&&draw?.seJammedBy){const joh=seAll(null,'Light:1396').find(e=>e.card.instanceId===draw.seJammedBy)?.card;if(joh){delete joh.sePendingJam;if(!joh.cloudCityStored?.length){(joh.cloudCityStored??=[]).push(draw.card);return draw;}}}
 return seExtraCharacterBase.settle(piles,draw);
};
PremiereGame.playerView=function(position,side){const view=seExtraCharacterBase.view(position,side);if(!view||!seEnabled()||position!==state)return view;
 const conceal=c=>{if(c?.id==='Light:1396'&&c.cloudCityStored)c.cloudCityStored=c.cloudCityStored.map(()=>({faceDown:true}));for(const child of [...c?.weapons??[],...c?.attachments??[],...(c?.occupants??[]).map(e=>e.card)])conceal(child);};
 for(const player of Object.values(view.players??{}))for(const row of player.board??[])for(const c of row)conceal(c);return view;};
loseOwnedCard=function(card,fallback,source='table',site,forfeited=false){
 if(seEnabled()&&forfeited&&card.type==='Character')(state.seForfeits??=[]).push({uid:card.instanceId,side:card.owner??fallback,site,turn:state.game.timing.turn,battle:state.game.timing.battle});
 return seExtraCharacterBase.loss(card,fallback,source,site,forfeited);
};
seResponses.push((side,window)=>{
 const out=[],enemy=PremiereGame.otherSide(side),site=window.site;
 if(window.kind==='destiny'&&window.side===enemy&&!window.draw.cancelled&&!window.draw.substituted&&!window.draw.cloudCityReplacement)for(const e of seAll(side,'Light:1396'))if(!e.card.cloudCityStored?.length&&!e.card.sePendingJam&&!window.draw.seJammedBy)out.push(seOption(e.card,'jam',[],'Gezogene Destiny verdeckt unter Joh legen; ihr Wert bleibt wirksam',()=>{window.draw.seJammedBy=e.card.instanceId;e.card.sePendingJam=window.draw.card.instanceId;return true;},{seValue:2}));
 if(window.kind==='finishedBattle')for(const e of seAll(side,'Light:219').filter(e=>e.slot===site&&!seUsed(e.card,'revive'))){
  const ids=new Set((state.seForfeits??[]).filter(r=>r.side===side&&r.site===site&&r.turn===state.game.timing.turn&&r.battle===state.seLastBattle).map(r=>r.uid));
  for(const card of seOwn(side).lost.filter(c=>ids.has(c.instanceId)&&withinDeploymentLimit(c,side)))out.push(sePayAction(e.card,'revive',[card.instanceId],card.name+' aus Lost Pile am selben Ort wiederbeleben',0,()=>{const at=seOwn(side).lost.indexOf(card);if(at<0)return false;seOwn(side).lost.splice(at,1);seOwn(side).board[site].push(card);seRecord(e.card,card.name+' wurde durch Ben Kenobi wiederbelebt. Dies ist kein Deploy und kein Retrieval.');return true;},{seValue:4}));
 }
 if(window.kind==='battle'&&window.side===side)for(const e of seAll(side,'Light:2486').filter(e=>e.slot===site&&sePresent(side,site).includes(e.card)&&!battleSession.sePredictions?.some(p=>p.source.uid===e.card.instanceId)))for(const winner of PremiereGame.sides)out.push(seOption(e.card,'prediction',[winner],'Tawss Khaa: Sieg von '+winner+' vorhersagen',()=>{(battleSession.sePredictions??=[]).push({side,winner,source:V3Battle.ref(e.card)});return true;}));
 if(window.kind==='battle')for(const e of seAll(side,'Light:1760').filter(e=>e.slot===site&&sePresent(side,site).includes(e.card)&&!seUsed(e.card,'expel','battle'))){
  const count=seMusicians(side,site).length;
  for(const target of sePresent(enemy,site).filter(c=>c.type==='Character'&&Number.isFinite(cardAbility(c))&&cardAbility(c)<count))out.push(seOption(e.card,'expel',[target.instanceId],target.name+' muss kostenlos wegziehen oder verloren gehen',()=>{seMark(e.card,'expel','battle');seNebExpel(enemy,e.card,target,site);return true;},{seValue:4}));
 }
 return out;
});
function seNebExpel(side,source,card,from){
 const moves=state.locations.flatMap((loc,to)=>travelOptions(card,side,from,to).filter(o=>o.kind==='Landspeed').map(o=>({to,travel:o})));
 seChoose(side,source,'NebExpel',moves.length?moves.map((o,i)=>({args:[i],label:card.name+' kostenlos nach '+state.locations[o.to].name,option:o})):[{args:['lost'],label:card.name+' kann nicht wegziehen und geht verloren'}],choice=>{
  if(choice.option&&detachTableCard(side,from,card)){seOwn(side).board[choice.option.to].push(card);hothMoved(side,card,from,choice.option.to);refreshBattleParticipants();}else loseTableCard(side,from,card);
 });
}
seProviders.push(side=>{
 if(!battleSession||battleSession.damage||!isSite(state.locations[battleSession.site]))return [];
 return seAll(side,'Dark:1632').filter(e=>activeBattleUnits(side).includes(e.card)&&!seUsed(e.card,'scream','battle')).flatMap(e=>{
  const cost=battleSession.initiator===side?1:2;return cost<=forceBudget(side)?[sePayAction(e.card,'scream',[],'Schreien: eine Destiny auf gesamte Power ('+cost+' Force)',cost,()=>{sePowerOnlyDestiny(side,e.card,()=>{});return true;},{scope:'battle',seValue:3})]:[];
 });
});
hothBattlePower=function(side,site,...args){
 let power=seExtraCharacterBase.power(side,site,...args);if(!seEnabled()||!battleSession)return power;
 const enemy=PremiereGame.otherSide(side);
 const lyn=seAll(enemy,'Dark:1612').find(e=>activeBattleUnits(enemy).includes(e.card));if(lyn){const ours=activeBattleUnits(side),extra=Number(ours.some(c=>ccPersona(c,'Luke')))*2+Number(ours.some(c=>ccPersona(c,'Han')))*2;power-=combatTerm(seMusicians(enemy,site).length+extra,lyn.card,'Lyn Me: Musiker und Luke / Han senken gegnerische Gesamt-Power','teamPower');}
 return power;
};
seTiming.push(event=>{
 if(event!=='battle:start'||!battleSession)return [];
 const tasks=[],x=battleSession;
 for(const side of PremiereGame.sides)for(const ship of battleCandidates(side,x.site).filter(c=>c.type==='Starship'))for(const o of seCrew(ship))if(o.role==='pilot'&&seLive(o.card)&&seMatchingGold[ship.id]===o.card.id)scheduleBattleDestiny(side,'power',1);
 return tasks;
});
prepareDamageSegment=function(){
 const x=battleSession;if(!seEnabled()||!x?.sePredictions?.length||x.sePredictionsSettled)return seExtraCharacterBase.damage();
 x.sePredictionsSettled=true;const result=battleDamagePreview(),winner=result.lightTotal===result.darkTotal?null:result.lightTotal>result.darkTotal?'Light':'Dark';
 hothRunTasks(x.sePredictions.map(p=>done=>{
  if(p.winner!==winner){seRecord(p.source,'Tawss Khaa hat falsch vorhergesagt: 1 Force verlieren.');dagoLoss(p.side,1,'Tawss Khaa',done);return;}
  const lost=seOwn(p.side).lost;if(!lost.length){done();return;}const index=Math.floor(PremiereGame.random(state.game)*lost.length);
  PremiereGame.retrieveCard(state,p.side,index,card=>{seRecord(p.source,'Tawss Khaa hat richtig vorhergesagt'+(card?': eine zufällige Karte zurückgeholt.':': Retrieval aufgehoben.'));done();});
 }),()=>seExtraCharacterBase.damage());
};
seContinuousProviders.push(()=>{
 for(const side of PremiereGame.sides)for(const pile of ['hand','deck','used','lost'])for(const card of seOwn(side)[pile])if(card.id==='Light:1396'&&card.cloudCityStored?.length)seReleaseJam(card);
});

const seFinishedBattleBase=endBattleTiming;
endBattleTiming=function(...args){if(seEnabled())state.seLastBattle=state.game.timing.battle;return seFinishedBattleBase(...args);};
