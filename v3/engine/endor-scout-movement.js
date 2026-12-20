'use strict';
// Transient quote context, restored before returning any action offer.
let endorScoutMoveQuote=null;
function endorCharacterLandspeed(card,normal){return endorEnabled()&&(card.id==='Light:2225'&&seLive(card)||endorScoutMoveQuote?.card===card)?2:normal;}
const endorScoutMovementBase={travel:travelOptions};
travelOptions=function(card,...args){const moves=endorScoutMovementBase.travel(card,...args);return endorEnabled()&&endorScoutMoveQuote?.card===card?moves.map(m=>m.kind==='Landspeed'?V3CostTrace.change(m,0,endorScoutMoveQuote.source,'Brooks Carlson: anderer Scout bewegt kostenlos mit ihm'):m):moves;};
function endorScoutMoveOptions(card,source,side,from,to){const prior=endorScoutMoveQuote;endorScoutMoveQuote={card,source};try{return travelOptions(card,side,from,to).filter(o=>o.kind==='Landspeed');}finally{endorScoutMoveQuote=prior;}}
function endorBrooksMove(side,source,from,to){
 const selected=[],own=seOwn(side),candidates=()=>endorPresent(side,from).filter(c=>c!==source&&c.type==='Character'&&endorScout(c)&&own.board[from].includes(c)&&!regularMovementUsed(c)&&!movementPrevented(c)&&endorScoutMoveOptions(c,source,side,from,to).length);
 const choose=()=>{const available=candidates();for(let i=selected.length-1;i>=0;i--)if(!available.includes(selected[i]))selected.splice(i,1);
  seChoose(side,source,'EndorBrooksMove',[{args:['cancel'],label:'Bewegung abbrechen'},...available.map(card=>({args:[card.instanceId],card,label:(selected.includes(card)?'✓ ':'')+card.name+' mitnehmen'})),{args:['go'],label:'Carlson und '+selected.length+' Scouts gemeinsam bewegen'}],choice=>{
   if(choice.card){const index=selected.indexOf(choice.card);if(index>=0)selected.splice(index,1);else selected.push(choice.card);choose();return;}
   if(choice.args[0]==='cancel')return;
   const move=travelOptions(source,side,from,to).find(m=>m.kind==='Landspeed');if(!move||move.cost>forceBudget(side)||regularMovementUsed(source)||!own.board[from].includes(source)||selected.some(c=>!candidates().includes(c)))return;
   const group=[source,...selected];spendForce(side,move.cost);for(const card of group)own.board[from].splice(own.board[from].indexOf(card),1);own.board[to].push(...group);
   for(const card of group){clearJuriAfterMove(card,side,to);noteMineTraversal(side,from,to,card);hothMoved(side,card,from,to,'Landspeed');(state.movedThisTurn??=[]).push(card);}seRecord(source,group.map(c=>c.name).join(', ')+' bewegen gemeinsam nach '+state.locations[to].name+'.');publishGame();
  },{botChoice:offers=>offers.find(o=>o.card&&!selected.includes(o.card))??offers.find(o=>o.args[0]==='go')});
 };choose();
}
endorProviders.push(side=>{
 if(state.activeSide!==side||state.phase!==4||battleSession)return [];
 return endorActive(side,'Light:2225').filter(e=>endorPresent(side,e.slot).includes(e.card)&&isSite(state.locations[e.slot])&&state.locations[e.slot].locationTags.includes('Exterior')&&!e.carriers.length&&!regularMovementUsed(e.card)&&!movementPrevented(e.card)).flatMap(e=>state.locations.flatMap((_loc,to)=>travelOptions(e.card,side,e.slot,to).filter(m=>m.kind==='Landspeed'&&m.cost<=forceBudget(side)).map(m=>seOption(e.card,'endorBrooksMove',[to],'Mit Scouts gemeinsam nach '+state.locations[to].name+' bewegen ('+m.cost+' Force)',()=>{endorBrooksMove(side,e.card,e.slot,to);return true;},{from:e.slot,to,site:to,cost:m.cost,seValue:2}))));
});
endorProviders.push(side=>{
 if(state.activeSide!==side||state.phase!==4||battleSession)return [];
 return endorActive(side,'Light:375').filter(e=>!e.carriers.length&&endorPresent(side,e.slot).includes(e.card)&&!regularMovementUsed(e.card)&&!movementPrevented(e.card)).flatMap(e=>(state.locationWeapons?.[e.slot]??[]).filter(w=>w.id==='Light:1664'&&seOwner(w)===side).flatMap(weapon=>state.locations.flatMap((_loc,to)=>travelOptions(e.card,side,e.slot,to).filter(m=>m.kind==='Landspeed'&&m.cost<=forceBudget(side)).map(m=>seOption(e.card,'endorYutaniMove',[weapon.instanceId,to],'Medium Repeating Blaster Cannon allein nach '+state.locations[to].name+' tragen ('+m.cost+' Force)',()=>{
  const own=seOwn(side),row=state.locationWeapons[e.slot],at=row.indexOf(weapon);if(at<0||!own.board[e.slot].includes(e.card)||regularMovementUsed(e.card)||!travelOptions(e.card,side,e.slot,to).some(o=>o.kind==='Landspeed'&&o.cost<=forceBudget(side)))return false;
  spendForce(side,m.cost);row.splice(at,1);own.board[e.slot].splice(own.board[e.slot].indexOf(e.card),1);own.board[to].push(e.card);(state.locationWeapons[to]??=[]).push(weapon);(state.movedThisTurn??=[]).push(e.card);clearJuriAfterMove(e.card,side,to);noteMineTraversal(side,e.slot,to,e.card);hothMoved(side,e.card,e.slot,to,'Landspeed');seRecord(e.card,'Yutani trägt Medium Repeating Blaster Cannon ohne Zusatzkosten mit sich.');return true;
 },{weapon,from:e.slot,to,site:to,cost:m.cost,seValue:2})))));
});
