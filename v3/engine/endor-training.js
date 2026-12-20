'use strict';
const enTrainingDagobahDeploy=dagoCanDeploy;
dagoCanDeploy=function(card,loc,side,...args){if(enEnabled()&&card?.id==='Light:644'&&enLive(card)&&DagobahRules.dagobah(loc))return true;return enTrainingDagobahDeploy(card,loc,side,...args);};
// The choice belongs to the Objective and survives the Daughter leaving play,
// later Leia personas, saves, and the Objective changing sides.
function enTrainingPersona(side){const o=seObjective(side);return enEnabled()&&o?.card.id===seObjectiveIds.training&&o.enTrainingPersona==='Leia'?'Leia':'Luke';}
function enChooseTrainingLeia(side){const o=seObjective(side);if(!enEnabled()||!o||o.outOfPlay||o.card.id!==seObjectiveIds.training)return false;o.enTrainingPersona='Leia';enRecord(o.card,'Daughter Of Skywalker: dieses Objective nennt für den Rest des Spiels Leia statt Luke.');return true;}
enProviders.push(side=>{
 const o=seObjective(side);if(!o||o.outOfPlay||o.card.id!==seObjectiveIds.training||o.enTrainingPersona==='Leia'||battleSession||state.activeSide!==side)return [];
 const out=[];for(const e of enAll(side,'Light:644'))out.push(enOption(o.card,'trainingLeia',[e.card.instanceId],'Daughter Of Skywalker statt Luke als Ziel wählen (für den Rest des Spiels Leia)',()=>enChooseTrainingLeia(side)));
 if(!o.flipped&&state.phase===2)for(const slot of state.locations.keys())if(sitePlanet(state.locations[slot])==='dagobah')out.push(...seObjectiveReserve(side,o.card,c=>c.id==='Light:644',{site:slot},false).map(offer=>({...offer,label:offer.label+' · Objective dauerhaft auf Leia umstellen',resolve:actor=>{const r=offer.resolve(actor);if(r)enChooseTrainingLeia(side);return r;}})));
 return out;
});
EndorUnitsImplemented.add('Light:644');
