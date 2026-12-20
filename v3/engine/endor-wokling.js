'use strict';
const endorWoklingBase={settle:settleHothEffect,roles:PremiereUnits.roles,accepts:PremiereUnits.accepts,icons:jpIconCalculation,lose:loseOwnedCard,cancel:cancelTableEffect,moved:hothMoved,transport:performTransport,transit:performTransitGroup};
function endorMovesLikeCharacter(card){return endorEnabled()&&card?.id==='Light:2819';}
function endorSyncWoklingSites(){if(endorEnabled())for(const effect of state.tableEffects??[])if(effect.endorWokling){const entry=seEntry(effect.card);if(entry)effect.site=entry.slot;}}
hothMoved=function(...args){endorSyncWoklingSites();return endorWoklingBase.moved(...args);};
performTransport=function(...args){const result=endorWoklingBase.transport(...args);endorSyncWoklingSites();return result;};
performTransitGroup=function(...args){const result=endorWoklingBase.transit(...args);endorSyncWoklingSites();return result;};
function endorEffectCarrier(host,card){return host!==card&&PremiereUnits.active(host)&&PremiereUnits.active(card)&&(['Starship','Vehicle'].includes(host.type)||PremiereUnits.tube(host));}
PremiereUnits.roles=function(host,card,...args){return endorMovesLikeCharacter(card)?endorEffectCarrier(host,card)?['movingEffect']:[]:endorWoklingBase.roles(host,card,...args);};
PremiereUnits.accepts=function(host,card,role,...args){return endorMovesLikeCharacter(card)?role==='movingEffect'&&endorEffectCarrier(host,card):endorWoklingBase.accepts(host,card,role,...args);};
settleHothEffect=function(frame){
 if(!endorMovesLikeCharacter(frame.card)||frame.cancelled)return endorWoklingBase.settle(frame);
 const {card,side,site}=frame;(seOwn(side).board[site]??=[]).push(card);(state.tableEffects??=[]).push({card,target:side,site,endorWokling:true,seEffect:true});seRecord(card,'Wokling deployed: bleibt Effect und bewegt sich wie ein Charakter.');
};
jpIconCalculation=function(game,slot,side,prior){
 let result=endorWoklingBase.icons(game,slot,side,prior);if(!endorEnabled()||game!==state||side!=='Light'||result.value===null)return result;
 for(const effect of seActiveEffects('Light:2819')){const entry=seEntry(effect.card);if(!entry||entry.slot!==slot)continue;const place=PremiereLocations.physicalPlace(entry),owner=seOwner(effect.card);if(endorAt(owner,slot).some(e=>endorEwok(e.card)&&PremiereLocations.physicalPlace(e)===place))result={value:result.value+1,details:[...result.details,V3DrainTrace.term('icons',1,effect.card,'Wokling mit eigenem anwesendem Ewok: Light-Icon +1',slot)]};}
 return result;
};
loseOwnedCard=function(card,side,...args){if(endorMovesLikeCharacter(card))for(let i=(state.tableEffects?.length??0)-1;i>=0;i--)if(state.tableEffects[i].card===card)state.tableEffects.splice(i,1);return endorWoklingBase.lose(card,side,...args);};
cancelTableEffect=function(effect,...args){if(endorMovesLikeCharacter(effect.card)){const entry=seEntry(effect.card);if(entry)return loseTableCard(entry.side,entry.slot,effect.card);}return endorWoklingBase.cancel(effect,...args);};
endorTiming.push(event=>event!=='battle:start'||!battleSession?[]:seActiveEffects('Light:2819',battleSession.initiator).filter(e=>seEntry(e.card)?.slot===battleSession.site).map(e=>done=>{const entry=seEntry(e.card);if(entry)loseTableCard(entry.side,entry.slot,e.card);done();}));
endorContinuousProviders.push(()=>{for(const effect of seActiveEffects('Light:2819')){const entry=seEntry(effect.card);if(entry&&seControl(PremiereGame.otherSide(seOwner(effect.card)),entry.slot))loseTableCard(entry.side,entry.slot,effect.card);}});
