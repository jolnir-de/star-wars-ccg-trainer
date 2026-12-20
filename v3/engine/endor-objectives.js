'use strict';
const enObjectiveIds={strike:'Light:5838',operations:'Dark:6281'};
const enObjBase={setup:seSetupObjective,loss:beginForceLoss,immunity:battleImmunity,destiny:battleDestinyDrawCount,drain:forceDrainEffects,cancel:PremiereGame.cancelResponse};
seSetupObjective=function(side,done){const o=seObjective(side);if(!enEnabled()||!o||!Object.values(enObjectiveIds).includes(o.card.id))return enObjBase.setup(side,done);return seSetupSequence(side,o.card,o.card.id===enObjectiveIds.strike?['Endor','Rebel Landing Site (Forest)']:['Endor','Bunker','Landing Platform'],done);};
function enObjective(side,id,back){const o=seObjective(side);return enEnabled()&&o&&!o.outOfPlay&&o.card.id===id&&(back===undefined||o.flipped===back)?o:null;}
function enPilotedAtst(e){return /AT-ST/i.test(e.card.subType??'')&&craftStats(e.card,e.slot,true).powered;}
function enObjectiveDrainProtected(side,slot){return !!(isSite(state.locations[slot])&&enEndor(state.locations[slot])&&(enObjective(side,enObjectiveIds.strike,true)&&seAt(side,slot).some(e=>enRebelScout(e.card))||enObjective(side,enObjectiveIds.operations,true)&&seAt(side,slot).some(e=>enBiker(e.card)||enPilotedAtst(e))));}
enContinuousProviders.push(()=>{
 if(state.seStarting)return;
 for(const side of PremiereGame.sides){const o=seObjective(side);if(!o||o.outOfPlay)continue;const id=o.card.id,enemy=PremiereGame.otherSide(side),blown=state.locations.filter(c=>c?.blownAway&&enEndor(c));
  if(id===enObjectiveIds.strike){
   if(blown.some(isSystem)){seObjectiveOut(side,'Endor zerstört');continue;}
   const bunker=blown.some(c=>seSetupMatch(c,'Bunker'));
   if(!o.flipped&&(bunker||state.phase===4&&state.activeSide===side&&state.locations.filter((c,i)=>isExteriorPlanetSite(c)&&enEndor(c)&&seControl(side,i)&&seAt(side,i).filter(e=>enRebelScout(e.card)).length>=2).length>=3))seObjectiveChange(side,true,'Bunker zerstört oder drei Außen-Sites mit je zwei Rebel Scouts kontrolliert');
   else if(o.flipped&&!bunker&&state.phase===4&&state.activeSide===enemy&&(state.locations.some((c,i)=>isSystem(c)&&enEndor(c)&&seControl(enemy,i))||state.locations.filter((c,i)=>isExteriorPlanetSite(c)&&enEndor(c)&&seControl(enemy,i)).length>=3))seObjectiveChange(side,false,'Gegner kontrolliert Endor oder drei Außen-Sites');
  }
  if(id===enObjectiveIds.operations){if(blown.length){seObjectiveOut(side,'Endor-Location zerstört');continue;}const both=['Ominous Rumors','Establish Secret Base'].every(n=>seTable().some(e=>seOwner(e.card)===side&&seName(e.card,n)&&seLive(e.card)));seObjectiveChange(side,both,both?'Beide Aufbau-Effects auf dem Tisch':'Aufbau-Effect fehlt');}
 }
});
beginForceLoss=function(payer,amount,terms){const side=PremiereGame.otherSide(payer),o=enObjective(side,enObjectiveIds.strike,false);if(o&&terms.reason==='drain'&&enEndor(state.locations[terms.locationIndex])){const before=amount;amount=Math.min(amount,1);(terms.drainLimits??=[]).push(V3DrainTrace.term('loss',amount-before,o.card,'Rebel Strike Team: maximal 1 Force Verlust',terms.locationIndex));}return enObjBase.loss(payer,amount,terms);};
battleImmunity=function(side,card,slot,...args){let n=enObjBase.immunity(side,card,slot,...args);const strike=enObjective(side,enObjectiveIds.strike,true),ops=enObjective(side,enObjectiveIds.operations,true);if(strike&&enRebelScout(card))n=V3Protection.max(n,4,strike.card,'Garrison Destroyed: Rebel Scouts immun gegen Attrition < 4');if(ops&&/AT-ST/i.test(card.subType??''))n=V3Protection.max(n,3,ops.card,'Imperial Outpost: AT-ST immun gegen Attrition < 3');return n;};
battleDestinyDrawCount=function(side,...args){const n=enObjBase.destiny(side,...args);return n!==null&&enObjective(PremiereGame.otherSide(side),enObjectiveIds.operations,true)?Math.min(1,n):n;};
forceDrainEffects=function(side,slot,...args){let plan=enObjBase.drain(side,slot,...args);if(!plan||!enObjectiveDrainProtected(side,slot))return plan;const enemy=PremiereGame.otherSide(side),removed=(plan.trace??[]).filter(r=>r.kind==='modifier'&&V3DrainTrace.active(r)&&r.source?.owner===enemy&&!state.locations.some(c=>c?.id===r.source?.id));if(!removed.length)return plan;const objective=seObjective(side).card;return {...plan,modifier:plan.modifier-removed.reduce((n,r)=>n+r.amount,0),trace:plan.trace.map(r=>removed.includes(r)?{...r,status:'canceled',suppressedBy:[V3DrainTrace.ref(objective)]}:r)};};
PremiereGame.cancelResponse=function(game,frame){const source=drainResolvingSource??drainActionSource;if(game===state?.game&&frame?.kind==='drain'&&enObjectiveDrainProtected(frame.side,frame.site)&&!state.enResolvingReact&&(!source||enOwner(source)!==frame.side))return false;return enObjBase.cancel(game,frame);};
const enProtectedDrainReplies=hothInterruptOptions;
hothInterruptOptions=function(side,window=null){
 const options=enProtectedDrainReplies(side,window);
 if(!enEnabled()||window?.kind!=='drain'||window.side===side||!enObjectiveDrainProtected(window.side,window.site))return options;
 return options.filter(o=>!['Light:521','Dark:520'].includes(o.card?.id)&&!/(?:cancelDrain|counterDrain)$/i.test(o.mode??''));
};
enProviders.push(side=>{
 const o=seObjective(side);if(!o||o.outOfPlay||state.seStarting||battleSession||state.activeSide!==side)return [];const out=[],source=o.card,strike=source.id===enObjectiveIds.strike,ops=source.id===enObjectiveIds.operations;
 if(!strike&&!ops)return out;
 const searchPhase=strike?2:1,cost=strike?2:0;
 if(!o.flipped&&state.phase===searchPhase&&!enUsed(source,'objectiveSearch')&&forceBudget(side)>=cost&&seOwn(side).deck.some(c=>strike?seSetupMatch(c,'Bunker')||seName(c,'Deactivate The Shield Generator'):['Ominous Rumors','Establish Secret Base'].some(n=>seName(c,n))))out.push(enOption(source,'objectiveSearch',[],'Objective: Karte aus Reserve auf die Hand'+(cost?' (2 Force)':''),()=>{spendForce(side,cost);enMark(source,'objectiveSearch');enSearch(side,source,'deck',c=>strike?seSetupMatch(c,'Bunker')||seName(c,'Deactivate The Shield Generator'):['Ominous Rumors','Establish Secret Base'].some(n=>seName(c,n)));return true;}));
 const eligible=c=>strike?enRebelScout(c)&&cardAbility(c)<3:enBiker(c);
 if(o.flipped&&state.phase===5&&!enUsed(source,'objectiveRetrieve')&&seOwn(side).lost.some(eligible))out.push(enOption(source,'objectiveRetrieve',[],'Objective: Scout aus Lost Pile zurückholen',()=>{enMark(source,'objectiveRetrieve');const pile=seOwn(side).lost;enChoose(side,source,'RetrieveScout',pile.filter(eligible).map(card=>({card,args:[card.instanceId],label:card.name})),choice=>{const i=pile.indexOf(choice.card);if(i>=0)seOwn(side).used.push(pile.splice(i,1)[0]);});return true;}));
 return out;
});
EndorLocationsImplemented.add(enObjectiveIds.strike);EndorLocationsImplemented.add(enObjectiveIds.operations);
