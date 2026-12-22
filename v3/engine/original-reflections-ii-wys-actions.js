'use strict';
// A Lost Interrupt is materialized alone, with the real hand and piles intact.
// Reuse the native Interrupt generators, then let every existing legalActions
// wrapper apply its normal prohibitions, payment checks and target protection.
const r2InterruptDispatchBase={actions:baseLegalActions};
function r2LostPlayAction(action){return !['battleForceLoss','battleHandForfeit','loseForce','buryMineCard','recycleHand','memorialExchange'].includes(action.kind);}
function r2InterruptBaseActions(position,side,request,source){
 if(!PremiereGame.sides.includes(side)||position!==state||position.gameWinner||position.pendingCardView||position.pendingCustody?.length||position.automatedPending||position.game?.timing.pending||position.pendingForceLoss)return [];
 const window=PremiereGame.responseWindow(position.game);
 // Response dispatch already omits the normal phase/deployment/movement tree.
 if(window)return r2InterruptDispatchBase.actions(position,side,request).filter(a=>a.card===source&&r2LostPlayAction(a));
 if(position.pendingReserveSearch)return [];
 const out=[],add=(options,kind)=>{for(const option of options)if(option.card===source){const action=PremiereGame.offer(currentGame(),side,kind??option.kind,option.args,option);if(r2LostPlayAction(action))out.push(action);}};
 const native=!!PremiereCardRules.entry(source).effects.length||lostRetrieval.has(source.id)||isAlter(source);
 const interrupts=()=>{
  if(!hothEnabled())return;
  for(const option of hothInterruptOptions(side))if(option.card===source){
   const mapped={mode:'interrupt',args:['interrupt',...option.choice],label:option.label,...option,hothInterrupt:true};
   add([mapped],'hothAction');
  }
 };
 const x=battleSession;
 if(x){
  if(x.resolved||position.phase!==3)return out;
  if(x.segment==='damage'){
   add(battleDamageOptions(side));
   if(x.damage.priority===side&&x.damage.debt[side].attrition>0)add(pileInterruptOptions(side).filter(o=>o.rule.mode==='droidAttrition'),'pileInterrupt');
   if(typeof dagobahEnabled==='function'&&dagobahEnabled()&&x.damage.priority===side)interrupts();
   return out;
  }
  if(x.segment==='initiation'||x.weaponTurn&&x.weaponTurn!==side||!x.weaponTurn||x.repeatingWeapon)return out;
  if(!native){interrupts();return out;}
  add(namedRetrievalOptions(side));
  add(unitReserveSearchOptions(side),'unitReserveSearch');
  add(unitTableCancelOptions(side),'unitTableCancel');
  add(limitedResourcesOptions(side),'limitedResources');
  add(gravelStormOptions(side),'gravelStorm');
  add(cardInformationOptions(side),'cardInformation');
  add(pileInterruptOptions(side),'pileInterrupt');
  interrupts();
  add(anhCharacterActions(side),'anhCharacter');
  add(shuffleOptions(side),'shufflePile');
  add(tableCancellationOptions(side),'cancelTableEffect');
  add(locationCancellationOptions(side));
  add(namedWeaponCancellationOptions(side),'cancelNamedWeapon');
  add(dodonnaCounterOptions(side),'dodonnaCounter');
  add(lateralMechanicOptions(side),'lateralMechanic');
  add(lateralRepairOptions(side),'lateralRepair');
  add(abilityPowerOptions(side),'abilityPower');
  add(holocamPowerOptions(side),'holocamPower');
  add(obiAssistOptions(side),'obiAssist');
  add(battleEffectOptions(side),'battleEffect');
  add(weaponEffectOptions(side).filter(o=>['defuse','overload','rackIn','saurinUnbolt'].includes(o.args[0])),'weaponEffect');
  return out;
 }
 const active=position.activeSide??(position.botTurn?botSide():playerSide());
 if(side===active&&side===botSide()&&position.botTurn?.decision)return out;
 if(!native){interrupts();return out;}
 add(anhCharacterActions(side),'anhCharacter');
 interrupts();
 add(weaponEffectOptions(side),'weaponEffect');
 add(shuffleOptions(side),'shufflePile');
 add(limitedResourcesOptions(side),'limitedResources');
 add(gravelStormOptions(side),'gravelStorm');
 add(cardInformationOptions(side),'cardInformation');
 add(unitReserveSearchOptions(side),'unitReserveSearch');
 add(unitTableCancelOptions(side),'unitTableCancel');
 add(pileInterruptOptions(side),'pileInterrupt');
 add(groupRelocationOptions(side),'groupRelocation');
 add(tableCancellationOptions(side),'cancelTableEffect');
 add(namedWeaponCancellationOptions(side),'cancelNamedWeapon');
 add(dodonnaCounterOptions(side),'dodonnaCounter');
 add(lateralMechanicOptions(side),'lateralMechanic');
 add(lateralRepairOptions(side),'lateralRepair');
 add(mouseUtinniOptions(side),'mouseUtinni');
 add(apprehendMigOptions(side),'apprehendMig');
 add(mobileSystemOptions(side),'moveMobileSystem');
 add(tractorDisembarkOptions(side),'tractorDisembark');
 if(position.game)add(locationCancellationOptions(side));
 if(side!==active){
  if(side===playerSide())add(duelOptions(side),'duel');
  if((currentGame()?.cardRulesVersion??latestCardRulesVersion)>=10)add(namedRetrievalOptions(side));
  return out;
 }
 add(deviceActions(side),'deviceAction');
 add(duelOptions(side),'duel');
 add(namedRetrievalOptions(side));
 if(position.phase===1){
  add(wagerOptions(side),'wager');
  add(controlTheftOptions(side),'controlTheft');
  add(recycleHandOptions(side),'recycleHand');
 }else if(position.phase===2){
  add(memorialExchangeOptions(side),'memorialExchange');
  add(navSabotageOptions(side),'navSabotage');
 }
 return out;
}
baseLegalActions=function(position,side,request){
 const source=request?.originalR2InterruptSource;
 return origEnabled()&&r2VirtualHand&&source?.type==='Interrupt'&&origOwn(side).hand.includes(source)?r2InterruptBaseActions(position,side,request,source):r2InterruptDispatchBase.actions(position,side,request);
};
