'use strict';
function enDresselianBattle(side,slot){return !!battleSession&&isExteriorPlanetSite(state.locations[slot])&&battleCandidates(side,slot).some(c=>c.id==='Light:776'&&enLive(c))&&battleCandidates(PremiereGame.otherSide(side),slot).some(c=>PremiereUnits.hasSubtype(c,"Alien")&&!c.uniquenessLimit);}
const enClauseBase={damage:battleDamageAction,lost:loseOwnedCard,remove:PremiereUnits.remove,queue:queueRuleResponse,draw:drawDestinySeries,modifier:hothDrawModifier,ferocity:hothFerocity,deployPresence:hasDeployPresence,mountCost:transportOptions,weaponResponse:withShipWeaponResponse,view:cardInformationChoices,counter:counterResponses,alter:alterTarget};
// Forfeit relief applies to the actual damage debt, not to the printed value.
battleDamageAction=function(side,kind,args){
 const x=battleSession,option=enEnabled()&&kind==='battleForfeit'?battleDamageOptions(side).find(o=>o.kind===kind&&JSON.stringify(o.args)===JSON.stringify(args)):null,debt=x?.damage?.debt[side];
 const card=option?.card,slot=x?.site,all=card&&enPresent(side,slot),relief=card&&enLive(card)&&((card.id==='Light:905'&&all.some(c=>c!==card&&enTrait(c,'ewok')&&cardAbility(c)>1))||(card.id==='Dark:2229'&&all.some(c=>c!==card&&enTrait(c,'biker scout'))));
 const attritionAllowed=debt&&!debt.immunity.includes(card),result=enClauseBase.damage(side,kind,args);
 if(result&&relief&&debt){if(attritionAllowed)debt.attrition=0;if(card.id==='Dark:2229'){debt.damage=0;debt.forceOnly=0;}}
 return result;
};
// Characters aboard a lost speeder bike have an optional disembark, independent
// of the bike's pilot/passenger role. Resolve before its recursive removal.
PremiereUnits.remove=function(card,process,survive){
 if(!enEnabled()||!state.enActualTableLoss||!enBike(card)||!card.occupants?.some(o=>o.card.type==='Character'))return enClauseBase.remove(card,process,survive);
 // Mass losses may call remove repeatedly before the first answer. Keep every
 // detached physical carrier in the state queue and expose only one prompt.
 (state.enBikeLossQueue??=[]).push({card,process,survive});
 enDrainBikeLossQueue();
};
function enDrainBikeLossQueue(){
 if(state.enBikeLossActive||!state.enBikeLossQueue?.length)return;
 state.enBikeLossActive=true;
 const pending=state.enBikeLossQueue[0],{card,process,survive}=pending,side=enOwner(card),saved=card.occupants.filter(o=>o.card.type==='Character');
 const next=()=>{const o=saved.shift();if(!o){enClauseBase.remove(card,process,survive);state.enBikeLossQueue.shift();state.enBikeLossActive=false;enDrainBikeLossQueue();return;}
  enChoose(side,card,'BikeJump',[{args:['jump'],label:o.card.name+' abspringen lassen'},{args:['stay'],label:o.card.name+' an Bord verlieren'}],choice=>{if(choice.args[0]==='jump'){const at=card.occupants.indexOf(o);if(at>=0)card.occupants.splice(at,1);survive(o.card);}next();});
 };next();
}
const enBikeTableLoss=loseTableCard,enBikeLoseFromTable=seLoseFromTable;
loseTableCard=function(side,slot,card,outOfPlay=false,...args){const previous=state.enActualTableLoss;state.enActualTableLoss=!outOfPlay&&isSite(state.locations[slot]);try{return enBikeTableLoss(side,slot,card,outOfPlay,...args);}finally{state.enActualTableLoss=previous;}};
seLoseFromTable=function(card,pile='lost'){const previous=state.enActualTableLoss;state.enActualTableLoss=pile==='lost'&&isSite(state.locations[enEntry(card)?.slot]);try{return enBikeLoseFromTable(card,pile);}finally{state.enActualTableLoss=previous;}};
hasDeployPresence=function(side,loc){return enEnabled()&&state.enTydiriumPresence===side||enClauseBase.deployPresence(side,loc);};
transportOptions=function(side,...args){if(!enEnabled())return enClauseBase.mountCost(side,...args);const previous=state.enTydiriumPresence;state.enTydiriumPresence=side;let offers;try{offers=enClauseBase.mountCost(side,...args);}finally{state.enTydiriumPresence=previous;}return offers.filter(o=>o.args[0]!=='deployAboard'||o.host?.id==='Light:2655'||o.carrier?.id==='Light:2655'||enClauseBase.deployPresence(side,state.locations[o.to??o.site])).map(o=>{
 const host=o.host??o.carrier;if(o.args[0]!=='deployAboard'||!host)return o;let discount=0;if(o.card.id==='Light:644'&&host.id==='Light:2655')discount=3;if(o.card.id==='Light:1025'&&(host.id==='Light:2655'||/falcon/i.test(host.name)))discount=2;if(o.card.id==='Dark:1518'&&/blizzard scout 1/i.test(host.name))return {...o,cost:0};if(host.id==='Light:2655'&&isSystem(state.locations[o.to??o.site])&&enTrait(o.card,'scout'))discount++;return discount?{...o,cost:Math.max(0,o.cost-discount)}:o;
 });};
hothFerocity=function(c,side,draws,next){if(enEnabled()&&c.enSpearZero?.turn===state.game.timing.turn){next(0);return;}return enClauseBase.ferocity(c,side,draws,next);};
withShipWeaponResponse=function(frame,done){return enClauseBase.weaponResponse(frame,done);};
enResponses.push((side,w)=>{
 const out=[],enemy=PremiereGame.otherSide(side),slot=w.site;
 if(w.kind==='weaponTarget'&&w.shot?.target?.id==='Light:396'&&enOwner(w.shot.target)===side)out.push(enOption(w.shot.target,'roar',[],'Chewbacca brüllt: Verteidigungswert 4',()=>{V3Battle.change(w.shot,'defense',4,w.shot.target,'Chewbacca brüllt');w.shot.enRoar=true;return true;}));
 if(w.kind==='destiny'&&w.purpose==='battle'&&!w.draw.cancelled&&battleSession)for(const e of enAll(side)){
  if(!activeBattleUnits(side).includes(e.card)||w.enUnitDestinyUsed?.includes(e.card.instanceId))continue;
  const c=e.card,members=activeBattleUnits(side),solo=c.id==='Light:1025'&&w.side===enemy&&(members.some(x=>x!==c&&enChewie(x))||isExteriorPlanetSite(state.locations[e.slot])&&members.some(x=>x!==c&&enTrait(x,'scout'))),igar=c.id==='Dark:496'&&members.some(x=>ccPersona(x,'Veers')||ccPersona(x,'Tagge'));
  if((solo||igar)&&forceBudget(side)>=2)out.push(enUnitPay(c,'cancelBattleDestiny',igar?'Igar: Kampfschicksal aufheben und neu ziehen (2 Macht)':'Solo: gegnerisches Kampfschicksal aufheben (2 Macht)',2,()=>{w.draw.cancelled=true;(w.enUnitDestinyUsed??=[]).push(c.instanceId);if(igar)w.redraw=true;return true;},{scope:'battle'}));
 }
 if(w.kind==='battle'&&w.side===enemy&&isExteriorPlanetSite(state.locations[slot]))for(const e of enAt(side,slot,'Light:2226')){
  const sources=enAll(side).filter(t=>t.slot===slot&&cardAbility(t.card)>0);if(!sources.length||sources.some(t=>!enTrait(t.card,'scout'))||enUsed(e.card,'topScout','battle')||!enOwn(side).deck.length)continue;
  out.push(enOption(e.card,'topScout',[],'Bruckman: oberste Reserve-Karte aufdecken',()=>{enMark(e.card,'topScout','battle');const top=enOwn(side).deck.at(-1);enRecord(e.card,top.name+' aufgedeckt.');if(enTrait(top,'scout')){const options=jpDeployOptions(side,e.card,'deck',c=>c===top,{site:slot,free:true});if(options.length)enChoose(side,e.card,'BruckmanDeploy',options.map((option,i)=>({args:[i],label:option.label,option})),choice=>choice.option.resolve(side));}return true;},{scope:'battle'}));
 }
 if(w.kind==='characterLost'&&w.side===side&&w.duringBattle){
  const c=w.fallen;if(c.id==='Light:2582'&&enOwn(side).lost.includes(c))out.push(enOption(c,'usedInstead',[],'Threepio in die Used Pile legen',()=>{enOwn(side).lost.splice(enOwn(side).lost.indexOf(c),1);enOwn(side).used.push(c);return true;}));
  if(w.forfeited)for(const e of enAt(side,slot,'Light:537'))if(!enUsed(e.card,'fxSave')&&enPresent(side,slot).some(c=>/\bFX\b/i.test(c.name+' '+c.subType))&&enOwn(side).lost.includes(c))out.push(enUnitPay(e.card,'fxSave','Gerade forfeiteten Charakter in die Used Pile legen',0,()=>{enOwn(side).lost.splice(enOwn(side).lost.indexOf(c),1);enOwn(side).used.push(c);return true;}));
 }
 return out;
});
const enUpdatedDefense=updatedShotDefense;
updatedShotDefense=function(shot,...args){return enEnabled()&&shot.enRoar?4:enUpdatedDefense(shot,...args);};
const enTydiriumDeployBase={craft:baseCraftDeployCost,power:cardPowerModifier,view:cardInformationChoices,finish:finishCardInformation,lossChoices:PremiereGame.lossChoices,beginLoss:beginForceLoss,settle:settlePileInterrupt,finishPile:finishPileInterrupt,spice:progressSpiceMines};
baseCraftDeployCost=function(c,loc,side,...args){if(enEnabled()&&c.id==='Light:2655'){const previous=state.enTydiriumPresence;state.enTydiriumPresence=side;try{return enTydiriumDeployBase.craft(c,loc,side,...args);}finally{state.enTydiriumPresence=previous;}}return enTydiriumDeployBase.craft(c,loc,side,...args);};
cardPowerModifier=function(c,side,slot,...args){let n=enTydiriumDeployBase.power(c,side,slot,...args);if(enEnabled()&&enEntry(c)?.carriers.some(v=>enBike(v)&&enCrew(v).some(o=>o.card===c&&o.role==='pilot')))n=-(c.power??0);return n;};
cardInformationChoices=function(frame){let choices=enTydiriumDeployBase.view(frame);if(!enEnabled())return choices;
 if(frame.mode==='scanning'&&enHas(frame.opponent,'Light:536'))choices=choices.filter(o=>o.args[0]!=='move'||!((frame.shown[o.args[1]].subType==='Rebel')&&(cardAbility(frame.shown[o.args[1]])<3||frame.shown[o.args[1]].set==='8')));
 return choices;
};
finishCardInformation=function(side,...args){const frame=state.pendingCardView;
 if(enEnabled()&&frame?.mode==='scanning'&&args[0]==='move'&&!cardInformationChoices(frame).some(o=>JSON.stringify(o.args)===JSON.stringify(args)))return false;
 return enTydiriumDeployBase.finish(side,...args);
};
beginForceLoss=function(payer,amount,terms){if(enEnabled()&&terms.reason==='drain'&&enAll(PremiereGame.otherSide(payer),'Light:1057').some(e=>enOnPlanet(e.slot,'endor')&&(e.slot===terms.locationIndex||adjacentSites(e.slot,terms.locationIndex))))terms={...terms,enGraak:true};return enTydiriumDeployBase.beginLoss(payer,amount,terms);};
PremiereGame.lossChoices=function(position,side,...args){const choices=enTydiriumDeployBase.lossChoices(position,side,...args);return enEnabled()&&position===state&&position.pendingForceLoss?.enGraak&&PremiereGame.reserveCards(enOwn(side).deck).length?choices.filter(o=>o.args[0]==='deck'):choices;};
settlePileInterrupt=function(frame){
 const result=enTydiriumDeployBase.settle(frame);if(enEnabled()&&!frame.cancelled&&enTitle(frame.card)==='on the edge'&&state.pendingCardView?.mode==='optionalRetrieval'&&enHas(PremiereGame.otherSide(frame.side),'Dark:1757'))state.pendingCardView.amount=Math.max(0,state.pendingCardView.amount-3);return result;
};
progressSpiceMines=function(slot,effect){const match=enEnabled()&&effect.escort?.id==='Dark:2238'&&enEntry(effect.escort)?.slot===slot;const result=enTydiriumDeployBase.spice(slot,effect);if(match)PremiereGame.retrieveForce(state,'Dark',4);return result;};
alterTarget=function(c,...args){if(enEnabled()&&(enTitle(c)==='special delivery'&&enHas(enOwner(c),'Dark:540')||enTitle(c)==='spice mines of kessel'&&enEffects(c.id).some(e=>e.escort?.id==='Dark:2238')))return false;return enClauseBase.alter(c,...args);};
enTiming.push(event=>{if(event!=='battle:start'||!battleSession)return [];for(const side of PremiereGame.sides)if(enDresselianBattle(side,battleSession.site))for(const c of activeBattleUnits(side).filter(c=>c.id==='Light:776'&&enLive(c)))scheduleBattleDestiny(side,'power',1);return [];});
const enShieldTechnicianCost=craftDeployCost;
craftDeployCost=function(c,loc,side,...args){let n=enShieldTechnicianCost(c,loc,side,...args);if(!enEnabled()||n===null||c.type==='Vehicle'&&enTrait(c,'ewok'))return n;const slot=state.locations.indexOf(loc),onEndor=sitePlanet(loc)==='endor'||isSystem(loc)&&enTitle(loc)==='endor',mobile=loc.locationTags?.includes('Mobile')&&enOnPlanet(slot,'endor');if(!onEndor&&!mobile)return n;for(const e of enAll(PremiereGame.otherSide(side),'Dark:1758'))if(/bunker/.test(enTitle(state.locations[e.slot]))||e.carriers.some(v=>/star destroyer/i.test(v.subType))&&enTitle(state.locations[e.slot])==='endor')n+=costTerm(1,e.card,'Shield Technician: Gegnerisches Schiff / Fahrzeug nach Endor +1');return costFloor(n);};
const enCreatureUnitBase={start:startCreatureFight,power:creaturePower,resolve:resolveCreaturePower,top:dagoResolveTop,destiny:printedBattleDestiny};
startCreatureFight=function(entry,side,fighters,prey,resume){
 if(!enEnabled()||!prey)return enCreatureUnitBase.start(entry,side,fighters,prey,resume);
 const rabin=enAt(side,prey.slot,'Light:2007').find(e=>e.card!==prey.card&&PremiereLocations.present(state,e.card,prey.slot));
 if(!rabin)return enCreatureUnitBase.start(entry,side,fighters,prey,resume);
 return enChoose(side,rabin.card,'SubstituteRabin',[{args:['replace'],label:'Rabin statt '+prey.card.name+' angreifen lassen'},{args:['keep'],label:prey.card.name+' bleibt Ziel'}],choice=>enCreatureUnitBase.start(entry,side,choice.args[0]==='replace'?[rabin.card]:fighters,choice.args[0]==='replace'?rabin:prey,resume));
};
creaturePower=function(c,...args){return enCreatureUnitBase.power(c,...args)+(enEnabled()&&c.id==='Light:2007'&&enLive(c)?2:0);};
resolveCreaturePower=function(draw){const a=state.creatureAttack,rabin=enEnabled()&&a?.fighters.find(c=>c.id==='Light:2007'&&enLive(c));if(!rabin||a.enRabinChosen)return enCreatureUnitBase.resolve(draw);return enChoose(a.fighterSide,rabin,'RabinDestiny',[{args:['yes'],label:'Rabin: eine zusätzliche Angriffsschicksalskarte ziehen'},{args:['no'],label:'Ohne zusätzliche Schicksalskarte'}],choice=>{a.enRabinChosen=true;a.enRabinStandard=draw;a.enRabinDraw=choice.args[0]==='yes';enCreatureUnitBase.resolve(draw||a.enRabinDraw);});};
const enRabinDraw=drawDestinySeries;
drawDestinySeries=function(side,kind,count,modifier,done,rows){if(enEnabled()&&kind==='attack'&&state.creatureAttack?.enRabinDraw&&state.creatureAttack.fighterSide===side){const a=state.creatureAttack;count+=a.enRabinStandard?1:0;}return enRabinDraw(side,kind,count,modifier,done,rows);};
printedBattleDestiny=function(c,...args){const n=enCreatureUnitBase.destiny(c,...args);return enEnabled()&&Number.isFinite(n)&&c.enVesdenShield===state.game.timing.turn?n+3:n;};
dagoResolveTop=function(side,next){
 const top=enOwn(side).deck.at(-1),vesden=enEnabled()&&top?.id==='Light:1768'&&enAll(side,'Dark:1759').find(e=>state.locations[e.slot]?.cardIcons?.includes('Scomp Link')||enPresent(side,e.slot).some(c=>c.cardIcons?.includes('Scomp Link')));
 if(!vesden||top.enVesdenResolving)return enCreatureUnitBase.top(side,next);
 top.enVesdenResolving=true;
 const finish=()=>enCreatureUnitBase.top(side,()=>{delete top.enVesdenResolving;next();});
 enChoose(side,vesden.card,'ShieldChoice',[{args:['yes'],label:'Vesden: je einen Charakter pro Schauplatz schützen'},{args:['no'],label:'Nicht schützen'}],choice=>{
  if(choice.args[0]==='no'){finish();return;}const locations=[...new Set(enAll(side).filter(e=>e.card.type==='Character').map(e=>e.slot))];
  const pick=()=>{const slot=locations.shift();if(slot===undefined){finish();return;}enChoose(side,vesden.card,'ShieldCharacter',enAt(side,slot).filter(e=>e.card.type==='Character').map(e=>({args:[e.card.instanceId],card:e.card,label:e.card.name+' · Destiny +3 bis Zugende'})),choice=>{choice.card.enVesdenShield=state.game.timing.turn;pick();});};pick();
 });
};
const enBadFeelingCost=dagoDeployModifier;
dagoDeployModifier=function(c,side,slot){let n=enBadFeelingCost(c,side,slot);if(!enEnabled()||!['5','6','8'].includes(c.set)||!enEffects('Dark:185',PremiereGame.otherSide(side)).length||!/luke|leia|han|chewbacca|lando|yoda|obi-wan/.test(enTitle(c)))return n;const threepio=enAll(side,'Light:2582').some(e=>e.slot===slot||sitePlanet(state.locations[e.slot])&&sitePlanet(state.locations[e.slot])===sitePlanet(state.locations[slot]));if(threepio)n-=2;return n;};
const enLateClauseBase={ccSettle:ccSettleInterrupt,delivery:ccCaptiveReward,choose:ccChoose,shot:hothResolveShot,artillery:hothArtilleryShots,travel:travelOptions};
ccSettleInterrupt=function(frame,parent){if(!enEnabled()||frame.mode!=='cc:offEdge'||!enHas(PremiereGame.otherSide(frame.side),'Dark:1757'))return enLateClauseBase.ccSettle(frame,parent);if(frame.cancelled)return finishPileInterrupt(frame);drawDestinySeries(frame.side,'offTheEdge',1,0,draws=>{const n=PremiereBattle.total(draws),delta=n===null?null:n-(PremiereBattle.printedDestiny(frame.entry.card)??0);const done=()=>finishPileInterrupt(frame);if(delta===null)done();else if(delta>0)PremiereGame.retrieveForce(state,frame.side,Math.max(0,delta-3),done);else if(delta<0)dagoLoss(frame.side,-delta,frame.card.name,done);else{loseTableCard(frame.side,frame.entry.slot,frame.entry.card);done();}});};
ccCaptiveReward=function(card,escort,slot){const prior=state.enDrazinDelivery;state.enDrazinDelivery=enEnabled()&&escort?.id==='Dark:540';try{return enLateClauseBase.delivery(card,escort,slot);}finally{state.enDrazinDelivery=prior;}};
ccChoose=function(side,source,mode,choices,done,extra){if(!enEnabled()||mode!=='SpecialDelivery'||!state.enDrazinDelivery)return enLateClauseBase.choose(side,source,mode,choices,done,extra);return enLateClauseBase.choose(side,source,mode,choices,choice=>{done(choice);let remaining=2;const pick=()=>{if(!remaining--||!enOwn(side).lost.length)return;enChoose(side,source,'DrazinExtra',[...enOwn(side).lost.map(c=>({args:[c.instanceId],card:c,label:c.name+' zusätzlich auf die Hand'})),{args:['pass'],label:'Keine weitere Karte nehmen'}],choice=>{if(!choice.card)return;enOwn(side).lost.splice(enOwn(side).lost.indexOf(choice.card),1);enOwn(side).hand.push(choice.card);pick();});};pick();},extra);};
travelOptions=function(c,side,from,to,...args){if(!enEnabled()||c.id!=='Light:2225')return enLateClauseBase.travel(c,side,from,to,...args);const had=c.cloudCityLandspeedTurn;c.cloudCityLandspeedTurn=state.game.timing.turn;try{return enLateClauseBase.travel(c,side,from,to,...args);}finally{if(had===undefined)delete c.cloudCityLandspeedTurn;else c.cloudCityLandspeedTurn=had;}};
enProviders.push(side=>{
 const out=[],own=enOwn(side);if(state.activeSide!==side)return out;
 if(state.phase===2&&!battleSession)for(const c of own.hand.filter(c=>['Light:897','Light:915'].includes(c.id)&&withinDeploymentLimit(c,side)))for(const [slot,loc]of state.locations.entries())if(c.id==='Light:897'?enOnPlanet(slot,'endor')&&isExteriorPlanetSite(loc):isSite(loc)&&loc.locationTags?.includes('Interior')&&enOccupy(side,slot))out.push(enOption(c,'siteWeaponDeploy',[c.instanceId,slot],c.name+' am Ort ausspielen',()=>{const at=own.hand.indexOf(c);if(at<0)return false;own.hand.splice(at,1);(state.locationWeapons??={})[slot]??=[];state.locationWeapons[slot].push(c);openDeploymentReaction(side,[c]);return true;},{site:slot}));
 if(state.phase===4&&!battleSession)for(const e of enAll(side).filter(e=>['Light:375','Light:2225'].includes(e.card.id)&&!state.movedThisTurn?.includes(e.card)))for(const [to,loc]of state.locations.entries()){
  const c=e.card,move=travelOptions(c,side,e.slot,to).find(m=>m.kind==='Landspeed');if(!move)continue;
  if(c.id==='Light:375')for(const cannon of (state.locationWeapons?.[e.slot]??[]).filter(w=>enTitle(w)==='medium repeating blaster cannon'&&enOwner(w)===side))out.push(enOption(c,'moveCannon',[cannon.instanceId,to],'Yutani und Medium Repeating Blaster Cannon kostenlos bewegen',()=>{const row=state.locationWeapons[e.slot];row.splice(row.indexOf(cannon),1);(state.locationWeapons[to]??=[]).push(cannon);detachTableCard(side,e.slot,c);own.board[to].push(c);hothMoved(side,c,e.slot,to);(state.movedThisTurn??=[]).push(c);return true;},{site:to}));
  if(c.id==='Light:2225'&&isExteriorPlanetSite(state.locations[e.slot])&&forceBudget(side)>=move.cost)out.push(enOption(c,'scoutGroup',[to],'Brooks mit Scouts bewegen ('+move.cost+' Macht)',()=>{spendForce(side,move.cost);const scouts=enPresent(side,e.slot).filter(x=>x!==c&&enTrait(x,'scout')&&!state.movedThisTurn?.includes(x)&&!movementPrevented(x)),group=[c];const finish=()=>{for(const unit of group)if(detachTableCard(side,e.slot,unit)){own.board[to].push(unit);hothMoved(side,unit,e.slot,to);(state.movedThisTurn??=[]).push(unit);}};const pick=()=>{const scout=scouts.shift();if(!scout){finish();return;}enChoose(side,c,'MoveScout',[{args:['yes'],label:scout.name+' kostenlos mitnehmen'},{args:['no'],label:scout.name+' zurücklassen'}],choice=>{if(choice.args[0]==='yes')group.push(scout);pick();});};pick();return true;},{site:to,cost:move.cost}));
 }
 return out;
});
hothArtilleryShots=function(side,timing='weapons',battle=battleSession,budget=forceBudget(side),outside=false){const shots=enLateClauseBase.artillery(side,timing,battle,budget,outside);if(!enEnabled()||timing!=='weapons'||outside||!battle)return shots;for(const [slot,list]of Object.entries(state.locationWeapons??{})){const from=Number(slot);for(const w of list.filter(w=>w.id==='Light:897'&&enOwner(w)===side&&enLive(w)&&!battle.usedWeapons?.includes(w)))for(const operator of enPresent(side,from).filter(c=>enTrait(c,'ewok')))for(const t of enAll(PremiereGame.otherSide(side)).filter(e=>e.card.type==='Vehicle'&&Number.isFinite(e.card.armor)&&(e.slot===from||adjacentSites(e.slot,from))&&e.slot===battle.site&&PremiereLocations.present(state,e.card,e.slot)))shots.push(V3Battle.shot({host:operator,weapon:w,target:t.card,targetSlot:t.slot,from,cost:0,draws:1,bonus:enPresent(side,from).filter(c=>enTrait(c,'ewok')).length,defense:t.card.armor,effect:'enCatapult',args:['enCatapult',w.instanceId,operator.instanceId,t.card.instanceId],label:w.name+' → '+t.card.name},w,operator,t.card));}return shots;};
hothResolveShot=function(side,shot,total,draws,done){if(!enEnabled()||shot.effect!=='enCatapult')return enLateClauseBase.shot(side,shot,total,draws,done);const hit=total!==null&&total>shot.defense;if(hit)shot.target.crashed=true;if(battleSession)recordBattleShot(battleSession,side,shot,total,shot.defense,hit);done();return true;};
enContinuousProviders.push(()=>{for(const [key,list]of Object.entries(state.locationWeapons??{}))for(const c of list.slice())if(c.id==='Light:915'&&enLive(c)&&enControl(PremiereGame.otherSide(enOwner(c)),Number(key))){list.splice(list.indexOf(c),1);enOwn(enOwner(c)).used.push(c);}});
enResponses.push((side,w)=>{if(w.kind!=='finishedBattle'||w.winner!==PremiereGame.otherSide(side)||state.enLastBattleInitiator===side)return [];return (state.locationWeapons?.[w.site]??[]).filter(c=>c.id==='Light:915'&&enOwner(c)===side&&enLive(c)).map(c=>enOption(c,'explode',[],'Explosive Charge zünden',()=>{drawDestinySeries(side,'enExplosiveCharge',1,0,draws=>{const n=PremiereBattle.total(draws);if(n!==null&&n>4){for(const actor of PremiereGame.sides)for(const unit of enOwn(actor).board[w.site].slice())loseTableCard(actor,w.site,unit);for(const weapon of (state.locationWeapons[w.site]??[]).slice())loseTableCard(enOwner(weapon),w.site,weapon);for(const effect of (state.locationEffects[w.site]??[]).slice())if(effect.card.type!=='Effect')cancelLocationEffect(w.site,effect);}else loseTableCard(side,w.site,c);});return true;}));});
enTiming.push(event=>{if(event==='battle:start'&&battleSession)state.enLastBattleInitiator=battleSession.initiator;return [];});
const enFinalUnitBase={shot:weaponShot,shoot:shootWeapon,finish:finishPileInterrupt,resolve:hothResolveShot,power:hothBattlePower,attrition:battleAttritionAgainst,forfeit:battleForfeitValue,gallery:seGalleryTargets};
weaponShot=function(w,h,t,d){const shot=enFinalUnitBase.shot(w,h,t,d);if(!shot||!enEnabled())return shot;if(h.id==='Light:1526'&&w.id==='Light:42'){const previous=battleSession?.enGreeveTarget?.[w.instanceId];if(battleSession?.repeatingWeapon===w&&previous&&previous!==t.instanceId)return null;shot.repeats=true;if(battleSession?.repeatingWeapon===w)V3Battle.change(shot,'cost',2,h,'Greeve: wiederholt gegen dasselbe Ziel feuern');}return shot;};
shootWeapon=function(side,shot,done){if(!enEnabled())return enFinalUnitBase.shoot(side,shot,done);if(shot.host?.id==='Light:1526'&&battleSession)(battleSession.enGreeveTarget??={})[shot.weapon.instanceId]=shot.target.instanceId;const before=state.enShootingShot;state.enShootingShot=shot;return enFinalUnitBase.shoot(side,shot,()=>{state.enShootingShot=before;done();});};
finishPileInterrupt=function(frame){if(enEnabled()&&frame.card?.id==='Light:2308'&&frame.shot?.host?.id==='Light:543'&&frame.shot.weapon.id==='Light:42'&&frame.shot.target.type==='Character'&&adjacentSites(frame.shot.from,frame.shot.targetSlot))frame={...frame,rule:{...frame.rule,pile:'Used'}};return enFinalUnitBase.finish(frame);};
seGalleryTargets=function(side,w,from,place){const slots=enFinalUnitBase.gallery(side,w,from,place);if(!enEnabled())return slots;const host=enEntry(w)?.carriers[0];return w.id==='Light:42'||w.id==='Dark:164'&&host?.id==='Dark:2500'?[...new Set([...slots,...state.locations.flatMap((loc,slot)=>isSite(loc)&&adjacentSites(from,slot)?[slot]:[])])]:slots;};
battleForfeitValue=function(c,side,...args){const n=enFinalUnitBase.forfeit(c,side,...args);if(!enEnabled()||!battleSession||c.type!=='Character')return n;const slot=battleSession.site,delevar=enAll(side,'Light:537').some(e=>e.slot===slot||enOnPlanet(slot,'hoth')&&/echo med lab/.test(enTitle(state.locations[e.slot])));return delevar?Math.max(n??0,cardForfeitValueAt(c,side,slot)):n;};
hothResolveShot=function(side,shot,total,draws,done){if(!enEnabled()||shot.effect!=='concussion'||shot.host?.id!=='Light:2232')return enFinalUnitBase.resolve(side,shot,total,draws,done);const value=draws.find(d=>!d.cancelled)?.value,slot=shot.targetSlot??battleSession?.site;if(Number.isFinite(value)&&value!==0)for(const e of enUnits().slice())if(e.slot===slot&&PremiereLocations.presentAt(e,slot)&&['Character','Weapon','Device'].includes(e.card.type)&&!(e.side===side&&e.card.type==='Character')&&PremiereBattle.printedDestiny(e.card)===value&&enEntry(e.card))loseTableCard(e.side,slot,e.card);const weapon=enEntry(shot.weapon);if(weapon)loseTableCard(weapon.side,weapon.slot,shot.weapon);if(battleSession)recordBattleShot(battleSession,side,shot,total,null,Number.isFinite(value));done();return true;};
enResponses.push((side,w)=>{const shot=state.enShootingShot??state.seFiringShot;if(w.kind!=='destiny'||w.side!==side||w.purpose!=='weapon'||w.draw.enJunkinAdjusted||shot?.host?.id!=='Light:2232'||shot.effect!=='concussion')return [];return [-1,0,1].map(n=>enOption(shot.host,'grenadeAdjust',[n],'Junkin: Granaten-Destiny '+(n>0?'+':'')+n,()=>{w.draw.enJunkinAdjusted=true;V3Battle.drawChange(w.draw,Math.max(0,w.draw.value+n),shot.host,'Junkin: gewählter Granaten-Destiny-Modifikator');return true;}));});
enProviders.push(side=>{if(!battleSession||battleSession.damage||battleSession.segment!=='power'||battleSession.lightCard===null||battleSession.darkCard===null)return [];const out=[];for(const c of activeBattleUnits(side).filter(c=>c.id==='Dark:2224'&&enLive(c)&&!enUsed(c,'barich','battle')))if(activeBattleUnits(side).some(x=>x!==c&&enTrait(x,'biker scout'))&&battleSession.battleDrawSucceeded?.[PremiereGame.otherSide(side)])out.push(enUnitPay(c,'barich','Barich: Kampfschicksal gegen gegnerische Stärke und Zermürbung',0,()=>{drawDestinySeries(side,'battle',1,0,draws=>{const amount=PremiereBattle.total(draws);if(amount!==null)(battleSession.enBarich??={})[side]={amount,source:V3Battle.ref(c)};});return true;},{scope:'battle'}));return out;});
hothBattlePower=function(side,...args){let n=enFinalUnitBase.power(side,...args);if(enEnabled()&&battleSession){const row=battleSession.enBarich?.[PremiereGame.otherSide(side)];if(row)n-=combatTerm(row.amount,row.source,'Barich: gegnerische Gesamtstärke senken','teamPower');}return n;};
battleAttritionAgainst=function(side,...args){const n=enFinalUnitBase.attrition(side,...args);return enEnabled()&&battleSession&&n!==null?Math.max(0,n-(battleSession.enBarich?.[side]?.amount??0)):n;};
const enLocalTroubleSettle=settlePileInterrupt;
settlePileInterrupt=function(frame){const local=enEnabled()&&!frame.cancelled&&frame.rule?.mode==='localTrouble',before=state.enLocalTrouble;state.enLocalTrouble=local;try{return enLocalTroubleSettle(frame);}finally{state.enLocalTrouble=before;}};
enTiming.push(event=>{if(event==='battle:start'&&battleSession&&state.enLocalTrouble)for(const side of PremiereGame.sides)for(const c of activeBattleUnits(side).filter(c=>c.id==='Dark:535'&&enLive(c)))scheduleBattleDestiny(side,'power',1);return [];});
const enNobleOptions=nobleSacrificeOptions;
nobleSacrificeOptions=function(side,w){return enNobleOptions(side,w).map(o=>enEnabled()&&enHas(PremiereGame.otherSide(side),'Dark:2238')?{...o,amount:Math.max(0,o.amount-3)}:o);};
// Number changes affect every use of a destiny number, including inserts.
const enPrintedDestinyNumber=PremiereBattle.printedDestiny;
PremiereBattle.printedDestiny=function(c,...args){const n=enPrintedDestinyNumber(c,...args);return enEnabled()&&Number.isFinite(n)&&c.enVesdenShield===state.game.timing.turn?n+3:n;};
printedBattleDestiny=function(c,...args){return enCreatureUnitBase.destiny(c,...args);};
const enSurfaceBase={stats:craftStats,shots:baseBattleWeaponOptions};
craftStats=function(c,slot,...args){const result=enSurfaceBase.stats(c,slot,...args);if(enEnabled()&&state.enSurfaceQuote&&c.id==='Light:2904'&&isSite(state.locations[slot])&&permanentPilotAbility(c)!==null)result.powered=true;return result;};
baseBattleWeaponOptions=function(...args){if(!enEnabled())return enSurfaceBase.shots(...args);const before=state.enSurfaceQuote;state.enSurfaceQuote=true;try{return enSurfaceBase.shots(...args).filter(o=>o.host?.id!=='Light:2904'||!isSite(state.locations[o.from])||enTitle(o.weapon)==='surface defense cannon');}finally{state.enSurfaceQuote=before;}};
enContinuousProviders.push(()=>{for(const e of enAll(null,'Light:2655'))e.card.cloudCityStolen=true;});
queueRuleResponse=function(frame){if(enEnabled()&&frame.kind==='finishedBattle'&&frame.winner&&!frame.enOrrimaarko){frame.enOrrimaarko=true;const side=frame.winner,enemy=PremiereGame.otherSide(side),source=enAt(side,frame.site,'Light:1860').find(e=>frame.participants?.[side]?.includes(e.card));if(source&&frame.participants?.[enemy]?.some(c=>PremiereUnits.hasSubtype(c,"Imperial")))(state.hothDeferred??=[]).push(()=>dagoLoss(enemy,2,source.card.name,()=>{}));}return enClauseBase.queue(frame);};
const enCatapultAllEwoks=hothArtilleryShots;
hothArtilleryShots=function(...args){const shots=enCatapultAllEwoks(...args);if(!enEnabled())return shots;for(const shot of shots)if(shot.effect==='enCatapult')V3Battle.change(shot,'bonus',PremiereGame.sides.flatMap(side=>enPresent(side,shot.from)).filter(c=>enTrait(c,'ewok')).length,shot.weapon,'Ewok Catapult: jeder anwesende Ewok');return shots;};
const enKensaricCraftCost=craftDeployCost;
craftDeployCost=function(c,loc,side,...args){let n=enKensaricCraftCost(c,loc,side,...args);if(!enEnabled()||n===null||!['Vehicle','Starship'].includes(c.type))return n;const slot=state.locations.indexOf(loc);if(isExteriorPlanetSite(loc)&&enBattleground(slot))for(const e of enAt(PremiereGame.otherSide(side),slot,'Light:544'))if(enPresent(e.side,slot).some(x=>x!==e.card&&enTrait(x,'scout')))n+=costTerm(enEffects().some(e=>enTitle(e.card)==='goo nee tay')?1:2,e.card,'Kensaric: gegnerische Fahrzeuge / Schiffe deploy +2 (mit Goo Nee Tay +1)',slot);return costFloor(n);};
// Per-draw battle modifiers retain their sources in the draw ledger.
const enPageMothmaDraw=drawDestinySeries;
drawDestinySeries=function(side,kind,count,modifier,done,rows=[]){
 if(!enEnabled()||kind!=='battle'||!battleSession)return enPageMothmaDraw(side,kind,count,modifier,done,rows);
 const slot=battleSession.site,present=enPresent(side,slot),page=present.find(c=>c.id==='Light:1532'),enemy=PremiereGame.otherSide(side);
 if(page&&(present.some(c=>['Derlin','Cracken','Madine'].some(name=>ccPersona(c,name)))||isExteriorPlanetSite(state.locations[slot])&&present.filter(c=>c!==page&&enTrait(c,'scout')).length>=2)){modifier++;rows=[...rows,V3Battle.row(1,page,'Lieutenant Page: jede Kampfschicksalsziehung +1')];}
 const mothma=enAll(enemy,'Light:1695').find(e=>/war room/.test(enTitle(state.locations[e.slot])));if(mothma&&isSystem(state.locations[slot])){modifier--;rows=[...rows,V3Battle.row(-1,mothma.card,'Mon Mothma: gegnerische Kampfschicksalsziehung am System −1')];}
 return enPageMothmaDraw(side,kind,count,modifier,done,rows);
};
