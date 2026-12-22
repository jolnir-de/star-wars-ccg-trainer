'use strict';
const DS2SpecialsImplemented=new Set();
const ds2Sector=c=>c?.set==='9'&&c.type==='Location'&&c.subType==='Sector';
const ds2Station=c=>/^death star ii(?::|$)/.test(ds2Title(c));
const ds2StationSlot=()=>state.locations.findIndex(c=>c?.id==='Dark:658'&&!c.blownAway);
const ds2SectorRank=c=>({'Dark:660':1,'Dark:659':2,'Dark:662':3})[c?.id]??0;
const ds2StationOrbit=()=>state.mobileSystems?.['Dark:658']?.orbit??-1;
const ds2LocText=(slot,side)=>ds2Enabled()&&state.locations[slot]?.set==='9'?seLocationText(slot,side):'';
const ds2Printed=(slot,side)=>sePrintedSide(slot,side);
const ds2LocBase={positions:locationPositionsForCard,place:placeLocationCard,travel:travelOptions,moved:hothMoved,craft:craftDeployCost,cost:crewDeployCost,drain:forceDrainEffects,generation:forceFromLocations,power:cardPowerModifier,destiny:battleDestinyDrawCount,conditions:PremiereLocations.conditions,actions:legalActions,group:locationGroup,site:sitePlanet,revolution:revolutionOptions};
function ds2DeathStarChoice(side,card){const t=ds2Title(card);if(!/^death star(?: ii)?(?::|$)/.test(t))return true;const choice=t.startsWith('death star ii')?'II':'I';return !state.ds2StationChoice?.[side]||state.ds2StationChoice[side]===choice;}
locationPositionsForCard=function(side,card){
 if(!ds2Enabled())return ds2LocBase.positions(side,card);
 if(!ds2DeathStarChoice(side,card))return [];
 if(card?.id==='Dark:658'&&!state.locations.some(c=>c&&!c.blownAway&&ds2Title(c)==='endor'&&c.subType==='System'))return [];
 if(ds2Sector(card)){
  if(state.locations.some(c=>c?.id===card.id)||!state.locations.some(c=>c?.id===({'Dark:660':'Dark:658','Dark:659':'Dark:660','Dark:662':'Dark:659'})[card.id]&&!c.blownAway))return [];
  const prev=state.locations.findIndex(c=>c?.id===({'Dark:660':'Dark:658','Dark:659':'Dark:660','Dark:662':'Dark:659'})[card.id]);return [boardLocationOrder().indexOf(prev)+1];
 }
 return ds2LocBase.positions(side,card);
};
placeLocationCard=function(side,card,...args){if(ds2Enabled()&&!ds2DeathStarChoice(side,card))return false;const result=ds2LocBase.place(side,card,...args);if(result&&ds2Enabled()){
 if(/^death star(?: ii)?(?::|$)/.test(ds2Title(card)))(state.ds2StationChoice??={})[side]=ds2Station(card)?'II':'I';
 if(card.id==='Dark:658'){const orbit=state.locations.findIndex(c=>c&&ds2Title(c)==='endor'&&c.subType==='System');(state.mobileSystems??={})[card.id]={orbit,parsec:orbit>=0?spaceParsec(state.locations[orbit]):0};}
 if(ds2Sector(card))card.dagobahSystemSlot=ds2StationSlot();
 }return result;};
locationGroup=function(card){return ds2GameEnabled()&&ds2Sector(card)?'death star ii':ds2LocBase.group(card);};
sitePlanet=function(card){return ds2GameEnabled()&&/^home one:/.test(ds2Title(card))?null:ds2LocBase.site(card);};
function ds2Shield(side){return side==='Light'?ds2Effects('Dark:849','Dark')[0]:null;}
const ds2ShieldedSlot=slot=>state.locations[slot]?.id==='Dark:658'||isSite(state.locations[slot])&&sitePlanet(state.locations[slot])==='death star';
function ds2SectorMove(card,side,from,to){
 const a=state.locations[from],b=state.locations[to],as=ds2Sector(a),bs=ds2Sector(b);if(!as&&!bs)return null;
 if(!PremiereUnits.fighter(card)||/squadron/i.test(card.subType??'')||!craftStats(card,from,true).powered||movementPrevented(card))return [];
 if(side==='Dark'&&bs&&!ds2Units().some(e=>e.side==='Light'&&!e.unavailable&&ds2Sector(state.locations[e.slot])&&PremiereUnits.fighter(e.card)))return [];
 const rank=c=>c?.id==='Dark:658'?0:ds2SectorRank(c);if(!(as||a?.id==='Dark:658')||!(bs||b?.id==='Dark:658')||Math.abs(rank(a)-rank(b))!==1)return [];
 const shield=ds2Shield(side)&&ds2ShieldedSlot(to)?ds2Shield(side):null;return [{kind:'Death-Star-II-Sector',cost:1+(shield?3:0),costRows:[V3CostTrace.row(1,null,'Benachbarter Death-Star-II-Sektor'),...(shield?[V3CostTrace.row(3,shield.card,'Endor Shield: Bewegung +3')]:[])]}];
}
travelOptions=function(card,side,from,to,...args){
 if(!ds2Enabled())return ds2LocBase.travel(card,side,from,to,...args);
 const special=ds2SectorMove(card,side,from,to);if(special)return special;
 const a=state.locations[from],b=state.locations[to];let moves=ds2LocBase.travel(card,side,from,to,...args);
 if(card.type==='Starship'&&craftStats(card,from,true).powered&&[from,to].includes(ds2StationSlot())&&[from,to].includes(ds2StationOrbit())&&ds2StationOrbit()>=0&&dagoRelocationAllowed(side,card,from,to,'Death-Star-II-Orbit'))moves.push({kind:'Death-Star-II-Orbit',cost:1});
 if(b?.id==='Light:1153'&&ds2Printed(to,side)==='Dark'&&ds2LocText(to,side)&&ds2Occupy('Light',to))return [];
 return moves.map(m=>{let cost=m.cost,source;
  if(m.kind==='Docking-Bay-Transit'){
   if(a?.id==='Light:1153'&&ds2LocText(from,side)){cost=ds2Printed(from,side)==='Light'?0:7;source=a;}
   if(b?.id==='Light:1153'&&ds2Printed(to,side)==='Dark'&&ds2LocText(to,side)){cost+=9;source=b;}
   if(a?.id==='Dark:661'&&ds2LocText(from,side)&&ds2Printed(from,side)==='Dark'){cost=0;source=a;}
   if([from,to].some(i=>state.locations[i]?.id==='Dark:661'&&ds2Printed(i,side)==='Light'&&ds2LocText(i,side))){cost=8;source=state.locations[[from,to].find(i=>state.locations[i]?.id==='Dark:661')];}
  }
  if(card.type==='Starship'&&[a,b].some(c=>c?.id==='Light:2372')&&[a,b].some(c=>c&&['death star ii','mon calamari'].includes(ds2Title(c))||c&&state.locations.indexOf(c)===ds2StationOrbit())){const i=[from,to].find(i=>state.locations[i]?.id==='Light:2372');if(ds2Printed(i,side)==='Light'&&ds2LocText(i,side)){cost--;source=state.locations[i];}}
  let quote=source?V3CostTrace.change(m,Math.max(0,cost),source,'Death Star II: Standort-Bewegungskosten',to):m;const shield=ds2Shield(side);return shield&&ds2ShieldedSlot(to)?V3CostTrace.change(quote,quote.cost+3,shield.card,'Endor Shield: Bewegung zum geschützten Ziel +3',to):quote;
 });
};
function ds2MovementDestiny(card,side,from,done,escaping=false){
 if(!ds2Sector(state.locations[from])||side==='Dark'&&!escaping){done();return;}
 const source=state.locations[from],threshold=ds2SectorRank(source)===1?1:ds2SectorRank(source)===2?2:0;
 if(!threshold){done();return;}
 const enemy=PremiereGame.otherSide(side),counter=side==='Light'&&ds2Effects('Dark:716','Dark').length?Math.min(9,3*ds2Units().filter(e=>e.slot===from&&!e.unavailable&&PremiereUnits.tie(e.card)&&(e.card.weapons?.length||weaponMounts(e.side).some(m=>m.host===e.card&&mountWeapons(m).length))).length):0;
 drawDestinySeries(side,'movement',1,-counter,draws=>{const total=draws.length?(PremiereBattle.total(draws)??0)+(craftStats(card,ds2Entry(card)?.slot??from).maneuver??0):null;ds2Record(source,card.name+': Bewegungs-Destiny + Manöver = '+total+'; benötigt mindestens '+threshold+'.');if(total===null||total<threshold){const e=ds2Entry(card);if(e)loseTableCard(e.side,e.slot,card);}done();},counter?[V3Battle.row(-counter,ds2Effects('Dark:716','Dark')[0].card,'Desperate Counter: bewaffnete TIEs, höchstens −9')]:[]);
}
hothMoved=function(side,card,from,to,...args){const result=ds2LocBase.moved(side,card,from,to,...args);if(ds2Enabled()&&ds2Sector(state.locations[from]))ds2MovementDestiny(card,side,from,()=>{});return result;};
craftDeployCost=function(card,loc,side,...args){if(ds2Enabled()){
 const slot=state.locations.indexOf(loc);if(ds2Sector(loc)||ds2Shield(side)&&ds2ShieldedSlot(slot))return null;
 if(loc?.id==='Light:1693'&&ds2Printed(slot,side)==='Dark'&&ds2LocText(slot,side)&&/star destroyer/i.test([card.subType,...(card.characteristics??[])].join(' '))&&ds2Occupy('Light',slot)&&ds2At('Light',slot).some(e=>/star cruiser/i.test([e.card.subType,...(e.card.characteristics??[])].join(' '))))return null;
 if(loc?.id==='Dark:1692'&&ds2Printed(slot,side)==='Light'&&ds2LocText(slot,side)&&/star cruiser/i.test([card.subType,...(card.characteristics??[])].join(' '))&&ds2Occupy('Dark',slot)&&ds2At('Dark',slot).some(e=>/star destroyer/i.test([e.card.subType,...(e.card.characteristics??[])].join(' '))))return null;
 }let n=ds2LocBase.craft(card,loc,side,...args);if(n===null||!ds2Enabled())return n;const slot=state.locations.indexOf(loc),printed=ds2Printed(slot,side);if(ds2LocText(slot,side)){
 if(loc.id==='Light:1693'&&printed==='Light'&&/star cruiser/i.test([card.subType,...(card.characteristics??[])].join(' ')))n+=costTerm(-1,loc,'Mon Calamari: Star Cruiser deploy −1',slot);
 if(loc.id==='Light:2372'&&printed==='Dark')n+=costTerm(1,loc,'Sullust: Raumschiff deploy +1',slot);
 if(loc.id==='Dark:661'&&printed==='Dark'&&/\bTIE\b/i.test(card.name))n+=costTerm(-1,loc,'Death Star II Docking Bay: TIE deploy −1',slot);
 }
 for(const [i,c]of state.locations.entries())if(c&&ds2LocText(i,side)){
  if(c.id==='Light:123'&&ds2Printed(i,side)==='Dark'&&/dreadnaught/i.test([card.subType,...(card.characteristics??[])].join(' '))&&ds2Control('Light',i)&&ds2At('Light',i).some(e=>PremiereUnits.fighter(e.card)))n+=costTerm(3,c,'Aquaris: Dreadnaught deploy +3',slot);
  if(c.id==='Light:1154'&&ds2Printed(i,side)==='Light'&&seName(card,'Home One')&&ds2Control(side,i)&&ds2At(side,i).some(e=>e.card.subType==='Rebel'))n+=costTerm(-5,c,'Home One War Room: Home One deploy −5',slot);
  if(c.id==='Dark:1692'&&ds2Printed(i,side)==='Dark'&&slot===i&&/star destroyer/i.test([card.subType,...(card.characteristics??[])].join(' '))&&ds2Occupy('Light',i)&&ds2At('Light',i).some(e=>/star cruiser/i.test([e.card.subType,...(e.card.characteristics??[])].join(' '))))n+=costTerm(2,c,'Mon Calamari: Star Destroyer deploy +2',slot);
 }return costFloor(n);};
crewDeployCost=function(card,side,loc,...args){return ds2Enabled()&&ds2Sector(loc)?null:ds2LocBase.cost(card,side,loc,...args);};
forceDrainEffects=function(side,slot,...args){let p=ds2LocBase.drain(side,slot,...args);if(!p||!ds2Enabled())return p;const c=state.locations[slot];if(ds2Sector(c))return null;let n=0;if(ds2LocText(slot,side)){
 if(c.id==='Dark:658'&&ds2Printed(slot,side)==='Light'&&!ds2Effects('Dark:2510','Dark').length)n=3;
 if(c.id==='Light:1154'&&ds2Printed(slot,side)==='Dark'||c.id==='Dark:1692'&&ds2Printed(slot,side)==='Light')n=-1;
 if(c.id==='Light:1693'&&ds2Printed(slot,side)==='Dark'&&ds2Control(side,slot)&&!ds2At(side,slot).some(e=>/star destroyer/i.test([e.card.subType,...(e.card.characteristics??[])].join(' '))))n=-1;
 }return V3DrainTrace.modify(p,n?[V3DrainTrace.term('modifier',n,c,'Gedruckter Standort-Spieltext',slot)]:[]);};
forceFromLocations=function(side,...args){const p=ds2LocBase.generation(side,...args);if(ds2Enabled())for(const [i,c]of state.locations.entries())if(c?.id==='Light:123'&&ds2Printed(i,side)==='Light'&&ds2LocText(i,side)&&ds2Control(side,i)&&ds2At(side,i).some(e=>PremiereUnits.fighter(e.card)))p.count+=v3GenerationTerm(side,i,3,c);return p;};
cardPowerModifier=function(card,side,slot,...args){let n=ds2LocBase.power(card,side,slot,...args);if(ds2Enabled()&&seName(card,'Home One'))for(const [i,c]of state.locations.entries())if(c?.id==='Light:1154'&&ds2Printed(i,side)==='Light'&&ds2LocText(i,side)&&ds2Control(side,i)&&ds2At(side,i).some(e=>e.card.subType==='Rebel'))n+=combatTerm(3,c,'Home One War Room: Power +3');return n;};
battleDestinyDrawCount=function(side,slot,...args){let n=ds2LocBase.destiny(side,slot,...args);if(!ds2Enabled()||n===null)return n;const c=state.locations[slot];if(c?.id==='Light:1154'&&ds2Printed(slot,side)==='Dark'&&ds2LocText(slot,side)&&(args[1]??battleSession?.initiator)===side)n++;return n;};
revolutionOptions=function(side,index){return ds2LocBase.revolution(side,index).filter(i=>!ds2Enabled()||!ds2Station(state.locations[i])&&!(state.locations[i]?.set==='9'&&/immune to revolution/i.test(state.locations[i].gametext??'')));};
legalActions=function(game,side,...args){return ds2LocBase.actions(game,side,...args).filter(a=>{
 if(!ds2Enabled())return true;const slot=a.site??a.slot??a.to??a.siteIndex??a.targetSlot??(['battle','drain'].includes(a.kind)?a.args?.[0]:undefined),loc=state.locations[slot];
 if(ds2Sector(loc)&&['battle','drain','deploy','deployWithPilot','equip','deployDevice','deployLocationEffect'].includes(a.kind))return false;
 if(ds2Sector(loc)&&a.kind==='hothAction'&&a.args?.[0]==='effect')return false;
 if(['deployLocation','convertLocation'].includes(a.kind)&&!ds2DeathStarChoice(side,a.card))return false;
 if(a.kind==='hothAction'&&a.args?.[0]==='dago:sectorDeploy'&&ds2Sector(a.card))return false;
 return true;
 });};
ds2Providers.push(side=>{
 if(state.activeSide!==side||battleSession)return [];const out=[];
 if(state.phase===2)for(const card of ds2Own(side).hand)if(ds2Sector(card))for(const pos of locationPositionsForCard(side,card))out.push(ds2Option(card,'sectorDeploy',[card.instanceId,pos],card.name+' an Death Star II auslegen',()=>{const own=ds2Own(side),i=own.hand.indexOf(card);if(i<0)return false;own.hand.splice(i,1);return placeLocationCard(side,card,pos);}));
 if(state.phase===1||state.phase===2)for(const [slot,c]of state.locations.entries())if(c&&ds2LocText(slot,side)){
  if(c.id==='Dark:663'&&ds2Printed(slot,side)==='Dark'&&!ds2Used(c,'emperorPower','game')&&ds2Own(side).deck.some(d=>seName(d,"Emperor's Power")))out.push(ds2Option(c,'emperorPower',[],'Throne Room: The Emperor’s Power aus Reserve auf die Hand',()=>{ds2Mark(c,'emperorPower','game');ds2Search(side,c,'deck',d=>seName(d,"Emperor's Power"));return true;}));
  if(c.id==='Dark:662'&&ds2Printed(slot,side)==='Dark'&&state.phase===2)out.push(...jpDeployOptions(side,c,'deck',d=>d.id==='Dark:2510',{site:slot}));
 }return out;
});
ds2Timing.push(event=>{
 if(event!=='phase:start'||state.phase!==4||state.activeSide!=='Dark'||ds2Units().some(e=>e.side==='Light'&&ds2Sector(state.locations[e.slot])&&!e.unavailable))return [];
 return [done=>{const cards=ds2Units().filter(e=>e.side==='Dark'&&ds2Sector(state.locations[e.slot])&&!e.carriers.length);for(const e of cards){const rank=ds2SectorRank(state.locations[e.slot]),to=state.locations.findIndex(c=>rank===1?c?.id==='Dark:658':ds2SectorRank(c)===rank-1);if(to>=0&&detachTableCard(e.side,e.slot,e.card)){ds2Own(e.side).board[to].push(e.card);e.card.ds2RetreatTurn=state.game.timing.turn;(state.movedThisTurn??=[]).push(e.card);ds2Record(e.card,'Pflicht-Rückzug: einen Sektor kostenlos Richtung Death Star II.');}}done();}];
});
for(const id of ['Light:123','Light:1153','Light:1154','Light:1693','Light:2372','Dark:658','Dark:659','Dark:660','Dark:661','Dark:662','Dark:663','Dark:1692'])DS2SpecialsImplemented.add(id);
const ds2LocationAllowed=hothDeploymentAllowed;
hothDeploymentAllowed=function(card,loc,side,...args){if(ds2Enabled()&&(ds2Sector(loc)||ds2Shield(side)&&ds2ShieldedSlot(state.locations.indexOf(loc))))return false;return ds2LocationAllowed(card,loc,side,...args);};
const ds2LocCrew=crewDeployCost;
crewDeployCost=function(card,side,loc,...args){let n=ds2LocCrew(card,side,loc,...args);if(!ds2Enabled()||n===null)return n;for(const e of ds2Effects('Dark:849',side))if(PremiereUnits.hasSubtype(card,"Imperial")&&state.locations[e.site]===loc&&ds2Control(side,e.site)&&ds2Title(state.locations[ds2StationOrbit()])==='endor')n=costFloor(n+costTerm(-1,e.card,'Endor Shield: Imperial am kontrollierten Bunker deploy −1',e.site));return n;};
const ds2MonCalCost=craftDeployCost;
craftDeployCost=function(card,loc,side,...args){let n=ds2MonCalCost(card,loc,side,...args);if(!ds2Enabled()||n===null)return n;for(const [i,c]of state.locations.entries())if(c?.id==='Dark:1692'&&ds2Printed(i,side)==='Light'&&ds2LocText(i,side)&&/star cruiser/i.test([card.subType,...(card.characteristics??[])].join(' '))&&ds2Occupy('Dark',i)&&sePresent('Dark',i).some(s=>/star destroyer/i.test([s.subType,...(s.characteristics??[])].join(' '))))n+=costTerm(2,c,'Mon Calamari: gegnerische Star Cruiser deploy +2',state.locations.indexOf(loc));return n;};
const ds2Suppression=PremiereUnits.textSuppressed;
PremiereUnits.textSuppressed=function(card,...args){if(ds2Enabled()&&seName(card,'Ominous Rumors')&&state.locations.some(c=>c?.id==='Dark:662'&&!c.blownAway&&!c.collapsed&&!ds2Suppression(c)))return true;return ds2Suppression(card,...args);};
ds2ContinuousProviders.push(()=>{
 const core=state.locations.findIndex(c=>c?.id==='Dark:660'&&!c.blownAway&&ds2LocText(state.locations.indexOf(c),'Dark'));
 if(core>=0)for(const e of seTable().slice())if(ds2Owner(e.card)==='Dark'&&e.card.type!=='Objective'&&/occupation/i.test(e.card.name))hothCancelEffect(dagoOriginalEffect(e));
 const home=ds2All().find(e=>seName(e.card,'Home One'));if(home)for(const c of state.locations)if(c&&/^home one:/.test(ds2Title(c)))c.hostInstanceId=home.card.instanceId;
 for(const [side,key]of PremiereGame.sides.map(s=>[s,state.ds2StationChoice?.[s]]))if(!key){const loc=state.locations.find(c=>c&&(c.owner??c.side)===side&&/^death star(?: ii)?(?::|$)/.test(ds2Title(c)));if(loc)(state.ds2StationChoice??={})[side]=ds2Station(loc)?'II':'I';}
 if(state.phase===4&&state.activeSide==='Dark'&&!ds2Units().some(e=>e.side==='Light'&&ds2Sector(state.locations[e.slot])&&!e.unavailable))for(const e of ds2All('Dark').filter(e=>!e.carriers.length&&ds2Sector(state.locations[e.slot])&&e.card.ds2RetreatTurn!==state.game.timing.turn)){
  const rank=ds2SectorRank(state.locations[e.slot]),to=state.locations.findIndex(c=>rank===1?c?.id==='Dark:658':ds2SectorRank(c)===rank-1);if(to>=0&&detachTableCard('Dark',e.slot,e.card)){e.card.ds2RetreatTurn=state.game.timing.turn;ds2Own('Dark').board[to].push(e.card);if(!state.movedThisTurn?.includes(e.card))(state.movedThisTurn??=[]).push(e.card);ds2Record(e.card,'Pflicht-Rückzug: einen Sektor Richtung Death Star II, kostenlos.');}
 }
});
const ds2GallApply=applyWeaponResult;
applyWeaponResult=function(shot,opponent,slot,...args){const result=ds2GallApply(shot,opponent,slot,...args);if(ds2Enabled()&&battleSession&&!shot.permanent&&/blaster|rifle/i.test(shot.weapon?.name??'')){
 const gall=state.locations.findIndex(c=>c?.id==='Dark:1004'&&ds2LocText(state.locations.indexOf(c),'Dark')&&ds2Occupy('Dark',state.locations.indexOf(c)));
 if(gall>=0&&!battleSession.ds2GallUsed&&ds2Entry(shot.target))withShipWeaponResponse({kind:'ds2GallHit',side:'Dark',site:slot,shot,card:state.locations[gall]},()=>{});
 }return result;};
ds2Responses.push((side,w)=>side==='Dark'&&w?.kind==='ds2GallHit'&&battleSession&&!battleSession.ds2GallUsed?[ds2Option(w.card,'gallHit',[],'Gall: '+w.shot.target.name+' sofort verlieren lassen',()=>{battleSession.ds2GallUsed=true;const e=ds2Entry(w.shot.target);if(e)loseTableCard(e.side,e.slot,e.card);return true;})]:[]);
function ds2HavenCanceled(card){if(!ds2Enabled()||!seName(card,'Haven'))return;for(const [i,c]of state.locations.entries())if(c?.id==='Dark:2371'&&ds2LocText(i,'Dark')&&ds2Control('Dark',i))hothForceLoss('Light',8,'Sullust: Haven aufgehoben',()=>{});}
const ds2HavenTable=cancelTableEffect,ds2HavenLocation=cancelLocationEffect;
cancelTableEffect=function(e,...args){const exists=state.tableEffects?.includes(e),result=ds2HavenTable(e,...args);if(exists)ds2HavenCanceled(e.card);return result;};
cancelLocationEffect=function(slot,e,...args){const exists=state.locationEffects[slot]?.includes(e),result=ds2HavenLocation(slot,e,...args);if(exists)ds2HavenCanceled(e.card);return result;};
DS2SpecialsImplemented.add('Dark:1004');DS2SpecialsImplemented.add('Dark:2371');

ds2Providers.push(side=>{const x=battleSession;if(!x||!ds2Epic?.()||![ds2StationSlot(),ds2StationOrbit()].includes(x.site)||x.ds2CapacitorsSides?.includes(side)||x[side==='Light'?'lightCard':'darkCard']!==null)return [];const slot=state.locations.findIndex((c,i)=>c?.id==='Dark:659'&&ds2LocText(i,side)&&ds2Printed(i,side)==='Dark');return slot<0?[]:[ds2Option(state.locations[slot],'capacitorsDestiny',[],'Capacitors: eine Battle Destiny hinzufügen',()=>{(x.ds2CapacitorsSides??=[]).push(side);scheduleBattleDestiny(side,'battle',1);return true;})];});
const ds2TallonActions=legalActions;
legalActions=function(game,side,...args){return ds2TallonActions(game,side,...args).filter(a=>!ds2Enabled()||!seName(a.card,'Tallon Roll')||!state.locations.some((c,i)=>c?.id==='Dark:660'&&ds2LocText(i,side)&&ds2Printed(i,side)==='Dark')||!ds2Station(state.locations[a.site??PremiereGame.responseWindow(state.game)?.site]));};

DS2SpecialsImplemented.add('Dark:716');DS2SpecialsImplemented.add('Dark:849');

const ds2HomeMovementAllowed=hothMovementAllowed;
hothMovementAllowed=function(side,card,from,to,...args){if(ds2Enabled()&&state.locations[to]?.id==='Light:1153'&&ds2Printed(to,side)==='Dark'&&ds2LocText(to,side)&&ds2Occupy('Light',to))return false;return ds2HomeMovementAllowed(side,card,from,to,...args);};

const ds2MasterForceGeneration=forceFromLocations;
forceFromLocations=function(side,...args){const result=ds2MasterForceGeneration(side,...args);if(ds2Enabled()&&side==='Dark')result.count+=ds2Units().filter(e=>e.side===side&&!e.unavailable&&e.card.id==='Dark:832'&&PremiereUnits.active(e.card)).length;return result;};

ds2ContinuousProviders.push(()=>{const executor=ds2All().find(e=>ccPersona(e.card,'Executor'));if(executor)for(const loc of state.locations)if(loc&&/^executor:/.test(ds2Title(loc)))loc.hostInstanceId=executor.card.instanceId;});
