'use strict';
const seLocationBase={text:seLocationText,drain:forceDrainEffects,power:cardPowerModifier,forfeit:cardForfeitValueAt,immunity:battleImmunity,generation:forceFromLocations,conditions:PremiereLocations.conditions,cost:crewDeployCost,craftCost:craftDeployCost,travel:travelOptions,battleCost:battleInitiationCost,attrition:battleAttritionAgainst,draw:drawDestinySeries,convert:conversionTarget};
function seLocationActor(slot,printed){return PremiereGame.sides.find(side=>sePrintedSide(slot,side)===printed);}
function seLocationOwner(slot){return seLocationActor(slot,state.locations[slot]?.side);}
seLocationText=function(slot,side){
 const own=seLocationBase.text(slot,side),enemy=PremiereGame.otherSide(side),other=seLocationBase.text(slot,enemy);
 if(/if you control, opponent's .*game text(?: here)? is canceled/i.test(other)&&seControl(enemy,slot)||/if you occupy, opponent's .*game text(?: here)? is canceled/i.test(other)&&seOccupy(enemy,slot))return '';
 return own;
};
function sePrintedOwn(slot,side){return seLocationOwner(slot)===side;}
function seOwnSiteText(slot,side){return state.locations[slot]?.set==='7'&&!!seLocationText(slot,side);}
const seStaticDrain={
 'Light:559':{own:1},'Light:674':{own:1},'Light:462':{other:-1},'Light:1400':{other:-1},'Light:2115':{other:-1},
 'Dark:451':{other:1},'Dark:456':{own:1,other:1},'Dark:460':{other:-1},'Dark:461':{other:-1},'Dark:558':{other:-1},'Dark:571':{other:1},'Dark:965':{other:-1},'Dark:1399':{other:-1},'Dark:2085':{other:-1}
};
forceDrainEffects=function(side,slot,...args){
 let plan=seLocationBase.drain(side,slot,...args);if(!plan||!seEnabled())return plan;
 const loc=state.locations[slot],enemy=PremiereGame.otherSide(side),own=sePrintedOwn(slot,side),text=seLocationText(slot,side),id=loc.id,rows=[],present=sePresent(side,slot);
 const add=(value,label)=>{if(value)rows.push(V3DrainTrace.term('modifier',value,loc,label,slot));};
 if(loc.set==='7'&&text){
  if(id==='Light:2083'||id==='Dark:596')return null;
  add(seStaticDrain[id]?.[own?'own':'other']??0,'Gedruckter Standort-Spieltext');
  if(id==='Light:314'&&!own)add(-seAll(enemy).filter(e=>isSpyCharacter(e.card)).length,'Bothawui: Zahl gegnerischer Spies');
  if(id==='Light:443'&&seSameSide(side,slot,c=>ccPersona(c,'Lando')||ccPersona(c,'Lobot')))add(1,'Core Tunnel mit Lando / Lobot');
  if(['Light:2457','Dark:2456'].includes(id)&&!own&&!present.some(c=>seTrait(c,'jawa')))add(-1,'Jawa Canyon ohne eigene Jawa');
  if(id==='Light:2437'&&own&&present.some(c=>/\bT-16\b/i.test(c.subType??'')))add(1,'Beggar’s Canyon mit T-16 kontrolliert');
  if(id==='Dark:558'&&own&&present.some(c=>PremiereUnits.capital(c)&&/star destroyer/i.test(c.subType)))add(1,'Coruscant mit Star Destroyer kontrolliert');
  if(id==='Dark:451'&&own){const captives=seUnits().filter(e=>e.slot===slot&&e.card.captured&&PremiereLocations.physicalPlace(e)===slot);add(captives.reduce((sum,e)=>sum+1+Number(e.card.subType==='Rebel'&&e.card.uniquenessLimit===1),0),'Interrogation Room: anwesende Gefangene und einzigartige Rebels');}
  if(id==='Dark:2460'&&!own&&seTable().some(e=>seName(e.card,'Krayt Dragon Bones')))add(-1,'Krayt Dragon Bones auf dem Tisch');
  if(['Light:2315','Dark:2314'].includes(id)){
   const leader=own?seAll(side).some(e=>e.card.uniquenessLimit!==1&&e.card.subType===(side==='Light'?'Rebel':'Imperial')&&seTrait(e.card,'leader')&&isSite(state.locations[e.slot])&&(id==='Light:2315'?sePlanet(state.locations[e.slot],sitePlanet(loc)):e.slot===slot||adjacentSites(e.slot,slot))):present.some(c=>seTrait(c,'thief')||seTrait(c,'scout'));
   if(leader)add(1,'Spaceport City mit passender Unterstützung');
  }
 }
 for(const [i,c]of state.locations.entries())if(c?.id==='Dark:596'&&seOwnSiteText(i,enemy)&&sePrintedOwn(i,enemy)&&seOccupy(enemy,i)&&sePlanet(loc,'dagobah'))return null;
 const pilots={'Light:329':'raithal','Light:829':'ralltiir','Light:1149':'kashyyyk','Light:1530':'anoat','Light:1531':"clak'dor vii",'Light:2144':'dantooine','Light:2557':'ord mantell'};
 for(const e of seAll(side))if(e.slot===slot&&isSystem(loc)&&pilots[e.card.id]===locationTitle(loc))rows.push(V3DrainTrace.term('modifier',1,e.card,'Pilot am benannten System: Force Drain +1',slot));
 const princess=seAll(enemy,'Light:1947').find(e=>state.locations[e.slot]?.locationTags?.includes('Rebel Base')&&sePlanet(loc,sitePlanet(state.locations[e.slot])??locationTitle(state.locations[e.slot])));if(princess)rows.push(V3DrainTrace.term('modifier',-1,princess.card,'Princess Organa an verwandter Rebel Base',princess.slot));
 return V3DrainTrace.modify(plan,rows);
};
function sePrefect(slot,side){
 const planet=sitePlanet(state.locations[slot]);if(!planet||!isSite(state.locations[slot]))return null;
 return state.locations.find((loc,i)=>loc?.id==='Dark:2318'&&sePlanet(loc,planet)&&seLocationOwner(i)===side&&seOwnSiteText(i,side)&&seSameSide(side,i,c=>PremiereUnits.hasSubtype(c,"Imperial")&&seTrait(c,'leader')));
}
cardPowerModifier=function(card,side,slot,...args){
 let value=seLocationBase.power(card,side,slot,...args);if(!seEnabled())return value;
 const loc=state.locations[slot],own=sePrintedOwn(slot,side),present=PremiereLocations.present(state,card,slot);
 if(loc?.set==='7'&&seOwnSiteText(slot,side)){
  if(loc.id==='Light:443'&&own&&PremiereUnits.hasSubtype(card,"Alien"))value+=combatTerm(1,loc,'Core Tunnel: Alien Power +1');
  if(['Light:1400','Dark:1399'].includes(loc.id)&&own&&(PremiereUnits.hasSubtype(card,"Alien")||card.type==='Vehicle'&&card.subType==='Creature'))value+=combatTerm(1,loc,'Jungle: Alien / Kreaturenfahrzeug Power +1');
  if(loc.id==='Light:2321'&&!own&&PremiereUnits.hasSubtype(card,"Imperial")||loc.id==='Dark:2320'&&!own&&card.subType==='Rebel')value+=combatTerm(-1,loc,'Spaceport Street: gegnerische Charakter-Power −1');
  if(loc.id==='Dark:456'&&own&&PremiereUnits.hasSubtype(card,"Alien"))value+=combatTerm(1,loc,'Port Town District: Alien Power +1');
  if(['Light:2457','Dark:2456'].includes(loc.id)&&own&&seTrait(card,'jawa'))value+=combatTerm(loc.id==='Light:2457'?1:2,loc,'Jawa Canyon: Jawa-Power');
  if(loc.id==='Light:2437'&&own&&/\bT-16\b/i.test(card.subType??''))value+=combatTerm(2,loc,'Beggar’s Canyon: T-16 Power +2');
 }
 if(PremiereUnits.hasSubtype(card,"Imperial")){const prefect=sePrefect(slot,side);if(prefect)value+=combatTerm(1,prefect,'Spaceport Prefect’s Office mit Imperial-Anführer');}
 return value;
};
cardForfeitValueAt=function(card,side,slot,...args){
 let value=seLocationBase.forfeit(card,side,slot,...args);if(!seEnabled()||value===null)return value;const loc=state.locations[slot],own=sePrintedOwn(slot,side),add=(n,c,label)=>{value+=V3Forfeit.add(n,c,label);};
 if(loc?.set==='7'&&seOwnSiteText(slot,side)){
  if(loc.id==='Light:443'&&!own&&PremiereUnits.hasSubtype(card,"Alien"))add(-1,loc,'Core Tunnel: gegnerische Aliens Forfeit −1');
  if(loc.id==='Light:2457'&&own&&seTrait(card,'jawa'))add(2,loc,'Jawa Canyon: Jawa Forfeit +2');
 }
 if(PremiereUnits.hasSubtype(card,"Imperial")){const prefect=sePrefect(slot,side);if(prefect)add(1,prefect,'Spaceport Prefect’s Office mit Imperial-Anführer');}
 if(PremiereUnits.capital(card)&&/corellian corvette/i.test(card.subType))for(const [i,c]of state.locations.entries())if(c?.id==='Dark:965'&&seOwnSiteText(i,PremiereGame.otherSide(side))&&sePrintedOwn(i,PremiereGame.otherSide(side))&&seOccupy(PremiereGame.otherSide(side),i))add(-4,c,'Fondor besetzt: gegnerische Corellian Corvette Forfeit −4');
 return Math.max(0,value);
};
battleImmunity=function(side,card,slot,...args){
 let value=seLocationBase.immunity(side,card,slot,...args);if(!seEnabled())return value;const loc=state.locations[slot];
 if(['Light:975','Dark:974'].includes(loc?.id)&&sePrintedOwn(slot,side)&&seOwnSiteText(slot,side)&&card.type==='Character'&&PremiereLocations.present(state,card,slot))return V3Protection.max(value,Infinity,loc,'Forest: eigene anwesende Charaktere immun gegen Attrition');
 return value;
};
forceFromLocations=function(side,...args){
 const result=seLocationBase.generation(side,...args);if(!seEnabled())return result;
 for(const [i,c]of state.locations.entries())if(c?.set==='7'&&seOwnSiteText(i,side)&&sePrintedOwn(i,side)){
  if(c.id==='Dark:2731'&&state.locations.some(s=>isSystem(s)&&seName(s,'Kuat')))result.count+=v3GenerationTerm(side,i,2,c);
  if(c.id==='Light:2476'){const chars=seAll(side).filter(e=>e.slot===i&&e.card.type==='Character'),best=Math.max(0,...chars.map(e=>cardForfeitValueAt(e.card,side,i)??0));result.count+=v3GenerationTerm(side,i,Math.max(0,...chars.filter(e=>cardForfeitValueAt(e.card,side,i)===best).map(e=>creaturePower(e.card,side,i))),c);}
 }return result;
};
PremiereLocations.conditions=function(game,slot,side){
 const conditions=seLocationBase.conditions(game,slot,side);if(!seEnabled()||game!==state)return conditions;const c=game.locations[slot],own=sePrintedOwn(slot,side);if(!c||!seOwnSiteText(slot,side))return conditions;
 if(['Light:2317','Dark:2316','Dark:565','Dark:909'].includes(c.id)){
  const cost=['Light:2317','Dark:2316'].includes(c.id)?own?2:3:c.id==='Dark:565'?own?sePresent(side,slot).some(c=>PremiereUnits.hasSubtype(c,"Imperial"))?0:1:3:own?0:7;
  return {...conditions,dockingBay:true,transitCost:cost};
 }return conditions;
};
travelOptions=function(card,side,from,to,...args){
 let moves=seLocationBase.travel(card,side,from,to,...args);if(!seEnabled())return moves;
 const destination=state.locations[to],origin=state.locations[from];
 if(destination?.id==='Dark:909'&&!sePrintedOwn(to,side)&&seOwnSiteText(to,PremiereGame.otherSide(side))&&seOccupy(PremiereGame.otherSide(side),to))return [];
 return moves.map(m=>{
  let cost=m.cost,rows=[],source;
  for(const [slot,c]of [[from,origin],[to,destination]])if(c?.set==='7'&&seOwnSiteText(slot,side)){
   const own=sePrintedOwn(slot,side);
   if(slot===to&&!own&&['Dark:1457','Dark:2731'].includes(c.id)){cost++;rows.push([c,'Bewegung zu diesem System +1 Force',slot]);}
   if(slot===to&&!own&&m.kind==='Docking-Bay-Transit'&&['Dark:565','Dark:909'].includes(c.id)){cost+=c.id==='Dark:565'?8:9;rows.push([c,'Gegnerischer Transit zu dieser Docking Bay',slot]);}
   if(['Light:2321','Dark:2320'].includes(c.id)&&own&&state.phase===4&&state.activeSide===side&&sitePlanet(origin)===sitePlanet(destination)&&SpecialEditionRules.spaceport(slot===from?destination:origin))source=c;
  }
  if(source)return V3CostTrace.move({...m,cost:0},m.cost,source,'Spaceport Street: kostenlose Bewegung zwischen Spaceport-Sites',to);
  for(const [c,label,at]of rows)m=V3CostTrace.change(m,cost,()=>c,label,at);
  return m;
 });
};
battleInitiationCost=function(slot,...args){
 let cost=seLocationBase.battleCost(slot,...args);if(!seEnabled())return cost;const side=state.activeSide,c=state.locations[slot];
 if(['Light:2391','Dark:2390'].includes(c?.id)&&!sePrintedOwn(slot,side)&&seOwnSiteText(slot,side))cost+=3;
 const rappertunie=seAll(PremiereGame.otherSide(side),'Dark:2025').find(e=>e.slot===slot);if(rappertunie)cost+=PremiereGame.sides.flatMap(s=>seMusicians(s,slot)).length;
 return cost;
};
battleAttritionAgainst=function(side,...args){
 let n=seLocationBase.attrition(side,...args);if(!seEnabled()||n===null||!battleSession)return n;
 const slot=battleSession.site,enemy=PremiereGame.otherSide(side),c=state.locations[slot];
 if(['Light:1400','Dark:1399'].includes(c?.id)&&!sePrintedOwn(slot,enemy)&&seOwnSiteText(slot,enemy))n=Math.max(0,n-2);
 return n;
};
conversionTarget=function(side,index){
 let target=seLocationBase.convert(side,index);if(target>=0&&seEnabled()&&state.locations[target]?.id==='Dark:671'){
  const owner=seLocationOwner(target);if(seOwnSiteText(target,owner)&&seSameSide(owner,target,c=>PremiereUnits.hasSubtype(c,"Imperial")))return -1;
 }return target;
};
