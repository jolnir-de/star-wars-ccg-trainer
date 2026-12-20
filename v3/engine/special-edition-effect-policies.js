'use strict';
const seEffectPolicyBase={drain:forceDrainEffects,resolveDrain:resolveForceDrain,sources:drainSuppressionSources,lose:loseOwnedCard,legal:legalActions,execute:executeAction};
function seOwnModifier(row,side){return row.source?.owner===side;}
function seSuppressDrain(plan,predicate,sources){
 const kept=(plan.trace??[]).filter(row=>['modifier','optional'].includes(row.kind)&&V3DrainTrace.active(row)&&!predicate(row));
 return V3DrainTrace.replace(plan,kept,sources);
}
drainSuppressionSources=function(side){
 const out=seEffectPolicyBase.sources(side);if(!seEnabled())return out;
 for(const effect of state.tableEffects??[])if(effect.seCompletedTest&&seOwner(effect.card)===side&&effect.card.dagobahJediTest===1&&seAll(side).some(e=>ccPersona(e.card,typeof endorEnabled==='function'&&endorEnabled()?effect.apprenticePersona??'Luke':'Luke'))&&seLive(effect.card))out.push(effect.card);
 return [...new Set(out)];
};
function seApplyDrainPolicies(side,slot,plan){
 if(!plan||!seEnabled())return plan;
 const enemy=PremiereGame.otherSide(side),sources=drainSuppressionSources(enemy);
 if(sources.length)plan=seSuppressDrain(plan,row=>row.amount>0&&seOwnModifier(row,side),sources);
 for(const effect of seActiveEffects(null,enemy).filter(e=>['Light:2536','Dark:14'].includes(e.card.id)&&e.targetSystem!==slot&&Number.isInteger(e.targetSystem)&&sePlanet(state.locations[slot],locationTitle(state.locations[e.targetSystem]))))plan=seSuppressDrain(plan,row=>seOwnModifier(row,side),[effect.card]);
 return plan;
}
forceDrainEffects=function(side,slot,...args){return seApplyDrainPolicies(side,slot,seEffectPolicyBase.drain(side,slot,...args));};
resolveForceDrain=function(side,site,...args){
 const coward=seEnabled()&&!(typeof endorProtectedDrain==='function'&&endorProtectedDrain(side,site))&&!seBattleground(site)&&seRetrievalBlocked(side)&&seActiveEffects('Dark:6178',PremiereGame.otherSide(side))[0];
 if(coward){const item=currentDrainExplanation(side,site);if(item){item.status='canceled';item.canceledBy=V3DrainTrace.ref(coward.card);}seRecord(coward.card,'Come Here You Big Coward hebt den Drain am Nicht-Battleground auf.');return true;}
 return seEffectPolicyBase.resolveDrain(side,site,...args);
};
function seOnCardCanceled(frame,parent){
 if(!seEnabled()||!['sense','alter'].includes(frame.interrupt))return;
 const card=frame.tableEffect?.card??frame.weaponTarget?.card??frame.targetEffect?.card??parent?.card,owner=card&&(card.owner??card.side);
 if(card&&owner!==frame.side&&seHasEffect(owner,owner==='Light'?'Light:2815':'Dark:1850'))(state.seCanceledToUsed??=[]).push(card);
}
loseOwnedCard=function(card,fallback,...args){
 const index=state?.seCanceledToUsed?.indexOf(card)??-1;
 if(seEnabled()&&index>=0){state.seCanceledToUsed.splice(index,1);seOwn(card.owner??card.side??fallback).used.push(card);seRecord(card,'Wise Advice / Oppressive Enforcement: aufgehobene Karte in Used statt Lost.');return;}
 return seEffectPolicyBase.lose(card,fallback,...args);
};
function seInterruptTax(side){
 if(!seEnabled()||!battleSession||battleSession.initiator===side)return [];
 return seActiveEffects(null,PremiereGame.otherSide(side)).filter(e=>['Light:772','Dark:950'].includes(e.card.id)&&seOwner(e.card)===battleSession.initiator);
}
function sePlaysInterrupt(action){
 if(action.card?.type!=='Interrupt'||!seOwn(action.side).hand.includes(action.card))return false;
 if(action.kind==='finishCardInformation')return state.pendingCardView?.mode==='relocateGroup'&&action.args[0]==='relocate';
 return action.kind!=='groupRelocation'&&(topLevelActions.has(action.kind)||['respond','battleEffect','reduceForceLoss','damageRelief','groupRelocationCost'].includes(action.kind));
}
legalActions=function(position,side,request){
 const out=seEffectPolicyBase.legal(position,side,request);if(!seEnabled()||position!==state||state.seExecutingInterruptTax)return out;
 const sources=seInterruptTax(side);if(!sources.length)return out;
 return out.flatMap(action=>{if(!sePlaysInterrupt(action))return [action];const cost=(action.cost??0)+sources.length;return cost<=forceBudget(side)?[{...action,cost,seInterruptTax:sources.map(e=>V3Battle.ref(e.card))}]:[];});
};
executeAction=function(action){
 if(!seEnabled()||state.seExecutingInterruptTax||!sePlaysInterrupt(action))return seEffectPolicyBase.execute(action);
 const sources=seInterruptTax(action.side);if(!sources.length)return seEffectPolicyBase.execute(action);
 const originalCost=(action.cost??0)-(action.seInterruptTax?.length??0),cost=sources.length;
 if(forceBudget(action.side)<originalCost+cost)return false;
 const snapshot=Object.fromEntries(PremiereGame.sides.map(side=>[side,{force:seOwn(side).force.slice(),used:seOwn(side).used.slice()}])),before=state.beggarPayment&&{...state.beggarPayment};
 spendForce(action.side,cost);state.seExecutingInterruptTax=true;
 let result;try{result=seEffectPolicyBase.execute({...action,cost:originalCost});}finally{delete state.seExecutingInterruptTax;}
 if(result===false&&seOwn(action.side).hand.includes(action.card)){for(const side of PremiereGame.sides){seOwn(side).force.splice(0,Infinity,...snapshot[side].force);seOwn(side).used.splice(0,Infinity,...snapshot[side].used);}state.beggarPayment=before;}
 else for(const e of sources)seRecord(e.card,action.side+' verwendet vor dem Interrupt 1 zusätzliche Force.');
 return result;
};
seContinuousProviders.push(()=>{
 for(const effect of seTable().filter(e=>seName(e.card,'Asteroid Sanctuary')&&seLive(e.card))){const owner=seOwner(effect.card),enemy=PremiereGame.otherSide(owner),subjugation=seActiveEffects('Dark:1912',enemy).length>0&&!sePresent(owner,effect.site).some(c=>c.type==='Starship');if(seRetrievalBlocked(owner)||subjugation)hothCancelEffect(dagoOriginalEffect(effect));}
});

const seFinalProtectionBase=battleImmunity;
battleImmunity=function(side,card,slot,...args){const result=seFinalProtectionBase(side,card,slot,...args);if(!seEnabled())return result;const enemy=PremiereGame.otherSide(side),source=seBlownAffiliation(card,side)[0]?.card??seCardCondition(card,'noImmunity')[0]?.source??battleSession?.seNoImmunity?.find(e=>e.card===card)?.source??(seBack(enemy,seObjectiveIds.rescue)&&(card.subType==='Imperial'||card.type==='Character'&&card.side==='Dark'&&cardAbility(card)>5||card.characteristics?.includes('Imperial (starship)'))?seObjective(enemy).card:null);return source?V3Protection.set(0,source,'Vorrang: Attrition-Immunität aufgehoben'):result;};

const seFinalMinimumBase=minimumBattleDestinyAbility;
minimumBattleDestinyAbility=function(side,slot,...args){if(!seEnabled())return seFinalMinimumBase(side,slot,...args);const loc=state.locations[slot];if(!loc)return 4;const registered=PremiereLocations.ruleAt(state,slot,side,'minimumBattleAbility'),text=seLocationText(slot,side),printed=Number(text.match(/Total ability of (\d+) or more required/i)?.[1]);let base=registered?.amount??(printed||4);if(dagoCompleted(PremiereGame.otherSide(side),2))base=Math.max(base,6);if(sePresent(PremiereGame.otherSide(side),slot).some(c=>c.id==='Dark:2704'&&seLive(c)&&seHasCrew(c,p=>ccPersona(p,'Vader'))))base=Math.max(base,5.000001);const entries=isSite(loc)?siteEntries(slot):[],doikk=entries.find(e=>activeCardRules(e.card,'musicianBattleAbility').length&&!excludedAtBattle(e.card,slot)),musicians=doikk?entries.filter(e=>e.card!==doikk.card&&seTrait(e.card,'musician')&&!excludedAtBattle(e.card,slot)).length:0;return base+sentryModifier(side,slot,'destiny')+musicians;};
