'use strict';
const endorUnitLossBase={lose:loseTableCard,evacuate:shipEvacuationOptions};
loseTableCard=function(side,slot,card,outOfPlay=false,forfeited=false,skipEvacuation=false,...args){
 if(endorEnabled()&&!outOfPlay&&!skipEvacuation&&endorBike(card)&&seLive(card)&&(card.occupants??[]).some(o=>o.card.type==='Character'&&PremiereUnits.active(o.card)&&!movementPrevented(o.card))){
  if(state.ruleResponses?.some(w=>w.kind==='shipLoss'&&w.ship===card))return true;
  if(queueRuleResponse({kind:'shipLoss',side:PremiereGame.otherSide(side),owner:side,site:slot,ship:card,forfeited,endorBike:true}))return true;
 }
 return endorUnitLossBase.lose(side,slot,card,outOfPlay,forfeited,skipEvacuation,...args);
};
shipEvacuationOptions=function(side,frame){return endorEnabled()&&frame.endorBike?[]:endorUnitLossBase.evacuate(side,frame);};
endorResponses.push((side,window)=>{
 const out=[];
 if(window.kind==='shipLoss'&&window.endorBike&&window.owner===side&&seEntry(window.ship))for(const o of window.ship.occupants??[])if(o.card.type==='Character'&&PremiereUnits.active(o.card)&&!movementPrevented(o.card))out.push(seOption(window.ship,'endorJump',[o.card.instanceId],o.card.name+' kostenlos vom Speeder Bike abspringen lassen',()=>{
  if(!detachTableCard(side,window.site,o.card))return false;seOwn(side).board[window.site].push(o.card);return true;
 },{target:o.card,seValue:4}));
 if(window.kind!=='characterLost'||!window.fallen||!seOwn(side).lost.includes(window.fallen))return out;
 const fallen=window.fallen;
 if(fallen.id==='Light:2582'&&seOwner(fallen)===side&&window.duringBattle&&seLive(fallen))out.push(seOption(fallen,'endorThreepioUsed',[],'Threepio in die Used Pile legen',()=>{seOwn(side).lost.splice(seOwn(side).lost.indexOf(fallen),1);seOwn(side).used.push(fallen);return true;},{seValue:3}));
 if(window.forfeited&&seOwner(fallen)===side)for(const e of endorActive(side,'Light:537').filter(e=>e.slot===window.site&&!seUsed(e.card,'endorDelevarUsed')&&endorWith(e.card,side,c=>isDroid(c)&&/^fx-/i.test(seTitle(c)))))out.push(sePayAction(e.card,'endorDelevarUsed',[fallen.instanceId],fallen.name+' statt Lost in die Used Pile legen',0,()=>{const i=seOwn(side).lost.indexOf(fallen);if(i<0)return false;seOwn(side).used.push(seOwn(side).lost.splice(i,1)[0]);return true;},{seValue:3}));
 return out;
});
