'use strict';
const endorCombat=card=>card?.type==='Vehicle'&&/^Combat\b/.test(card.subType??'');
PremiereUnits.registerExpansion({capacities:[
 ['Light:404',{shared:2}],['Light:899',{driver:1}],['Light:2328',{pilot:1,passenger:1}],['Dark:2327',{pilot:1,passenger:1}],
 ['Light:2655',{pilot:2,passenger:6}],['Light:2904',{pilot:1,passenger:2,cargo:1}],['Dark:1462',{pilot:1,passenger:6}],
 ['Dark:2495',{pilot:1,passenger:8}],['Dark:2496',{shared:1}],['Dark:2497',{shared:2}],['Dark:2498',{shared:2}],['Dark:2499',{shared:1}],['Dark:2500',{shared:1}],['Dark:2501',{shared:1}],['Dark:2502',{}]
]});
const endorVehicleBase={accepts:PremiereUnits.accepts,roles:PremiereUnits.roles,enclosed:PremiereUnits.enclosed,stats:craftStats,power:cardPowerModifier,immunity:battleImmunity,deploy:hothDeploymentAllowed};
function endorCrewAllowed(host,card,role){return !(endorEnabled()&&(
 host?.id==='Light:899'&&seLive(host)&&role==='driver'&&!endorEwok(card)||
 card?.id==='Light:1895'&&seLive(card)&&role==='pilot'&&!endorBike(host)
));}
PremiereUnits.accepts=function(host,card,role,...args){return endorCrewAllowed(host,card,role)&&endorVehicleBase.accepts(host,card,role,...args);};
PremiereUnits.roles=function(host,card,...args){return endorVehicleBase.roles(host,card,...args).filter(role=>endorCrewAllowed(host,card,role));};
PremiereUnits.enclosed=function(card){return endorVehicleBase.enclosed(card)||endorEnabled()&&card?.set==='8'&&card.characteristics?.includes('enclosed');};
function endorPilotBonus(pilot,host,role){
 if(!seLive(pilot)||pilot.set!=='8')return 0;
 const id=pilot.id,combat=endorCombat(host),bike=endorBike(host);
 if(role==='driver')return id==='Dark:541'?3:id==='Dark:1527'&&/swoop/i.test(host.name)?2:0;
 if(role!=='pilot')return 0;
 if(['Dark:166','Dark:1543'].includes(id)&&combat)return 2;
 if(['Dark:496','Dark:1625'].includes(id)&&combat)return 3;
 if(id==='Dark:1518'&&combat)return endorAtst(host)?3:2;
 if(['Dark:242','Dark:535','Dark:541','Dark:547','Dark:548','Dark:2229','Dark:2231'].includes(id)&&bike)return 3;
 // Barich's generic +2 is already included by the shared pilot parser.
 if(id==='Dark:2224'&&bike)return 1;
 return 0;
}
craftStats=function(card,slot,...args){
 const stats=endorVehicleBase.stats(card,slot,...args);if(!endorEnabled()||!stats.powered)return stats;
 const pilots=new Set();for(const occupant of seCrew(card))if(!excludedAtBattle(occupant.card,slot)){const bonus=endorPilotBonus(occupant.card,card,occupant.role);if(bonus&&!pilots.has(occupant.card.id)){pilots.add(occupant.card.id);stats.power+=combatTerm(bonus,occupant.card,'Endor-Pilot / Fahrer: Power des Fahrzeugs','craftPower');}}
 if(endorAtst(card))for(const e of endorActive(null,'Light:404').filter(e=>e.slot===slot&&e.card!==card))stats.power+=combatTerm(-1,e.card,'Chewie’s AT-ST: andere AT-STs Power −1','craftPower');
 return stats;
};
cardPowerModifier=function(card,side,slot,...args){const value=endorVehicleBase.power(card,side,slot,...args);if(!endorEnabled())return value;
 const crew=endorCrewEntry(card);if(crew?.role==='pilot'&&endorBike(crew.host)&&seLive(crew.host))return V3CombatTrace.fixed('modifierPower',value,-(card.power??0),crew.host,'Speeder Bike: Power des Piloten = 0');return value;
};
battleImmunity=function(side,card,slot,...args){
 let value=endorVehicleBase.immunity(side,card,slot,...args);if(!endorEnabled())return value;
 const crew=endorCrewEntry(card),bike=endorBike(card)?card:crew?.carriers.find(endorBike);
 if(bike&&seLive(bike)&&seHasCrew(bike,(_p,role)=>role==='pilot')&&(card===bike||endorScout(card)))value=V3Protection.max(value,4,bike,'Gesteuertes Speeder Bike: Fahrzeug und Scouts an Bord');
 if(seLive(card)){
  if(card.id==='Light:404'&&seHasCrew(card,(p,role)=>role==='pilot'&&ccPersona(p,'Chewie')))value=V3Protection.max(value,4,card,'Chewie steuert seinen AT-ST');
  if(card.id==='Dark:2497'&&seHasCrew(card,(p,role)=>role==='pilot'&&p.id==='Dark:1518'))value=V3Protection.max(value,4,card,'Arnet steuert Tempest Scout 1');
  if(card.id==='Dark:2498'&&seHasCrew(card,(p,role)=>role==='pilot'&&p.id==='Dark:1625'))value=V3Protection.max(value,3,card,'Marquand steuert Tempest Scout 2');
 }
 if(endorCombat(card)&&value>0&&seHasCrew(card,(p,role)=>role==='pilot'&&p.id==='Dark:1625'&&seLive(p))&&seHasCrew(card,p=>p.id==='Dark:1543'))value=V3Protection.max(value,value+2,seCrew(card).find(o=>o.card.id==='Dark:1625').card,'Marquand steuert mit Watts: bestehende Immunität +2');
 return value;
};
hothDeploymentAllowed=function(card,loc,side,...args){
 if(endorEnabled()&&card?.id==='Light:404'&&seLive(card)){
  const slot=state.locations.indexOf(loc);if(!(isSite(loc)&&sitePlanet(loc)==='endor'||endorAt(side,slot).some(e=>ccPersona(e.card,'Chewie'))||endorAt(PremiereGame.otherSide(side),slot).some(e=>endorAtst(e.card))))return false;
 }
 return endorVehicleBase.deploy(card,loc,side,...args);
};
