'use strict';
const seLayoutBase={planet:sitePlanet,region:PremiereLocations.region,positions:locationPositionsForCard,conversion:conversionTarget,convert:convertLocation,initial:initialLocationOrder,group:locationGroup};
locationGroup=function(card){return seGameEnabled()&&isSite(card)&&/^executor:/.test(seTitle(card))&&!card.hostInstanceId?'executor':seLayoutBase.group(card);};
sitePlanet=function(card){return seGameEnabled()&&card?.sePlanet?card.sePlanet:seLayoutBase.planet(card);};
PremiereLocations.region=function(card){return seGameEnabled()&&card?.sePlanet?card.sePlanet:seLayoutBase.region(card);};
function seGenericPlanets(card){
 const planets=new Set();for(const loc of state.locations.filter(Boolean)){if(loc.blownAway||loc.collapsed||loc.hostInstanceId)continue;if(isPlanetSystem(loc)&&!loc.locationTags?.includes('Mobile'))planets.add(locationTitle(loc));else if(isSite(loc)&&!SpecialEditionRules.generic(loc)&&sitePlanet(loc))planets.add(sitePlanet(loc));}
 const denied=(card.gametext??'').match(/may not (?:be deployed|deploy) to ([^.]+)/i)?.[1]?.toLowerCase()??'';
 return [...planets].filter(p=>!['ahch-to','bespin','hoth'].includes(p)&&!new RegExp('(?:^|,| or | and )\\s*'+p.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?:,| or | and |$)').test(denied));
}
function seNamedGeneric(card,planet){return {...card,sePlanet:planet,sePrintedName:card.sePrintedName??card.name,name:planet.replace(/\b\w/g,c=>c.toUpperCase())+': '+(card.sePrintedName??card.name).replace(/^(?:<>|◊)+\s*/, '')};}
function seSpaceportOrder(order,insert,position){const out=order.map(i=>state.locations[i]);out.splice(position,0,insert);const group=out.filter(c=>sitePlanet(c)===sitePlanet(insert)),ports=group.map((c,i)=>SpecialEditionRules.spaceport(c)?i:-1).filter(i=>i>=0);return ports.length<2||ports.at(-1)-ports[0]+1===ports.length;}
locationPositionsForCard=function(side,card){
 if(!seEnabled()||!card)return seLayoutBase.positions(side,card);
 if(SpecialEditionRules.generic(card)&&!card.sePlanet)return [];
 if(SpecialEditionRules.generic(card)){
  if(!seGenericPlanets(card).includes(card.sePlanet))return [];
  const count=state.locations.filter(c=>c&&sitePlanet(c)===card.sePlanet&&seTitle(c)===seTitle(card)).length;
  if(count>=(card.genericLimit??1))return [];
 }
 const options=seLayoutBase.positions(side,card);
 return options.filter(position=>seSpaceportOrder(boardLocationOrder(),card,position));
};
function seGenericDeployOptions(side,card,index,pile='hand'){
 if(!SpecialEditionRules.generic(card)||card.side!==side)return [];
 const token=pile==='deck'?card.instanceId:index,options=[];for(const planet of seGenericPlanets(card)){
  const preview=seNamedGeneric(card,planet);
  for(const position of locationPositionsForCard(side,preview))options.push(seOption(card,'genericDeploy',[pile,token,planet,position],planet+' · '+card.name+' auslegen',()=>{
   const own=seOwn(side),list=own[pile],actual=pile==='deck'?list.find(c=>c.instanceId===token):list[index];if(actual!==card)return false;
   Object.assign(card,preview);list.splice(list.indexOf(card),1);placeLocationCard(side,card,position);if(pile==='deck')seShuffle(side);return true;
  },{site:state.locations.length,planet,seValue:1.8}));
 }
 return options;
}
seProviders.push(side=>state.activeSide===side&&state.phase===2?seOwn(side).hand.flatMap((card,i)=>seGenericDeployOptions(side,card,i)):[]);
conversionTarget=function(side,index){
 const card=state&&seOwn(side).hand[index];if(!seEnabled()||!SpecialEditionRules.generic(card))return seLayoutBase.conversion(side,index);
 if(state.phase!==2||state.activeSide!==side)return -1;
 return state.locations.findIndex(old=>old&&old.side!==side&&SpecialEditionRules.generic(old)&&seTitle(old)===seTitle(card)&&seGenericPlanets(card).includes(sitePlanet(old))&&!old.cannotConvert);
};
convertLocation=function(side,index,slot){
 const card=state&&seOwn(side).hand[index];if(!seEnabled()||!SpecialEditionRules.generic(card))return seLayoutBase.convert(side,index,slot);
 if(conversionTarget(side,index)!==slot)return false;
 Object.assign(card,seNamedGeneric(card,sitePlanet(state.locations[slot])));
 // The older generic conversion guard is intentionally bypassed only after
 // checking the actual corresponding generic site and its assigned planet.
 const old=state.locations[slot];seOwn(side).hand.splice(index,1);(state.convertedLocations??={})[slot]??=[];state.convertedLocations[slot].push(old);state.locations[slot]=card;const records=state.dagobahLocationsDeployed??={},record=records[side];records[side]={turn:state.game.timing.turn,count:(record?.turn===state.game.timing.turn?record.count:0)+1};queueRuleResponse({kind:'hothLocationDeployed',side,card,site:slot});log(side+' konvertiert '+card.name+'.');return true;
};
