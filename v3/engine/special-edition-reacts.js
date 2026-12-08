'use strict';
const seReactBase={native:ccNativeReact,deploy:reactDeployOptions,moves:reactOptions,initiate:initiateReactDeploy,cost:crewDeployCost,board:boardDeployCost,travel:travelOptions,shot:weaponShot};
const seCloudVehicle=card=>['Light:1900','Dark:1899','Dark:479'].includes(card?.id);
function seReactBlocked(side,from,to){
 const enemy=PremiereGame.otherSide(side);
 for(const slot of [from,to].filter(Number.isInteger)){
  const c=state.locations[slot];if(['Light:2391','Dark:2390'].includes(c?.id)&&seOwnSiteText(slot,side)&&!sePrintedOwn(slot,side))return true;
  if(seAll(enemy,'Dark:1252').some(e=>e.slot===slot&&PremiereLocations.present(state,e.card,slot))&&sePresent(enemy,slot).some(c=>seTrait(c,'trooper')))return true;
 }return false;
}
ccNativeReact=function(card,side,site){
 if(seEnabled()){
  if(['Light:1900','Dark:1899','Light:2332','Dark:2599'].includes(card.id))return true;
  if(card.id==='Dark:479')return seOnCloud(site);
  if(card.id==='Dark:286')return isSite(state.locations[site])&&PremiereGame.sides.some(s=>sePresent(s,site).some(c=>seTrait(c,'gangster')||seTrait(c,'smuggler')));
  if(card.id==='Dark:770')return sePresent(side,site).some(c=>ccPersona(c,'Dr. Evazan'));
  if(card.id==='Dark:1923')return sePresent(side,site).some(c=>ccPersona(c,'Ponda Baba'));
  if(card.id==='Dark:2644')return sePresent(side,site).some(c=>c.id==='Dark:1365');
 }
 return seReactBase.native(card,side,site);
};
crewDeployCost=function(card,side,loc,...args){
 let cost=seReactBase.cost(card,side,loc,...args);
 if(seEnabled()&&state.cloudCityReactDeploy&&card.id==='Dark:286')cost=costFloor(cost+costTerm(-1,card,'Boba Fett deployt als React für −1 Force'));
 return cost;
};
boardDeployCost=function(card,loc,side,...args){
 if(seEnabled()&&seCloudVehicle(card)&&CloudCityRules.cloud(loc))return seReactBase.board({...card,subType:'Combat: Cloud Car'},loc,side,...args);
 return seReactBase.board(card,loc,side,...args);
};
travelOptions=function(card,side,from,to,...args){
 if(seEnabled()&&seCloudVehicle(card)&&(seOnCloud(from)||seOnCloud(to)))return seReactBase.travel({...card,subType:'Combat: Cloud Car'},side,from,to,...args);
 return seReactBase.travel(card,side,from,to,...args);
};
weaponShot=function(weapon,host,target,defense){
 if(seEnabled()&&seCloudVehicle(target)&&seOnCloud(seEntry(target)?.slot)){
  const result=seReactBase.shot(weapon,host,{...target,type:'Starship',subType:'Starfighter: Cloud Car'},defense);
  if(result)result.target=target;return result;
 }return seReactBase.shot(weapon,host,target,defense);
};
reactDeployOptions=function(side,window){
 let options=seReactBase.deploy(side,window);if(!seEnabled()||!window||window.cancelled||!['battle','drain'].includes(window.kind)||window.side===side)return options;
 if(seReactBlocked(side,null,window.site))return [];
 options=options.filter(o=>{
  if(seReactBase.native(o.card,side,window.site))return true;
  if(o.card.id==='Dark:770')return ccPersona(o.mount?.host,'Dr. Evazan');
  if(o.card.id==='Dark:1923')return ccPersona(o.mount?.host,'Ponda Baba');
  if(o.card.id==='Dark:2644')return o.mount?.host?.id==='Dark:1365';
  return true;
 });
 if(window.kind==='drain'&&(window.seIm4ReactCount??0)<4&&seAll(side,'Dark:1252').some(e=>e.slot===window.site||adjacentSites(e.slot,window.site))){
  const previous=state.cloudCityReactDeploy;state.cloudCityReactDeploy=true;
  try{seOwn(side).hand.forEach((card,index)=>{if(card.type!=='Character'||!seTrait(card,'trooper')||state.cancelledReactTitles?.includes(locationTitle(card))||!withinDeploymentLimit(card,side))return;
   const cost=boardDeployCost(card,state.locations[window.site],side);
   if(cost!==null&&cost<=forceBudget(side)&&!options.some(o=>o.card===card))options.push({card,index,site:window.site,cost,args:[index,-1],seIm4:true,label:card.name+' · IM4 Deploy-React ('+cost+' Force; '+(4-(window.seIm4ReactCount??0))+' übrig)'});
  });}finally{state.cloudCityReactDeploy=previous;}
 }
 return options;
};
initiateReactDeploy=function(side,...args){
 const window=PremiereGame.responseWindow(state.game),option=seEnabled()&&reactDeployOptions(side,window).find(o=>JSON.stringify(o.args)===JSON.stringify(args)),result=seReactBase.initiate(side,...args);
 if(result&&option?.seIm4)window.seIm4ReactCount=(window.seIm4ReactCount??0)+1;
 return result;
};
reactOptions=function(side,window){
 let options=seReactBase.moves(side,window);if(!seEnabled()||!window||window.cancelled||!['battle','drain'].includes(window.kind)||window.side===side)return options;
 options=options.filter(o=>!seReactBlocked(side,o.from,o.to??window.site));
 const target=window.site,loc=state.locations[target],beacon=seUnits().some(e=>e.card.id==='Dark:1155'&&seOwner(e.card)===side&&seLive(e.card)&&e.slot===target),comlinks=seAll(side,'Light:2832');
 for(const [from,row]of seOwn(side).board.entries())for(const [index,card]of row.entries()){
  if(from===target||reactMovementUsed(card)||!PremiereUnits.active(card)||seReactBlocked(side,from,target))continue;
  const native=['Light:1900','Dark:1899'].includes(card.id)||card.id==='Light:2122'&&sitePlanet(loc)==='hoth'||card.id==='Light:2168'&&seDesert(target);
  const wrist=['Character','Vehicle'].includes(card.type)&&comlinks.some(e=>isSite(state.locations[e.slot])&&sitePlanet(state.locations[from])===sitePlanet(state.locations[e.slot])&&(e.slot===target||adjacentSites(e.slot,target)));
  if(!native&&!wrist&&!(beacon&&card.type==='Starship'))continue;
  for(const move of travelOptions(card,side,from,target,true))if(move.cost<=forceBudget(side)&&!options.some(o=>o.card===card&&o.from===from&&(o.to??target)===target&&o.movement===move.kind))options.push({card,from,to:target,index,cost:move.cost,costRows:move.costRows,movement:move.kind,label:card.name+' als React bewegen ('+move.cost+' Force)'});
 }
 return options;
};
