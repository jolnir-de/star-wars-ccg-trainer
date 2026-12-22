'use strict';
const corStackEffectIds=['Light:36','Dark:92'];
const corStackEffectBase={options:hothEffectOptions,settle:settleHothEffect,alter:alterTarget};
hothEffectOptions=function(side,w=null){const out=corStackEffectBase.options(side,w);if(origEnabled()&&!w&&state.activeSide===side&&state.phase===2)origOwn(side).hand.forEach((card,index)=>{if(corStackEffectIds.includes(card.id)&&withinDeploymentLimit(card,side))out.push({card,index,choice:[index,'corStackEffect'],label:card.name+' auslegen',cost:0,corStackEffect:true});});return out;};
settleHothEffect=function(e,...args){if(origEnabled()&&e.corStackEffect&&!e.cancelled){(state.tableEffects??=[]).push({card:e.card,target:e.side});return true;}return corStackEffectBase.settle(e,...args);};
origResponses.push((side,w)=>{if(w.kind!=='interrupt'||!w.card||w.card.grabbedBy||forceBudget(side)<1)return [];return origEffects().filter(e=>corStackEffectIds.includes(e.card.id)&&origOwner(e.card)===side&&!origUsed(e.card,'stackFirst','game')).map(e=>origOption(e.card,'stackFirst',[],'Einmal im Spiel: für 1 Force Interrupt greifen und künftige Kopien besteuern',()=>{origMark(e.card,'stackFirst','game');spendForce(side,1);e.interruptTitle=locationTitle(w.card);e.stackTax=true;e.support=[];e.stackPending=w.card;w.card.grabbedBy=e.card.instanceId??e.card.id;return true;}));});
alterTarget=function(c,...args){return origEnabled()&&corStackEffectIds.includes((c?.card??c)?.id)?null:corStackEffectBase.alter(c,...args);};
OriginalRules.addImplementation('coruscant-stacking-effects',corStackEffectIds);
