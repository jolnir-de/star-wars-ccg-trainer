'use strict';
const seRetrievalRestrictions=[];
const seRetrievalBase={force:PremiereGame.retrieveForce,card:PremiereGame.retrieveCard};
function seContributesRetrieval(card){const e=seEntry(card),side=card.owner??card.side;return !(seFront(side,seObjectiveIds.training)&&e&&sePlanet(state.locations[e.slot],'dagobah'));}
function seRetrievalBlocked(side){return seActiveEffects('Dark:6178',PremiereGame.otherSide(side)).length>0&&state.locations.filter((_,slot)=>seBattleground(slot)&&seOccupy(side,slot)).length<2;}
function seRetrieve(side,amount,perform,complete,empty){
 if(seRetrievalRestrictions.includes(side)){seRecord(seObjective(side).card,'Mind What You Have Learned: Karte bei Dagobah trägt nicht zum Retrieval bei.');complete?.(empty);return empty;}
 if(!amount||!seOwn(side).lost.length){complete?.(empty);return empty;}
 if(typeof endorEnabled==='function'&&endorEnabled())amount=Math.min(amount,seOwn(side).lost.length);
 if(seRetrievalBlocked(side)){seRecord(seActiveEffects('Dark:6178',PremiereGame.otherSide(side))[0].card,'Come Here You Big Coward: Force-Retrieval aufgehoben; '+side+' besetzt weniger als zwei Battlegrounds.');complete?.(empty);return empty;}
 const plans=seActiveEffects('Dark:2196',PremiereGame.otherSide(side))[0]??(typeof endorRetrievalTax==='function'?endorRetrievalTax(side):null);
 if(!plans){const result=perform();complete?.(result);return result;}
 // Keep the initiating action suspended. The choice is opened after its current
 // response/choice has closed, so it cannot overwrite another unresolved prompt.
 (seState().retrievalQueue??=[]).push(()=>{
  const choices=[{args:['cancel'],label:'Retrieval abbrechen; keine Force verwenden'}];
  if(forceBudget(side)>=amount)choices.unshift({args:['pay'],label:amount+' Force verwenden und Retrieval ausführen'});
  seChoose(side,plans.card,'SecretPlans',choices,choice=>{
   if(choice.args[0]==='pay'&&forceBudget(side)>=amount){spendForce(side,amount);seRecord(plans.card,plans.card.name+': '+side+' verwendet '+amount+' Force vor dem Retrieval.');complete?.(perform());}
   else{seRecord(plans.card,plans.card.name+': '+side+' bricht das Retrieval ab.');complete?.(empty);}
  },{botChoice:offers=>offers.find(o=>o.args[0]==='pay')??offers[0]});
 });
 return empty;
}
PremiereGame.retrieveForce=function(position,side,count,complete){
 if(!seEnabled()||position!==state)return seRetrievalBase.force(position,side,count,complete);
 return seRetrieve(side,Math.max(0,Math.floor(count)),()=>seRetrievalBase.force(position,side,count),complete,[]);
};
PremiereGame.retrieveCard=function(position,side,index,complete){
 if(!seEnabled()||position!==state)return seRetrievalBase.card(position,side,index,complete);
 const card=seOwn(side).lost[index];if(!card){complete?.(null);return null;}
 return seRetrieve(side,1,()=>seRetrievalBase.card(position,side,seOwn(side).lost.indexOf(card)),complete,null);
};

function seFlushRetrieval(){if(seEnabled()&&!quotingForce&&!state.pendingCardView&&!state.pendingForceLoss&&state.se?.retrievalQueue?.length)state.se.retrievalQueue.shift()();}
seContinuousProviders.push(seFlushRetrieval);

function seRetrievalSource(card,slot,task){const side=card?.owner??card?.side,blocked=card&&seFront(side,seObjectiveIds.training)&&sePlanet(state.locations[slot],'dagobah');if(blocked)seRetrievalRestrictions.push(side);try{return task();}finally{if(blocked)seRetrievalRestrictions.pop();}}
const seLegacyRetrievalBase={release:rallyCaptive,custody:resolveCustody};
rallyCaptive=function(card,slot,...args){return seRetrievalSource(card,slot,()=>seLegacyRetrievalBase.release(card,slot,...args));};
resolveCustody=function(option){const pending=state.pendingCustody?.[0];return seRetrievalSource(pending?.card,pending?.slot,()=>seLegacyRetrievalBase.custody(option));};
for(let i=0;i<ccInterruptProviders.length;i++){const provider=ccInterruptProviders[i];ccInterruptProviders[i]=ctx=>provider(seEnabled()&&['Light:1753','Dark:50'].includes(ctx.card.id)?{...ctx,all:ctx.all.filter(e=>seContributesRetrieval(e.card))}:ctx);}
