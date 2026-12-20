'use strict';
const endorRepeatBase={can:canInitiateBattleFor,presence:battlePresence,members:battleParticipantsAt,begin:beginBattleResponses,finish:finishQueuedRuleResponse,moves:reactOptions,deploy:reactDeployOptions,legal:legalActions,preview:battleDamagePreview,policies:endorApplyDamagePolicies};
function endorRepeatRecord(){return endorEnabled()&&(state.endorRepeatInit??battleSession?.endorRepeatBattle);}
function endorWithRepeatEligibility(run){
 const repeat=endorRepeatRecord();if(!repeat)return run();const old=state.battledCardsThisTurn,here=new Set(seUnits().filter(e=>e.slot===repeat.site).map(e=>e.card));state.battledCardsThisTurn=(old??[]).filter(card=>!here.has(card));try{return run();}finally{if(old===undefined)delete state.battledCardsThisTurn;else state.battledCardsThisTurn=old;}
}
function endorWithRepeatInit(record,run){const prior=state.endorRepeatInit;state.endorRepeatInit=record;try{return run();}finally{if(prior===undefined)delete state.endorRepeatInit;else state.endorRepeatInit=prior;}}
battlePresence=function(...args){return endorWithRepeatEligibility(()=>endorRepeatBase.presence(...args));};
battleParticipantsAt=function(...args){return endorWithRepeatEligibility(()=>endorRepeatBase.members(...args));};
canInitiateBattleFor=function(side,site){
 if(!endorEnabled()||state.endorRepeatInit?.side!==side||state.endorRepeatInit.site!==site)return endorRepeatBase.can(side,site);
 return !!state.locations[site]&&!state.gameWinner&&!state.pendingForceLoss&&!battleSession&&forceBudget(side)>=battleInitiationCost(site)&&battlePresence('Light',site)&&battlePresence('Dark',site);
};
beginBattleResponses=function(...args){
 if(endorEnabled()&&state.endorRepeatInit&&battleSession&&!battleSession.endorRepeatBattle){
  const record=state.endorRepeatInit;battleSession.endorRepeatBattle={...record};
  const present=endorPresent(record.side,record.site),bonus=record.side==='Light'?(present.some(c=>isDroid(c)&&ccPersona(c,'C-3PO'))?2:present.some(isDroid)?1:0):present.some(c=>c.type==='Character'&&seTrait(c,'trooper'))?1:0;
  battleSession.extraDraws[record.side]+=bonus;
  const cards=new Set(seUnits().filter(e=>e.slot===record.site).map(e=>e.card));state.weaponUsesThisTurn=(state.weaponUsesThisTurn??[]).filter(use=>!cards.has(use.host));
 }
 return endorRepeatBase.begin(...args);
};
finishQueuedRuleResponse=function(frame){
 const result=endorRepeatBase.finish(frame);if(endorEnabled()&&frame.kind==='finishedBattle'&&frame.endorRepeat&&!frame.cancelled)endorWithRepeatInit(frame.endorRepeat,()=>initiateBattleFor(frame.endorRepeat.side,frame.site));return result;
};
function endorRepeatReactOptions(side,window,options){const repeat=endorRepeatRecord();if(!repeat||window?.kind!=='battle')return options;return side===repeat.side?[]:options.filter(o=>!o.away&&(o.to??window.site)===repeat.site);}
reactOptions=function(side,window){return endorRepeatReactOptions(side,window,endorRepeatBase.moves(side,window));};
reactDeployOptions=function(side,window){return endorRepeatReactOptions(side,window,endorRepeatBase.deploy(side,window));};
function endorRepeatHide(action){return [action.ability,action.mode,action.rule?.mode,...(['hothAction','pileInterrupt'].includes(action.kind)?action.args??[]:[])].some(value=>typeof value==='string'&&/(?:^|:)(?:hide|hideaway|retwinHide)$/i.test(value));}
legalActions=function(...args){const actions=endorRepeatBase.legal(...args);return endorRepeatRecord()?actions.filter(action=>!endorRepeatHide(action)):actions;};
function endorRepeatDamage(result){
 const repeat=endorRepeatRecord();if(!repeat||!result)return result;
 for(const side of PremiereGame.sides){const key=side.toLowerCase()+'Damage',before=result[key];if(before>0){result[key]=0;v3ResultChange(result,side,'damage',before,0,'Wiederholungskampf: Verlierer ignoriert Battle Damage',[V3Battle.row(-before,repeat.source,'Here We Go Again / Counterattack')]);}}
 return result;
}
battleDamagePreview=function(...args){return endorRepeatDamage(endorRepeatBase.preview(...args));};
endorApplyDamagePolicies=function(result){endorRepeatBase.policies(result);endorRepeatDamage(result);};
ccInterruptProviders.push(({card,index,side,enemy,window,add})=>{
 if(!endorEnabled()||!['Light:1129','Dark:577'].includes(card.id)||window?.kind!=='finishedBattle'||window.endorRepeat||(window.initiator??state.endorBattleMeta?.initiator)!==enemy)return;
 const record={side,site:window.site,source:V3Battle.ref(card)};
 if(endorWithRepeatInit(record,()=>canInitiateBattleFor(side,window.site)))add(card,index,'jp:endor:repeatBattle',[],'Neuen Battle am selben Ort initiieren',{pile:'Lost',jpResolve:(parent,done)=>{parent.endorRepeat=record;done();}});
});
