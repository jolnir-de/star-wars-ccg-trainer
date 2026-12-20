'use strict';
const endorMissionBase={retrieve:PremiereGame.retrieveForce,choices:cardInformationChoices,alter:alterTarget,cancelLocation:cancelLocationEffect,cancelTable:cancelTableEffect};
function endorRetrievalAmount(side,amount,source){
 if(!endorEnabled())return amount;const enemy=PremiereGame.otherSide(side);
 if(['Light:1834','Light:1821'].includes(source?.id)&&endorActive(enemy,'Dark:1757').length)amount-=3;
 if(source?.id==='Light:1794'&&endorActive(enemy,'Dark:2238').length)amount-=3;
 return Math.max(0,amount);
}
PremiereGame.retrieveForce=function(position,side,amount,complete){const frame=position===state&&endorEnabled()&&state.pendingCardView?.mode==='optionalRetrieval'&&state.pendingCardView.side===side?state.pendingCardView:null;return endorMissionBase.retrieve(position,side,frame?endorRetrievalAmount(side,amount,frame.card):amount,complete);};
cardInformationChoices=function(frame){const out=endorMissionBase.choices(frame);if(!endorEnabled()||frame.mode!=='optionalRetrieval')return out;const amount=endorRetrievalAmount(frame.side,frame.amount,frame.card);return out.flatMap(o=>o.args[0]!=='retrieve'?[o]:amount?[{...o,label:amount+' Force zurückholen'}]:[]);};
function endorSpiceMinesBonus(effect){return endorEnabled()&&endorActive(null,'Dark:2238').some(e=>e.card===effect.escort)?4:0;}
alterTarget=function(card,...args){if(endorEnabled()&&(card.id==='Dark:2323'&&endorActive(null,'Dark:540').length||card.id==='Dark:2330'&&seTable().some(e=>e.card===card&&endorSpiceMinesBonus(e))))return false;return endorMissionBase.alter(card,...args);};
function endorRumorsProtected(card){return endorEnabled()&&card?.id==='Dark:1830'&&endorActive(null,'Dark:473').some(e=>locationTitle(state.locations[e.slot])==='endor: bunker'||endorSurface(e.slot)&&seBattleground(e.slot));}
cancelLocationEffect=function(slot,effect,...args){return endorRumorsProtected(effect.card)?false:endorMissionBase.cancelLocation(slot,effect,...args);};
cancelTableEffect=function(effect,...args){return endorRumorsProtected(effect.card)?false:endorMissionBase.cancelTable(effect,...args);};
