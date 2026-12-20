'use strict';
PremiereUnits.registerExpansion({capacities:[
 ['Light:76',{driver:1,passenger:1}],['Light:1410',{driver:1,passenger:7}],['Light:1900',{driver:1,passenger:1}],['Light:2122',{shared:2}],['Light:2132',{passenger:2}],['Light:2168',{shared:1}],
 ['Dark:479',{}],['Dark:724',{passenger:1}],['Dark:798',{pilot:1,passenger:6}],['Dark:956',{driver:1,passenger:1}],['Dark:1899',{driver:1,passenger:1}],['Dark:2131',{passenger:2}],['Dark:2685',{passenger:2}],['Dark:2818',{driver:1,passenger:7}],
 ['Light:340',{}],['Light:1048',{shared:2}],['Light:1049',{shared:2}],['Light:1051',{shared:2}],['Light:1663',{pilot:2,passenger:6,cargo:1}],['Light:2058',{pilot:1}],['Light:2064',{pilot:1}],['Light:2065',{pilot:1}],['Light:2066',{pilot:1}],['Light:2332',{pilot:3,passenger:4,cargo:1}],['Light:2839',{}],
 ['Dark:310',{passenger:6,cargo:1}],['Dark:653',{pilot:6,passenger:8,cargo:2,hangar:4}],['Dark:656',{}],['Dark:1365',{pilot:2,passenger:6}],['Dark:1863',{}],['Dark:1865',{}],['Dark:2223',{pilot:1,passenger:4,cargo:2}],['Dark:2599',{}],['Dark:2704',{pilot:1,passenger:4}],['Dark:2712',{pilot:6,passenger:8,cargo:1,hangar:6}]
],pilots:[['Light:506',['Light:2120',2,true]],['Light:329',['Light:2065',0,false]],['Light:829',['Light:2064',0,false]],['Light:1149',['Light:1051',0,false]],['Light:1530',['Light:1049',0,false]],['Light:1531',['Light:2066',0,false]],['Light:2144',['Light:1048',0,false]],['Light:2557',['Light:2058',0,false]]]});
const seCraftBase={stats:craftStats,ability:cardAbility,cost:craftDeployCost,deploy:baseCraftDeployCost,travel:travelOptions,canDeploy:hothDeploymentAllowed,likeFighter:dagoMovesLikeFighter,dock:PremiereUnits.hasDock,accepts:PremiereUnits.accepts,roles:PremiereUnits.roles,multiple:PremiereUnits.usesMultipleWeapons,canWeapon:PremiereUnits.canUseWeapon,draws:battleDestinyDrawCount,immunity:battleImmunity,weaponDeploy:weaponDeployCost,weaponShot:weaponShot,land:PremiereUnits.landspeedCost};
const seLikeFighter=card=>['Light:1663','Dark:310','Dark:1365'].includes(card?.id);
const seMatchingGold={'Light:1048':'Light:2144','Light:1049':'Light:1530','Light:1051':'Light:1149','Light:2058':'Light:2557','Light:2064':'Light:829','Light:2065':'Light:329','Light:2066':'Light:1531'};
const sePermanentPower={'Dark:310':2,'Dark:656':9,'Dark:1863':2,'Dark:1865':2};
const seFreeShipWeapon={'Light:1048':'Light:1962','Light:1049':'Light:2389','Light:1051':'Light:2389','Light:2058':'Light:1962','Light:2064':'Light:1962','Light:2122':'Light:793'};
const seCrew=card=>(card.occupants??[]).filter(o=>PremiereUnits.active(o.card));
const seHasCrew=(card,predicate)=>seCrew(card).some(o=>predicate(o.card,o.role));
const seOnCloud=slot=>CloudCityRules.cloud(state.locations[slot]);
const seDesert=slot=>sitePlanet(state.locations[slot])==='tatooine'||/desert/.test(seTitle(state.locations[slot]));
PremiereUnits.hasDock=function(card){return seCraftBase.dock(card)||card?.id==='Light:2332';};
PremiereUnits.accepts=function(host,card,role,...args){if(host?.id==='Dark:1365'&&role==='pilot'&&!PremiereUnits.hasSubtype(card,"Alien")||host?.id==='Dark:2223'&&role==='cargo'&&!/speeder bike/i.test(card.name))return false;return seCraftBase.accepts(host,card,role,...args);};
PremiereUnits.roles=function(host,card,...args){return seCraftBase.roles(host,card,...args).filter(role=>!(host?.id==='Dark:1365'&&role==='pilot'&&!PremiereUnits.hasSubtype(card,"Alien"))&&!(host?.id==='Dark:2223'&&role==='cargo'&&!/speeder bike/i.test(card.name)));};
PremiereUnits.usesMultipleWeapons=function(card){return card?.id==='Light:340'||seCraftBase.multiple(card);};
PremiereUnits.canUseWeapon=function(game,host,...args){return host?.id==='Light:340'||seCraftBase.canWeapon(game,host,...args);};
dagoMovesLikeFighter=function(card){return seEnabled()&&seLikeFighter(card)||seCraftBase.likeFighter(card);};
hothDeploymentAllowed=function(card,loc,side,...args){
 if(seEnabled()&&card.set==='7'){
  if(['Light:1410','Dark:2818','Dark:2685'].includes(card.id)&&sitePlanet(loc)!=='tatooine')return false;
  if(card.id==='Dark:724'&&!seDesert(state.locations.indexOf(loc)))return false;
 }
 return seCraftBase.canDeploy(card,loc,side,...args);
};
baseCraftDeployCost=function(card,loc,side,pilot){
 if(seEnabled()&&seLikeFighter(card)&&isSite(loc)){
  // The shared pipeline must apply the starfighter location permissions to
  // these three printed capital ships, while retaining their capital status.
  return seCraftBase.deploy({...card,subType:'Starfighter: '+card.subType},loc,side,pilot);
 }
 return seCraftBase.deploy(card,loc,side,pilot);
};
craftDeployCost=function(card,loc,side,pilot,...args){
 const o=seObjective(side);
 if(seEnabled()&&seBack(side,seObjectiveIds.dbo)&&card.type==='Starship'&&/^Squadron/i.test(card.subType??'')&&isSystem(loc)&&seName(loc,'Dantooine'))return costFloor(costTerm(seSquadronDefinedCost(card,side),o.card,'Dantooine-Squadron: aktuelle Power −3 als Deploy-Kosten'))+costPilot(pilot,side,loc,card);
 let cost=seCraftBase.cost(card,loc,side,pilot,...args);if(cost===null||!seEnabled()||card.set!=='7')return cost;
 const slot=state.locations.indexOf(loc);
 if({'Light:2058':'ord mantell','Light:2064':'ralltiir','Light:2065':'raithal','Light:2066':"clak'dor vii"}[card.id]===locationTitle(loc))return costSet(0,card,'Kostenfrei zum benannten System')+costPilot(pilot,side,loc,card);
 if(card.id==='Dark:653'&&sePresent(side,slot).some(c=>ccPersona(c,'Executor')))cost+=costTerm(-2,card,'Death Squadron: Deploy −2 am Executor');
 if(card.id==='Dark:798'&&seDesert(slot))cost+=costTerm(-1,card,'Dune Walker: Deploy −1 auf Tatooine / Desert');
 if(['Dark:1863','Dark:1865'].includes(card.id)&&seOnCloud(slot))cost+=costTerm(-1,card,'Obsidian: Deploy −1 im Cloud-Sektor');
 if(card.id==='Light:2332'&&state.cloudCityReactDeploy)cost+=costTerm(-3,card,'Spiral: Deploy −3 als React');
 return costFloor(cost);
};
cardAbility=function(card){if(seEnabled()&&['Light:2132','Dark:2131','Dark:724'].includes(card?.id))return V3CombatTrace.term('ability',.25,card,'Kreaturenfahrzeug: Ability ¼');if(seEnabled()&&card?.id==='Dark:2685')return V3CombatTrace.term('ability',.5,card,'Bantha: Ability ½');return seCraftBase.ability(card);};
craftStats=function(card,slot,...args){
 const stats=seCraftBase.stats(card,slot,...args);if(!seEnabled()||!card)return stats;
 if(seLive(card)&&card.set==='7'&&stats.powered){
  if(sePermanentPower[card.id])stats.power+=combatTerm(sePermanentPower[card.id],card,'Power der permanenten Piloten','craftPower');
  if(['Dark:1863','Dark:1865','Dark:479'].includes(card.id)&&seOnCloud(slot)){stats.power+=combatTerm(card.id==='Dark:479'?1:3,card,'Cloud-Sektor-Bonus','craftPower');if(card.id==='Dark:479')stats.maneuver+=V3CombatTrace.term('maneuver',1,card,'Cloud-Sektor-Bonus');}
  if(['Light:1900','Dark:1899'].includes(card.id)&&isSystem(state.locations[slot])&&['coruscant','bespin'].includes(locationTitle(state.locations[slot])))stats.power+=combatTerm(1,card,'Patrol Craft auf Coruscant / Bespin','craftPower');
  if(card.id==='Dark:2712'&&isSystem(state.locations[slot])&&seName(state.locations[slot],'Nal Hutta'))stats.power+=combatTerm(2,card,'Vengeance auf Nal Hutta','craftPower');
  if(card.id==='Dark:2818'&&sePresent(seOwner(card),slot).some(c=>seName(c,'Wittin')))stats.power+=combatTerm(2,card,'Wittin am gleichen Ort','craftPower');
  if(['Light:76','Dark:956'].includes(card.id)){const driver=seCrew(card).find(o=>o.role==='driver')?.card;if(driver)stats.landspeed=cardAbility(driver);}
  if(card.id==='Dark:798')stats.landspeed=Math.min(stats.landspeed,card.landspeed);
 }
 return stats;
};
travelOptions=function(card,side,from,to,...args){
 let moves=seCraftBase.travel(card,side,from,to,...args);if(!seEnabled())return moves;
 const loc=state.locations[to];
 if(seLikeFighter(card)&&!moves.length&&(isSystem(state.locations[from])&&isSite(loc)||isSite(state.locations[from])&&isSystem(loc))){
  // Obtain the existing landing rules without changing the actual instance.
  moves=seCraftBase.travel({...card,subType:'Starfighter: '+card.subType},side,from,to,...args);
 }
 const ridden=seHasCrew(card,c=>seTrait(c,'jawa'));
 const jabba=card.id==='Dark:1365'&&seHasCrew(card,c=>ccPersona(c,'Jabba'));
 return moves.map(m=>card.id==='Dark:2704'||jabba||['Light:2132','Dark:2131'].includes(card.id)&&ridden||card.id==='Dark:2223'&&['Landen','Starten'].includes(m.kind)?V3CostTrace.move({...m,cost:0},m.cost,card,'Gedruckte kostenlose Bewegung',to):m);
};
PremiereUnits.landspeedCost=function(card){return seEnabled()&&['Light:2132','Dark:2131'].includes(card?.id)&&seHasCrew(card,c=>seTrait(c,'jawa'))?0:seCraftBase.land(card);};
weaponDeployCost=function(weapon,host,...args){let cost=seCraftBase.weaponDeploy(weapon,host,...args);if(!seEnabled())return cost;
 const permission=host?.id==='Light:1663'&&seName(weapon,'Quad Laser Cannon')||host?.id==='Dark:1365'&&seName(weapon,'Turbolaser Battery')||['Dark:2223','Dark:2599'].includes(host?.id)&&weapon?.subType==='Starship'&&/cannon/i.test(weapon.name)&&!/turbolaser/i.test(weapon.name);
 if(cost===null&&permission&&seLive(host)){const printed=Number((weapon.gametext??'').match(/^Use (\d+) Force to deploy/i)?.[1]??0);cost=costTerm(printed,weapon,'Gedruckte Waffenkosten; neues Schiff erlaubt den Mount');if(hothFreeDeploy(weapon,seOwner(host)))cost=costSet(0,costFreeSource(weapon,seOwner(host)),'Waffe kostenlos deployen');}
 if(cost!==null&&seLive(host)&&seFreeShipWeapon[host?.id]===weapon?.id)return costSet(0,host,'Passende Schiffsbewaffnung deployt kostenlos');return cost;
};
weaponShot=function(weapon,host,target,defense){
 const shot=seCraftBase.weaponShot(weapon,host,target,defense);if(!shot||!seEnabled())return shot;
 if(seLive(host)&&seFreeShipWeapon[host?.id]===weapon?.id)V3Battle.change(shot,'cost',0,host,'Passende Schiffsbewaffnung feuert kostenlos');
 if(['Light:2065','Light:2066'].includes(host?.id)&&weapon?.id==='Light:2840')V3Battle.change(shot,'bonus',shot.bonus+1,host,'Red 8 / Red 9: gesamte Waffen-Destiny +1');
 return shot;
};
battleDestinyDrawCount=function(side,slot,...args){
 let count=seCraftBase.draws(side,slot,...args);if(!seEnabled()||count===null)return count;
 for(const card of battleCandidates(side,slot)){if(!seLive(card))continue;
  if(card.id==='Dark:310')count++;
  if(['Dark:1863','Dark:1865'].includes(card.id)&&seOnCloud(slot)||['Light:2132','Dark:2131'].includes(card.id)&&seHasCrew(card,c=>seTrait(c,'jawa'))||card.id==='Dark:724'&&seHasCrew(card,c=>seTrait(c,'sandtrooper')))count=Math.max(count,1);
  if(card.id==='Dark:2685'&&seHasCrew(card,c=>ccPersona(c,"URoRRuR'R'R")))count++;
 }
 return count;
};
battleImmunity=function(side,card,slot,...args){
 let value=seCraftBase.immunity(side,card,slot,...args);if(!seEnabled())return value;
 if(seLive(card)){
  if(seMatchingGold[card.id]&&seHasCrew(card,(p,role)=>role==='pilot'&&p.id===seMatchingGold[card.id]))value=V3Protection.max(value,4,card,'Passender Pilot: Immunität < 4');
  if(card.id==='Light:2122'&&seHasCrew(card,(p,role)=>role==='pilot'&&ccPersona(p,'Hobbie')))value=V3Protection.max(value,3,card,'Hobbie steuert Rogue 4: Immunität < 3');
  if(card.id==='Dark:1365'&&seHasCrew(card,c=>ccPersona(c,'Jabba')))value=V3Protection.max(value,Infinity,card,'Jabba an Bord: Immun gegen Attrition');
 }
 const crawler=seAll(side).find(e=>e.slot===slot&&['Light:1410','Dark:2818'].includes(e.card.id)&&seHasCrew(e.card,c=>seTrait(c,'jawa')));
 if(crawler&&(card===crawler.card||seTrait(card,'jawa')))value=V3Protection.max(value,crawler.card.id==='Light:1410'&&sePresent(side,slot).some(c=>ccPersona(c,'Kalit'))?5:3,crawler.card,'Jawa an Bord des Sandcrawlers');
 return value;
};
