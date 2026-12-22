'use strict';
const r2EffectIds=new Set(['Light:747','Dark:2374','Dark:2553']);
const r2EffectBase={options:hothEffectOptions,settle:settleHothEffect,alter:alterTarget,canceled:seOnCardCanceled,free:seImmediateFree,dago:dagoEffects,night:PremiereLocations.conditions,cost:crewDeployCost,craft:craftStats,powerOverride:origUnitPowerOverride};
const r2Advice=side=>r2Effects(side==='Light'?'Light:747':'Dark:2553',side)[0];
function origR2DagobahEffects(id,side){return origEnabled()&&['Light:745','Dark:2551'].includes(id)?r2Effects(id==='Light:745'?'Light:747':'Dark:2553',side):[];}
seImmediateFree=function(side){return !!r2Advice(side)||r2EffectBase.free(side);};
hothEffectOptions=function(side,w=null){let out;const free=origEnabled()&&r2Advice(side),before=quotingForce;try{if(free)quotingForce=true;out=r2EffectBase.options(side,w);}finally{quotingForce=before;}
 if(!origEnabled())return out;if(free)out=out.map(o=>o.card.type==='Effect'&&o.card.subType==='Immediate'?{...o,cost:0}:o).filter(o=>o.cost<=forceBudget(side));
 if(w||state.phase!==2||state.activeSide!==side||battleSession)return out;for(const [index,card]of origOwn(side).hand.entries())if(r2EffectIds.has(card.id)&&withinDeploymentLimit(card,side)){
  if(card.id==='Dark:2374'){for(const [site,loc]of state.locations.entries())if(isPlanetSystem(loc))out.push({card,index,choice:[index,'r2Effect',site],site,targetSystem:site,cost:0,label:card.name+' an '+loc.name});}
  else out.push({card,index,choice:[index,'r2Effect'],cost:0,label:card.name+' auf dem Tisch'});
 }return out;};
settleHothEffect=function(frame){if(!origEnabled()||!r2EffectIds.has(frame.card.id))return r2EffectBase.settle(frame);if(frame.cancelled){loseOwnedCard(frame.card,frame.side);return;}
 const e={card:frame.card,target:frame.side};if(frame.card.id==='Dark:2374'){e.site=frame.site;e.targetSystem=frame.site;(state.locationEffects[frame.site]??=[]).push(e);}else(state.tableEffects??=[]).push(e);
};
alterTarget=function(c,...args){if(origEnabled()&&r2Id(c?.card??c,'Light:747','Dark:2553'))return false;return r2EffectBase.alter(c,...args);};
seOnCardCanceled=function(frame,parent){r2EffectBase.canceled(frame,parent);if(!origEnabled()||!['sense','alter'].includes(frame.interrupt))return;const c=frame.tableEffect?.card??frame.weaponTarget?.card??frame.targetEffect?.card??parent?.card,owner=c&&origOwner(c);if(c&&owner!==frame.side&&r2Advice(owner)&&!(state.seCanceledToUsed??[]).includes(c))(state.seCanceledToUsed??=[]).push(c);};
function r2SunsdownAt(slot){if(!origEnabled()||!isSite(state.locations[slot]))return null;return origEffects('Dark:2374').find(e=>state.locations[e.targetSystem]&&sitePlanet(state.locations[slot])===locationTitle(state.locations[e.targetSystem]));}
PremiereLocations.conditions=function(game,slot,side,...args){const c=r2EffectBase.night(game,slot,side,...args);return game===state&&r2SunsdownAt(slot)?{...c,night:true}:c;};
crewDeployCost=function(c,side,loc,...args){let n=r2EffectBase.cost(c,side,loc,...args);const e=origEnabled()&&r2SunsdownAt(state.locations.indexOf(loc));if(n!==null&&e&&isSpyCharacter(c))n=Math.max(0,n+costTerm(-1,e.card,'Sunsdown & Too Cold: Spion deploy −1',state.locations.indexOf(loc)));return n;};
craftStats=function(c,slot,...args){const s=r2EffectBase.craft(c,slot,...args);if(r2SunsdownAt(slot)&&c.type==='Vehicle'&&c.subType!=='Creature'){s.power=0;s.maneuver=0;s.landspeed=0;}return s;};
origUnitPowerOverride=function(c,side,slot,...args){const e=r2SunsdownAt(slot);return e&&c.type==='Vehicle'&&c.subType!=='Creature'?{value:0,source:e.card,label:'Sunsdown & Too Cold: Fahrzeug-Power = 0'}:r2EffectBase.powerOverride(c,side,slot,...args);};
origBattleDestinySchedulers.push(x=>{const e=r2SunsdownAt(x.site);return e?['Light','Dark'].map(side=>({side,purpose:'power',count:1,source:e.card})):[];});
OriginalRules.addImplementation('reflections-ii-effects',r2EffectIds);
