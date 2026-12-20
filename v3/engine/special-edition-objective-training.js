'use strict';
function seTrainingPersona(side){return typeof endorEnabled==='function'&&endorEnabled()&&seObjective(side)?.endorLeia?'Leia':'Luke';}
function seTrainingTarget(card,side=seOwner(card)){return ccPersona(card,seTrainingPersona(side));}
function seCompletedTests(card){
 if(!seEnabled()||!card)return [];
 const side=card.owner??card.side,o=seObjective(side);
 if(!o||o.outOfPlay||o.card.id!==seObjectiveIds.training||!seAll(side).some(e=>e.card===card))return [];
 if(typeof endorEnabled==='function'&&endorEnabled())return (state.tableEffects??[]).filter(e=>e.seCompletedTest&&seOwner(e.card)===side&&ccPersona(card,e.apprenticePersona??'Luke')&&seLive(e.card)).map(e=>e.card);
 if(!ccPersona(card,'Luke'))return [];
 return (state.tableEffects??[]).filter(e=>e.seCompletedTest&&seOwner(e.card)===side&&seLive(e.card)).map(e=>e.card);
}
const seTrainingBase={complete:dagoCompleteJedi,draw:drawDestinySeries,continuous:dagoJediContinuous,deploy:dagoCanDeploy,allowed:characterLocationAllowed,counter:counterResponses,returnCharacter:seReturnCharacter};
dagoCompleteJedi=function(effect){
 const owner=seOwner(effect.card),persona=seTrainingPersona(owner),separate=seFront(owner,seObjectiveIds.training)&&ccPersona(effect.apprentice,persona),result=seTrainingBase.complete(effect);
 if(separate&&effect.card.dagobahJediTest){const at=effect.apprentice.attachments?.indexOf(effect.card)??-1;if(at>=0)effect.apprentice.attachments.splice(at,1);(state.tableEffects??=[]).push({card:effect.card,target:owner,seCompletedTest:true,apprenticePersona:persona});}
 return result;
};
drawDestinySeries=function(side,kind,count,modifier,complete,modifierRows=[]){
 if(seEnabled()&&kind==='interrupt'){
  const frame=state.resolvingInterrupts?.at(-1);
  if(frame&&(isSense(frame.card)||isAlter(frame.card)))for(const owner of PremiereGame.sides){const o=seObjective(owner);if(o&&!o.outOfPlay&&!o.flipped&&[seObjectiveIds.training,seObjectiveIds.hunt].includes(o.card.id)){modifier+=4;modifierRows=[...modifierRows,V3Battle.row(4,o.card,'Objective: Destiny für Sense / Alter +4')];}}
 }
 if(kind!=='training'||!seFront(side,seObjectiveIds.training)||count!==1)return seTrainingBase.draw(side,kind,count,modifier,complete,modifierRows);
 return seTrainingBase.draw(side,kind,2,modifier,draws=>{
  if(draws.length<2){complete(draws);return;}
  seChoose(side,seObjective(side).card,'TrainingDestiny',draws.map((draw,index)=>({args:[index],card:draw.card,label:draw.card.name+' · Trainings-Destiny '+draw.value,draw})),choice=>complete([choice.draw]),{publicView:true});
 },modifierRows);
};
counterResponses=function(side,window){
 const offers=seTrainingBase.counter(side,window);if(!seEnabled()||!offers)return offers;
 const owner=window.card?.owner??window.card?.side,protectedRescue=seFront(owner,seObjectiveIds.rescue)&&/\b(release|rescue|free)\b.*\b(captive|prisoner)|\b(captive|prisoner)\b.*\b(release|rescue|free)\b/i.test(window.card?.gametext??'');
 const frozenAudience=seBack(owner,seObjectiveIds.carbon)&&seName(window.card,'Scum And Villainy')&&seUnits().some(e=>e.card.captured&&e.card.frozen&&seSetupMatch(state.locations[e.slot],'Audience Chamber'));
 return offers.filter(a=>!seObjectiveProhibits(side,a.card,null)&&!(protectedRescue&&(isSense(a.card)||isAlter(a.card)))&&!(frozenAudience&&isAlter(a.card)));
};
dagoCanDeploy=function(card,loc,side,...args){if(seBack(side,seObjectiveIds.training)&&seTrainingTarget(card,side))return true;return seTrainingBase.deploy(card,loc,side,...args);};
characterLocationAllowed=function(card,loc,...args){if(seEnabled()&&(seIsbAgent(card,seOwner(card))||seBack(seOwner(card),seObjectiveIds.training)&&seTrainingTarget(card)))return seOperativeDestination(card,seOwner(card),state.locations.indexOf(loc));return seTrainingBase.allowed(card,loc,...args);};
seContinuousProviders.push(()=>{
 for(const side of PremiereGame.sides){const o=seObjective(side);if(!o||o.outOfPlay||o.card.id!==seObjectiveIds.training)continue;
  if(typeof endorEnabled==='function'&&endorEnabled()){endorTrainingMaintenance(side,o);continue;}
  const luke=seAll(side).find(e=>ccPersona(e.card,'Luke')),out=(state.outOfPlay??[]).some(c=>seOwner(c)===side&&ccPersona(c,'Luke'));
  if(out)seObjectiveOut(side,'Luke aus dem Spiel entfernt');
  if(out||!luke&&!o.flipped){const tests=(state.tableEffects??[]).filter(e=>e.seCompletedTest&&seOwner(e.card)===side);for(const e of tests){state.tableEffects.splice(state.tableEffects.indexOf(e),1);loseOwnedCard(e.card,side,'effect');}if(tests.length)seRecord(o.card,'Lukes Jedi-Tests aufgehoben.');}
 }
});
