'use strict';
const origR3WeaponBase={shot:weaponShot,resolve:hothResolveShot,mark:markWeaponFired,options:baseBattleWeaponOptions,total:seWeaponTotalRows,immunity:battleImmunity,drain:forceDrainEffects};
const origR3Episode=c=>(c?.cardIcons??[]).includes('Episode I');
PremiereWeapons.registerExpansion([
 ['Light:1814',{deploy:h=>ccPersona(h,'Obi-Wan')&&origR3Episode(h)?0:null,cost:0,draws:2,targets:['Character','Creature'],effect:'zero',saber:true,onlyPrintedTargets:true}],
 ['Light:1986',{deploy:h=>ccPersona(h,'Qui-Gon')||ccPersona(h,'Obi-Wan')&&origR3Episode(h)?0:null,cost:0,draws:2,targets:['Character'],effect:'zero',saber:true,onlyPrintedTargets:true}],
 ['Dark:1656',{deploy:h=>ccPersona(h,'Maul')?0:null,cost:0,draws:2,targets:['Character'],effect:'zero',saber:true,onlyPrintedTargets:true}],
 ['Dark:173',{deploy:h=>ccPersona(h,'Aurra Sing')?0:null,cost:0,draws:1,bonus:1,targets:['Character','Creature'],onlyPrintedTargets:true}],
 ['Light:1371',{deploy:h=>ccPersona(h,'Jar Jar')?0:null,cost:0,draws:1,bonus:2,targets:['Character','Creature','Vehicle'],effect:'origElectropole',onlyPrintedTargets:true}]
]);
weaponShot=function(w,h,t,d,...args){if(origEnabled()&&w.id==='Dark:1961'){const slot=origEntry(t)?.slot??state.locations.indexOf(t);if(origEffects('Light:1911').some(e=>e.site===slot))return null;}return origR3WeaponBase.shot(w,h,t,d,...args);};
seWeaponTotalRows=function(side,shot,...args){const rows=origR3WeaponBase.total(side,shot,...args);if(origEnabled()&&shot.weapon.id==='Light:1814'&&origR3Jedi(shot.target)&&origOwner(shot.target)==='Dark')rows.push(V3Battle.row(1,shot.weapon,'Obi-Wans Lichtschwert: Dark Jedi, gesamte Waffen-Destiny +1'));return rows;};
forceDrainEffects=function(side,slot,...args){let p=origR3WeaponBase.drain(side,slot,...args);if(!p||!origEnabled())return p;const weapons=[],rows=[];for(const e of origR3AtPhysical(side,slot))if(e.card.type==='Character'&&PremiereLocations.present(state,e.card,slot))for(const weapon of e.card.weapons??[]){const amount=weapon.id==='Light:1814'&&origOnPlanet(slot,'naboo')&&origBattleground(slot)?1:weapon.id==='Dark:1656'?(origEffects('Light:132').length?1:2):0;if(!amount||!origLive(weapon)||!PremiereUnits.canUseWeapon(state,e.card,weapon)||!PremiereUnits.usesMultipleWeapons(e.card)&&[...p.weapons,...weapons].some(w=>w.host===e.card))continue;weapons.push({host:e.card,weapon});rows.push(V3DrainTrace.term('optional',amount,weapon,weapon.id==='Dark:1656'?"Maul's Double-Bladed Lightsaber: freiwilliger Drain-Bonus":'Obi-Wans Lichtschwert: Naboo-Battleground-Drain +1',slot,weapon.id==='Dark:1656'?{optionalKey:'r3MaulDrain:'+weapon.instanceId,selfLossCost:1}:{}));}if(weapons.length)p=V3DrainTrace.optional(p,rows,weapons);return p;};
const origR3ProtectedWeaponBase=protectedWeapon;
// Loss of immunity takes precedence over intrinsic immunity granted later in
// the expansion modifier chain, including Qui-Gon's unconditional immunity.
battleImmunity=function(side,c,slot,...args){const n=origR3WeaponBase.immunity(side,c,slot,...args);return origEnabled()&&seCardCondition(c,'noImmunity').length?0:n;};
protectedWeapon=function(c,...args){if(origGameEnabled()&&c?.id==='Dark:1656'&&origLive(c)){const entry=weaponRecords().find(e=>e.card===c&&!e.unavailable);if(entry?.host&&ccPersona(entry.host,'Maul'))return true;}return origR3ProtectedWeaponBase(c,...args);};
// Re-use the ordinary targeting and hit-response pipeline for both swings.
baseBattleWeaponOptions=function(side,timing='weapons',x=battleSession,...args){if(!origEnabled()||!x)return origR3WeaponBase.options(side,timing,x,...args);const used=x.usedWeapons;try{if(used)x.usedWeapons=used.filter(w=>!(w.id==='Dark:1656'&&(x.originalR3MaulSwings??0)<(origEffects('Light:132').length?1:2)));return origR3WeaponBase.options(side,timing,x,...args);}finally{x.usedWeapons=used;}};
markWeaponFired=function(shot,...args){const r=origR3WeaponBase.mark(shot,...args);if(origEnabled()){if(shot.weapon.id==='Dark:1656'&&battleSession)battleSession.originalR3MaulSwings=(battleSession.originalR3MaulSwings??0)+1;if(shot.weapon.id==='Dark:173')seTargetTurn(shot.target,shot.weapon,'noImmunity',state.game.timing.turn);if(shot.weapon.id==='Light:1371'){const at=shot.host.weapons?.indexOf(shot.weapon)??-1;if(at>=0)origOwn(origOwner(shot.weapon)).used.push(shot.host.weapons.splice(at,1)[0]);}}return r;};
hothResolveShot=function(side,shot,total,draws,done){if(!origEnabled())return origR3WeaponBase.resolve(side,shot,total,draws,done);
 if(shot.effect==='origElectropole'){
  const host=shot.host,at=host.weapons?.indexOf(shot.weapon)??-1;if(at>=0)origOwn(origOwner(shot.weapon)).used.push(host.weapons.splice(at,1)[0]);
  if(Number.isFinite(total)&&total>updatedShotDefense(shot)){
   shot.target.originalR3ElectropoleTurn=state.game.timing.turn;
  }done();return true;
 }
 return origR3WeaponBase.resolve(side,shot,total,draws,done);
};
const origR3ApplyWeaponBase=applyWeaponResult,origR3WeaponPowerOverrideBase=origUnitPowerOverride;
applyWeaponResult=function(shot,enemy,slot,...args){const result=origR3ApplyWeaponBase(shot,enemy,slot,...args);if(!origEnabled()||shot.cloudCityReplaced||!['hit','zero'].includes(shot.effect)||!origR3Jedi(shot.target))return result;
 if(shot.weapon?.id==='Light:1986'&&enemy==='Dark'){const frame={kind:'originalR3QuiSaberHit',side:PremiereGame.otherSide(enemy),target:shot.target,source:shot.weapon,site:slot,finish:()=>dagoLoss(enemy,1,shot.weapon.name)};if(!queueRuleResponse(frame))frame.finish();}
 if(shot.weapon?.id==='Dark:173'&&origR3Persona(shot.host,'Aurra Sing')&&battleSession)(battleSession.originalR3AurraZeros??=[]).push({target:shot.target,source:shot.weapon});return result;};
origUnitPowerOverride=function(c,side,slot,...args){const zero=origEnabled()&&battleSession?.originalR3AurraZeros?.find(e=>e.target===c);return zero?{value:0,source:zero.source,label:'Aurra Sing: getroffener Jedi hat Power 0 für dieses Battle'}:origR3WeaponPowerOverrideBase(c,side,slot,...args);};
const origR3ElectropolePowerBase=cardPowerModifier,origR3ElectropoleTravelBase=travelOptions;
cardPowerModifier=function(c,...args){return origR3ElectropolePowerBase(c,...args)+(origEnabled()&&c.originalR3ElectropoleTurn===state.game.timing.turn?combatTerm(-2,c,'Electropole: Power -2'):0);};
travelOptions=function(c,side,from,to,...args){const out=origR3ElectropoleTravelBase(c,side,from,to,...args);return origEnabled()&&c.originalR3ElectropoleTurn===state.game.timing.turn?out.filter(o=>o.kind!=='Landspeed'):out;};
const OriginalReflectionsIIIWeaponImplemented=new Set(['Light:1814','Dark:1656','Light:1986','Dark:173','Light:1371']);
OriginalRules.addImplementation('reflectionsIIIWeapons',OriginalReflectionsIIIWeaponImplemented);
