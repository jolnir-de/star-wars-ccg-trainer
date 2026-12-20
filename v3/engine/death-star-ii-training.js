'use strict';
// Public rules: DSII supplement; Advanced Rulebook Appendix C, Jedi Testing
// and Dueling (including its explicit Test 6 / ability 6 example).
const ds2TestSixAll=()=> (state.tableEffects??[]).filter(e=>e.card.id==='Light:2883');
function ds2TestTarget(effect){
 if(ds2Entry(effect.target))return effect.target;
 const name=effect.ds2TargetPersona;if(!name)return effect.target;
 const replacement=ds2Units().find(e=>e.card.type==='Character'&&ccPersona(e.card,name)&&ds2Owner(e.card)===(effect.card.controller??effect.card.owner??effect.card.side));
 if(replacement)effect.target=replacement.card;return effect.target;
}
function ds2TestSuspended(effect){const target=ds2Entry(ds2TestTarget(effect));return !target||target.unavailable||ds2Effects('Dark:918').length>0;}
const ds2TestSix=(side,includeSuspended=false)=>ds2Enabled()?ds2TestSixAll().filter(e=>(e.complete?ds2Owner(ds2TestTarget(e)):ds2Owner(e.card))===side&&ds2Live(e.card)&&(includeSuspended||!ds2TestSuspended(e))):[];
const ds2TestBase={battle:canInitiateBattleFor,initiate:initiateBattleFor,draws:battleDestinyDrawCount,immunity:battleImmunity,tests:dagoTests,targets:dagoJediTargets,ability:cardAbility};
function ds2TestApprentice(card){return card?.type==='Character'&&!isDroid(card)&&!DagobahRules.jedi(card)&&!card.ds2JediComplete&&ds2TestBase.tests(card).some(t=>t.dagobahJediTest===5);}
function ds2TestAttemptPair(effect){const target=ds2Entry(ds2TestTarget(effect)),vader=ds2Vader();if(!target||!vader||effect.complete||ds2Used(effect.card,'attempt')||target.card.frozen||target.unavailable&&!target.card.captured||state.cloudCityDuel||ds2Effects('Dark:918').length||target.card.dagobahRestUntil>=state.game.timing.turn||dagoEffects('Light:157').some(e=>e.host===target.card&&e.restUntil>=state.game.timing.turn))return null;return ds2Same(target,vader)?{target,vader}:null;}
function ds2CompleteTestSix(effect){effect.complete=true;effect.card.dagobahJediTest=6;effect.target.ds2JediComplete=true;effect.target.dagobahApprentice=false;ds2Record(effect.card,'Jedi-Test 6 bestanden: Ability mindestens 6; eine zusätzliche Battle Destiny in jedem Battle; Ziel immun gegen Attrition < 5.');}
ds2Providers.push(side=>{
 if(state.activeSide!==side||battleSession||state.cloudCityDuel)return [];const out=[];
 if(side==='Light'&&state.phase===2)for(const card of ds2Own(side).hand)if(card.id==='Light:2883'&&withinDeploymentLimit(card,side))for(const e of ds2All(side))if((ccPersona(e.card,'Luke')||ccPersona(e.card,'Leia'))&&ds2TestApprentice(e.card)&&!(state.tableEffects??[]).some(t=>(t.apprentice??t.target)===e.card&&!t.complete&&!t.seCompletedTest&&(DagobahRules.testNumber(t.card)||t.card.id==='Light:2883')))out.push(ds2Option(card,'testSixDeploy',[card.instanceId,e.card.instanceId],card.name+' auf dem Tisch: Ziel '+e.card.name,()=>{
  const own=ds2Own(side),at=own.hand.indexOf(card);if(at<0||!ds2TestApprentice(e.card)||!ds2Entry(e.card))return false;own.hand.splice(at,1);(state.tableEffects??=[]).push({card,target:e.card,ds2TestSix:true,ds2TargetPersona:ccPersona(e.card,'Leia')?'Leia':'Luke',complete:false});openDeploymentReaction(side,[card]);return true;
 }));
 if(state.phase===4)for(const effect of ds2TestSix(side,true)){const pair=ds2TestAttemptPair(effect);if(pair)out.push(ds2Option(effect.card,'testSixAttempt',[],'Jedi-Test 6 versuchen: '+pair.target.card.name+' gegen Vader (Duell-Destiny + Ability)',()=>{
  const current=ds2TestAttemptPair(effect);if(!current)return false;ds2Mark(effect.card,'attempt');return ds2Duel(effect.card,side,current.target.card,current.vader.card,1,winner=>{if(winner===current.target.card)ds2CompleteTestSix(effect);else ds2Record(effect.card,'Jedi-Test 6 nicht bestanden. Kein Charakter geht durch dieses Testergebnis verloren.');});
 }));}return out;
});
canInitiateBattleFor=function(side,slot,...args){return ds2Enabled()&&ds2Sector(state.locations[slot])?false:ds2TestBase.battle(side,slot,...args);};
initiateBattleFor=function(side,slot,...args){const effect=ds2Enabled()&&isSite(state.locations[slot])&&ds2TestSix(side).find(e=>!e.complete),vader=effect&&ds2At(PremiereGame.otherSide(side),slot).some(e=>ccPersona(e.card,'Vader'));if(effect&&vader){
 const restricted=args[0];if(!restricted&&!canInitiateBattleFor(side,slot))return false;const cost=restricted?0:battleInitiationCost(slot);spendForce(side,cost);(state.battledSitesThisTurn??=[]).push(slot);for(const owner of PremiereGame.sides)for(const card of restricted?.[owner]??battleCandidates(owner,slot))if(!state.battledCardsThisTurn?.includes(card))(state.battledCardsThisTurn??=[]).push(card);ds2Record(effect.card,'Battle bei '+state.locations[slot].name+' nach Zahlung von '+cost+' Force aufgehoben: Jedi-Test 6 noch nicht abgeschlossen.');return true;
 }return ds2TestBase.initiate(side,slot,...args);};
// It stays on table, but is a completed test of its bound apprentice.
dagoTests=function(card){const tests=ds2TestBase.tests(card);if(!ds2Enabled())return tests;return [...new Set([...tests,...ds2TestSixAll().filter(e=>e.complete&&ds2TestTarget(e)===card).map(e=>e.card)])];};
// The ability increase is a Jedi-testing rule, rather than game text which
// Failure At The Cave or the target's temporary inactivity can suspend.
cardAbility=function(card){const n=ds2TestBase.ability(card);if(!ds2Enabled()||!Number.isFinite(n))return n;const effect=ds2TestSixAll().find(e=>e.complete&&ds2TestTarget(e)===card);return effect&&n<6?n+V3CombatTrace.term('ability',6-n,effect.card,'Abgeschlossener Jedi-Test 6: Ability mindestens 6'):n;};
dagoJediTargets=function(side,...args){const pairs=ds2TestBase.targets(side,...args);return ds2Enabled()?pairs.filter(p=>!p.apprentice.card.ds2JediComplete):pairs;};
battleDestinyDrawCount=function(side,...args){let n=ds2TestBase.draws(side,...args);if(n!==null&&ds2TestSix(side).some(e=>e.complete))n++;return n;};
battleImmunity=function(side,c,...args){let n=ds2TestBase.immunity(side,c,...args);const e=ds2TestSix(side).find(e=>e.complete&&ds2TestTarget(e)===c);return e?V3Protection.max(n,5,e.card,'Jedi-Test 6: immun gegen Attrition < 5'):n;};
ds2Timing.push(event=>{if(event!=='turn:start')return [];const side=state.activeSide,source=ds2TestSix(side).find(e=>!e.complete),enemy=PremiereGame.otherSide(side);if(!source||ds2All(enemy).some(e=>ccPersona(e.card,'Vader')&&isSite(state.locations[e.slot])&&ds2Battleground(e.slot)))return [];return [done=>hothForceLoss(enemy,2,'You Must Confront Vader: Vader fehlt an Battleground-Site',done)];});
// 'May be treated' grants additional timing; it does not remove Move.
ds2Providers.push(side=>{const o=seObjective(side);if(!o||o.outOfPlay||o.card.id!==seObjectiveIds.training||!o.flipped||state.activeSide!==side||state.phase!==2||battleSession||ds2Used(o.card,'saveYouDeploy'))return [];const out=[];
 for(const e of ds2TestSix(side)){const target=ds2Entry(ds2TestTarget(e));if(target&&seTrainingTarget(target.card,side)&&DagobahRules.dagobah(state.locations[target.slot])&&ds2Control(side,target.slot)&&forceBudget(side)>=3)out.push(sePayAction(o.card,'returnCharacter',[target.card.instanceId],target.card.name+' auf die Hand (3 Force, Test 6: Ausspielphase)',3,()=>{ds2Mark(o.card,'saveYouDeploy');return seReturnCharacter(side,target.card);},{site:target.slot,seValue:-1}));}return out;
});
ds2ContinuousProviders.push(()=>{for(const effect of ds2TestSixAll().slice()){
 const target=ds2TestTarget(effect),entry=ds2Entry(target),owner=effect.card.owner??effect.card.side,objective=seObjective(owner),suspendedByObjective=objective&&!objective.outOfPlay&&objective.flipped&&objective.card.id===seObjectiveIds.training&&seTrainingTarget(target,owner);
 if(entry){if(effect.complete){effect.card.controller=ds2Owner(target);target.ds2JediComplete=true;}else if(DagobahRules.jedi(target)||target.ds2JediComplete){state.tableEffects.splice(state.tableEffects.indexOf(effect),1);loseOwnedCard(effect.card,owner,'effect');}continue;}
 if(suspendedByObjective)continue;
 state.tableEffects.splice(state.tableEffects.indexOf(effect),1);delete effect.card.dagobahJediTest;delete target.ds2JediComplete;loseOwnedCard(effect.card,owner,'effect');
 }});
DS2SpecialsImplemented.add('Light:2883');
