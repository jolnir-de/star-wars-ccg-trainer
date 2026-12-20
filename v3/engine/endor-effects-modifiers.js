'use strict';
const endorEffectModifierBase={forfeit:cardForfeitValueAt,total:seWeaponTotalRows,battle:hothBattleDestinyResult,alter:alterTarget,defense:PremiereWeapons.defense,weaponCost:weaponDeployCost,weaponPrice:weaponDeploymentPrice,devicePrice:deviceDeploymentPrice,destiny:seDestinyCardRows,fired:markWeaponFired,power:hothBattlePower};
const endorNonunique=card=>card.uniquenessLimit!==1;
const endorBlaster=card=>card?.type==='Weapon'&&(/\bblaster\b/i.test(card.name)||card.characteristics?.some(t=>/\bblaster\b/i.test(t)));
function endorTrainingEffect(card,side){const id=card.subType==='Rebel'?'Light:507':card.subType==='Imperial'?'Dark:1256':null;return id&&endorNonunique(card)&&(card.weapons??[]).some(w=>endorNonunique(w)&&endorBlaster(w))?seActiveEffects(id,side)[0]:null;}
function endorScrambleImmune(card){return endorEnabled()&&endorBikerScout(card)&&seActiveEffects('Dark:241').length>0;}
cardForfeitValueAt=function(card,side,slot,...args){let value=endorEffectModifierBase.forfeit(card,side,slot,...args);if(!endorEnabled()||card.type!=='Character')return value;
 const add=(id,amount,label,own=true)=>{const source=seActiveEffects(id,own?side:null)[0];if(source)value+=V3Forfeit.add(amount,source.card,label);};
 const training=endorTrainingEffect(card,side);if(training)value+=V3Forfeit.add(2,training.card,'Ausbildung mit nicht einzigartigem Blaster: Forfeit +2');
 if(card.uniquenessLimit===1&&cardAbility(card)<3){if(card.subType==='Rebel')add('Light:1317',2,'Insurrection: einzigartiger Rebel mit Ability < 3',false);if(card.subType==='Imperial')add('Dark:1258',2,'Imperial Arrest Order: einzigartiger Imperial mit Ability < 3',false);}
 if(endorNonunique(card)&&endorScout(card))add('Light:1216',1,'I Hope She’s All Right: nicht einzigartiger Scout Forfeit +1');
 if(endorBikerScout(card))add('Dark:2193',1,'Search And Destroy: Biker Scout Forfeit +1',false);
 return value;
};
seWeaponTotalRows=function(side,shot){const rows=endorEffectModifierBase.total(side,shot);if(endorEnabled()){const training=endorTrainingEffect(shot.host,side);if(training)rows.push(V3Battle.row(1,training.card,'Ausbildung: gesamte Waffen-Destiny +1'));}return rows;};
hothBattleDestinyResult=function(side,draws,totals,...args){const result=endorEffectModifierBase.battle(side,draws,totals,...args);if(!endorEnabled()||!battleSession||!draws.some(d=>!d.cancelled))return result;const rows=[];for(const e of endorBattleEntries(side).filter(e=>endorPresent(side,battleSession.site).includes(e.card))){const effect=endorTrainingEffect(e.card,side);if(effect)rows.push(V3Battle.row(1,effect.card,'Ausbildung: kumulativer Bonus je anwesendem ausgerüstetem Charakter'));}const key=side.toLowerCase()+'Destiny';if(Number.isFinite(battleSession[key]))battleSession[key]+=rows.reduce((n,r)=>n+r.value,0);(battleSession.seBattleDestinyRows??={})[side]=[...battleSession.seBattleDestinyRows?.[side]??[],...rows];return result;};
alterTarget=function(card,...args){if(endorEnabled()&&['Light:507','Dark:1256'].includes(card.id))return !endorAll(seOwner(card)).some(e=>endorNonunique(e.card)&&endorBlaster(e.card));return endorEffectModifierBase.alter(card,...args);};
PremiereWeapons.defense=function(card,ability,stats){
 if(endorEnabled()&&card?.type==='Character'){
  const source=endorBikerScout(card)?seActiveEffects('Dark:241')[0]:characterTraits(card).includes('stormtrooper')?seActiveEffects('Dark:106')[0]:null;
  if(source){const armor=V3CombatTrace.fixed('armor',card.armor??0,endorBikerScout(card)?3:4,source.card,'Rüstung durch Ausrüstung / Legion');return endorEffectModifierBase.defense({...card,armor},ability,stats);}
 }return endorEffectModifierBase.defense(card,ability,stats);
};
function endorGearEquipment(card){return ['scout blaster','comlink','dh-17 blaster','blaster rack'].includes(seTitle(card));}
function endorLegionEquipment(card){return card.characteristics?.includes('blaster rifle')||['stormtrooper utility belt','blaster scope'].includes(seTitle(card));}
weaponDeployCost=function(weapon,host,...args){let cost=endorEffectModifierBase.weaponCost(weapon,host,...args);if(cost===null||!endorEnabled())return cost;const side=seOwner(host),gear=seActiveEffects('Dark:241')[0],legion=seActiveEffects('Dark:106',side)[0];if(gear&&endorGearEquipment(weapon))return costSet(0,gear.card,'Biker Scout Gear: benannte Ausrüstung kostenlos');if(legion&&endorLegionEquipment(weapon))cost=costFloor(cost+costTerm(-1,legion.card,'An Entire Legion: Blaster Rifle deploy −1'));return cost;};
weaponDeploymentPrice=function(side,weapon,mount,base,free=false){const gear=endorEnabled()&&endorGearEquipment(weapon)&&seActiveEffects('Dark:241')[0];return gear?equipmentPrice(side,mount,costSet(0,gear.card,'Biker Scout Gear: Waffe kostenlos deployen')):endorEffectModifierBase.weaponPrice(side,weapon,mount,base,free);};
deviceDeploymentPrice=function(side,device,mount,rule){
 const gear=endorEnabled()&&endorGearEquipment(device)&&seActiveEffects('Dark:241')[0];if(gear)return equipmentPrice(side,mount,costSet(0,gear.card,'Biker Scout Gear: Gerät kostenlos deployen'));
 const price=endorEffectModifierBase.devicePrice(side,device,mount,rule),legion=endorEnabled()&&endorLegionEquipment(device)&&seActiveEffects('Dark:106',side)[0];return legion?equipmentPrice(side,mount,costFloor(price.cost+costTerm(-1,legion.card,'An Entire Legion: Gerät deploy −1'))):price;
};
seDestinyCardRows=function(side,card,kind){const rows=endorEffectModifierBase.destiny(side,card,kind);if(endorEnabled()&&['weapon','battle'].includes(kind))for(const [id,predicate]of [['Dark:241',endorGearEquipment],['Dark:106',endorLegionEquipment]]){const source=seActiveEffects(id,id==='Dark:241'?null:side)[0];if(source&&predicate(card))rows.push(V3Battle.row(2,source.card,'Ausrüstung als Battle-/Waffen-Destiny +2'));}return rows;};
markWeaponFired=function(shot){const result=endorEffectModifierBase.fired(shot);if(endorEnabled()&&battleSession&&!/lightsaber/i.test(shot.weapon.name)){const side=seOwner(shot.host),ids=(battleSession.endorFiredWeapons??={})[side]??=[];if(!ids.includes(shot.weapon.instanceId))ids.push(shot.weapon.instanceId);}return result;};
hothBattlePower=function(side,slot,...args){let value=endorEffectModifierBase.power(side,slot,...args);if(endorEnabled()&&battleSession?.site===slot&&(battleSession.endorFiredWeapons?.[side]?.length??0)>=2){const source=seActiveEffects(side==='Light'?'Light:74':'Dark:588',side)[0];if(source)value+=combatTerm(5,source.card,'Zwei verschiedene Nicht-Lightsaber-Waffen gefeuert: Gesamt-Power +5','teamPower');}return value;};
