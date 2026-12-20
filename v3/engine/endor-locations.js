'use strict';
function endorLocationText(slot,side){
 const loc=state.locations[slot];if(!endorEnabled()||loc?.set!=='8'||loc.blownAway||loc.collapsed||!seLive(loc))return '';
 const printed=sePrintedSide(slot,side);
 if(['Light:864','Light:867'].includes(loc.id)&&printed==='Light'&&seOccupy(seLocationActor(slot,'Dark'),slot))return '';
 return seLocationText(slot,side);
}
const endorLocationBase={conditions:PremiereLocations.conditions,crew:crewDeployCost,craft:craftDeployCost,drain:forceDrainEffects,power:cardPowerModifier,forfeit:cardForfeitValueAt,generation:forceFromLocations,destiny:battleDestinyDrawCount,total:hothBattlePower};
PremiereLocations.conditions=function(game,slot,side){
 const value=endorLocationBase.conditions(game,slot,side),loc=game.locations[slot];if(game!==state||!endorEnabled()||!endorLocationText(slot,side)||!['Light:866','Dark:865'].includes(loc.id))return value;
 const printed=sePrintedSide(slot,side),imperial=sePresent(side,slot).some(c=>c.subType==='Imperial');
 return {...value,dockingBay:true,transitCost:printed==='Dark'?(imperial?0:1):loc.id==='Dark:865'?7:2};
};
crewDeployCost=function(card,side,loc,...args){
 let cost=endorLocationBase.crew(card,side,loc,...args);if(!endorEnabled())return cost;const slot=state.locations.indexOf(loc),text=endorLocationText(slot,side),printed=sePrintedSide(slot,side);
 if(text&&printed==='Light'&&loc.id==='Light:855'&&endorEwok(card)){if(EndorRules.title(card)==='chief chirpa')return costSet(0,loc,'Chief Chirpa spielt hier kostenlos');cost+=costTerm(-1,loc,'Ewoks an Chirpas Hütte deploy −1',slot);}
 if(text&&printed==='Light'&&loc.id==='Dark:856'&&endorEwok(card))cost+=costTerm(1,loc,'Dark Forest: Ewok deploy +1',slot);
 if(text&&printed==='Dark'&&loc.id==='Dark:850'&&card.subType==='Alien')cost+=costTerm(endorYuzzum(card)?-2:-1,loc,'Ancient Forest: Alien-/Yuzzum-Discount',slot);
 if(text&&printed==='Light'&&loc.id==='Light:867'&&(isDroid(card)||card.subType==='Rebel'&&card.cardIcons.includes('Endor')))cost+=costTerm(-1,loc,'Rebel Landing Site: Droid / Endor-Rebel deploy −1',slot);
 if(sePlanet(loc,'chandrila')&&/mon mothma/i.test(card.name))for(const [i,c]of state.locations.entries())if(c?.id==='Light:389'&&endorLocationText(i,side)&&sePrintedSide(i,side)==='Light')cost+=costTerm(-2,c,'Chandrila: Mon Mothma deploy −2',i);
 return costFloor(cost);
};
craftDeployCost=function(card,loc,side,...args){let cost=endorLocationBase.craft(card,loc,side,...args);const slot=state.locations.indexOf(loc);if(cost!==null&&endorEnabled()&&card.type==='Starship'&&loc?.id==='Dark:842'&&endorLocationText(slot,side)&&sePrintedSide(slot,side)==='Light')cost+=costTerm(1,loc,'Endor: Starship deploy +1',slot);return cost;};
forceDrainEffects=function(side,slot,...args){
 const plan=endorLocationBase.drain(side,slot,...args);if(!plan||!endorEnabled()||!endorLocationText(slot,side))return plan;
 const loc=state.locations[slot],printed=sePrintedSide(slot,side),present=sePresent(side,slot),rows=[];
 const add=(value,label)=>{if(value)rows.push(V3DrainTrace.term('modifier',value,loc,label,slot));};
 if(printed==='Light'){
  if(loc.id==='Light:843'||loc.id==='Dark:383')add(-1,'Gedruckter Endor-Standort: Drain −1');
  if(loc.id==='Dark:842'&&!endorAll(side).some(e=>endorOnPlanet(e.slot)&&endorEwok(e.card)))add(-1,'Endor: keine eigenen Ewoks');
  if(loc.id==='Light:854')add(1,'Bunker: Force Drain +1');
  if(['Dark:856','Dark:859'].includes(loc.id)&&present.some(endorEwok))add(1,'Ewok am Endor-Standort');
 }else{
  if(loc.id==='Light:389'){const capitals=present.filter(PremiereUnits.capital);if(capitals.filter(c=>/star destroyer/i.test(c.subType)).length>=2)add(1,'Chandrila mit zwei Star Destroyers');if(!capitals.length)add(-1,'Chandrila ohne eigenes capital starship');}
  if(loc.id==='Light:843'&&!endorAll(side).some(e=>endorOnPlanet(e.slot)&&e.card.subType==='Imperial'))add(-1,'Endor ohne eigene Imperials');
  if(['Light:860','Dark:859'].includes(loc.id)&&!seUnits().some(e=>!e.unavailable&&endorOnPlanet(e.slot)&&endorEwok(e.card)))add(1,'Keine Ewoks auf Endor');
  if(loc.id==='Dark:856'&&present.some(c=>c.subType==='Imperial'))add(1,'Imperial im Dark Forest');
  if(loc.id==='Dark:850'&&present.some(endorYuzzum))add(1,'Yuzzum im Ancient Forest');
  if(loc.id==='Dark:861')add(1,'Forest Clearing: Force Drain +1');
 }
 return V3DrainTrace.modify(plan,rows);
};
cardPowerModifier=function(card,side,slot,...args){let value=endorLocationBase.power(card,side,slot,...args);if(!endorEnabled()||!endorLocationText(slot,side))return value;const loc=state.locations[slot];if(loc.id==='Dark:861'&&card.type==='Vehicle')value+=combatTerm(1,loc,'Forest Clearing: Fahrzeug Power +1');if(loc.id==='Dark:856'&&sePrintedSide(slot,side)==='Dark'&&endorYuzzum(card))value+=combatTerm(1,loc,'Dark Forest: Yuzzum Power +1');return value;};
cardForfeitValueAt=function(card,side,slot,...args){let value=endorLocationBase.forfeit(card,side,slot,...args);if(!endorEnabled())return value;for(const [i,loc]of state.locations.entries()){
 if(loc?.id==='Light:855'&&endorEwok(card)&&endorOnPlanet(slot)&&isSite(state.locations[slot])){const actor=seLocationActor(i,'Dark');if(endorLocationText(i,actor)&&seControl(actor,i))value+=V3Forfeit.add(-1,loc,'Gegner kontrolliert Chirpas Hütte: Ewok Forfeit −1');}
 if(loc?.id==='Dark:383'&&characterTraits(card).includes('trooper')&&sePrintedSide(i,side)==='Light'&&endorLocationText(i,side)&&!seOccupy(side,i))value+=V3Forfeit.add(-1,loc,'Carida ohne eigene Besetzung: Trooper Forfeit −1');
 }return value;};
forceFromLocations=function(side,...args){const result=endorLocationBase.generation(side,...args);if(endorEnabled())for(const [slot,loc]of state.locations.entries())if(loc?.id==='Light:389'&&endorLocationText(slot,side)&&sePrintedSide(slot,side)==='Light'&&sePresent(side,slot).some(PremiereUnits.capital))result.count+=2;return result;};
battleDestinyDrawCount=function(side,slot,ability,initiator=battleSession?.initiator,...args){let value=endorLocationBase.destiny(side,slot,ability,initiator,...args);if(value!==null&&endorEnabled()&&(initiator??state.activeSide)===side&&state.locations[slot]?.id==='Light:854'&&endorLocationText(slot,side)&&sePrintedSide(slot,side)==='Light')value++;return value;};
hothBattlePower=function(side,slot,...args){let value=endorLocationBase.total(side,slot,...args);if(endorEnabled()&&endorSite(state.locations[slot]))for(const [i,loc]of state.locations.entries())if(loc?.id==='Dark:842'&&endorLocationText(i,side)&&sePrintedSide(i,side)==='Dark'&&seControl(side,i))value+=combatTerm(sePresent(side,i).filter(c=>c.type==='Starship').length,loc,'Endor: orbitale Unterstützung je eigenem Starship','teamPower',i);return value;};
endorProviders.push(side=>{
 if(state.activeSide!==side||state.phase!==1||battleSession)return [];
 const out=[];for(const [slot,source]of state.locations.entries())if(source?.id==='Dark:383'&&endorLocationText(slot,side)&&sePrintedSide(slot,side)==='Dark'&&seOccupy(side,slot)&&!seUsed(source,'endorCarida')&&PremiereGame.lifeForce(state,side)>0&&seOwn(side).lost.some(c=>c.type==='Character'&&characterTraits(c).includes('trooper'))){
  out.push(sePayAction(source,'endorCarida',[],'1 Force verlieren, einen Trooper aus Lost Pile auf die Hand nehmen',0,()=>{dagoLoss(side,1,source.name,()=>seSearch(side,source,'lost',c=>c.type==='Character'&&characterTraits(c).includes('trooper')));return true;}));
 }return out;
});
