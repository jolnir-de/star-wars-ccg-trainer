'use strict';
function endorDeployWithoutPresence(card,host=null){return endorEnabled()&&(card?.id==='Light:2655'&&seLive(card)||card?.type==='Character'&&host?.id==='Light:2655'&&seLive(host));}
const endorDeploymentBase={host:seCrewCostForHost,crew:crewDeployCost,craft:craftDeployCost,weapon:weaponDeployCost,shot:weaponShot};
seCrewCostForHost=function(card,host,side,cost){
 let value=endorDeploymentBase.host(card,host,side,cost);if(value===null||!endorEnabled()||!host)return value;
 const slot=seEntry(host)?.slot,already=Number.isInteger(slot)&&(endorSurface(slot)||card.id==='Light:644'&&endorSurface(slot,'dagobah'));
 if(seLive(card)){
  if(card.id==='Dark:1518'&&seName(host,'Blizzard Scout 1'))return costSet(0,card,'Arnet deployt kostenlos auf Blizzard Scout 1');
  if(!already&&(card.id==='Light:644'&&host.id==='Light:2655'||card.id==='Light:1025'&&(host.id==='Light:2655'||ccPersona(host,'Falcon'))))value+=costTerm(card.id==='Light:644'?-3:-2,card,'Benannter Träger: gedruckter Deploy-Discount');
 }
 if(host.id==='Light:2655'&&seLive(host)&&Number.isInteger(slot)&&isSystem(state.locations[slot])&&endorScout(card))value+=costTerm(-1,host,'Tydirium am System: Scout deploy −1 an Bord');
 return costFloor(value);
};
function endorKensaric(side,slot){const enemy=PremiereGame.otherSide(side);return endorActive(enemy,'Light:544').filter(e=>e.slot===slot&&endorPresent(enemy,slot).includes(e.card)&&isSite(state.locations[slot])&&state.locations[slot].locationTags.includes('Exterior')&&seBattleground(slot)&&endorAt(enemy,slot).some(other=>other.card!==e.card&&endorScout(other.card)));}
function endorKensaricTax(card,side,slot){if(!['Character','Vehicle','Starship'].includes(card.type))return 0;return endorKensaric(side,slot).reduce((n,e)=>n+costTerm(seTable().some(e=>seName(e.card,'Goo Nee Tay')&&seLive(e.card))?1:2,e.card,'Kensaric mit anderem Scout: gegnerischer Deploy-Aufschlag',slot),0);}
crewDeployCost=function(card,side,loc,...args){
 let value=endorDeploymentBase.crew(card,side,loc,...args);if(!endorEnabled())return value;const slot=state.locations.indexOf(loc);
 if(card.id==='Light:644'&&seLive(card)&&isSite(loc)&&sitePlanet(loc)==='dagobah')value+=costTerm(-3,card,'Daughter Of Skywalker: Dagobah deploy −3',slot);
 if(card.id==='Dark:825')for(const e of endorActive(side,'Dark:2496').filter(e=>e.slot===slot).slice(0,1))value+=costTerm(-1,e.card,'Tempest Scout: Elite Squadron Stormtrooper deploy −1',slot);
 return costFloor(value+endorKensaricTax(card,side,slot));
};
function endorShieldTechnician(entry){return locationTitle(state.locations[entry.slot])==='endor: bunker'||isSystem(state.locations[entry.slot])&&locationTitle(state.locations[entry.slot])==='endor'&&entry.carriers.some(c=>/star destroyer/i.test(c.subType));}
function endorShieldDestination(loc,owner){
 if(sePlanet(loc,'endor'))return true;
 const slot=state.locations.indexOf(loc);if(!isSite(loc)||!loc.locationTags.includes('Mobile')||seLocationOwner(slot)!==owner)return false;
 if(loc.hostInstanceId){const host=seUnits().find(e=>e.card.instanceId===loc.hostInstanceId);return !!host&&isSystem(state.locations[host.slot])&&locationTitle(state.locations[host.slot])==='endor';}
 const orbit=seDeathStarOrbit();return sitePlanet(loc)==='death star'&&Number.isInteger(orbit)&&!!state.locations[orbit]&&locationTitle(state.locations[orbit])==='endor';
}
craftDeployCost=function(card,loc,side,...args){
 let value=endorDeploymentBase.craft(card,loc,side,...args);if(value===null||!endorEnabled())return value;const slot=state.locations.indexOf(loc);
 if(card.id==='Dark:2498'&&seLive(card)&&sePlanet(loc,'endor'))value+=costTerm(-1,card,'Tempest Scout 2: Endor deploy −1',slot);
 if(card.type==='Starship'||card.type==='Vehicle'&&!endorGlider(card)&&!characterTraits(card).includes('ewok'))for(const e of endorActive(PremiereGame.otherSide(side),'Dark:1758').filter(e=>endorShieldTechnician(e)&&endorShieldDestination(loc,e.side)))value+=costTerm(1,e.card,'Shield Technician: kumulativer Deploy-Aufschlag auf Endor / eigener mobiler Site im Orbit',slot);
 return costFloor(value+endorKensaricTax(card,side,slot));
};
weaponDeployCost=function(weapon,host,...args){
 const value=endorDeploymentBase.weapon(weapon,host,...args);if(!endorEnabled()||!seLive(host))return value;
 if(host.id==='Dark:2500'&&weapon.id==='Dark:164'&&value!==null)return costSet(0,host,'Tempest Scout 4: AT-ST Dual Cannon deployt kostenlos');
 if(host.id==='Light:2904'&&['Light:1971','Light:2383'].includes(weapon.id)&&value===null){const printed=Number(weapon.gametext.match(/Use (\d+) Force to deploy/i)?.[1]??0);return hothFreeDeploy(weapon,seOwner(host))?costSet(0,costFreeSource(weapon,seOwner(host)),'Waffe kostenlos deployen'):costTerm(printed,weapon,'YT-1300 erlaubt benannte Cannon; normale Deploy-Kosten');}
 return value;
};
weaponShot=function(weapon,host,target,defense){const shot=endorDeploymentBase.shot(weapon,host,target,defense);if(shot&&endorEnabled()&&host.id==='Light:2904'&&seLive(host)&&['Light:1971','Light:2383'].includes(weapon.id))V3Battle.change(shot,'cost',0,host,'YT-1300: benannte Cannon feuert kostenlos');return shot;};
endorProviders.push(side=>state.activeSide!==side||state.phase!==2||battleSession?[]:endorActive(side,'Light:2835').filter(e=>endorSurface(e.slot)&&state.locations[e.slot].locationTags.includes('Exterior')).flatMap(e=>endorReserveDeployment(side,e.card,c=>endorSite(c),{},'endorWuta',2)));
