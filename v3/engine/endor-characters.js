'use strict';
const endorActive=(side,id)=>endorAll(side,id).filter(e=>seLive(e.card)&&!excludedAtBattle(e.card,e.slot)&&!e.carriers.some(c=>excludedAtBattle(c,e.slot)));
const endorSurface=(slot,planet='endor')=>isSite(state.locations[slot])&&sitePlanet(state.locations[slot])===planet;
const endorForest=slot=>/forest|jungle/.test(locationTitle(state.locations[slot]));
const endorWarRoom=(entry,side=entry.side)=>isSite(state.locations[entry.slot])&&/war room/.test(locationTitle(state.locations[entry.slot]))&&seLocationOwner(entry.slot)===side;
const endorPresent=(side,slot)=>PremiereLocations.presentCards(state,side,slot);
function endorWith(card,side,predicate,present=false){const e=seEntry(card);return !!e&&endorAt(side,e.slot).some(other=>other.card!==card&&predicate(other.card)&&(!present||PremiereLocations.physicalPlace(e)===PremiereLocations.physicalPlace(other)));}
function endorInBattle(card,side,slot){return !!battleSession&&battleSession.site===slot&&activeBattleUnits(side).includes(card);}
function endorCrewEntry(card){const e=seEntry(card),host=e?.carriers[0];return host?{...e,host,role:host.occupants?.find(o=>o.card===card)?.role}:null;}
const endorCharactersBase={power:cardPowerModifier,forfeit:cardForfeitValueAt,deploy:characterLocationAllowed,cost:crewDeployCost,immunity:battleImmunity,generation:forceFromLocations,icons:jpIconCalculation};
characterLocationAllowed=function(card,loc,...args){if(endorEnabled()&&card.set==='8'&&seLive(card)&&endorEwok(card)&&!(isSite(loc)&&sitePlanet(loc)==='endor'))return false;return endorCharactersBase.deploy(card,loc,...args);};
function endorCharacterPower(card,side,slot){
 const id=card.id,loc=state.locations[slot];let value=0;
 if(endorEwok(card)&&endorSurface(slot))value+=combatTerm(PremiereLocations.icons(state,slot,'Light')??0,card,'Ewok: Power je Light-Icon');
 if(id==='Light:776'&&(endorForest(slot)||endorSurface(slot)&&loc.locationTags.includes('Exterior')))value+=combatTerm(1,card,'Dresselian an Wald/Jungle/äußerer Endor-Site');
 if(id==='Light:848'&&!endorSurface(slot))value+=combatTerm(-1,card,'Endor Scout Trooper außerhalb Endors');
 if(id==='Dark:242'&&!endorSurface(slot)&&!endorForest(slot))value+=combatTerm(-1,card,'Biker Scout außerhalb Wald/Jungle/Endor');
 if(id==='Dark:541'&&(loc?.locationTags.includes('Mobile')||loc?.locationTags.includes('Interior')||/spaceport/.test(locationTitle(loc))))value+=combatTerm(1,card,'Drelosyn an mobiler/innerer/Spaceport-Site');
 if(id==='Dark:825'&&(card.weapons??[]).some(w=>/blaster/i.test(w.name)))value+=combatTerm(2,card,'Elite Squadron Stormtrooper mit Blaster');
 if(id==='Dark:1533'&&endorWith(card,null,c=>characterTraits(c).includes('stormtrooper'),true))value+=combatTerm(2,card,'Renz mit anwesendem Stormtrooper');
 if(id==='Dark:1756'&&endorInBattle(card,side,slot)&&battleSession.initiator!==side)value+=combatTerm(loc.locationTags.includes('Interior')?2:1,card,'Navy Trooper verteidigt Battle');
 return value;
}
cardPowerModifier=function(card,side,slot,...args){let value=endorCharactersBase.power(card,side,slot,...args);if(!endorEnabled()||card.type!=='Character')return value;if(card.set==='8'&&seLive(card))value+=endorCharacterPower(card,side,slot);return value;};
cardForfeitValueAt=function(card,side,slot,...args){
 let value=endorCharactersBase.forfeit(card,side,slot,...args);if(!endorEnabled()||card.type!=='Character')return value;
 if(card.set==='8'&&seLive(card)){
  if(endorEwok(card)&&endorSurface(slot))value+=V3Forfeit.add(PremiereLocations.icons(state,slot,'Light')??0,card,'Ewok: Forfeit je Light-Icon');
  const crew=endorCrewEntry(card);
  if(card.id==='Dark:242'&&crew&&crew.carriers.some(endorBike))value+=V3Forfeit.add(2,card,'Biker Scout an Bord eines Speeder Bike');
  if(card.id==='Dark:166'&&crew?.role==='pilot'&&endorAtst(crew.host)&&endorInBattle(crew.host,side,slot))value+=V3Forfeit.add(1,card,'AT-ST Pilot steuert AT-ST im Battle');
  if(card.id==='Dark:1758'&&endorWith(card,side,c=>c.id==='Dark:1623'))value+=V3Forfeit.add(2,card,'Shield Technician mit Hewex');
 }
 if(endorEwok(card)&&endorSurface(slot))for(const e of endorActive(side,'Light:2492').filter(e=>endorSurface(e.slot)))value+=V3Forfeit.add(endorWith(e.card,side,c=>c.id==='Light:1574',true)?2:1,e.card,'Teebo unterstützt Ewok-Forfeit');
 if(card.subType==='Rebel'&&card.uniquenessLimit!==1)for(const e of endorActive(null,'Light:1695').filter(e=>endorWarRoom(e)))value+=V3Forfeit.add(2,e.card,'Mon Mothma am eigenen War Room');
 if(characterTraits(card).includes('stormtrooper')&&cardAbility(card)<2)for(const e of endorActive(side,'Dark:825').filter(e=>e.slot===slot).slice(0,1))value+=V3Forfeit.add(2,e.card,'Elite Squadron: Stormtrooper Forfeit +2');
 if(characterTraits(card).includes('trooper')&&endorSurface(slot))for(const e of endorActive(side,'Dark:1623').filter(e=>endorSurface(e.slot)))value+=V3Forfeit.add(1,e.card,'Hewex auf Endor: Trooper Forfeit +1');
 return value;
};
crewDeployCost=function(card,side,loc,...args){
 let value=endorCharactersBase.cost(card,side,loc,...args);if(!endorEnabled())return value;const slot=state.locations.indexOf(loc),surface=isSite(loc)&&sitePlanet(loc)==='endor';
 if(card.set==='8'&&seLive(card)&&surface){const discount=card.id==='Light:644'?3:['Light:396','Light:1025','Light:2582'].includes(card.id)?2:0;if(discount)value+=costTerm(-discount,card,'Gedruckter Endor-Deploy-Discount',slot);}
 if(card.id==='Dark:1756'&&seLive(card)&&loc?.locationTags.includes('Mobile')&&!CloudCityRules.city(loc))value+=costTerm(-1,card,'Navy Trooper an mobiler Site',slot);
 const enemy=PremiereGame.otherSide(side);
 if(surface&&card.type==='Character'&&!endorEwok(card)&&!isSpyCharacter(card)&&!endorScout(card)&&loc.id!=='Light:867')for(const e of endorActive(enemy,'Dark:1757').filter(e=>locationTitle(state.locations[e.slot])==='endor: bunker'))value+=costTerm(2,e.card,'Fenson am Bunker: gegnerische Charaktere deploy +2',slot);
 if(isSite(loc)&&loc.locationTags.includes('Exterior')&&loc.id!=='Light:867'&&endorRebelScout(card))for(const e of endorActive(side,'Light:1532').filter(e=>e.slot===slot))value+=costTerm(-1,e.card,'Page: Rebel scouts deploy −1',slot);
 return costFloor(value);
};
battleImmunity=function(side,card,slot,...args){
 let value=endorCharactersBase.immunity(side,card,slot,...args);if(!endorEnabled())return value;
 if(card.set==='8'&&seLive(card)){
  if(card.id==='Light:1860'&&PremiereLocations.present(state,card,slot)&&(endorForest(slot)||endorSurface(slot)&&state.locations[slot].locationTags.includes('Exterior')))value=V3Protection.max(value,4,card,'Orrimaarko an Wald/Jungle/äußerer Endor-Site');
  if(card.id==='Dark:1533'){const stormtroopers=PremiereGame.sides.flatMap(s=>endorPresent(s,slot)).filter(c=>characterTraits(c).includes('stormtrooper')).length;value=V3Protection.max(value,stormtroopers,card,'Renz: Zahl anwesender Stormtroopers');}
 }
 if(endorRebelScout(card)&&cardAbility(card)<3||card.id==='Light:1532')for(const e of endorActive(side,'Light:848').filter(e=>endorSurface(e.slot)&&(e.slot===slot||adjacentSites(e.slot,slot))&&isSite(state.locations[slot])&&state.locations[slot].locationTags.includes('Exterior')))value=V3Protection.max(value,2,e.card,'Endor Scout Trooper schützt Page / Rebel scouts');
 if(endorScout(card)&&value>0){
  for(const e of endorActive(side,'Light:1020').filter(e=>endorWarRoom(e)||e.carriers.some(PremiereUnits.capital)))value+=V3Protection.term(1,e.card,'Madine verbessert vorhandene Scout-Immunität');
  if(isSite(state.locations[slot])&&state.locations[slot].locationTags.includes('Exterior')&&PremiereLocations.present(state,card,slot))for(const e of endorActive(side,'Light:2225').filter(e=>e.slot===slot))value+=V3Protection.term(1,e.card,'Brooks verbessert vorhandene Scout-Immunität');
 }return value;
};
jpIconCalculation=function(game,slot,side,prior){
 if(endorEnabled()&&game===state&&side==='Light'&&prior.value!==null&&isSite(state.locations[slot])&&state.locations[slot].locationTags.includes('Exterior'))for(const e of endorActive(null,'Light:644').filter(e=>e.slot===slot))prior={value:prior.value+1,details:[...prior.details,V3DrainTrace.term('icons',1,e.card,'Daughter Of Skywalker: zusätzliches Light-Icon',slot)]};
 return endorCharactersBase.icons(game,slot,side,prior);
};
forceFromLocations=function(side,...args){const result=endorCharactersBase.generation(side,...args);if(endorEnabled())for(const e of endorActive(side,'Light:2130').filter(e=>endorSurface(e.slot)))for(const [slot,loc]of state.locations.entries())if(endorSite(loc)&&!loc.blownAway&&PremiereGame.sides.some(actor=>endorPresent(actor,slot).some(endorEwok)))result.count++;return result;};
