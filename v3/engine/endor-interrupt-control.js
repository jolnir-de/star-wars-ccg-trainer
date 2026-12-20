'use strict';
const endorInterruptControlBase={power:cardPowerModifier,stats:craftStats,forfeit:cardForfeitValueAt,ability:battleAbilityAt,weapon:PremiereUnits.canUseWeapon};
function endorBattleZero(card){const row=card?.endorBattleZero;return endorEnabled()&&battleSession&&row?.battle===state.game.timing.battle?row:null;}
function endorPowerZero(card){return endorTurnTerms(card,'powerZero')[0]??endorBattleZero(card);}
cardPowerModifier=function(card,...args){const value=endorInterruptControlBase.power(card,...args),zero=endorPowerZero(card);return card?.type==='Character'&&zero?V3CombatTrace.reset('modifierPower',-(card.power??0),zero.source,'Endor-Interrupt: Power auf 0 gesetzt'):value;};
craftStats=function(card,...args){const value=endorInterruptControlBase.stats(card,...args),zero=endorPowerZero(card);if(zero)value.power=V3CombatTrace.fixed('craftPower',value.power,0,zero.source,'Endor-Interrupt: Fahrzeug-Power auf 0 gesetzt');return value;};
cardForfeitValueAt=function(card,...args){const value=endorInterruptControlBase.forfeit(card,...args),zero=endorBattleZero(card);return zero?V3Forfeit.set(0,zero.source,'Compact Firepower: Forfeit für diesen Battle auf 0 gesetzt',card):value;};
PremiereUnits.canUseWeapon=function(position,host,...args){return !(position===state&&endorTurnTerms(host,'weaponsBlocked').length)&&endorInterruptControlBase.weapon(position,host,...args);};
function endorBlockedBattleAbility(card){return endorTurnTerms(card,'battleAbilityBlocked')[0];}
battleAbilityAt=function(card,slot,...args){
 let value=endorInterruptControlBase.ability(card,slot,...args);if(!endorEnabled())return value;
 const blocked=endorBlockedBattleAbility(card);
 if(card.type==='Character'&&blocked)return V3CombatTrace.fixed('ability',value??0,0,blocked.source,'Wounded Warrior: Ability zählt nicht zur Battle Destiny');
 if(!['Vehicle','Starship'].includes(card.type))return value;
 const crew=(card.occupants??[]).filter(o=>PremiereUnits.active(o.card)&&!o.card.asleep&&!excludedAtBattle(o.card,slot));
 if(card.type==='Starship'||HothRules.combat(card)){
  for(const pilot of crew.filter(o=>o.role==='pilot')){
   const row=endorBlockedBattleAbility(pilot.card),entry=seEntry(pilot.card);
   const separate=entry&&PremiereLocations.presentAt(entry,slot)&&(!battleSession?.segmented||battleSession.site!==slot||battleSession.participants?.[entry.side]?.includes(pilot.card));
   if(!separate&&!row)continue;
   const reduction=Math.min(Math.max(0,value??0),Math.max(0,pilot.card.ability??0));
   value+=V3CombatTrace.term('ability',-reduction,separate?pilot.card:row.source,separate?'Offener Fahrzeugpilot: Ability zählt beim Charakter, nicht zusätzlich im Fahrzeug':'Wounded Warrior: dieser Pilot liefert keine Battle-Destiny-Ability');
  }
 }else if(PremiereUnits.enclosed(card)&&craftStats(card,slot).powered){
  const driver=crew.find(o=>o.role==='driver'),row=driver&&endorBlockedBattleAbility(driver.card);
  if(row)return V3CombatTrace.fixed('ability',value??0,0,row.source,'Wounded Warrior: dieser Fahrer liefert keine Battle-Destiny-Ability');
 }
 return value;
};
function endorArmed(card){return !PremiereWeapons.disarmed(card)&&!!(card.permanentWeapon||card.icons?.permanentWeapon||(card.weapons??[]).some(w=>w.type==='Weapon'&&!w.kabeHeld&&!w.dagobahArmDormant&&weaponDeployCost(w,card)!==null));}
function endorDestinyTotal(draws){return draws.some(d=>!d.cancelled&&Number.isFinite(d.value))?PremiereBattle.total(draws):null;}
ccInterruptProviders.push(({card,index,side,enemy,window,add})=>{
 if(!endorEnabled()||!window)return;
 if(card.id==='Dark:510'&&window.kind==='justFired'&&window.side===side&&battleSession){
  const shot=state.endorWeaponAction,battle=battleSession,battleId=state.game.timing.battle;
  if(shot?.host!==window.shooter||!seWarrior(shot.host)||!(/\bdh-17\b/i.test(seTitle(shot.weapon))||seName(shot.weapon,'Scout Blaster')))return;
  for(const target of [...new Set([shot.target,...shot.targets??[]])].filter(c=>c&&seEntry(c)&&!seEntry(c).unavailable))add(card,index,'jp:endor:compactFirepower',[target.instanceId],target.name+': Compact Firepower',{pile:'Used',target,jpResolve:(_p,done)=>drawDestinySeries(side,'endorCompact',1,0,draws=>{
   const total=endorDestinyTotal(draws),entry=seEntry(target);
   if(total!==null&&entry&&!entry.unavailable){
    if(total>=1&&total<=3)endorSetTurnTerms(target,card,{weaponsBlocked:true});
    else if(total>=4&&battleSession===battle)target.endorBattleZero={battle:battleId,source:V3Battle.ref(card)};
   }
   done();
  })});
 }
 if(card.id==='Dark:2830'&&window.kind==='cloudCityHit'&&window.side===side&&window.target?.type==='Character'&&seOwner(window.target)===enemy&&seEntry(window.target)&&window.shot?.weapon&&seOwner(window.shot.weapon)===side&&!/lightsaber/i.test(window.shot.weapon.name))add(card,index,'jp:endor:woundedWarrior',[window.target.instanceId],window.target.name+': Power 0 und keine Ability zur Battle Destiny',{pile:'Used',target:window.target,jpResolve:(_p,done)=>{
  const entry=seEntry(window.target);if(entry&&!entry.unavailable)endorSetTurnTerms(window.target,card,{powerZero:true,battleAbilityBlocked:true});done();
 }});
 if(card.id==='Dark:6259'&&window.kind==='battle'&&battleSession?.site===window.site&&endorBattleEntries(side).filter(e=>e.card.type==='Character'&&characterTraits(e.card).includes('trooper')&&endorArmed(e.card)).length>=2)for(const e of endorBattleEntries(enemy).filter(e=>e.card.type==='Character'&&PremiereLocations.presentAt(e,window.site)))add(card,index,'jp:endor:dontMove',[e.card.instanceId],e.card.name+': Don’t Move!',{pile:'Used',target:e.card,jpResolve:(_p,done)=>drawDestinySeries(side,'endorDontMove',1,0,draws=>{
  const total=endorDestinyTotal(draws),entry=seEntry(e.card);
  if(total!==null&&entry&&!entry.unavailable){if(total>=3&&total<=4)endorSetTurnTerms(e.card,card,{powerZero:true});else if(total>=5)captureCharacter(e.card,entry.slot);}
  done();
 })});
});
function endorFastVehicles(side){return endorAll(side).filter(e=>e.card.type==='Vehicle'&&(craftStats(e.card,e.slot).landspeed??0)>2);}
function endorPresentEwoks(site){return PremiereGame.sides.flatMap(actor=>endorPresent(actor,site)).filter(endorEwok);}
ccInterruptProviders.push(({card,index,side,enemy,window,add})=>{
 if(!endorEnabled()||!['Dark:647','Dark:1161'].includes(card.id))return;
 if(window){
  if(card.id!=='Dark:1161'||window.kind!=='react'||window.side!==enemy||window.deploy||!Number.isInteger(window.from))return;
  const entry=seEntry(window.card);
  if(entry&&entry.slot===window.from&&endorFastVehicles(side).some(vehicle=>seSame(vehicle,entry)))add(card,index,'jp:endor:hotPursuitCancel',[],'Bewegung als React mit Hot Pursuit aufheben',{pile:'Used',target:window.card,jpResolve:(parent,done)=>{PremiereGame.cancelResponse(state.game,parent,side);done();}});
  return;
 }
 if(!endorTopLevelInterrupt(side))return;
 if(card.id==='Dark:1161'){
  const vehicles=endorFastVehicles(side);
  for(const entry of endorAll(enemy).filter(e=>e.card.type==='Vehicle'&&vehicles.some(vehicle=>seSame(vehicle,e))))add(card,index,'jp:endor:hotPursuitPower',[entry.card.instanceId],entry.card.name+': Power 0 bis Zugende',{pile:'Lost',target:entry.card,jpResolve:(_p,done)=>{if(seEntry(entry.card))endorSetTurnTerms(entry.card,card,{powerZero:true});done();}});
  return;
 }
 for(const [site,loc]of state.locations.entries())if(isSite(loc)&&endorPresent(side,site).filter(c=>c.type==='Character'&&c.subType==='Imperial').length>=2&&endorPresentEwoks(site).length)add(card,index,'jp:endor:deadEwoks',[site],loc.name+': gegen alle anwesenden Ewoks Destiny ziehen',{pile:'Lost',site,jpResolve:(_p,done)=>drawDestinySeries(side,'endorDeadEwok',1,0,draws=>{
  const drawn=endorDestinyTotal(draws),ewoks=endorPresentEwoks(site),blasters=endorAt(side,site).filter(e=>endorBlaster(e.card)&&PremiereLocations.presentAt(e,site)).length;
  if(drawn!==null&&drawn+blasters>ewoks.length)for(const ewok of ewoks){const entry=seEntry(ewok);if(entry)loseTableCard(entry.side,entry.slot,ewok);}
  done();
 })});
});
