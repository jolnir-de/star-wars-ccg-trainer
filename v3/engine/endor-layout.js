'use strict';
const endorLayoutBase={rank:locationPlacementRank,positions:locationPositionsForCard,ground:groundReach,deploy:hothDeploymentAllowed,travel:travelOptions};
function endorSite(card){return isSite(card)&&sitePlanet(card)==='endor';}
function endorRank(card){const name=locationTitle(card);return name==='endor: bunker'?0:/^endor: landing platform/.test(name)?1:name==='endor: ewok village'?3:name==="endor: chief chirpa's hut"?4:isSystem(card)?5:2;}
locationPlacementRank=function(card){return endorEnabled()&&(endorSite(card)||isSystem(card)&&locationTitle(card)==='endor')?endorRank(card):endorLayoutBase.rank(card);};
locationPositionsForCard=function(side,card){
 if(!endorEnabled()||card?.set!=='8'||!endorSite(card))return endorLayoutBase.positions(side,card);
 if(card.side!==side||state.locations.some(c=>c?.blownAway&&isSystem(c)&&locationTitle(c)==='endor'))return [];
 const name=locationTitle(card),copies=state.locations.filter(c=>c&&!c.blownAway&&locationTitle(c)===name).length;
 if(copies>=(name==='endor: great forest'?3:1))return [];
 const order=boardLocationOrder(),slots=order.filter(i=>locationGroup(state.locations[i])==='endor');if(!slots.length)return [order.length];
 const start=order.indexOf(slots[0]),end=order.indexOf(slots.at(-1))+1,rank=endorRank(card),out=[];
 for(let i=start;i<=end;i++)if((i===start||locationPlacementRank(state.locations[order[i-1]])<=rank)&&(i===end||rank<=locationPlacementRank(state.locations[order[i]])))out.push(i);
 return out;
};
function endorCraftAllowed(card,slot,side){
 if(!['Vehicle','Starship'].includes(card?.type))return true;
 const loc=state.locations[slot],text=endorLocationText(slot,side);
 if(!text)return true;
 if(/ewok village$/.test(locationTitle(loc)))return false;
 if(/dense forest$/.test(locationTitle(loc)))return endorBike(card)||endorAtst(card)||endorGlider(card)||card.type==='Vehicle'&&card.subType==='Creature';
 return true;
}
hothDeploymentAllowed=function(card,loc,side,...args){return endorLayoutBase.deploy(card,loc,side,...args)&&(!endorEnabled()||endorCraftAllowed(card,state.locations.indexOf(loc),side));};
groundReach=function(card,from,to,range){
 if(!endorEnabled())return endorLayoutBase.ground(card,from,to,range);
 const order=boardLocationOrder(),a=order.indexOf(from),b=order.indexOf(to),side=seOwner(card);if(a<0||b<0)return false;
 const path=order.slice(Math.min(a,b),Math.max(a,b)+1);if(a>b)path.reverse();
 if(path.some(slot=>!endorCraftAllowed(card,slot,side)))return false;
 let extra=0;if(card.type==='Character'&&!endorScout(card))for(const slot of path.slice(0,-1))if(locationTitle(state.locations[slot])==='endor: great forest'&&endorLocationText(slot,side)&&!(sePrintedSide(slot,side)==='Light'?endorEwok(card):endorYuzzum(card)))extra++;
 return endorLayoutBase.ground(card,from,to,range-extra);
};
travelOptions=function(card,side,from,to,react=false,...args){
 let moves=endorLayoutBase.travel(card,side,from,to,react,...args);if(!endorEnabled())return moves;
 const origin=state.locations[from],destination=state.locations[to];if(!origin||!destination||!endorCraftAllowed(card,to,side))return [];
 if(destination.id==='Dark:853'&&sePrintedSide(to,side)==='Light'&&endorLocationText(to,side)&&locationTitle(origin)!=='endor: back door')return [];
 const regular=!react&&state.phase===4&&state.activeSide===side&&card.type==='Character'&&PremiereUnits.active(card)&&!movementPrevented(card);
 if(regular){
  const back=locationTitle(origin)==='endor: back door'?from:locationTitle(destination)==='endor: back door'?to:-1;
  if(back>=0&&[origin,destination].some(c=>locationTitle(c)==='endor: bunker')&&endorLocationText(back,side)&&(sePrintedSide(back,side)===state.locations[back].side||seControl(side,back)))moves.push(V3CostTrace.move({kind:'Back Door',cost:1},1,()=>state.locations[back],'Back Door: Verbindung mit Bunker',back));
  const trail=origin.id==='Light:864'?from:destination.id==='Light:864'?to:-1,other=trail===from?to:from;
  if(trail>=0&&endorLocationText(trail,side)&&sePrintedSide(trail,side)==='Light'&&endorScout(card)&&endorSite(state.locations[other])&&state.locations[other].locationTags.includes('Exterior'))moves.push(V3CostTrace.move({kind:'Hidden Forest Trail',cost:1},1,()=>state.locations[trail],'Scouts zwischen Trail und äußerer Endor-Site',trail));
 }
 return moves.map(move=>{
  if(destination.id==='Light:867'&&endorLocationText(to,side)&&sePrintedSide(to,side)==='Light'&&move.kind==='Landen')return V3CostTrace.change(move,0,()=>destination,'Rebel Landing Site: kostenlos landen',to);
  if(isSystem(destination)&&endorLocationText(to,side)&&sePrintedSide(to,side)==='Light'){
   if(destination.id==='Dark:842')move=V3CostTrace.change(move,move.cost+1,()=>destination,'Endor: Bewegung +1 Force',to);
   if(destination.id==='Light:843'&&(['sullust','rendezvous point'].includes(locationTitle(origin))||seTable().some(e=>e.site===from&&seName(e.card,'Haven')&&seLive(e.card))))move=V3CostTrace.change(move,Math.max(0,move.cost-1),()=>destination,'Endor: verbilligter Anflug',to);
  }
  if(move.kind==='Docking-Bay-Transit'&&destination.id==='Dark:865'&&endorLocationText(to,side)&&sePrintedSide(to,side)==='Light')move=V3CostTrace.change(move,move.cost+9,()=>destination,'Landing Platform: gegnerische Ankunft +9 Force',to);
  return move;
 });
};
