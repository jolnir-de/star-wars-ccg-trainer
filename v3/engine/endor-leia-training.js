'use strict';
const endorLeiaTrainingBase={reserve:seObjectiveReserve,deploy:dagoCanDeploy};
dagoCanDeploy=function(card,loc,side,...args){if(endorEnabled()&&card.id==='Light:644'&&isSite(loc)&&sitePlanet(loc)==='dagobah')return true;return endorLeiaTrainingBase.deploy(card,loc,side,...args);};
function endorBindLeia(side,source){const o=seObjective(side);if(!o||o.card.id!==seObjectiveIds.training||o.outOfPlay||o.endorLeia)return false;o.endorLeia=true;seRecord(source,'Mind What You Have Learned / Save You It Can richtet sich bis Spielende an Leia statt Luke.');return true;}
function endorTrainingScope(side,run){const prior=state.endorTrainingReserve;state.endorTrainingReserve=side;try{return run();}finally{if(prior===undefined)delete state.endorTrainingReserve;else state.endorTrainingReserve=prior;}}
seObjectiveReserve=function(side,source,predicate,settings={},once=true){
 if(!endorEnabled()||source.id!==seObjectiveIds.training)return endorLeiaTrainingBase.reserve(side,source,predicate,settings,once);
 return endorTrainingScope(side,()=>endorLeiaTrainingBase.reserve(side,source,predicate,settings,once)).map(offer=>({...offer,resolve:actor=>endorTrainingScope(side,()=>{const result=offer.resolve(actor);if(result&&offer.card?.id==='Light:644'&&seEntry(offer.card))endorBindLeia(side,offer.card);return result;})}));
};
endorProviders.push(side=>{
 const o=seObjective(side);if(!o||o.card.id!==seObjectiveIds.training||o.flipped||o.outOfPlay||o.endorLeia||state.activeSide!==side)return [];
 return endorActive(side,'Light:644').map(e=>seOption(e.card,'endorLeiaTraining',[],'Mind What You Have Learned dauerhaft auf Leia umstellen',()=>endorBindLeia(side,e.card),{seValue:3}));
});
function endorTrainingMaintenance(side,o){
 const persona=seTrainingPersona(side),out=(state.outOfPlay??[]).some(c=>seOwner(c)===side&&ccPersona(c,persona));
 if(out)seObjectiveOut(side,persona+' aus dem Spiel entfernt');
 for(const effect of (state.tableEffects??[]).slice())if(effect.seCompletedTest&&seOwner(effect.card)===side){
  const student=effect.apprenticePersona??'Luke',exists=seUnits().some(e=>seOwner(e.card)===side&&ccPersona(e.card,student));
  if(out||!exists&&(!o.flipped||student!==persona)){state.tableEffects.splice(state.tableEffects.indexOf(effect),1);loseOwnedCard(effect.card,side,'effect');seRecord(o.card,student+': abgeschlossener Jedi-Test aufgehoben.');}
 }
}
