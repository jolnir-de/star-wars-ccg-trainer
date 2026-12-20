'use strict';
const seLocationSupportBase={space:isSpaceSystem,crew:crewDeployCost,craft:craftDeployCost,costAllowed:characterLocationAllowed,craftStats:craftStats,positions:locationPositionsForCard,place:placeLocationCard,convert:convertLocation,release:rallyCaptive,shot:weaponShot};
isSpaceSystem=function(card){return seEnabled()&&isSystem(card)&&card.locationTags?.includes('Space')||seLocationSupportBase.space(card);};
const seLocationStarDestroyer=card=>card?.type==='Starship'&&/Star Destroyer/i.test(card.subType??'');
function seGlobalLocation(id,side,condition){return state.locations.flatMap((loc,slot)=>loc?.id===id&&seOwnSiteText(slot,side)&&condition(slot)?[{card:loc,slot}]:[]);}
crewDeployCost=function(card,side,loc,...args){
 let cost=seLocationSupportBase.crew(card,side,loc,...args);if(cost===null||!seEnabled())return cost;const slot=state.locations.indexOf(loc),enemy=PremiereGame.otherSide(side),source=state.locations[slot];
 const add=(n,c,label)=>{cost+=costTerm(n,c,label,slot);};
 if(source?.set==='7'&&seOwnSiteText(slot,side)){
  const ours=sePrintedOwn(slot,side);
  if(source.id==='Dark:456'&&ours&&PremiereUnits.hasSubtype(card,"Alien"))add(-1,source,'Port Town District: Alien deploy −1');
  if(source.id==='Light:559'&&!ours&&card.pilot)add(-2,source,'Coruscant: eigene Piloten deploy −2');
  if(source.id==='Light:2437'&&!ours&&(seTrait(card,'tusken raider')||seName(card,'Womp Rat')))add(-1,source,'Beggar’s Canyon: Womp Rat / Tusken Raider deploy −1');
  if(['Light:2317','Dark:2316'].includes(source.id)&&!ours&&card.pilot)add(1,source,'Spaceport Docking Bay: gegnerische Piloten deploy +1');
  if(source.id==='Dark:571'&&ours&&ccPersona(card,'Emperor'))return costSet(0,source,'Imperial Square: Emperor deployt kostenlos');
 }
 if(isSpyCharacter(card))for(const e of seGlobalLocation('Light:314',side,i=>sePrintedOwn(i,side)&&sePlanet(loc,'bothawui')))add(-1,e.card,'Bothawui: Spy am System oder verwandter Site deploy −1');
 if(PremiereUnits.hasSubtype(card,"Imperial")&&isSite(loc))for(const e of seGlobalLocation('Dark:571',side,i=>sePrintedOwn(i,side)&&seSameSide(side,i,c=>seTrait(c,'moff'))))add(-1,e.card,'Imperial Square mit Moff: Imperials an Sites deploy −1');
 if(PremiereUnits.hasSubtype(card,"Imperial"))for(const e of seGlobalLocation('Light:559',enemy,i=>sePrintedOwn(i,enemy)&&seControl(enemy,i)&&sePresent(enemy,i).some(c=>c.subType==='Rebel'||c.characteristics?.includes('Rebel (starship)'))))add(2,e.card,'Coruscant unter Rebel-Kontrolle: Imperials deploy +2');
 return costFloor(cost);
};
characterLocationAllowed=function(card,loc,...args){
 if(seEnabled()){
  const side=seOwner(card),enemy=PremiereGame.otherSide(side);
  if(card.subType==='Rebel'&&isSite(loc)&&sePlanet(loc,'coruscant')&&seGlobalLocation('Dark:558',enemy,i=>sePrintedOwn(i,enemy)&&seControl(enemy,i)&&sePresent(enemy,i).some(seLocationStarDestroyer)).length)return false;
  if(ccPersona(card,'Emperor')&&sePlanet(loc,'coruscant')&&seGlobalLocation('Dark:571',enemy,i=>!sePrintedOwn(i,enemy)&&seControl(enemy,i)).length)return false;
  if(SpecialEditionRules.generic(loc)&&/desert/i.test(loc.sePrintedName??loc.name)&&(seTrait(card,'jawa')||card.side==='Dark'&&seTrait(card,'tusken raider')))return true;
 }return seLocationSupportBase.costAllowed(card,loc,...args);
};
craftDeployCost=function(card,loc,side,...args){
 const enemy=PremiereGame.otherSide(side),slot=state.locations.indexOf(loc);
 if(seEnabled()&&ccPersona(card,'Executor')&&seGlobalLocation('Dark:965',enemy,i=>!sePrintedOwn(i,enemy)&&seControl(enemy,i)).length)return null;
 let cost=seLocationSupportBase.craft(card,loc,side,...args);if(cost===null||!seEnabled())return cost;
 const add=(n,c,label)=>{cost+=costTerm(n,c,label,slot);};
 if(loc?.set==='7'&&seOwnSiteText(slot,side)){
  const ours=sePrintedOwn(slot,side);
  if(loc.id==='Light:559'&&!ours)add(-2,loc,'Coruscant: eigene Schiffe deploy −2');
  if(loc.id==='Light:2083'&&ours)add(-2,loc,'Rendezvous Point: Schiffe deploy −2');
  if(loc.id==='Dark:965'&&ours&&ccPersona(card,'Executor'))add(-5,loc,'Fondor: Executor deploy −5');
  if(['Light:2317','Dark:2316'].includes(loc.id)&&ours&&PremiereUnits.fighter(card))add(/freighter/i.test(card.subType??'')?-2:-1,loc,'Spaceport Docking Bay: Jäger-Discount');
  if(loc.id==='Light:2437'&&ours&&/T-16/i.test(card.subType??''))return costSet(0,loc,'Beggar’s Canyon: T-16 deployt kostenlos');
  if(loc.id==='Light:2437'&&!ours&&PremiereUnits.bantha(card))add(-1,loc,'Beggar’s Canyon: Bantha deploy −1');
 }
 if(seLocationStarDestroyer(card))for(const e of seGlobalLocation('Dark:1457','Light',i=>!sePrintedOwn(i,'Light')&&seOccupy('Light',i)))add(seControl('Light',e.slot)?3:1,e.card,'Kuat von Light besetzt / kontrolliert: Star Destroyer deploy teurer');
 if(PremiereUnits.tie(card))for(const e of seGlobalLocation('Dark:2731','Light',i=>!sePrintedOwn(i,'Light')&&seOccupy('Light',i)))add(seControl('Light',e.slot)?2:1,e.card,'Wakeelmui von Light besetzt / kontrolliert: TIE deploy teurer');
 if(/Corellian Corvette/i.test(card.subType??''))for(const e of seGlobalLocation('Dark:965',enemy,i=>sePrintedOwn(i,enemy)&&seOccupy(enemy,i)))add(1,e.card,'Fondor besetzt: gegnerische Corellian Corvette deploy +1');
 if(card.characteristics?.includes('Imperial (starship)'))for(const e of seGlobalLocation('Light:559',enemy,i=>sePrintedOwn(i,enemy)&&seControl(enemy,i)&&sePresent(enemy,i).some(c=>c.subType==='Rebel'||c.characteristics?.includes('Rebel (starship)'))))add(2,e.card,'Coruscant unter Rebel-Kontrolle: Imperial-Schiffe deploy +2');
 return costFloor(cost);
};
function seHyperspeedBonus(card,from,to){return seEnabled()&&[from,to].some(slot=>state.locations[slot]?.id==='Light:2083'&&sePrintedOwn(slot,seOwner(card))&&seOwnSiteText(slot,seOwner(card)))?2:0;}
function seNearestExterior(from){
 const order=boardLocationOrder(),at=order.indexOf(from),planet=sitePlanet(state.locations[from]),sites=order.filter(i=>i!==from&&isExteriorPlanetSite(state.locations[i])&&sitePlanet(state.locations[i])===planet),distance=Math.min(...sites.map(i=>Math.abs(order.indexOf(i)-at)));
 return sites.filter(i=>Math.abs(order.indexOf(i)-at)===distance);
}
function seGalleryTargets(side,weapon,from,place){return seEnabled()&&place===from&&/blaster/i.test(weapon.name)&&['Light:462','Dark:461'].includes(state.locations[from]?.id)&&sePrintedOwn(from,side)&&seOwnSiteText(from,side)?seNearestExterior(from):[];}
function seWeaponInRange(weapon,from,to,place){return seGalleryTargets(seOwner(weapon),weapon,from,place).includes(to);}
weaponShot=function(weapon,host,target,defense){const shot=seLocationSupportBase.shot(weapon,host,target,defense);if(shot&&seEnabled()&&seName(weapon,'Turbolaser Battery')&&seHasEffect(seOwner(host),'Dark:2086'))V3Battle.change(shot,'cost',0,seActiveEffects('Dark:2086',seOwner(host))[0].card,'Rendili StarDrive: Turbolaser feuert kostenlos');return shot;};
locationPositionsForCard=function(side,card){
 const options=seLocationSupportBase.positions(side,card);if(!seEnabled())return options;
 return options.filter(position=>{const order=boardLocationOrder().map(i=>state.locations[i]);order.splice(position,0,card);const group=order.filter(c=>sitePlanet(c)==='yavin 4'),hq=group.findIndex(c=>c.id==='Light:2856');if(hq<0)return true;const left=group.slice(0,hq),right=group.slice(hq+1),interior=c=>c.locationTags?.includes('Interior');return group.every((c,i)=>!interior(c)||i===hq||group.slice(Math.min(i,hq)+1,Math.max(i,hq)).every(interior));});
};
placeLocationCard=function(side,card,position){const result=seLocationSupportBase.place(side,card,position);if(result&&seEnabled()&&card.id==='Light:2453'){const amount=state.locations.filter((c,i)=>sePalace(i)&&!seOccupy('Dark',i)).length;if(amount)(state.hothDeferred??=[]).push(()=>dagoLoss('Dark',amount,card.name,()=>{}));}return result;};
rallyCaptive=function(card,slot){const result=seLocationSupportBase.release(card,slot);if(seEnabled()&&state.locations[slot]?.id==='Light:674'&&seOwnSiteText(slot,'Light')&&sePrintedOwn(slot,'Light'))PremiereGame.retrieveForce(state,'Light',ccPersona(card,'Leia')?4:1);return result;};
function seStationarySandwhirl(effect){return seEnabled()&&seName(effect.card,'Sandwhirl')&&['Light:711','Dark:710'].includes(state.locations[effect.site]?.id)&&sitePlanet(state.locations[effect.site])!=='tatooine';}
seTiming.push(event=>event==='battle:start'&&battleSession&&seBattleground(battleSession.site)?PremiereGame.sides.flatMap(side=>seGlobalLocation('Dark:570',side,i=>sePrintedOwn(i,side)&&seSameSide(side,i,c=>seTrait(c,'general'))).map(e=>done=>sePowerOnlyDestiny(side,e.card,done))):[]);
seContinuousProviders.push(()=>{for(const e of seTable().filter(e=>seName(e.card,'Asteroid Sanctuary'))){const system=state.locations[e.site]?.dagobahSystemSlot;if(Number.isInteger(system)&&state.locations[system]?.id==='Light:2115'&&seOwnSiteText(system,'Dark')&&seControl('Dark',system))hothCancelEffect(dagoOriginalEffect(e));}});

function seCasinoWildBlocked(card){if(!seEnabled()||!state.cloudCitySabacc||state.cloudCitySabacc.jpVariant)return false;const side=card.owner??card.side,e=seEntry(state.cloudCitySabacc.players[side]),loc=e&&state.locations[e.slot];return !!loc&&['Light:440','Dark:439'].includes(loc.id)&&!sePrintedOwn(e.slot,side)&&seOwnSiteText(e.slot,side)&&!sePresent(side,e.slot).some(c=>seTrait(c,'gambler'));}

function seHuttProtected(card){const side=card.owner??card.side;return seEnabled()&&card.attachments?.some(c=>seName(c,'Undercover')&&seLive(c))&&seGlobalLocation('Light:314',side,i=>sePrintedOwn(i,side)&&seControl(side,i)).length>0;}

function seSanctuarySuspended(effect){const system=dagoSystemSlot(effect.site);return seEnabled()&&seAll(PremiereGame.otherSide(seOwner(effect.card)),'Dark:1876').some(e=>e.slot===system||dagoSystemSlot(e.slot)===system);}

function seFarmAllows(card,loc,side){return seEnabled()&&state.seFarmDeploy?.side===side&&state.locations.indexOf(loc)===state.seFarmDeploy.site&&['hydroponics station','vaporator'].includes(seTitle(card));}
function seFarmDeployOptions(side,source,site){const before=state.seFarmDeploy;state.seFarmDeploy={side,site};let options;try{options=jpDeployOptions(side,source,'deck',c=>['hydroponics station','vaporator'].includes(seTitle(c)),{site});}finally{state.seFarmDeploy=before;}return options.map(o=>({...o,resolve:s=>{const before=state.seFarmDeploy;state.seFarmDeploy={side,site};try{return o.resolve(s);}finally{state.seFarmDeploy=before;}}}));}
