'use strict';
const endorEffectCostBase={battle:battleInitiationCost,drain:drainPlan};
function endorRetrievalTax(side){return endorEnabled()?seActiveEffects('Light:74',PremiereGame.otherSide(side))[0]:null;}
function endorDrainTaxSource(){return seActiveEffects('Light:211')[0]??seActiveEffects('Dark:208')[0];}
function endorDrainTaxExempt(side){return state.locations.some((loc,i)=>isSite(loc)&&!isHoloSite(loc)&&seBattleground(i)&&seOccupy(side,i))&&state.locations.some((loc,i)=>isSystem(loc)&&seBattleground(i)&&seOccupy(side,i));}
battleInitiationCost=function(slot){const source=endorEnabled()&&(seActiveEffects('Light:211',state.activeSide)[0]??seActiveEffects('Dark:208',state.activeSide)[0]);return source?costSet(0,source.card,'Battle Plan / Battle Order: Battle kostenlos initiieren',slot):endorEffectCostBase.battle(slot);};
drainPlan=function(side,slot,...args){let plan=endorEffectCostBase.drain(side,slot,...args);if(!plan||!endorEnabled())return plan;const source=endorDrainTaxSource();if(source&&!endorDrainTaxExempt(side)){plan=V3DrainTrace.cost(plan,[V3DrainTrace.term('cost',3,source.card,'Battle Plan / Battle Order: Force Drain kostet 3 Force',slot)]);if(plan.cost>forceBudget(side))return null;}return plan;};
