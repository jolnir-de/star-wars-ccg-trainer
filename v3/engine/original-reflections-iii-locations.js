'use strict';
const origR3LocationBase={drain:forceDrainEffects,hit:applyWeaponResult};
function origR3GeneratorPower(c,side,slot){const loc=state.locations[slot];return origEnabled()&&['Light:1742','Dark:1741'].includes(loc?.id)&&origLive(loc)&&origR3Jedi(c)?sePrintedSide(slot,side)===loc.side?2:1:0;}
forceDrainEffects=function(side,slot,...args){const p=origR3LocationBase.drain(side,slot,...args),loc=state.locations[slot];return !p||!origEnabled()||!['Light:1742','Dark:1741'].includes(loc?.id)||!origLive(loc)||sePrintedSide(slot,side)===loc.side?p:V3DrainTrace.modify(p,[V3DrainTrace.term('modifier',-1,loc,'Theed Palace Generator: Force Drain -1',slot)]);};
applyWeaponResult=function(shot,opponent,slot,...args){const loc=state.locations[slot];if(origEnabled()&&['Light:1744','Dark:1743'].includes(loc?.id)&&origLive(loc)&&shot.target?.type==='Character'&&Number.isFinite(cardAbility(shot.target))&&cardAbility(shot.target)<5&&['hit','zero'].includes(shot.effect)){if(origR3RemoveMaintained(shot.target,'used')){if(battleSession)refreshBattleParticipants();origRecord(loc,'Getroffener Charakter mit Ability unter fünf samt Karten nach Used gelegt.');return;}}return origR3LocationBase.hit(shot,opponent,slot,...args);};
const origR3HallwayBase={cost:crewDeployCost,travel:travelOptions,relocate:dagoRelocationAllowed,generation:forceFromLocations};
function origR3HallwayOwner(slot){const loc=state.locations[slot];return origEnabled()&&loc?.id==='Dark:279'&&origLive(loc)?sePrintedSide(slot,'Light')==='Dark'?'Light':'Dark':null;}
function origR3OwnCharacterAboard(c,side){return c.type==='Character'&&origOwner(c)===side||(c.occupants??[]).some(e=>origR3OwnCharacterAboard(e.card,side));}
function origR3HallwayBlocked(c,side,from){const owner=origR3HallwayOwner(from);return owner&&owner!==side&&origOccupy(owner,from)&&origR3OwnCharacterAboard(c,side);}
crewDeployCost=function(c,side,loc,...args){let n=origR3HallwayBase.cost(c,side,loc,...args);const slot=state.locations.indexOf(loc),owner=origR3HallwayOwner(slot);if(n!==null&&owner&&side!==owner&&origR3Jedi(c))n+=costTerm(2,loc,'Blockade Flagship Hallway: Jedi deploy +2',slot);return n;};
travelOptions=function(c,side,from,to,...args){return origR3HallwayBlocked(c,side,from)?[]:origR3HallwayBase.travel(c,side,from,to,...args);};
dagoRelocationAllowed=function(side,c,from,to,...args){return !origR3HallwayBlocked(c,side,from)&&origR3HallwayBase.relocate(side,c,from,to,...args);};
forceFromLocations=function(side,...args){const result=origR3HallwayBase.generation(side,...args);if(origEnabled())state.locations.forEach((loc,slot)=>{if(origR3HallwayOwner(slot)===side&&origOccupy(side,slot))result.count+=origGenerationTerm(side,slot,1,loc);});return result;};
const OriginalReflectionsIIILocationImplemented=new Set(['Light:1742','Dark:1741','Light:1744','Dark:1743','Dark:279']);
OriginalRules.addImplementation('reflectionsIIILocations',OriginalReflectionsIIILocationImplemented);
