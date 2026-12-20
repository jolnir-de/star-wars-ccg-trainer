'use strict';
const seDeathStarBase={positions:locationPositionsForCard,conversion:conversionTarget,starting:startingLocationChoices,slot:deathStarSlot,mission:retrieveLocationMission,mobile:mobileSystemOptions,travel:travelOptions,cost:crewDeployCost,craftCost:craftDeployCost,immunity:battleImmunity};
function seDeathStarSystem(card){return seGameEnabled()&&['Dark:654','Light:655'].includes(card?.id);}
function seMobileSystemController(card){return seDeathStarSystem(card)?'Dark':card.owner??card.side;}
deathStarSlot=function(){return !seEnabled()?seDeathStarBase.slot():state.locations.findIndex(c=>seDeathStarSystem(c)&&!c.blownAway);};
function seDeathStarOrbit(){const slot=deathStarSlot();return slot>=0?state.mobileSystems?.[state.locations[slot].id]?.orbit:undefined;}
function seBlowAwayPenalty(card,amount){return seEnabled()&&card.id==='Light:655'?amount+8:amount;}
startingLocationChoices=function(deck){return seDeathStarBase.starting(deck).filter(o=>!seGameEnabled()||o.card?.id!=='Light:655');};
locationPositionsForCard=function(side,card){
 if(!seEnabled())return seDeathStarBase.positions(side,card);
 if(card?.id==='Light:655'&&(!seState().deathStarPlansCompleted?.[side]||state.locations.some(c=>seDeathStarSystem(c))))return [];
 if(card?.id==='Light:681'){const system=deathStarSlot();return system<0?[]:[boardLocationOrder().indexOf(system)];}
 return seDeathStarBase.positions(side,card);
};
conversionTarget=function(side,index){const target=seDeathStarBase.conversion(side,index);if(seEnabled()&&(seOwn(side).hand[index]?.id==='Light:655'||target>=0&&state.locations[target]?.id==='Light:655'))return -1;return target;};
retrieveLocationMission=function(site,effect,count){if(seEnabled()&&seName(effect.card,'Death Star Plans'))(seState().deathStarPlansCompleted??={})[seOwner(effect.card)]=true;return seDeathStarBase.mission(site,effect,count);};
mobileSystemOptions=function(side){
 const offers=seDeathStarBase.mobile(side);if(!seEnabled())return offers;
 const droids=seAll(null,'Light:1998').filter(e=>seName(state.locations[e.slot],'Death Star: Central Core'));
 return offers.flatMap(offer=>{if(!seDeathStarSystem(offer.card))return [offer];const cost=1+droids.length*2;return cost<=forceBudget(side)?[{...offer,cost,label:offer.label.replace('(1 Force)','('+cost+' Force)'),seMoveSources:droids.map(e=>V3Battle.ref(e.card))}]:[];});
};
function seKeepBlownAwayEffect(effect,site){
 if(!seEnabled()||!['Light:766','Dark:20'].includes(effect.card.id))return false;
 const index=state.locationEffects[site]?.findIndex(e=>e.card===effect.card)??-1;if(index<0)return false;
 const actual=state.locationEffects[site].splice(index,1)[0],enemy=PremiereGame.otherSide(seOwner(actual.card));
 delete actual.site;actual.target=enemy;actual.seBlownBonus=true;actual.card.tableSide=enemy;(state.tableEffects??=[]).push(actual);
 seRecord(actual.card,actual.card.name+' wird nach der Systemzerstörung auf die gegnerische Tischseite verlagert: betroffene Karten deploy +8 und ohne Attrition-Immunität.');return true;
}
function seBlownAffiliation(card,side){
 return seEnabled()?seActiveEffects().filter(e=>e.seBlownBonus&&e.target===side&&(e.card.id==='Light:766'?(card.type==='Character'&&PremiereUnits.hasSubtype(card,"Imperial")||card.type==='Starship'&&card.characteristics?.includes('Imperial (starship)')):(card.type==='Character'&&card.subType==='Rebel'||card.type==='Starship'&&card.characteristics?.includes('Rebel (starship)')))):[];
}
crewDeployCost=function(card,side,loc,...args){let value=seDeathStarBase.cost(card,side,loc,...args);if(value===null)return value;for(const e of seBlownAffiliation(card,side))value+=costTerm(8,e.card,'Nach Systemzerstörung: Deploy +8');return value;};
craftDeployCost=function(card,loc,side,...args){let value=seDeathStarBase.craftCost(card,loc,side,...args);if(value===null)return value;for(const e of seBlownAffiliation(card,side))value+=costTerm(8,e.card,'Nach Systemzerstörung: Schiffs-Deploy +8');return value;};
battleImmunity=function(side,card,slot,...args){const value=seDeathStarBase.immunity(side,card,slot,...args),effect=seBlownAffiliation(card,side)[0];return effect?V3Protection.set(0,effect.card,'Nach Systemzerstörung: Attrition-Immunität aufgehoben'):value;};

travelOptions=function(card,side,from,to,...args){const result=seDeathStarBase.travel(card,side,from,to,...args);if(!seEnabled()||card.type!=='Starship'||movementPrevented(card)||!PremiereUnits.active(card)||!craftStats(card,from,true).powered)return result;const star=deathStarSlot(),orbit=seDeathStarOrbit();if(star>=0&&Number.isInteger(orbit)&&((from===star&&to===orbit)||(from===orbit&&to===star))&&!result.some(o=>o.kind==='Death-Star-Transit'))result.push(V3CostTrace.move({kind:'Death-Star-Transit',cost:1},1,()=>state.locations[star],'Bewegung zwischen Death Star und umkreistem System',star));return result;};
