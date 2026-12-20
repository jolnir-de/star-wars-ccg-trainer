'use strict';
const endorReactBase={native:ccNativeReact,deploy:reactDeployOptions,moves:reactOptions,crew:crewDeployCost,craft:craftDeployCost};
function endorReactBlocked(side,from,to){const enemy=PremiereGame.otherSide(side);return isSite(state.locations[to])&&endorActive(enemy,'Light:536').some(e=>e.slot===to)||endorActive(enemy,'Dark:1518').some(e=>isSite(state.locations[e.slot])&&(e.slot===from||e.slot===to));}
ccNativeReact=function(card,side,site){
 if(endorEnabled()&&seLive(card)){
  if(['Light:902','Dark:2502','Dark:2181'].includes(card.id))return true;
  if(card.id==='Dark:2499')return endorSurface(site)||/forest/.test(locationTitle(state.locations[site]));
  if(card.id==='Dark:2231')return endorForest(site)||endorSurface(site)&&state.locations[site].locationTags.includes('Exterior');
 }
 if(endorEnabled()&&card.subType==='Imperial'&&locationTitle(state.locations[site])==='endor: bunker'&&endorActive(side,'Dark:1623').some(e=>e.slot===site))return true;
 return endorReactBase.native(card,side,site);
};
crewDeployCost=function(card,side,loc,...args){let value=endorReactBase.crew(card,side,loc,...args);if(endorEnabled()&&state.cloudCityReactDeploy&&card.id==='Dark:2231'&&seLive(card)&&(endorForest(state.locations.indexOf(loc))||isSite(loc)&&sitePlanet(loc)==='endor'&&loc.locationTags.includes('Exterior')))value=costFloor(value+costTerm(-1,card,'Irol deployt als React für −1 Force'));return value;};
craftDeployCost=function(card,loc,side,...args){let value=endorReactBase.craft(card,loc,side,...args);if(value!==null&&endorEnabled()&&state.cloudCityReactDeploy&&card.id==='Dark:2502'&&seLive(card))value=costFloor(value+costTerm(-2,card,'Tempest Scout 6 deployt als React für −2 Force'));return value;};
reactDeployOptions=function(side,window){const out=endorReactBase.deploy(side,window);return endorEnabled()&&window&&endorReactBlocked(side,null,window.site)?[]:out;};
function endorNativeMoveReact(card,side,site,window){
 if(!seLive(card))return false;
 if(endorBike(card)||['Dark:2496','Dark:2497','Dark:2498','Dark:2501','Dark:2502'].includes(card.id))return true;
 if(card.id==='Dark:2499')return endorSurface(site)||/forest/.test(locationTitle(state.locations[site]));
 return card.id==='Light:902'&&window.kind==='battle'&&endorAt(side,site).some(e=>endorEwok(e.card)&&e.card.uniquenessLimit===1);
}
function endorGrantedMoveReact(card,side,site){return endorScout(card)&&endorActive(side,'Dark:2498').some(e=>e.slot===site)||characterTraits(card).includes('trooper')&&card.cardIcons.includes('Endor')&&endorActive(side,'Dark:473').some(e=>e.slot===site);}
function endorReactPrice(move,card,window){
 if(!seLive(card))return move;
 if(['Dark:2497','Dark:2502'].includes(card.id)||card.id==='Light:902'&&endorNativeMoveReact(card,seOwner(card),window.site,window))return V3CostTrace.change(move,0,card,'Gedruckte kostenlose React-Bewegung');
 if(card.id==='Dark:2496')return V3CostTrace.change(move,move.cost+1,card,'Tempest Scout: React-Bewegung +1 Force');
 return move;
}
reactOptions=function(side,window){
 const base=endorReactBase.moves(side,window);if(!endorEnabled()||!window||window.cancelled||!['battle','drain'].includes(window.kind)||window.side===side)return base;
 const out=base.map(m=>endorReactPrice(m,m.card,window));
 for(const [from,row]of seOwn(side).board.entries())for(const [index,card]of row.entries()){
  if(from===window.site||reactMovementUsed(card)||!PremiereUnits.active(card)||endorReactBlocked(side,from,window.site)||!endorNativeMoveReact(card,side,window.site,window)&&!endorGrantedMoveReact(card,side,window.site))continue;
  for(const move of travelOptions(card,side,from,window.site,true))if(!out.some(o=>o.card===card&&o.from===from&&(o.to??window.site)===window.site&&o.movement===move.kind)){
   const priced=endorReactPrice(move,card,window);if(priced.cost<=forceBudget(side))out.push({card,from,to:window.site,index,cost:priced.cost,costRows:priced.costRows,movement:move.kind,label:card.name+' als React bewegen ('+priced.cost+' Force)'});
  }
 }
 return out.filter(o=>o.cost<=forceBudget(side)&&!endorReactBlocked(side,o.from,o.to??window.site));
};
endorResponses.push((side,window)=>window.kind!=='battle'||window.side!==side||!isSite(state.locations[window.site])||!seBattleground(window.site)?[]:seOwn(side).hand.filter(c=>c.id==='Dark:2240'&&seLive(c)).flatMap(c=>jpDeployOptions(side,c,'hand',target=>target===c,{free:true,site:window.site})));
