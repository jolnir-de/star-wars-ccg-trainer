'use strict';
const endorEnabled=()=>!!state&&(currentGame()?.cardRulesVersion??0)>=EndorRules.VERSION&&currentGame()?.playFormat===EndorRules.FORMAT;
const endorProviders=[],endorResponses=[],endorTiming=[],endorContinuousProviders=[];
// Printed traits, occupancy and "with/at" conditions survive canceled game
// text. Only the source of an ability needs live text; referenced units do not.
const endorAll=(side,id)=>seUnits().filter(e=>!e.unavailable&&(!side||e.side===side)&&(!id||e.card.id===id));
const endorAt=(side,slot,id)=>endorAll(side,id).filter(e=>e.slot===slot);
seProviders.push(side=>endorEnabled()?endorProviders.flatMap(p=>p(side)):[]);
seResponses.push((side,window)=>endorEnabled()?endorResponses.flatMap(p=>p(side,window)):[]);
seTiming.push(event=>endorEnabled()?endorTiming.flatMap(p=>p(event)):[]);
seContinuousProviders.push(()=>{if(endorEnabled())for(const update of endorContinuousProviders)update();});
