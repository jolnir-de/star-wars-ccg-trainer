'use strict';
PremiereWeapons.registerExpansion([['Dark:1477',{deploy:h=>PremiereUnits.capital(h)?0:null,cost:0,draws:1,targets:['Starship'],bonus:t=>Number.isFinite(t.maneuver)?-2:0,effect:'hit',onlyPrintedTargets:true}]]);
const corBatteryBase={shots:baseBattleWeaponOptions,react:ccNativeReact,hit:applyWeaponResult};
ccNativeReact=function(c,...args){return origEnabled()&&c.id==='Dark:1477'||corBatteryBase.react(c,...args);};
baseBattleWeaponOptions=function(side,timing='weapons',x=battleSession,budget){return corBatteryBase.shots(side,timing,x,budget).flatMap(shot=>!origEnabled()||shot.weapon.id!=='Dark:1477'?[shot]:Array.from({length:Math.min(3,budget??forceBudget(side))+1},(_,n)=>({...shot,cost:n,bonus:shot.bonus+n,args:[...shot.args,'corBattery',n],corBatteryX:n})));};
applyWeaponResult=function(shot,side,slot,...args){const result=corBatteryBase.hit(shot,side,slot,...args);if(origEnabled()&&shot.weapon?.id==='Dark:1477')dagoLoss(side,1,shot.weapon.name,()=>{});return result;};
OriginalRules.addImplementation('coruscant-laser-battery',['Dark:1477']);
