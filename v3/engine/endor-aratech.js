'use strict';
const endorAratechBase={stats:craftStats,forfeit:cardForfeitValueAt,alter:alterTarget};
function endorAratechBike(card,side){return endorBike(card)&&seHasCrew(card,(p,role)=>role==='pilot'&&endorBikerScout(p))&&seActiveEffects('Dark:124',side)[0];}
craftStats=function(card,slot,...args){const result=endorAratechBase.stats(card,slot,...args),effect=endorEnabled()&&result.powered&&endorAratechBike(card,seOwner(card));if(effect)result.power+=combatTerm(1,effect.card,'Aratech: Speeder Bike mit Biker-Scout-Pilot Power +1','craftPower');return result;};
cardForfeitValueAt=function(card,side,slot,...args){let value=endorAratechBase.forfeit(card,side,slot,...args);const effect=endorEnabled()&&endorAratechBike(card,side);if(effect)value+=V3Forfeit.add(1,effect.card,'Aratech: Speeder Bike mit Biker-Scout-Pilot Forfeit +1');return value;};
alterTarget=function(card,...args){if(endorEnabled()&&card.id==='Dark:124'){const effect=seActiveEffects(card.id,seOwner(card)).find(e=>e.card===card);return !effect||!seOccupy(seOwner(card),effect.site);}return endorAratechBase.alter(card,...args);};
function endorFollowOrigins(window){
 if(window.movement!=='Landspeed')return [window.from];const order=boardLocationOrder(),a=order.indexOf(window.from),b=order.indexOf(window.site);if(a<0||b<0)return [window.from];return a<b?order.slice(a,b):order.slice(b+1,a+1);
}
endorResponses.push((side,window)=>{
 if(window.kind!=='hothMoved'||window.side===side||!['Character','Vehicle'].includes(window.card?.type))return [];
 const source=seActiveEffects('Dark:124',side)[0];if(!source)return [];const out=[];
 for(const from of endorFollowOrigins(window))for(const e of endorAt(side,from).filter(e=>!e.carriers.length&&endorAratechBike(e.card,side)&&!regularMovementUsed(e.card)&&!movementPrevented(e.card))){
  if(!travelOptions(e.card,side,from,window.site).some(m=>m.kind==='Landspeed'))continue;
  out.push(seOption(source.card,'endorAratechFollow',[e.card.instanceId,window.site],e.card.name+' folgt kostenlos nach '+state.locations[window.site].name,()=>{
   const own=seOwn(side),at=own.board[from].indexOf(e.card);if(at<0||regularMovementUsed(e.card)||!travelOptions(e.card,side,from,window.site).some(m=>m.kind==='Landspeed'))return false;
   own.board[from].splice(at,1);own.board[window.site].push(e.card);clearJuriAfterMove(e.card,side,window.site);for(const crew of e.card.occupants??[])if(crew.role!=='driver')clearJuriAfterMove(crew.card,side,window.site);noteMineTraversal(side,from,window.site,e.card);hothMoved(side,e.card,from,window.site,'Landspeed');(state.movedThisTurn??=[]).push(e.card);return true;
  },{cost:0,costRows:[V3CostTrace.row(0,source.card,'Aratech: kostenlose Follow-Bewegung',window.site)],seValue:2}));
 }return out;
});
