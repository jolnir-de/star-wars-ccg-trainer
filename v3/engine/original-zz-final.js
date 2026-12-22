'use strict';
// Whole-chain guard: reductions are ignored while bonuses still run. Reset
// providers check v3ForfeitReductionAllowed before their short-circuit path.
const origFinalForfeit={value:cardForfeitValueAt,battle:battleForfeitValue};
let origForfeitGuard=null;
function origProtectedForfeit(c,side,slot,calculate){
 const source=typeof origForfeitReductionSource==='function'&&origForfeitReductionSource(c,side,slot);
 if(!source||origForfeitGuard===c)return calculate();
 const prior=origForfeitGuard,add=V3Forfeit.add;origForfeitGuard=c;
 V3Forfeit.add=function(value,...args){if(Number.isFinite(value)&&value<0){V3Forfeit.condition(source,'Kartenregel verhindert den Forfeit-Abzug');return 0;}return add(value,...args);};
 try{return calculate();}finally{V3Forfeit.add=add;origForfeitGuard=prior;}
}
cardForfeitValueAt=function(c,side,slot,...args){return origProtectedForfeit(c,side,slot,()=>origFinalForfeit.value(c,side,slot,...args));};
battleForfeitValue=function(c,side,...args){return origProtectedForfeit(c,side,battleSession?.site,()=>origFinalForfeit.battle(c,side,...args));};

const origFinalImmunity=battleImmunity;
battleImmunity=function(side,c,...args){const source=typeof otObjectiveImmunitySuppressed==='function'&&otObjectiveImmunitySuppressed(c);if(source)return V3Protection.set(0,source,'They Will Be Lost And Confused: Trade-Federation-Schiff ohne Immunität');const n=origFinalImmunity(side,c,...args);return typeof origR2AdmiralImmunity==='function'?origR2AdmiralImmunity(side,c,args[0],n):n;};

const origFinalGeneration=forceFromLocations;
forceFromLocations=function(side,...args){if(!origEnabled())return origFinalGeneration(side,...args);const previous=originalGenerationContext;originalGenerationContext={side,sites:new Map(),rows:[]};try{const result=origFinalGeneration(side,...args);result.count=Math.max(0,result.count);result.sources=originalGenerationContext.rows;return result;}finally{originalGenerationContext=previous;}};

const origFinalLeave={leave:seLoseFromTable,remove:PremiereUnits.remove,lose:loseOwnedCard};
// Decipher's leaves-table rule sends attached/aboard cards to Lost unless a
// card explicitly supplies another destination. Older formats retain their path.
seLoseFromTable=function(c,pile='lost'){
 if(!origEnabled())return origFinalLeave.leave(c,pile);
 const e=origEntry(c);if(!e)return false;
 if(pile==='lost')return loseTableCard(e.side,e.slot,c);
 const owner=origOwner(c),carrier=e.carriers[0];cleanupVehicleSites(c);
 if(!detachTableCard(e.side,e.slot,c))return false;ccEscortRemoved(c,c,e.slot,carrier);
 PremiereUnits.remove(c,unit=>{if(unit===c)origOwn(owner)[pile].push(unit);else loseOwnedCard(unit,origOwner(unit),'table',e.slot);},unit=>loseOwnedCard(unit,origOwner(unit),'table',e.slot));return true;
};
function origClearTheedLeaving(c){for(const key of Object.keys(c))if(key.startsWith('origTheed')||key==='origRecruitPower'||key==='origTednUse'||key==='seTurnConditions')delete c[key];}
PremiereUnits.remove=function(c,process,survive,...args){return origFinalLeave.remove(c,unit=>{if(origEnabled()){origLoseStoredOnLeave(unit);origClearTheedLeaving(unit);if(typeof origCoruscantResetCard==='function')origCoruscantResetCard(unit);}process(unit);},survive,...args);};
loseOwnedCard=function(c,side,source='table',slot,...args){if(origEnabled())origLoseStoredOnLeave(c,slot);return origFinalLeave.lose(c,side,source,slot,...args);};

function origLoseStoredOnLeave(c,slot){const stored=[];for(const key of ['originalStack','corCreditsCards','corClearanceCards'])if(Array.isArray(c[key]))stored.push(...c[key].splice(0));if(c.corStoredSenator){stored.push(c.corStoredSenator);delete c.corStoredSenator;}for(const card of new Set(stored))loseOwnedCard(card,card.owner??card.side,'support',slot);}

// Starting Effects must precede every Objective, including later expansion wrappers.
const origFinalObjectiveSetup=seSetupObjective;
seSetupObjective=function(...args){origPrepareStartingEffects();return origFinalObjectiveSetup(...args);};
