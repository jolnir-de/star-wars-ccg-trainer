'use strict';
// Loaded after locations and effects: Delevar's prevention must cover their
// reductions too. All queries are synchronous, and the trace hooks are restored
// even if a calculation throws.
const enFinalForfeitBase={value:cardForfeitValueAt,battle:battleForfeitValue};
function enDelevarSource(c,side,slot){return enEnabled()&&c?.type==='Character'?enAll(side,'Light:537').find(e=>e.slot===slot||enOnPlanet(slot,'hoth')&&/echo med lab/.test(enTitle(state.locations[e.slot]))):null;}
function enProtectedForfeit(c,side,slot,calculate){
 const source=enDelevarSource(c,side,slot);if(!source||!v3ForfeitReductionAllowed(c,side,slot))return calculate();
 const add=V3Forfeit.add,set=V3Forfeit.set;
 V3Forfeit.add=function(value,...args){return add(Number.isFinite(value)&&value<0?0:value,...args);};
 V3Forfeit.set=function(value,by,label,target){return set(target===c&&Number.isFinite(value)?Math.max(value,c.forfeit??0):value,by,label,target);};
 try{const n=calculate();return Number.isFinite(n)?Math.max(c.forfeit??0,n):n;}finally{V3Forfeit.add=add;V3Forfeit.set=set;}
}
cardForfeitValueAt=function(c,side,slot,...args){return enProtectedForfeit(c,side,slot,()=>enFinalForfeitBase.value(c,side,slot,...args));};
battleForfeitValue=function(c,side,...args){return enProtectedForfeit(c,side,battleSession?.site,()=>enFinalForfeitBase.battle(c,side,...args));};
