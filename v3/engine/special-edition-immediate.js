'use strict';
const seImmediateBase={options:seEffectDeployOptions,settle:settleHothEffect,lost:queueCharacterLoss,finishLoss:finishPendingForceLoss,power:cardPowerModifier,craft:craftStats,immune:battleImmunity,effects:hothEffectOptions,grab:immediateEffectResponses};
const seImmuneToControl=card=>typeof origR3ImmuneToControl==='function'&&origR3ImmuneToControl(card)||typeof origTheedImmuneToControl==='function'&&origTheedImmuneToControl(card)||typeof origTatImmuneToControl==='function'&&origTatImmuneToControl(card)||seEnabled()&&['Light:1134','Light:1490','Dark:1940'].includes(card?.id);
function seImmediateFree(side){return seHasEffect(side,side==='Light'?'Light:2815':'Dark:1850');}
function seOnShuttle(side,character,ship,site){
 if(!seEnabled()||!PremiereUnits.capital(ship)||!/Star Destroyer/i.test(ship.subType??'')||!seLive(character)||!(seTrait(character,'admiral')||seTrait(character,'moff')||cardAbility(character)>5&&character.side==='Dark'))return;
 queueRuleResponse({kind:'cloudCitySEShuttled',side,character,ship,site});
}
queueCharacterLoss=function(side,card,site,...args){
 seImmediateBase.lost(side,card,site,...args);
 const battle=battleSession,result=battle?.damage?.result;
 if(!seEnabled()||card.type!=='Starship'||battle?.site!==site||!result)return;
 const winner=result.lightTotal===result.darkTotal?null:result.lightTotal>result.darkTotal?'Light':'Dark';
 if(winner&&winner!==side)queueRuleResponse({kind:'cloudCitySEStarshipLost',side:winner,site,fallen:card,participants:battle.participants[winner].slice()});
};
finishPendingForceLoss=function(pending){
 const applicable=seEnabled()&&state.pendingForceLoss===pending&&pending.reason==='drain'&&(pending.seActualLost??0)>2;
 seImmediateBase.finishLoss(pending);
 if(applicable)queueRuleResponse({kind:'cloudCitySEDrainLost',side:pending.payer,site:pending.locationIndex,amount:pending.seActualLost});
};
seEffectDeployOptions=function(side,window=null){
 const out=seImmediateBase.options(side,window);if(!seEnabled()||!window||window.side!==side)return out;
 const add=(card,index,args,label,extra)=>{if(withinDeploymentLimit(card,side))out.push({card,index,choice:[index,'seEffect',...args],label:card.name+' · '+label,cost:0,...extra});};
 seOwn(side).hand.forEach((card,index)=>{
  if(window.kind==='cloudCitySEDrainLost'&&card.id===(side==='Light'?'Light:1261':'Dark:1280')&&!window.seImmediateUsed&&window.amount>2&&state.locations.filter((_,i)=>seBattleground(i)&&seOccupy(side,i)).length>=2)add(card,index,[window.site],state.locations[window.site].name,{site:window.site,seDrainPunishment:true});
  if(window.kind==='cloudCitySEStarshipLost'&&card.id===(side==='Light'?'Light:1490':'Dark:1940'))for(const host of window.participants.filter(c=>PremiereUnits.fighter(c)&&seEntry(c)?.slot===window.site&&!seEntry(c).unavailable))add(card,index,[host.instanceId],host.name,{host,site:window.site});
  if(window.kind==='cloudCitySEShuttled'&&card.id==='Dark:82'&&seEntry(window.character)?.carriers.includes(window.ship))add(card,index,[window.character.instanceId],window.character.name+' aboard '+window.ship.name,{host:window.character,seAlertShip:window.ship});
 });return out;
};
const seImmediateAnnounce=announceHothEffect;
announceHothEffect=function(side,option,window=null){const result=seImmediateAnnounce(side,option,window);if(result&&option.seDrainPunishment&&window)window.seImmediateUsed=true;return result;};
settleHothEffect=function(frame){
 const result=seImmediateBase.settle(frame);
 if(seEnabled()&&frame.seDrainPunishment&&!frame.cancelled)dagoLoss(PremiereGame.otherSide(frame.side),2*seActiveEffects(frame.card.id).length,frame.card.name,()=>{});
 return result;
};
craftStats=function(card,slot,...args){const result=seImmediateBase.craft(card,slot,...args);if(!seEnabled())return result;for(const e of seActiveEffects().filter(e=>['Light:1490','Dark:1940'].includes(e.card.id)&&e.host===card))result.power+=combatTerm(2,e.card,'Legendary Starfighter / Pride Of The Empire','craftPower');return result;};
battleImmunity=function(side,card,slot,...args){const result=seImmediateBase.immune(side,card,slot,...args);if(!seEnabled()||seBlownAffiliation(card,side).length)return result;const e=seActiveEffects('Dark:82',side).find(e=>e.seAlertShip===card);return e?V3Protection.max(result,Infinity,e.card,'Alert My Star Destroyer!: geschützter Star Destroyer'):result;};
hothEffectOptions=function(side,window=null){return seImmediateBase.effects(side,window).map(o=>seEnabled()&&o.card.subType==='Immediate'&&seImmediateFree(side)?{...o,cost:0}:o);};
immediateEffectResponses=function(side,window){return seImmediateBase.grab(side,window).map(o=>seEnabled()&&seImmediateFree(side)?{...o,cost:0,label:o.card.name+' · kostenfrei festhalten'}:o);};
function seLegendLoss(effect){return effect.card.id==='Light:1490'?(ccPersona(effect.host,'Falcon')||seName(effect.host,'Red 5')?2:1):/TIE\/ln/i.test(effect.host.subType??'')?2:1;}
seProviders.push(side=>state.phase!==4||state.activeSide===side?[]:seActiveEffects(null,side).filter(e=>['Light:1490','Dark:1940'].includes(e.card.id)&&!seUsed(e.card,'legend','phase')).map(e=>sePayAction(e.card,'legend',[],'Gegner verliert '+seLegendLoss(e)+' Force',0,()=>{dagoLoss(state.activeSide,seLegendLoss(e),e.card.name,()=>{});return true;},{scope:'phase'})));
seTiming.push(event=>event==='phase:end'&&state.phase===4?seActiveEffects(null,PremiereGame.otherSide(state.activeSide)).filter(e=>['Light:1490','Dark:1940'].includes(e.card.id)&&!seUsed(e.card,'legend','phase')).map(e=>done=>{seMark(e.card,'legend','phase');dagoLoss(state.activeSide,seLegendLoss(e),e.card.name,done);}):[]);
seContinuousProviders.push(()=>{for(const e of seActiveEffects('Dark:82').filter(e=>!seEntry(e.host)?.carriers.includes(e.seAlertShip)))hothCancelEffect(dagoOriginalEffect(e));});

function seImmediateCost(card,side,cost){return seEnabled()&&card.subType==='Immediate'&&seImmediateFree(side)?0:cost;}

function seDeployEffectCost(card,host,side,cost){return seEnabled()&&seName(card,'Flagship')&&seActiveEffects('Dark:82',side).some(e=>e.seAlertShip===host)?0:seImmediateCost(card,side,cost);}
