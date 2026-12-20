'use strict';
const enReactBase={native:ccNativeReact,moves:reactOptions,deploy:reactDeployOptions,cost:crewDeployCost,craftCost:craftDeployCost,weapon:weaponDeployCost,settle:resolveResponsePass,cancel:settleCancelledResponse};
function enReactBlocked(side,from,to){
 const enemy=PremiereGame.otherSide(side);
 return enAll(enemy,'Light:536').some(e=>e.slot===to)||enAll(enemy,'Dark:1518').some(e=>e.slot===to||e.slot===from);
}
function enNativeDeployReact(card,side,site){
 if(!enLive(card))return false;
 if(state.enReserveReact?.card===card&&state.enReserveReact.side===side&&state.enReserveReact.site===site)return true;
 if(['Light:902','Dark:2181','Dark:2502'].includes(card.id))return true;
 if(card.id==='Dark:2231')return enForest(site);
 if(card.id==='Dark:2499')return /forest/i.test(enTitle(state.locations[site]))||isSite(state.locations[site])&&enOnPlanet(site,'endor');
 return card.type==='Character'&&PremiereUnits.hasSubtype(card,"Imperial")&&enAt(side,site,'Dark:1623').length>0&&seSetupMatch(state.locations[site],'Bunker');
}
ccNativeReact=function(card,side,site){return enEnabled()&&enNativeDeployReact(card,side,site)||enReactBase.native(card,side,site);};
crewDeployCost=function(card,side,loc,...args){
 let cost=enReactBase.cost(card,side,loc,...args);
 if(enEnabled()&&state.enReserveReact?.card===card&&state.enReserveReact.free&&cost!==null)return costFloor(cost+costTerm(-cost,state.enReserveReact.source,'Interrupt: kostenloser Deploy-React'));
 if(enEnabled()&&state.cloudCityReactDeploy&&cost!==null&&card.id==='Dark:2231'&&enForest(state.locations.indexOf(loc)))cost=costFloor(cost+costTerm(-1,card,'Sergeant Irol: Deploy-React −1 Force'));
 return cost;
};
craftDeployCost=function(card,loc,side,...args){
 const previous=state.jpFreeDeploy,free=enEnabled()&&state.enReserveReact?.card===card&&state.enReserveReact.free;
 if(free)state.jpFreeDeploy=card;
 let cost;try{cost=enReactBase.craftCost(card,loc,side,...args);}finally{state.jpFreeDeploy=previous;}
 if(free&&cost!==null)cost=costFloor(cost+costTerm(-cost+(args[0]?costPilot(args[0],side,loc,card):0),state.enReserveReact.source,'Effect: Schiff kostenlos als React deployen'));
 if(enEnabled()&&state.cloudCityReactDeploy&&card.id==='Dark:2502'&&cost!==null)cost=costFloor(cost+costTerm(-2,card,'Tempest Scout 6: Deploy-React −2 Force'));
 return cost;
};
weaponDeployCost=function(card,...args){const n=enReactBase.weapon(card,...args);return n!==null&&enEnabled()&&state.enReserveReact?.card===card&&state.enReserveReact.free?costFloor(n+costTerm(-n,state.enReserveReact.source,'Interrupt: Waffe kostenlos als React deployen')):n;};
function enReserveReactQuotes(side,source,card,window,{free=false,pile='deck',host=null}={}){
 if(!enEnabled()||!enOwn(side)[pile]?.includes(card)||enReactBlocked(side,null,window.site))return [];
 const own=enOwn(side),prior=state.enReserveReact,handLength=own.hand.length;
 state.enReserveReact={side,source,card,site:window.site,free};
 if(pile!=='hand')own.hand.push(card);
 try{return reactDeployOptions(side,window).filter(o=>o.card===card&&o.args[1]===-1&&(!host||o.mount?.host===host)&&o.cost<=forceBudget(side));}
 finally{if(pile!=='hand')own.hand.splice(handLength,1);if(prior)state.enReserveReact=prior;else delete state.enReserveReact;}
}
function enInitiateReserveReact(side,source,card,window,{free=false,pile='deck',after=null,host=null}={}){
 if(!enEnabled()||PremiereGame.responseWindow(state.game)!==window||enReactBlocked(side,null,window.site))return false;
 if(!enReserveReactQuotes(side,source,card,window,{free,pile,host}).length)return false;
 const own=enOwn(side),list=own[pile],at=list?.indexOf(card);if(at==null||at<0)return false;
 state.enReserveReact={side,source,card,site:window.site,free,after};
 if(pile!=='hand'){list.splice(at,1);own.hand.push(card);}
 const option=reactDeployOptions(side,window).find(o=>o.card===card&&o.args[1]===-1&&(!host||o.mount?.host===host)&&o.cost<=forceBudget(side));
 if(!option||!initiateReactDeploy(side,...option.args)){
  if(pile!=='hand'){const index=own.hand.indexOf(card);if(index>=0)own.hand.splice(index,1);list.splice(at,0,card);}
  delete state.enReserveReact;return false;
 }
 seShuffle(side);return true;
}
resolveResponsePass=function(frame,...args){
 const reserve=state?.enReserveReact,previousReact=state?.enResolvingReact;
 if(enEnabled()&&frame?.kind==='react')state.enResolvingReact=frame;
 let result;try{result=enReactBase.settle(frame,...args);}finally{if(previousReact)state.enResolvingReact=previousReact;else delete state.enResolvingReact;}
 if(reserve&&frame?.kind==='react'&&frame.card===reserve.card){if(state.enReserveReact===reserve)delete state.enReserveReact;if(reserve.after)seAfterDeployment(reserve.after);}
 return result;
};
settleCancelledResponse=function(game,...args){const frame=PremiereGame.responseWindow(game),reserve=state?.enReserveReact,result=enReactBase.cancel(game,...args);if(reserve&&frame?.cancelled&&frame.kind==='react'&&frame.card===reserve.card){if(state.enReserveReact===reserve)delete state.enReserveReact;if(reserve.after)(state.hothDeferred??=[]).push(reserve.after);}return result;};
reactDeployOptions=function(side,window){
 const options=enReactBase.deploy(side,window);
 if(!enEnabled()||!window||window.cancelled||!['battle','drain'].includes(window.kind)||window.side===side)return options;
 return enReactBlocked(side,null,window.site)?[]:options;
};
reactOptions=function(side,window){
 let options=enReactBase.moves(side,window);
 if(!enEnabled()||!window||window.cancelled||!['battle','drain'].includes(window.kind)||window.side===side)return options;
 const to=window.site,loc=state.locations[to];
 options=options.filter(o=>!enReactBlocked(side,o.from,o.to??to));
 if(enReactBlocked(side,null,to))return [];
 for(const [from,row]of enOwn(side).board.entries())for(const [index,card]of row.entries()){
  if(from===to||reactMovementUsed(card)||!PremiereUnits.active(card)||!enLive(card)||enReactBlocked(side,from,to))continue;
  const sentry=card.id==='Light:902'&&window.kind==='battle'&&enPresent(side,to).some(c=>enEwok(c)&&c.uniquenessLimit===1);
  const native=['Light:2328','Dark:2327','Dark:2496','Dark:2497','Dark:2498','Dark:2501','Dark:2502'].includes(card.id)||card.id==='Dark:2499'&&(/forest/i.test(enTitle(loc))||isSite(loc)&&enOnPlanet(to,'endor'));
  const dyer=card.type==='Character'&&card.cardIcons?.includes('Endor')&&enTrait(card,'trooper')&&enAt(side,to,'Dark:473').length>0;
  const scout=enScout(card)&&enAt(side,to,'Dark:2498').length>0;
  if(!sentry&&!native&&!dyer&&!scout)continue;
  for(const move of travelOptions(card,side,from,to,true)){
   let adjusted=move;
   if(sentry||['Dark:2497','Dark:2502'].includes(card.id))adjusted=V3CostTrace.change(move,0,()=>card,'Eigener Spieltext: React kostenfrei');
   if(card.id==='Dark:2496')adjusted=V3CostTrace.change(move,move.cost+1,()=>card,'Tempest Scout: React kostet 1 zusätzliche Force');
   if(adjusted.cost>forceBudget(side))continue;
   const offer={card,from,to,index,cost:adjusted.cost,costRows:adjusted.costRows,movement:move.kind,label:card.name+' als React bewegen ('+adjusted.cost+' Force)'};
   const old=options.findIndex(o=>o.card===card&&o.from===from&&(o.to??to)===to&&o.movement===move.kind);
   if(old<0)options.push(offer);else options[old]=offer;
  }
 }
 return options;
};
enResponses.push((side,window)=>{
 if(window.kind!=='battle'||window.cancelled||window.side!==side||!enBattleground(window.site)||enReactBlocked(side,null,window.site))return [];
 const previous=state.cloudCityReactDeploy;state.cloudCityReactDeploy=true;
 try{return enOwn(side).hand.filter(c=>c.id==='Dark:2240'&&enLive(c)).flatMap(card=>{
  if(!withinDeploymentLimit(card,side)||boardDeployCost(card,state.locations[window.site],side,true)===null)return [];
  return [enOption(card,'WallenDeploy',[window.site],'Sergeant Wallen: kostenlos zur eigenen Schlacht deployen',()=>{
   const at=enOwn(side).hand.indexOf(card);if(at<0||!withinDeploymentLimit(card,side))return false;
   enOwn(side).hand.splice(at,1);enOwn(side).board[window.site].push(card);(state.deployedThisTurn??=[]).push(card);openDeploymentReaction(side,[card],window.site);return true;
  },{site:window.site,cost:0})];
 });}finally{state.cloudCityReactDeploy=previous;}
});
