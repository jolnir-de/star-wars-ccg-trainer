'use strict';
const jpAmbassadors=[['Light:1012','saurin',0,2],['Light:1014','snivvian',0,2],['Light:784','kitonak',0,2],['Light:2156','yarkora',2,2],['Light:2247','ishi tib',2,2],['Light:2420','elom',1,1],['Light:1660','musician',0,3],['Dark:1342','whiphid',0,2],['Dark:1862','gamorrean',0,2],['Dark:1928','skrilling',2,1]];
const jpUnitBase={power:cardPowerModifier,forfeit:cardForfeitValueAt,cost:crewDeployCost,allowed:characterLocationAllowed,stats:craftStats,immunity:battleImmunity,draws:battleDestinyDrawCount,traits:characterTraits,move:hothMovementAllowed,travel:travelOptions,unique:cardUniquenessLimit,escort:PremiereUnits.canEscort,drain:forceDrainEffects,generation:forceFromLocations,text:PremiereUnits.textSuppressed,ability:cardAbility,battleCost:battleInitiationCost};
function jpTrait(card,trait){return trait==='musician'?characterTraits(card).includes(trait):jpSpecies(card,trait);}
function jpAmbassadorBonus(card,side,stat){let bonus=0;for(const [id,trait,power,forfeit]of jpAmbassadors)if(card.id!==id&&jpTrait(card,trait)&&jpAtAudience(side,id))bonus+=stat==='power'?combatTerm(power,combatSource(id),'Botschafter in der Audience Chamber'):V3Forfeit.add(forfeit,v3AudienceSource(side,id),'Botschafter in der Audience Chamber');return bonus;}
function jpDefending(side,slot){return battleSession?.site===slot&&battleSession.initiator!==side;}
function jpLocationCost(card,side,loc){
 const slot=state.locations.indexOf(loc);let change=0;
 if(loc?.id==='Dark:1355'&&side===jpSource(slot,'Dark')&&isDroid(card))change+=costTerm(-1,loc,'Standort: Droiden-Discount',slot);
 if(loc?.id==='Dark:1357'&&side===jpSource(slot,'Dark')&&card.id==='Dark:232')change+=costTerm(-3,loc,'Standort: Jabba-Discount',slot);
 if(loc?.id==='Dark:1357'&&side===jpSource(slot,'Light')&&jpControl(side,slot)&&PremiereUnits.hasSubtype(card,"Alien"))change+=costTerm(-2,loc,'Kontrollierte Site: Alien-Discount',slot);
 if(PremiereUnits.hasSubtype(card,"Imperial")&&!JabbasPalaceRules.female(card))for(const source of jpAll(PremiereGame.otherSide(side),'Light:1092').filter(e=>e.slot===slot||adjacentSites(e.slot,slot)))change+=costTerm(2,source.card,'Imperial-Aufschlag in der Nähe',source.slot);
 if(PremiereUnits.hasSubtype(card,"Alien")&&JabbasPalaceRules.nonunique(card)&&jpAtAudience(side,'Light:2507'))change+=costTerm(-1,jpAll(side,'Light:2507').find(e=>jpTitle(state.locations[e.slot]).includes('audience chamber'))?.card,'Nicht-einzigartiger Alien: Botschafter-Discount');
 if(characterTraits(card).includes('musician')&&jpAtAudience(side,'Light:1660'))change+=costTerm(-1,jpAll(side,'Light:1660').find(e=>jpTitle(state.locations[e.slot]).includes('audience chamber'))?.card,'Musiker-Discount');
 if(card.id==='Dark:1346'&&['tatooine','nal hutta'].includes(sitePlanet(loc)??jpTitle(loc)))change+=costTerm(-2,card,'Eigener Planet-Discount',slot);
 if(['Light:2274','Dark:2273'].includes(card.id)&&sitePlanet(loc)==='tatooine')change+=costTerm(-1,card,'Eigener Tatooine-Discount',slot);
 if(card.id==='Dark:2788'&&jpUnits().some(e=>e.slot===slot&&!e.unavailable&&jpSpecies(e.card,'weequay')))change+=costTerm(-1,card,'Eigener Discount mit Weequay',slot);
 return change;
}
characterLocationAllowed=function(card,loc){
 if(!jpEnabled())return jpUnitBase.allowed(card,loc);
 const slot=state.locations.indexOf(loc),side=ccOwner(card),enemy=PremiereGame.otherSide(side),text=card.gametext??'';
 if(card.set==='6'){
  if(/deploys? only (?:on|at) tatooine/i.test(text)&&sitePlanet(loc)!=='tatooine')return false;
  if(/deploys? only to a jabba's palace site/i.test(text)&&!jpPalace(loc))return false;
  if(card.id==='Light:1037'&&!loc.locationTags?.includes('Interior'))return false;
  if(card.id==='Dark:2906'&&sitePlanet(loc)!=='endor'&&!jpAll(side).some(e=>e.slot===slot&&PremiereUnits.bountyHunter(e.card)))return false;
  if(card.id==='Light:1945')return false; // Its asterisk deploy is a captive replacement, never an ordinary deploy.
 }
 if(jpAll(enemy,'Dark:878').some(e=>e.slot===slot)&&['spy','gambler','thief'].some(t=>characterTraits(card).includes(t)))return false;
 if(card.id==='Dark:2021')return jpTitle(loc)==="jabba's palace: rancor pit"||jpAt(side,slot,'Dark:1633')&&jpUnits().filter(e=>e.slot===slot&&!e.unavailable&&e.card.type==='Character').length===1;
 return jpUnitBase.allowed(card,loc);
};
crewDeployCost=function(card,side,loc){
 let cost=jpUnitBase.cost(card,side,loc);if(!jpEnabled()||!loc)return cost;
 const slot=state.locations.indexOf(loc),planet=sitePlanet(loc);
 if(card.id==='Dark:214')cost=costSet(3,card,'Feste Deploy-Kosten');
 if(card.id==='Light:128'&&planet==='tatooine'||card.id==='Light:2903'&&(planet==='bespin'||jpPalace(loc))||card.id==='Dark:1003'&&jpAt(side,slot,'Dark:1700'))return costSet(0,card,'Eigener Spieltext: kostenfrei am passenden Standort');
 return costFloor(cost+jpLocationCost(card,side,loc));
};
cardPowerModifier=function(card,side,slot,...args){
 let value=jpUnitBase.power(card,side,slot,...args);if(!jpEnabled())return value;
 if(card.jpPowerTurn===state.game.timing.turn){const records=(card.v3PowerBonusSources??[]).filter(r=>r.turn===state.game.timing.turn),recorded=records.reduce((n,r)=>n+r.amount,0);for(const record of records)combatTerm(record.amount,record.source,'Weequay-Powerbonus','modifierPower');value+=combatTerm((card.jpPowerBonus??0)-recorded,card,'Eigener aktivierter Powerbonus','modifierPower')+recorded;}
 if(!jpLive(card))return value;
 const loc=state.locations[slot],planet=sitePlanet(loc),title=jpTitle(loc),night=PremiereLocations.conditions(state,slot,side).night,defending=jpDefending(side,slot),enemy=PremiereGame.otherSide(side),same=ccPresent(side,slot),all=PremiereGame.sides.flatMap(s=>ccPresent(s,slot));
 value+=jpAmbassadorBonus(card,side,'power');
 if(card.id==='Dark:1444')value+=combatTerm(1+Math.max(0,...ccPresent(enemy,slot).filter(c=>c.type==='Character').map(cardAbility))-(card.power??0),card,'Karten-Spieltext','modifierPower');
 if(card.id==='Dark:196'){if(planet!=='tatooine')value+=combatTerm(-( card.power??0 ),card,'Karten-Spieltext','modifierPower');else if(jpPalace(loc)&&jpAll(side).some(e=>ccPersona(e.card,'Jabba')))value+=combatTerm(2,card,'Karten-Spieltext','modifierPower');}
 if(card.id==='Dark:1780'&&defending&&jpPalace(loc))value+=combatTerm(2,card,'Karten-Spieltext','modifierPower');
 if(['Dark:1041','Dark:1802'].includes(card.id)&&defending&&jpPalace(loc))value+=combatTerm(3,card,'Karten-Spieltext','modifierPower');
 if(card.id==='Dark:2724'&&defending)value+=combatTerm(3,card,'Karten-Spieltext','modifierPower');
 if(card.id==='Dark:2827'&&defending&&jpPalace(loc))value+=combatTerm(2,card,'Karten-Spieltext','modifierPower');
 if(card.id==='Dark:1448'&&(same.some(c=>c.id==='Dark:196')||defending&&jpPalace(loc)))value+=combatTerm(2,card,'Karten-Spieltext','modifierPower');
 if(card.id==='Dark:2791'&&(defending||same.some(c=>c!==card&&jpSpecies(c,'weequay')))&&battleSession?.site===slot)value+=combatTerm(2,card,'Karten-Spieltext','modifierPower');
 if(card.id==='Dark:1009'&&planet!=='tatooine')value+=combatTerm(-1,card,'Karten-Spieltext','modifierPower');
 if(card.id==='Dark:2628'&&(all.some(c=>jpSpecies(c,'wookiee'))||jpAtAudience(side,'Dark:290')))value+=combatTerm(1,card,'Karten-Spieltext','modifierPower');
 if(card.id==='Dark:49'&&jpAtAudience(side,'Dark:1720'))value+=combatTerm(2,card,'Karten-Spieltext','modifierPower');
 if(card.id==='Dark:122'&&jpAtAudience(side,'Dark:1922'))value+=combatTerm(2,card,'Karten-Spieltext','modifierPower');
 if(card.id==='Dark:393'&&jpAtAudience(side,'Dark:878'))value+=combatTerm(2,card,'Karten-Spieltext','modifierPower');
 if(card.id==='Light:387'&&jpAtAudience(side,'Light:1406'))value+=combatTerm(2,card,'Karten-Spieltext','modifierPower');
 if(card.id==='Light:962'&&jpAtAudience(side,'Light:730'))value+=combatTerm(2,card,'Karten-Spieltext','modifierPower');
 if(card.id==='Light:1339'&&jpAtAudience(side,'Light:1690'))value+=combatTerm(2,card,'Karten-Spieltext','modifierPower');
 if(card.id==='Light:722'&&(title==='tatooine: mos eisley'||loc?.locationTags?.includes('Mobile')||PremiereLocations.conditions(state,slot,side).dockingBay))value+=combatTerm(2,card,'Karten-Spieltext','modifierPower');
 if(card.id==='Light:828'&&all.some(c=>PremiereUnits.hasSubtype(c,"Imperial")))value+=combatTerm(3,card,'Karten-Spieltext','modifierPower');
 if(card.id==='Light:1449'&&jpPalace(loc))value+=combatTerm(2,card,'Karten-Spieltext','modifierPower');
 if(card.id==='Light:2903'&&CloudCityRules.city(loc))value+=combatTerm(2,card,'Karten-Spieltext','modifierPower');
 if(['Light:1329','Light:2247'].includes(card.id)&&/swamp/.test(title))value+=combatTerm(1,card,'Karten-Spieltext','modifierPower');
 if(['Light:1660','Dark:1342','Dark:2804'].includes(card.id)&&planet==='hoth')value+=combatTerm(2,card,'Karten-Spieltext','modifierPower');
 if(card.id==='Light:1861'&&(planet==='hoth'||/dining room$/.test(title)))value+=combatTerm(2,card,'Karten-Spieltext','modifierPower');
 if(card.id==='Light:784'&&(planet==='tatooine'||jpDesert(loc)))value+=combatTerm(2,card,'Karten-Spieltext','modifierPower');
 if(card.id==='Light:1447')value+=combatTerm(jpDesert(loc)?2:planet==='tatooine'?1:0,card,'Karten-Spieltext','modifierPower');
 if(card.id==='Light:2292'&&night)value+=combatTerm(2,card,'Karten-Spieltext','modifierPower');
 if(card.id==='Dark:1781'&&same.some(c=>c!==card&&characterTraits(c).includes('musician')))value+=combatTerm(3,card,'Karten-Spieltext','modifierPower');
 if(card.id==='Dark:878'&&battleSession?.site===slot&&same.some(c=>ccPersona(c,'Jabba')))value+=combatTerm(2,card,'Karten-Spieltext','modifierPower');
 if(card.id==='Dark:2906'&&all.some(c=>jpSpecies(c,'ewok')))value+=combatTerm(2,card,'Karten-Spieltext','modifierPower');
 if(jpSpecies(card,'jawa')&&(jpAtAudience(side,'Light:1408')||jpAll(side,'Light:1408').some(e=>/jawa camp$/.test(jpTitle(state.locations[e.slot])))))value+=combatTerm(2,combatSource('Light:1408'),'Karten-Spieltext','modifierPower');
 if(jpSpecies(card,'jawa')&&(jpAtAudience(side,'Dark:2817')||jpAll(side,'Dark:2817').some(e=>/jawa camp$/.test(jpTitle(state.locations[e.slot])))))value+=combatTerm(2,combatSource('Dark:2817'),'Karten-Spieltext','modifierPower');
 if(jpSpecies(card,'tusken raider')&&jpAtAudience(side,'Dark:2488'))value+=combatTerm(3-(card.power??0),combatSource('Dark:2488'),'Karten-Spieltext','modifierPower');
 if(jpSpecies(card,'corellian')&&jpAtAudience(side,'Light:1890'))value+=combatTerm(JabbasPalaceRules.nonunique(card)?2:1,combatSource('Light:1890'),'Karten-Spieltext','modifierPower');
 if(card.id==='Light:2730'&&typeof jpVulFactor==='function')value+=combatTerm((card.power??0)*(jpVulFactor(side)-1),combatSource('Light:1435'),'Karten-Spieltext','modifierPower');
 if(loc?.id==='Light:1358'&&side===jpSource(slot,'Dark')&&card.id==='Dark:1009')value+=combatTerm(1,card,'Karten-Spieltext','modifierPower');
 return value;
};
cardForfeitValueAt=function(card,side,slot,...args){let value=jpUnitBase.forfeit(card,side,slot,...args);if(!jpEnabled()||!Number.isFinite(value))return value;
 value+=jpAmbassadorBonus(card,side,'forfeit');const loc=state.locations[slot],planet=sitePlanet(loc),same=PremiereGame.sides.flatMap(s=>ccPresent(s,slot));
 if(card.jpForfeitZeroTurn===state.game.timing.turn&&v3ForfeitReductionAllowed(card,side,slot))return V3Forfeit.set(0,card.v3ForfeitZeroSource??card,'Fähigkeit setzt Forfeit auf 0',card);
 value+=card.jpForfeitTurn===state.game.timing.turn?V3Forfeit.penalties(card):0;
 if(['Light:387','Light:962','Light:1339'].includes(card.id)&&jpAtAudience(side,{'Light:387':'Light:1406','Light:962':'Light:730','Light:1339':'Light:1690'}[card.id]))value+=V3Forfeit.add(2,v3AudienceSource(side,{'Light:387':'Light:1406','Light:962':'Light:730','Light:1339':'Light:1690'}[card.id]),'Unterstützung in Audience Chamber');
 if(['Dark:49','Dark:122','Dark:393'].includes(card.id)&&jpAtAudience(side,{'Dark:49':'Dark:1720','Dark:122':'Dark:1922','Dark:393':'Dark:878'}[card.id]))value+=V3Forfeit.add(1,v3AudienceSource(side,{'Dark:49':'Dark:1720','Dark:122':'Dark:1922','Dark:393':'Dark:878'}[card.id]),'Unterstützung in Audience Chamber');
 if(card.id==='Dark:2628'&&(same.some(c=>jpSpecies(c,'wookiee'))||jpAtAudience(side,'Dark:290'))){V3Forfeit.condition(same.find(c=>jpSpecies(c,'wookiee'))??v3AudienceSource(side,'Dark:290'),'Wookiee am Ort oder Bubo in Audience Chamber');value+=V3Forfeit.add(1,card,'Eigener Spieltext mit Wookiee / Bubo');}
 if(card.id==='Dark:1780'&&jpDefending(side,slot)&&jpPalace(loc))value+=V3Forfeit.add(2,card,'Verteidigt eine Palace-Site');
 if(card.id==='Dark:2804'&&PremiereLocations.conditions(state,slot,side).night)value+=V3Forfeit.add(2,card,'Nighttime: eigener Forfeit-Bonus');
 if(card.id==='Light:1861'&&(planet==='hoth'||/dining room$/.test(jpTitle(loc))))value+=V3Forfeit.add(2,card,'Eigener Bonus auf Hoth / im Dining Room');
 if(jpSpecies(card,'tusken raider')&&jpAtAudience(side,'Dark:2488'))value+=V3Forfeit.add(2,v3AudienceSource(side,'Dark:2488'),'Tusken-Unterstützung in Audience Chamber');
 if(jpSpecies(card,'corellian')&&jpAtAudience(side,'Light:1890'))value+=V3Forfeit.add(JabbasPalaceRules.nonunique(card)?2:1,v3AudienceSource(side,'Light:1890'),'Corellian-Unterstützung in Audience Chamber');
 if(card.type==='Character'&&PremiereUnits.hasSkill(card,'pilot'))for(const e of jpAll(PremiereGame.otherSide(side),'Light:2263').filter(e=>e.slot===slot))value+=V3Forfeit.add(-2,e.card,'Pilot-Abzug am Ort');
 if(PremiereUnits.hasSubtype(card,"Alien")&&card.uniquenessLimit===1&&jpUnits().some(e=>e.slot===slot&&e.card.id==='Light:1945'&&e.card.captured&&side!==e.card.owner))value+=V3Forfeit.add(-2,jpUnits().find(e=>e.slot===slot&&e.card.id==='Light:1945'&&e.card.captured&&side!==e.card.owner)?.card,'Gefangener am Ort: Alien-Abzug');
 if(PremiereUnits.hasSubtype(card,"Alien")&&jpAtAudience(side,'Dark:1346')&&card.id!=='Dark:1346')value+=V3Forfeit.add(1,v3AudienceSource(side,'Dark:1346'),'Jabba in Audience Chamber');
 if(loc?.id==='Light:1358'&&side===jpSource(slot,'Dark')&&card.id==='Dark:1009')value+=V3Forfeit.add(1,loc,'Standortbonus für Giran');
 return V3Forfeit.floor(value);
};
craftStats=function(card,slot,...args){const stats=jpUnitBase.stats(card,slot,...args);if(!jpEnabled())return stats;
 for(const {card:crew,role}of card.occupants??[])if(stats.powered&&PremiereUnits.active(crew)&&!crew.asleep&&jpLive(crew)){
  if(role==='driver'&&crew.id==='Dark:1928')stats.power+=combatTerm(3,crew,'Karten-Spieltext','craftPower');
  if(role==='driver'&&crew.id==='Dark:2791'&&/skiff/.test(jpTitle(card)))stats.power+=combatTerm(3,crew,'Karten-Spieltext','craftPower');
  if(role==='pilot'&&crew.id==='Light:2026'&&crew.trainedBy?.includes?.('Rycar Ryjerd'))stats.power+=combatTerm(2,crew,'Karten-Spieltext','craftPower');
  if(role==='pilot'&&crew.id==='Dark:2827'&&((card.characteristics??[]).includes('independent')||(card.occupants??[]).some(e=>ccPersona(e.card,'Jabba'))))stats.power+=combatTerm(1,crew,'Karten-Spieltext','craftPower');
  if(role==='pilot'&&crew.id==='Light:1505'&&jpAtAudience(ccOwner(crew),'Light:1505'))stats.power+=combatTerm(2*(card.occupants??[]).filter(e=>e.role==='pilot'&&ccPersona(e.card,'Ellorrs Madak')).length,crew,'Karten-Spieltext','craftPower');
 }
 if(stats.powered&&card.weapons?.some(w=>w.id==='Dark:764'&&jpLive(w)))stats.power+=combatTerm(3,(card.attachments??[]).concat(card.weapons??[]).find(c=>c.id==='Dark:764'),'Karten-Spieltext','craftPower');
 return stats;
};
battleImmunity=function(side,card,slot,...args){let value=jpUnitBase.immunity(side,card,slot,...args);if(!jpEnabled()||!jpLive(card))return value;
 if(['Light:1945','Dark:188'].includes(card.id))value=V3Protection.max(value,3,card,'Eigener Jabba-Spieltext');if(card.id==='Dark:1346')value=V3Protection.max(value,4,card,'Eigener Jabba-Spieltext');
 if(card.id==='Light:784')value=V3Protection.max(value,jpAll(side).filter(e=>characterTraits(e.card).includes('musician')).length,card,'Anzahl eigener Musiker auf dem Tisch');
 if(card.id==='Light:1447')value=V3Protection.max(value,ccPresent(side,slot).filter(c=>characterTraits(c).includes('musician')).length,card,'Anzahl eigener Musiker am Ort');
 if(jpAt(side,slot,'Light:128')&&ccPresent(side,slot).some(c=>jpTitle(c)==='vaporator'))value=V3Protection.max(value,3,v3PublicSource('Light:128',side,slot),'Vaporator mit Dote am Ort');
 if(state.locations[slot]?.id==='Light:1354'&&side===jpSource(slot,'Dark')&&PremiereUnits.hasSubtype(card,"Alien")&&characterTraits(card).includes('leader'))return V3Protection.set(Infinity,state.locations[slot],'Site schützt Alien-Leader vollständig');
 if(card.weapons?.some(w=>w.id==='Dark:764'&&jpLive(w)))value=V3Protection.max(value,5,card.weapons.find(w=>w.id==='Dark:764'&&jpLive(w)),'Angelegte Waffe: Immunität < 5');
 return value;
};
characterTraits=function(card){const out=jpUnitBase.traits(card);if(jpEnabled()&&card.id==='Dark:1862'&&jpEntry(card)&&ccPresent(ccOwner(card),jpEntry(card).slot).some(c=>c!==card&&jpSpecies(c,'gamorrean')))return [...new Set([...out,'leader'])];return out;};
PremiereUnits.canEscort=function(card){return jpUnitBase.escort(card)||jpEnabled()&&card.id==='Dark:1346'&&jpLive(card);};
battleDestinyDrawCount=function(side,slot,...args){const count=jpUnitBase.draws(side,slot,...args);if(!jpEnabled())return count;const loc=state.locations[slot],enemy=PremiereGame.otherSide(side);
 if(loc?.id==='Light:2450'&&(side===jpSource(slot,'Dark')&&ccPresent(enemy,slot).some(c=>jpSpecies(c,'jawa'))||side===jpSource(slot,'Light')&&ccPresent(enemy,slot).some(c=>jpSpecies(c,'tusken raider'))))return 0;
 if(!count&&ccPresent(side,slot).some(c=>c.id==='Dark:2788'&&jpLive(c))&&ccPresent(side,slot).some(c=>c.id!=='Dark:2788'&&jpSpecies(c,'weequay')))return 1;return count;
};
PremiereUnits.textSuppressed=function(card){return jpUnitBase.text(card)||jpEnabled()&&card&&(card.jpBlankTurn===state.game.timing.turn||['Dark:1003','Dark:1700'].includes(card.id)&&jpAtAudience('Light','Light:1575'));};
jpContinuous.push(()=>{for(const e of jpAll(null,'Light:183'))if(sitePlanet(state.locations[e.slot])!=='tatooine')jpRemove(e.card);for(const e of jpAll(null,'Light:2730')){const sisters=PremiereGame.sides.flatMap(side=>ccPresent(side,e.slot)).filter(c=>ccPersona(c,'Tonnika Sisters'));if(sisters.length){jpRemove(e.card);for(const c of sisters)jpRemove(c);}}});
