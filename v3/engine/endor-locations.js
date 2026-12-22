'use strict';
// Printed sides are resolved through the common location layer (including Revolution).
const enLocBase={positions:locationPositionsForCard,initial:initialLocationOrder,travel:travelOptions,ground:groundReach,craft:craftDeployCost,cost:crewDeployCost,weapon:weaponDeployCost,power:cardPowerModifier,forfeit:cardForfeitValueAt,generation:forceFromLocations,conditions:PremiereLocations.conditions,drain:forceDrainEffects,destiny:battleDestinyDrawCount,fleet:fleetPowerAtSite};
const enLocationIds=['Light:389','Light:843','Light:852','Light:854','Light:855','Light:858','Light:860','Light:863','Light:864','Light:866','Light:867','Dark:383','Dark:842','Dark:850','Dark:851','Dark:853','Dark:856','Dark:857','Dark:859','Dark:861','Dark:862','Dark:865'];
const enLocText=(slot,side)=>enEnabled()&&state.locations[slot]?.set==='8'?seLocationText(slot,side):'';
const enPrinted=(slot,side)=>sePrintedSide(slot,side);
const enEwok=c=>seTrait(c,'ewok'),enYuzzum=c=>seTrait(c,'yuzzum'),enScout=c=>seTrait(c,'scout'),enBiker=c=>seTrait(c,'biker scout');
const enRebelScout=c=>c.subType==='Rebel'&&enScout(c);
const enEndor=c=>sePlanet(c,'endor');
const enEndorUnits=(predicate)=>seUnits().filter(e=>!e.unavailable&&seOnPlanet(e.slot,'endor')&&predicate(e.card));
function enSiteRank(c){const t=seTitle(c);return isSystem(c)?5:t==='endor: bunker'?0:t.startsWith('endor: landing platform')?1:t==='endor: ewok village'?3:t==="endor: chief chirpa's hut"?4:2;}
initialLocationOrder=function(locations){const order=enLocBase.initial(locations);if(!enGameEnabled())return order;const slots=order.filter(i=>enEndor(locations[i])).sort((a,b)=>enSiteRank(locations[a])-enSiteRank(locations[b]));let n=0;return order.map(i=>slots.includes(i)?slots[n++]:i);};
locationPositionsForCard=function(side,card){
 if(!enEnabled()||!enEndor(card))return enLocBase.positions(side,card);
 if(card.side!==side||state.locations.some(c=>c&&seTitle(c)===seTitle(card))&&card.uniquenessLimit!==3||state.locations.filter(c=>c&&seTitle(c)===seTitle(card)).length>=(card.uniquenessLimit??1))return [];
 if(state.locations.some(c=>isSystem(c)&&enEndor(c)&&c.blownAway))return [];
 const order=boardLocationOrder(),group=order.filter(i=>enEndor(state.locations[i])),start=group.length?order.indexOf(group[0]):order.length,end=group.length?order.indexOf(group.at(-1))+1:start,rank=enSiteRank(card),out=[];
 for(let i=start;i<=end;i++)if((i===start||enSiteRank(state.locations[order[i-1]])<=rank)&&(i===end||rank<=enSiteRank(state.locations[order[i]])))out.push(i);return out;
};
function enCraftAllowed(card,slot){const text=enLocText(slot,seOwner(card));if(!text||!['Starship','Vehicle'].includes(card.type))return true;if(/No starships or vehicles here\./i.test(text))return false;if(/No starships or vehicles here except/i.test(text))return card.type==='Vehicle'&&(/speeder bike|AT-ST|ewok glider/i.test(card.name+' '+card.subType)||card.subType==='Creature');return true;}
craftDeployCost=function(card,loc,side,...args){if(enEnabled()&&!enCraftAllowed(card,state.locations.indexOf(loc)))return null;let n=enLocBase.craft(card,loc,side,...args);if(n!==null&&enEnabled()&&card.type==='Starship'&&loc?.id==='Dark:842'&&enPrinted(state.locations.indexOf(loc),side)==='Light'&&enLocText(state.locations.indexOf(loc),side))n+=costTerm(1,loc,'Endor: Starship deploy +1');return n;};
crewDeployCost=function(card,side,loc,...args){let n=enLocBase.cost(card,side,loc,...args);if(!enEnabled()||n===null)return n;const slot=state.locations.indexOf(loc),t=enLocText(slot,side),printed=enPrinted(slot,side);if(t){
 if(loc.id==='Light:855'&&printed==='Light'&&enEwok(card)){if(ccPersona(card,'Chief Chirpa'))return costSet(0,loc,'Chief Chirpa deployt kostenlos');n+=costTerm(-1,loc,'Chief Chirpa’s Hut: Ewok deploy −1',slot);}
 if(loc.id==='Dark:850'&&printed==='Dark'&&PremiereUnits.hasSubtype(card,"Alien"))n+=costTerm(enYuzzum(card)?-2:-1,loc,'Ancient Forest: Alien / Yuzzum deploy',slot);
 if(loc.id==='Dark:856'&&printed==='Light'&&enEwok(card))n+=costTerm(1,loc,'Dark Forest: Ewok deploy +1',slot);
 if(loc.id==='Light:867'&&printed==='Light'&&(card.subType==='Droid'||card.subType==='Rebel'&&card.set==='8'))n+=costTerm(-1,loc,'Rebel Landing Site: Droid / Endor Rebel deploy −1',slot);
 }
 if(sePlanet(loc,'chandrila')&&ccPersona(card,'Mon Mothma'))for(const [i,c]of state.locations.entries())if(c?.id==='Light:389'&&enPrinted(i,side)==='Light'&&enLocText(i,side))n+=costTerm(-2,c,'Chandrila: Mon Mothma deploy −2',slot);
 return costFloor(n);
};
weaponDeployCost=function(weapon,host,...args){let n=enLocBase.weapon(weapon,host,...args);const e=seEntry(host);if(n!==null&&enEnabled()&&e&&state.locations[e.slot]?.id==='Light:860'&&enPrinted(e.slot,e.side)==='Light'&&enLocText(e.slot,e.side)&&/ewok/i.test(weapon.name+' '+(weapon.characteristics??[]).join(' ')))n=costFloor(n+costTerm(-1,state.locations[e.slot],'Ewok Village: Ewok weapon deploy −1',e.slot));return n;};
groundReach=function(card,from,to,range){if(enEnabled()&&card.type==='Character'&&['Light:863','Dark:862'].includes(state.locations[from]?.id)&&enLocText(from,seOwner(card))&&!enScout(card)&&!(enPrinted(from,seOwner(card))==='Light'?enEwok(card):enYuzzum(card)))range--;return enLocBase.ground(card,from,to,range);};
travelOptions=function(card,side,from,to,...args){
 let moves=enLocBase.travel(card,side,from,to,...args);if(!enEnabled())return moves;
 const a=state.locations[from],b=state.locations[to],ta=enLocText(from,side),tb=enLocText(to,side);
 if(!enCraftAllowed(card,to)||b?.id==='Dark:853'&&tb&&enPrinted(to,side)==='Light'&&seTitle(a)!=='endor: back door')return [];
 const react=!!args[0],normal=!react&&state.activeSide===side&&state.phase===4;
 const back=seTitle(a)==='endor: back door'?from:seTitle(b)==='endor: back door'?to:-1;
 if(normal&&back>=0&&seTitle(state.locations[back===from?to:from])==='endor: bunker'&&enLocText(back,side)&&(!/If you control/i.test(enLocText(back,side))||seControl(side,back))&&['Character','Vehicle'].includes(card.type)&&!movementPrevented(card))moves.push({kind:'Endor-Back-Door',cost:card.type==='Vehicle'?PremiereUnits.landspeedCost(card):1});
 const trail=state.locations.findIndex((c,i)=>c?.id==='Light:864'&&enPrinted(i,side)==='Light'&&enLocText(i,side));
 if(normal&&enScout(card)&&trail>=0&&(from===trail&&isExteriorPlanetSite(b)&&enEndor(b)||to===trail&&isExteriorPlanetSite(a)&&enEndor(a))&&!movementPrevented(card))moves.push({kind:'Hidden-Forest-Trail',cost:1});
 return moves.map(m=>{let cost=m.cost,source;
 if(card.type==='Starship'&&b?.id==='Light:843'&&tb&&enPrinted(to,side)==='Light'&&(['sullust','rendezvous point'].includes(seTitle(a))||seEffects('Light:1112',side).some(e=>e.site===from))){cost--;source=b;}
 if(card.type==='Starship'&&b?.id==='Dark:842'&&tb&&enPrinted(to,side)==='Light'){cost++;source=b;}
 if(m.kind==='Landen'&&b?.id==='Light:867'&&tb&&enPrinted(to,side)==='Light'){cost=0;source=b;}
 if(m.kind==='Docking-Bay-Transit'&&b?.id==='Dark:865'&&tb&&enPrinted(to,side)==='Light'){cost+=9;source=b;}
 return source?V3CostTrace.change(m,Math.max(0,cost),source,'Endor: Bewegung laut Standort-Spieltext',to):m;
 });
};
PremiereLocations.conditions=function(game,slot,side){const c=enLocBase.conditions(game,slot,side),loc=state?.locations[slot];if(game!==state||!enEnabled()||!['Light:866','Dark:865'].includes(loc?.id)||!enLocText(slot,side))return c;return {...c,dockingBay:true,transitCost:enPrinted(slot,side)==='Dark'?(sePresent(side,slot).some(c=>PremiereUnits.hasSubtype(c,"Imperial"))?0:1):loc.id==='Dark:865'?7:2};};
cardPowerModifier=function(card,side,slot,...args){let n=enLocBase.power(card,side,slot,...args);if(!enEnabled())return n;const c=state.locations[slot];if(enLocText(slot,side)&&(c.id==='Dark:861'&&card.type==='Vehicle'||c.id==='Dark:856'&&enPrinted(slot,side)==='Dark'&&enYuzzum(card)))n+=combatTerm(1,c,'Endor: Power +1');return n;};
cardForfeitValueAt=function(card,side,slot,...args){let n=enLocBase.forfeit(card,side,slot,...args);if(!enEnabled()||n===null)return n;for(const [i,c]of state.locations.entries()){
 if(c?.id==='Light:855'&&enLocText(i,PremiereGame.otherSide(side))&&enPrinted(i,PremiereGame.otherSide(side))==='Dark'&&seControl(PremiereGame.otherSide(side),i)&&enEwok(card)&&isSite(state.locations[slot])&&enEndor(state.locations[slot]))n+=V3Forfeit.add(-1,c,'Chief Chirpa’s Hut: Ewok Forfeit −1');
 if(c?.id==='Dark:383'&&enLocText(i,side)&&enPrinted(i,side)==='Light'&&!seOccupy(side,i)&&seTrait(card,'trooper'))n+=V3Forfeit.add(-1,c,'Carida unbesetzt: Trooper Forfeit −1');
 }return Math.max(0,n);};
forceFromLocations=function(side,...args){const result=enLocBase.generation(side,...args);if(enEnabled())for(const [i,c]of state.locations.entries())if(c?.id==='Light:389'&&enLocText(i,side)&&enPrinted(i,side)==='Light'&&sePresent(side,i).some(PremiereUnits.capital)&&seOccupy(side,i))result.count+=v3GenerationTerm(side,i,2,c);return result;};
forceDrainEffects=function(side,slot,...args){let p=enLocBase.drain(side,slot,...args);if(!p||!enEnabled())return p;const c=state.locations[slot],t=enLocText(slot,side),printed=enPrinted(slot,side),present=sePresent(side,slot);if(!t)return p;let n=0;
 if(c.id==='Light:843')n=printed==='Light'||!enEndorUnits(c=>PremiereUnits.hasSubtype(c,"Imperial")).some(e=>e.side===side)?-1:0;
 if(c.id==='Dark:842'&&printed==='Light'&&!enEndorUnits(enEwok).some(e=>e.side===side))n=-1;
 if(c.id==='Dark:383'&&printed==='Light')n=-1;
 if(c.id==='Light:854'&&printed==='Light'||c.id==='Dark:861'&&printed==='Dark')n=1;
 if(c.id==='Light:389'&&printed==='Dark'){const caps=present.filter(PremiereUnits.capital);n=caps.filter(c=>/star destroyer/i.test(c.subType)).length>=2?1:caps.length===0?-1:0;}
 if(['Light:860','Dark:859'].includes(c.id)&&printed==='Dark'&&!enEndorUnits(enEwok).length)n=1;
 if(c.id==='Dark:859'&&printed==='Light'&&present.some(enEwok)||c.id==='Dark:856'&&present.some(c=>printed==='Dark'?PremiereUnits.hasSubtype(c,"Imperial"):enEwok(c))||c.id==='Dark:850'&&printed==='Dark'&&present.some(enYuzzum))n=1;
 return V3DrainTrace.modify(p,n?[V3DrainTrace.term('modifier',n,c,'Endor: gedruckter Force-Drain-Spieltext',slot)]:[]);
};
battleDestinyDrawCount=function(side,slot,...args){let n=enLocBase.destiny(side,slot,...args);if(enEnabled()&&n!==null&&state.locations[slot]?.id==='Light:854'&&enPrinted(slot,side)==='Light'&&enLocText(slot,side)&&(args[1]??battleSession?.initiator)===side)n++;return n;};
fleetPowerAtSite=function(side,slot,...args){let n=enLocBase.fleet(side,slot,...args);if(enEnabled()&&isSite(state.locations[slot])&&enEndor(state.locations[slot]))for(const [i,c]of state.locations.entries())if(c?.id==='Dark:842'&&enPrinted(i,side)==='Dark'&&enLocText(i,side)&&seControl(side,i))n+=combatTerm(sePresent(side,i).filter(c=>c.type==='Starship').length,c,'Endor: Flottenunterstützung je Starship','teamPower',i);return n;};
function enShieldSuspended(){return enEnabled()&&state.locations.some((c,i)=>c?.id==='Dark:853'&&PremiereGame.sides.some(side=>enPrinted(i,side)==='Light'&&enLocText(i,side)&&seControl(side,i)));}
enProviders.push(side=>{
 if(state.activeSide!==side||battleSession)return [];const out=[];
 for(const [slot,c]of state.locations.entries())if(c&&enLocText(slot,side)){
  const shieldKey={id:'endor:bunker',owner:side};
  if(['Light:854','Dark:853'].includes(c.id)&&enPrinted(slot,side)==='Dark'&&state.phase===2&&!enUsed(shieldKey,'shield','game'))out.push(...jpDeployOptions(side,c,'deck',d=>seName(d,'Endor Shield')).map(o=>({...o,resolve:s=>{const r=o.resolve(s);if(r)enMark(shieldKey,'shield','game');return r;}})));
  if(c.id==='Dark:383'&&enPrinted(slot,side)==='Dark'&&state.phase===1&&seOccupy(side,slot)&&!enUsed(c,'trooper')&&seOwn(side).lost.some(d=>seTrait(d,'trooper')))out.push(enOption(c,'trooper',[],'Carida: 1 Force verlieren, Trooper auf die Hand',()=>{enMark(c,'trooper');hothForceLoss(side,1,'Carida',()=>enSearch(side,c,'lost',d=>seTrait(d,'trooper')));return true;}));
 }return out;
});
const EndorLocationsImplemented=new Set(enLocationIds);
const enLocDevicePrice=deviceDeploymentPrice;
deviceDeploymentPrice=function(side,device,mount,...args){let quote=enLocDevicePrice(side,device,mount,...args);if(enEnabled()&&state.locations[mount.slot]?.id==='Light:860'&&enPrinted(mount.slot,side)==='Light'&&enLocText(mount.slot,side)&&/ewok/i.test(device.name+' '+(device.characteristics??[]).join(' ')))quote={...quote,cost:costFloor(quote.cost+costTerm(-1,state.locations[mount.slot],'Ewok Village: Ewok device deploy −1',mount.slot))};return quote;};
