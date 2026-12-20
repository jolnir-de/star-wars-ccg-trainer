'use strict';
const endorLockBase={character:characterLocationAllowed,craft:craftDeployCost,weapon:weaponDeployCost,device:devicePlacementOptions,effects:hothEffectOptions,transport:transportOptions,travel:travelOptions,movement:hothMovementAllowed,relocate:groupRelocationOptions,barred:barredThisTurn,deployed:openDeploymentReaction,drain:initiateForceDrain};
function endorClosedDoorBlocks(side,to){return endorEnabled()&&Number.isInteger(to)&&!!state.locations[to]&&locationTitle(state.locations[to])==='endor: bunker'&&seActiveEffects('Dark:423',PremiereGame.otherSide(side)).length>0;}
characterLocationAllowed=function(card,loc,...args){return !endorClosedDoorBlocks(seOwner(card),state.locations.indexOf(loc))&&endorLockBase.character(card,loc,...args);};
craftDeployCost=function(card,loc,side,...args){return endorClosedDoorBlocks(side,state.locations.indexOf(loc))?null:endorLockBase.craft(card,loc,side,...args);};
weaponDeployCost=function(weapon,host,...args){return endorClosedDoorBlocks(seOwner(weapon),seEntry(host)?.slot)?null:endorLockBase.weapon(weapon,host,...args);};
devicePlacementOptions=function(side,device,...args){return endorLockBase.device(side,device,...args).filter(o=>!endorClosedDoorBlocks(side,o.slot));};
hothEffectOptions=function(side,window=null){return endorLockBase.effects(side,window).filter(o=>!endorClosedDoorBlocks(side,o.site??seEntry(o.host)?.slot));};
transportOptions=function(side){return endorLockBase.transport(side).filter(o=>o.args[0]!=='deployAboard'||!endorClosedDoorBlocks(side,seEntry(o.carrier)?.slot));};
travelOptions=function(card,side,from,to,...args){return endorClosedDoorBlocks(side,to)?[]:endorLockBase.travel(card,side,from,to,...args);};
hothMovementAllowed=function(side,card,from,to,kind){return !endorClosedDoorBlocks(side,to)&&endorLockBase.movement(side,card,from,to,kind);};
groupRelocationOptions=function(side){return endorLockBase.relocate(side).map(o=>({...o,destinations:o.destinations.filter(to=>!endorClosedDoorBlocks(side,to))})).filter(o=>o.destinations.length);};
barredThisTurn=function(card){return endorEnabled()&&card?.endorPerimeterUntil===state.game.timing.turn||endorLockBase.barred(card);};
openDeploymentReaction=function(side,cards,...args){
 if(endorEnabled())for(const card of cards){const entry=seEntry(card);if(!entry||!endorSurface(entry.slot)||state.locations[entry.slot].id==='Light:867'||!(['Vehicle','Starship'].includes(card.type)||card.type==='Character'&&card.subType==='Rebel'))continue;
  for(const effect of seActiveEffects('Dark:1901',PremiereGame.otherSide(side)).filter(e=>seControl(seOwner(e.card),e.site))){card.endorPerimeterUntil=state.game.timing.turn;const source=effect.card;(state.hothDeferred??=[]).push(()=>dagoLoss(side,1,source.name));}
 }
 return endorLockBase.deployed(side,cards,...args);
};
initiateForceDrain=function(side,site,...args){const result=endorLockBase.drain(side,site,...args);if(result&&endorEnabled()&&locationTitle(state.locations[site])==='endor: bunker')for(const e of seActiveEffects('Dark:423',side))hothCancelEffect(dagoOriginalEffect(e));return result;};
endorContinuousProviders.push(()=>{for(const effect of seActiveEffects('Dark:423')){const enemy=PremiereGame.otherSide(seOwner(effect.card));if(seControl(enemy,effect.site)||state.locations.some((loc,i)=>/^endor: landing platform/.test(locationTitle(loc))&&seControl(enemy,i)))hothCancelEffect(dagoOriginalEffect(effect));}});
