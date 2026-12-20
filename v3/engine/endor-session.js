'use strict';
const endorEnabled=()=>!!state&&(currentGame()?.cardRulesVersion??0)>=EndorRules.VERSION&&currentGame()?.playFormat===EndorRules.FORMAT;
const endorProviders=[],endorResponses=[],endorTiming=[],endorContinuousProviders=[];
seProviders.push(side=>endorEnabled()?endorProviders.flatMap(p=>p(side)):[]);
seResponses.push((side,window)=>endorEnabled()?endorResponses.flatMap(p=>p(side,window)):[]);
seTiming.push(event=>endorEnabled()?endorTiming.flatMap(p=>p(event)):[]);
seContinuousProviders.push(()=>{if(endorEnabled())for(const update of endorContinuousProviders)update();});
