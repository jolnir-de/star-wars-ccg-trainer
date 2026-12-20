'use strict';
const endorEwokInterruptBase={settle:PremiereBattle.settle,losses:PremiereGame.lossChoices,lose:PremiereGame.loseForce};
function endorUnresolvedDraw(position,side){return position.game?.responses.findLast(frame=>frame.kind==='destiny'&&frame.side===side&&frame.draw?.card&&!frame.draw.endorCardMoved);}
PremiereBattle.settle=function(piles,draw){return endorEnabled()&&draw?.endorCardMoved?draw:endorEwokInterruptBase.settle(piles,draw);};
PremiereGame.lossChoices=function(position,side,preferred){
 const choices=endorEwokInterruptBase.losses(position,side,preferred);if(position!==state||!endorEnabled()||preferred&&choices.length&&choices.every(c=>c.args[0]===preferred))return choices;
 const frame=endorUnresolvedDraw(position,side);return frame?choices.concat({args:['destiny',position.game.responses.indexOf(frame)],card:frame.draw.card}):choices;
};
PremiereGame.loseForce=function(position,side,zone,index){
 if(position!==state||!endorEnabled()||zone!=='destiny')return endorEwokInterruptBase.lose(position,side,zone,index);
 const frame=endorUnresolvedDraw(position,side);if(!frame||position.game.responses.indexOf(frame)!==index)return null;
 frame.draw.endorCardMoved=true;seOwn(side).lost.push(frame.draw.card);V3Battle.forceLoss(frame.draw.card,side,'destiny',position);return frame.draw.card;
};
function endorInterruptDefense(entry){return PremiereWeapons.defense(entry.card,cardAbility(entry.card),craftStats(entry.card,entry.slot));}
function endorEwokReactOptions(side,window,origin){
 if(window?.cancelled||endorReactBlocked(side,origin,window.site))return [];
 return endorAll(side).filter(e=>e.slot!==window.site&&(origin===null||e.slot===origin)&&endorEwok(e.card)&&isSite(state.locations[e.slot])&&state.locations[e.slot].locationTags.includes('Exterior')&&!reactMovementUsed(e.card)&&!movementPrevented(e.card)).flatMap(e=>travelOptions(e.card,side,e.slot,window.site,true).map(move=>({entry:e,move})));
}
ccInterruptProviders.push(({card,index,side,enemy,window,add})=>{
 if(!endorEnabled())return;
 const offer=(key,args,label,resolve,extra={})=>add(card,index,'jp:endor:'+key,args,label,{pile:'Used',jpResolve:resolve,...extra});
 if(card.id==='Light:900'){
  if(window?.kind==='destiny'&&window.side===side&&['battle','weapon'].includes(window.purpose)&&window.draw?.card&&!window.draw.endorCardMoved)offer('logJamDestiny',[],'1 Force verlieren und gezogene Destiny-Karte auf die Hand nehmen',(parent,done)=>{if(parent?.draw?.card&&!parent.draw.endorCardMoved){parent.draw.endorCardMoved=true;seOwn(side).hand.push(parent.draw.card);}done();},{lossCost:1});
  if(window&&window.side===enemy&&['deployment','hothMoved'].includes(window.kind))for(const target of window.kind==='deployment'?window.targets??[]:[window.card]){
   const entry=seEntry(target);if(!entry||entry.side!==enemy||!endorSite(state.locations[entry.slot])||!endorAtst(target)&&!(target.type==='Vehicle'&&/Transport/.test(target.subType??'')))continue;
   offer('logJamVehicle',[target.instanceId],target.name+' mit Ewok Log Jam angreifen',(_p,done)=>drawDestinySeries(side,'endorLogJam',1,0,draws=>{const current=seEntry(target),total=draws.some(d=>!d.cancelled&&Number.isFinite(d.value))?PremiereBattle.total(draws):null,ewoks=current?endorPresent(side,current.slot).filter(endorEwok).length:0;if(current&&total!==null&&total+ewoks-1>endorInterruptDefense(current))loseTableCard(current.side,current.slot,target);done();}),{target});
  }
 }
 if(card.id!=='Light:901')return;
 if(!window&&endorTopLevelInterrupt(side))for(const ewok of endorAll(side).filter(e=>endorEwok(e.card)))for(const escort of endorAll().filter(e=>e.card.escortedCaptive&&e.slot===ewok.slot&&PremiereLocations.physicalPlace(e)===PremiereLocations.physicalPlace(ewok))){
  const captive=escort.card.escortedCaptive;offer('ewokRelease',[ewok.card.instanceId,captive.instanceId],ewok.card.name+': '+captive.name+' befreien',(_p,done)=>drawDestinySeries(side,'endorEwokRescue',1,0,draws=>{const current=seEntry(escort.card),total=draws.some(d=>!d.cancelled&&Number.isFinite(d.value))?PremiereBattle.total(draws):null;if(current&&escort.card.escortedCaptive===captive&&total!==null&&total+(endorScout(ewok.card)?2:0)>endorInterruptDefense(current))jpRelease(captive,current.slot);done();}),{target:captive});
 }
 if(window?.kind!=='battle'||window.side!==enemy||!endorBattleEntries(side).some(e=>endorEwok(e.card))||!endorEwokReactOptions(side,window,null).length)return;
 offer('ewokRescueReact',[],'Bis zu drei Ewoks von einer Außen-Site kostenlos als React bewegen',(_p,done)=>{
  let count=0,origin=null;const next=()=>{refreshBattleParticipants();const options=count<3?endorEwokReactOptions(side,window,origin):[];if(!options.length){done();return;}const choices=options.map((option,i)=>({args:[i],card:option.entry.card,label:option.entry.card.name+' von '+state.locations[option.entry.slot].name,option}));if(count)choices.unshift({args:['done'],label:'Ewok-Reacts beenden'});
   seChoose(side,card,'EndorEwokReacts',choices,choice=>{if(!choice.option){done();return;}const o=choice.option;origin=o.entry.slot;count++;const previous=(state.ruleResponses??[]).slice();ccMoveReact(side,o.entry,window.site,0,o.move.kind);PremiereGame.responseWindow(state.game).endorDeployResume=()=>endorAfterSpecialDeployment(previous,next);});
  };next();
 });
});
