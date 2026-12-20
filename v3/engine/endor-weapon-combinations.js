'use strict';
const endorWeaponCombinationBase={shot:weaponShot,options:baseBattleWeaponOptions,mark:markWeaponFired,result:applyWeaponResult,forfeit:cardForfeitValueAt};
function endorGrenadeImmune(side,shot,entry){return endorEnabled()&&shot.host?.id==='Light:2232'&&seLive(shot.host)&&entry.side===side&&entry.card.type==='Character';}
weaponShot=function(weapon,host,target,defense){
 const shot=endorWeaponCombinationBase.shot(weapon,host,target,defense);if(!shot||!endorEnabled())return shot;
 if(host.id==='Light:1526'&&seLive(host)&&weapon.id==='Light:42')shot.repeats=true;
 if(shot.repeats&&battleSession?.usedWeapons?.includes(weapon))V3Battle.change(shot,'cost',2,weapon,'Gedruckte wiederholte Feuerkosten; Ermäßigungen gelten nur beim ersten Schuss');
 return shot;
};
baseBattleWeaponOptions=function(side,timing='weapons',x=battleSession,budget){
 let context=x;
 if(endorEnabled()&&x?.repeatingWeapon?.id==='Light:42'&&x.endorGreeveTargets?.[x.repeatingWeapon.instanceId])context={...x,scopeWeapons:x.scopeWeapons?.filter(w=>w!==x.repeatingWeapon)};
 const shots=endorWeaponCombinationBase.options(side,timing,context,budget);if(!endorEnabled())return shots;
 return shots.filter(s=>s.host.id!=='Light:1526'||s.weapon.id!=='Light:42'||!x?.usedWeapons?.includes(s.weapon)||x.endorGreeveTargets?.[s.weapon.instanceId]===s.target.instanceId);
};
markWeaponFired=function(shot){const result=endorWeaponCombinationBase.mark(shot);if(endorEnabled()&&battleSession&&shot.host.id==='Light:1526'&&seLive(shot.host)&&shot.weapon.id==='Light:42')(battleSession.endorGreeveTargets??={})[shot.weapon.instanceId]=shot.target.instanceId;return result;};
applyWeaponResult=function(shot,opponent,slot,...args){const result=endorWeaponCombinationBase.result(shot,opponent,slot,...args);
 if(endorEnabled()&&shot.host?.id==='Light:1526'&&seLive(shot.host)&&shot.target.type==='Character'&&(battleSession?.hitUnits?.[opponent]?.includes(shot.target)||state.scopeHits?.includes(shot.target)))shot.target.endorGreeveForfeit={turn:state.game.timing.turn,source:V3Battle.ref(shot.host)};return result;
};
cardForfeitValueAt=function(card,...args){let value=endorWeaponCombinationBase.forfeit(card,...args);if(endorEnabled()&&Number.isFinite(value)&&card.endorGreeveForfeit?.turn===state.game.timing.turn)value+=V3Forfeit.add(-3,card.endorGreeveForfeit.source,'Von Greeve getroffen: Forfeit −3');return value;};
