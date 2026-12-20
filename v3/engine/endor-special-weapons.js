'use strict';
const endorSpecialWeaponBase={actions:hothActionOptions,artillery:hothArtilleryShots,resolve:hothResolveShot,power:cardPowerModifier,ferocity:hothFerocity,placement:automatedPlacementOptions,place:placeAutomatedWeapon,effects:weaponEffectOptions};
hothActionOptions=function(side){return endorSpecialWeaponBase.actions(side).filter(o=>!endorEnabled()||o.mode!=='artilleryDeploy'||o.card?.id!=='Light:897'||endorSurface(o.site)&&state.locations[o.site].locationTags.includes('Exterior'));};
hothArtilleryShots=function(side,timing='weapons',battle=battleSession,budget=forceBudget(side),outside=false){
 const shots=endorSpecialWeaponBase.artillery(side,timing,battle,budget,outside).filter(s=>!endorEnabled()||s.weapon.id!=='Light:897');
 if(!endorEnabled()||timing!=='weapons'||!outside&&(!battle||battle.lightCard!==null||battle.darkCard!==null))return shots;
 const enemy=PremiereGame.otherSide(side);
 for(const [key,weapons]of Object.entries(state.locationWeapons??{})){
  const from=Number(key);if(!endorSurface(from)||!state.locations[from].locationTags.includes('Exterior'))continue;
  for(const [weaponIndex,weapon]of weapons.entries()){
   if(weapon.id!=='Light:897'||seOwner(weapon)!==side||!seLive(weapon)||weapon.hothWeaponBlocked||battle?.usedWeapons?.includes(weapon))continue;
   for(const [operatorIndex,host]of endorPresent(side,from).filter(endorEwok).entries()){
    const remote=host.attachments?.find(c=>c.id==='Light:135'&&seLive(c));
    if(outside&&!(state.activeSide===side&&state.phase===1&&remote))continue;
    const keyUse='hothRemote:'+remote?.instanceId;if(outside&&PremiereGame.wasUsed(state.game,'phase',keyUse))continue;
    const targets=endorAll(enemy).filter(e=>e.card.type==='Vehicle'&&Number.isFinite(craftStats(e.card,e.slot).armor)&&PremiereLocations.presentAt(e,e.slot)&&(e.slot===from||adjacentSites(e.slot,from))&&(outside||e.slot===battle.site));
    for(const [index,t]of targets.entries())shots.push(V3Battle.shot({host,weapon,target:t.card,from,targetSlot:t.slot,operatorSite:from,device:outside?remote:null,deviceHost:host,cost:0,draws:1,bonus:PremiereGame.sides.flatMap(s=>endorPresent(s,from)).filter(endorEwok).length,defense:craftStats(t.card,t.slot).armor,effect:'endorCatapult',args:['hothArtillery',from,weaponIndex,operatorIndex,index],keyUse,outside,label:weapon.name+' → '+t.card.name+' (kostenfrei)'},weapon,host,t.card));
   }
  }
 }return shots;
};
hothResolveShot=function(side,shot,total,draws,complete){
 if(!endorEnabled()||!['endorCatapult','endorSpear'].includes(shot.effect))return endorSpecialWeaponBase.resolve(side,shot,total,draws,complete);
 const enemy=PremiereGame.otherSide(side);
 if(shot.effect==='endorCatapult'){
  const hit=total!==null&&total>shot.defense;if(hit)shot.target.crashed=true;
  shot.v3Comparisons={mode:'armor',total,armor:shot.defense,crash:hit};if(battleSession)recordBattleShot(battleSession,side,shot,total,shot.defense,hit);complete();return true;
 }
 drawDestinySeries(enemy,'endorSpearOpponent',1,0,opposing=>{
  const rival=opposing.length?PremiereBattle.total(opposing):null,power=shot.host.power+cardPowerModifier(shot.host,side,shot.from),attack=total===null?null:total+power,hit=attack!==null&&rival!==null&&attack>rival;
  if(hit)shot.target.endorSpearReset={turn:state.game.timing.turn,source:V3Battle.ref(shot.weapon)};
  shot.v3Comparisons={mode:'opposedDestiny',weaponDestiny:total,ewokPower:power,opponentDestiny:rival,reset:hit};if(battleSession)recordBattleShot(battleSession,side,shot,attack,rival,hit);complete();
 });return true;
};
cardPowerModifier=function(card,...args){const value=endorSpecialWeaponBase.power(card,...args);return endorEnabled()&&card.endorSpearReset?.turn===state.game.timing.turn?V3CombatTrace.fixed('modifierPower',value,-(card.power??0),card.endorSpearReset.source,'Ewok Spear: Power = 0 bis Zugende'):value;};
hothFerocity=function(card,side,draws,complete){if(endorEnabled()&&card.endorSpearReset?.turn===state.game.timing.turn){complete(0);return;}return endorSpecialWeaponBase.ferocity(card,side,draws,complete);};
automatedPlacementOptions=function(side,card,reactSite=-1,budget=Infinity){
 if(!endorEnabled()||card.id!=='Light:915')return endorSpecialWeaponBase.placement(side,card,reactSite,budget);
 if(card.side!==side||reactSite>=0)return [];
 return state.locations.flatMap((loc,slot)=>{
  if(!isSite(loc)||!loc.locationTags.includes('Interior')||!seOccupy(side,slot))return [];
  const cost=hothFreeDeploy(card,side)?0:Math.max(0,hothDeployModifier(card,side,slot)+sentryModifier(side,slot,'deploy'));return cost<=budget?[{card,slot,cost}]:[];
 });
};
placeAutomatedWeapon=function(side,card,slot){if(endorEnabled()&&card.id==='Light:915'){card.controller=side;seOwn(side).board[slot].push(card);return;}return endorSpecialWeaponBase.place(side,card,slot);};
weaponEffectOptions=function(side){return endorSpecialWeaponBase.effects(side).filter(o=>!endorEnabled()||o.args[0]!=='overload'||o.entry?.card.id!=='Light:915'||!seLive(o.entry.card));};
endorContinuousProviders.push(()=>{for(const e of endorActive(null,'Light:915'))if(seControl(PremiereGame.otherSide(e.side),e.slot))seLoseFromTable(e.card,'used');});
