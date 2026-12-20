'use strict';
const endorObjectiveIds=Object.freeze({strikeTeam:'Light:5838',operations:'Dark:6281'});
const endorObjective=side=>{const objective=seObjective(side);return objective&&Object.values(endorObjectiveIds).includes(objective.card.id)?objective:null;};
const endorRebelScout=card=>card?.subType==='Rebel'&&endorScout(card);
const endorObjectiveBack=(side,id)=>{const o=endorObjective(side);return !!o&&!o.outOfPlay&&o.flipped&&(!id||o.card.id===id);};
const endorBunkerBlown=()=>state.locations.some(c=>c&&['Light:854','Dark:853'].includes(c.id)&&c.blownAway);
const endorObjectiveBase={setup:seSetupObjective,loss:beginForceLoss,immunity:battleImmunity,destiny:battleDestinyDrawCount,draw:drawDestinySeries,drain:forceDrainEffects,actions:legalActions};
seSetupObjective=function(side,done){
 const o=endorEnabled()&&endorObjective(side);if(!o)return endorObjectiveBase.setup(side,done);o.planet='endor';
 const names=o.card.id===endorObjectiveIds.strikeTeam?['Endor','Endor: Rebel Landing Site (Forest)']:['Endor','Endor: Bunker','Endor: Landing Platform'];
 seSetupSequence(side,o.card,names,done);
};
function endorControlledExterior(side,predicate=()=>true){return state.locations.flatMap((loc,slot)=>endorSite(loc)&&!loc.blownAway&&loc.locationTags.includes('Exterior')&&seControl(side,slot)&&predicate(slot)?[slot]:[]);}
endorContinuousProviders.push(()=>{
 if(state.seStarting)return;
 for(const side of PremiereGame.sides){const o=endorObjective(side);if(!o||o.outOfPlay)continue;const enemy=PremiereGame.otherSide(side);
  if(state.locations.some(c=>c?.blownAway&&isSystem(c)&&locationTitle(c)==='endor')){seObjectiveOut(side,'Endor-System zerstört');continue;}
  if(o.card.id===endorObjectiveIds.operations){
   if(state.locations.some(c=>c?.blownAway&&(endorSite(c)||isSystem(c)&&locationTitle(c)==='endor'))){seObjectiveOut(side,'Endor-Location zerstört');continue;}
   const both=['Dark:885','Dark:1830'].every(id=>seTable().some(e=>e.card.id===id));
   if(both!==o.flipped)seObjectiveChange(side,both,both?'Ominous Rumors und Establish Secret Base auf dem Tisch':'mindestens eine Aufbau-Effect fehlt');
  }else if(!o.flipped&&(endorBunkerBlown()||state.activeSide===side&&state.phase===4&&endorControlledExterior(side,slot=>endorAt(side,slot).filter(e=>endorRebelScout(e.card)).length>=2).length>=3))seObjectiveChange(side,true,endorBunkerBlown()?'Bunker zerstört':'drei äußere Sites mit je zwei Rebel scouts kontrolliert');
  else if(o.flipped&&!endorBunkerBlown()&&state.activeSide===enemy&&state.phase===4&&(endorControlledExterior(enemy).length>=3||state.locations.some((loc,slot)=>isSystem(loc)&&locationTitle(loc)==='endor'&&seControl(enemy,slot))))seObjectiveChange(side,false,'Gegner kontrolliert Endor-System oder drei äußere Sites');
 }
});
function endorProtectedDrain(side,slot){
 if(!endorEnabled()||!endorSite(state.locations[slot]))return null;const o=endorObjective(side);if(!o||o.outOfPlay||!o.flipped)return null;
 const protectedHere=endorAt(side,slot).some(e=>o.card.id===endorObjectiveIds.strikeTeam?endorRebelScout(e.card):endorBikerScout(e.card)||endorAtst(e.card)&&craftStats(e.card,slot).powered);
 return protectedHere?o.card:null;
}
function endorDirectDrainCancellation(action){
 if(/react/i.test(action.kind??''))return false;
 const modes=[action.mode,action.ability,action.interrupt,...action.args??[]].filter(v=>typeof v==='string');
 if(modes.some(mode=>/(?:^|:)(?:cancelDrain|alienCancelDrain|helperCancel|controlDrain|payOrCancel)$/.test(mode)))return true;
 return /\bcancel(?:s|ing)?\s+(?:(?:a|one|any|the|opponent['’]s|your|that)\s+){0,3}force drains?\b/i.test(action.card?.gametext??'');
}
legalActions=function(position,side=playerSide(),...args){
 const options=endorObjectiveBase.actions(position,side,...args);if(!endorEnabled()||position!==state)return options;
 const window=PremiereGame.responseWindow(state.game);return window?.kind==='drain'&&window.side!==side&&endorProtectedDrain(window.side,window.site)?options.filter(action=>!endorDirectDrainCancellation(action)):options;
};
forceDrainEffects=function(side,slot,...args){
 const plan=endorObjectiveBase.drain(side,slot,...args),source=endorProtectedDrain(side,slot);if(!plan||!source)return plan;
 const enemy=PremiereGame.otherSide(side),rows=(plan.trace??[]).filter(row=>['modifier','optional'].includes(row.kind)&&row.source?.owner!==enemy&&(V3DrainTrace.active(row)||row.status==='canceled'&&row.suppressedBy?.some(by=>by.owner===enemy))).map(({status,suppressedBy,...row})=>row);
 return V3DrainTrace.replace(plan,rows,[source]);
};
beginForceLoss=function(payer,amount,terms){
 if(endorEnabled()&&terms.reason==='drain'){const side=PremiereGame.otherSide(payer),o=endorObjective(side);if(o&&!o.outOfPlay&&!o.flipped&&o.card.id===endorObjectiveIds.strikeTeam&&endorOnPlanet(terms.locationIndex))amount=Math.min(amount,1);}
 return endorObjectiveBase.loss(payer,amount,terms);
};
battleImmunity=function(side,card,slot,...args){let value=endorObjectiveBase.immunity(side,card,slot,...args);if(!endorEnabled())return value;
 const light=PremiereGame.sides.map(endorObjective).find(o=>o&&!o.outOfPlay&&o.flipped&&o.card.id===endorObjectiveIds.strikeTeam);if(light&&endorRebelScout(card))value=V3Protection.max(value,4,light.card,'Garrison Destroyed: Rebel scouts immun gegen Attrition < 4');
 if(endorObjectiveBack(side,endorObjectiveIds.operations)&&endorAtst(card))value=V3Protection.max(value,3,endorObjective(side).card,'Imperial Outpost: AT-ST immun gegen Attrition < 3');return value;};
battleDestinyDrawCount=function(side,slot,...args){const value=endorObjectiveBase.destiny(side,slot,...args);return value!==null&&endorEnabled()&&endorObjectiveBack(PremiereGame.otherSide(side),endorObjectiveIds.operations)?Math.min(value,1):value;};
drawDestinySeries=function(side,kind,count,modifier,complete,rows=[]){
 if(endorEnabled()&&['endorEpic','epicWeapon'].includes(kind)&&endorObjectiveBack(side,endorObjectiveIds.strikeTeam)){modifier+=2;rows=[...rows,V3Battle.row(2,endorObjective(side).card,'Garrison Destroyed: jede Epic-Event-Destiny +2')];}
 return endorObjectiveBase.draw(side,kind,count,modifier,complete,rows);
};
function endorRetrieveOne(side,source,predicate){
 const cards=seOwn(side).lost.filter(predicate);if(!cards.length)return;
 seChoose(side,source,'EndorRetrieve',cards.map(card=>({args:[card.instanceId],card,label:card.name+' zurückholen'})),choice=>PremiereGame.retrieveCard(state,side,seOwn(side).lost.indexOf(choice.card)));
}
endorProviders.push(side=>{
 const o=endorObjective(side);if(!o||o.outOfPlay||state.seStarting||battleSession||state.activeSide!==side)return [];
 const source=o.card,out=[],key=o.flipped?'endorObjectiveRetrieve':'endorObjectiveSearch',own=seOwn(side);if(seUsed(source,key))return out;
 if(!o.flipped){const strike=o.card.id===endorObjectiveIds.strikeTeam,phase=strike?2:1,cost=strike?2:0;
  const predicate=card=>strike?seName(card,'Endor: Bunker')||card.id==='Light:646':['Dark:885','Dark:1830'].includes(card.id);
  if(state.phase===phase&&forceBudget(side)>=cost&&own.deck.some(predicate))out.push(sePayAction(source,key,[],'Karte aus Reserve Deck auf die Hand nehmen'+(cost?' (2 Force)':''),cost,()=>{seSearch(side,source,'deck',predicate);return true;}));
 }else if(state.phase===5){const predicate=card=>o.card.id===endorObjectiveIds.strikeTeam?endorRebelScout(card)&&cardAbility(card)<3:endorBikerScout(card);if(own.lost.some(predicate))out.push(sePayAction(source,key,[],'Einen passenden Scout zurückholen',0,()=>{endorRetrieveOne(side,source,predicate);return true;}));}
 return out;
});
