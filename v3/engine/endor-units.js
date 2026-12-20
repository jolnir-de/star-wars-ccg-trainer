'use strict';
// Every override is format gated; ordinary deployment/targeting remains in the
// existing engine so that costs, hidden Reserve cards and response windows agree.
const enUnitBase={power:cardPowerModifier,forfeit:cardForfeitValueAt,cost:crewDeployCost,deploy:characterLocationAllowed,craft:craftStats,craftCost:craftDeployCost,craftAllowed:hothDeploymentAllowed,immunity:battleImmunity,draws:battleDestinyDrawCount,weapon:weaponShot,weaponDestiny:hothWeaponDestiny,weaponCost:weaponDeployCost,apply:applyWeaponResult,travel:travelOptions,roles:PremiereUnits.roles,accepts:PremiereUnits.accepts,dock:PremiereUnits.hasDock,attrition:battleAttritionAgainst,total:hothBattleDestinyResult,drawModifier:hothDrawModifier,icons:PremiereLocations.icons};
const enEwoks=new Set(['Light:407','Light:902','Light:904','Light:905','Light:1057','Light:1416','Light:1574','Light:1610','Light:1895','Light:2007','Light:2130','Light:2492','Light:2808','Light:2835']);
const enBike=c=>c?.type==='Vehicle'&&/speeder bike/i.test(c.subType+' '+c.name);
const enOriginalCharacterTraits=characterTraits;
characterTraits=function(c){const traits=enOriginalCharacterTraits(c);return enEnabled()&&traits.some(t=>/biker scout/.test(t))?[...new Set([...traits,'biker scout','scout','trooper','stormtrooper'])]:traits;};
const enOriginalEnclosed=PremiereUnits.enclosed;
PremiereUnits.enclosed=function(c){return enEnabled()&&c?.set==='8'&&c.characteristics?.some(t=>t.toLowerCase()==='enclosed')||enOriginalEnclosed(c);};
const enATST=c=>c?.type==='Vehicle'&&/AT-ST/i.test(c.subType+' '+c.name);
const enCombat=c=>c?.type==='Vehicle'&&/^Combat/i.test(c.subType??'');
const enTrait=(c,t)=>seTrait(c,t);
const enPresent=(side,slot)=>PremiereLocations.presentCards(state,side,slot).filter(enLive);
const enForest=slot=>/forest|jungle/.test(enTitle(state.locations[slot]))||enOnPlanet(slot,'endor')&&isExteriorPlanetSite(state.locations[slot]);
const enCrew=c=>(c?.occupants??[]).filter(o=>PremiereUnits.active(o.card)&&enLive(o.card));
const enPilot=(c,id)=>enCrew(c).some(o=>o.role==='pilot'&&o.card.id===id);
const enChewie=c=>ccPersona(c,'Chewie')||ccPersona(c,'Chewbacca');
const enWith=(side,slot,name)=>enAll(side).some(e=>e.slot===slot&&(name==='Chewie'?enChewie(e.card):ccPersona(e.card,name)));
const enAtWarRoom=(side,id)=>enAll(side,id).some(e=>/war room/.test(enTitle(state.locations[e.slot])));
function enEwokBonus(c,slot){return enEwoks.has(c.id)&&enOnPlanet(slot,'endor')?PremiereLocations.icons(state,slot,'Light'):0;}
PremiereUnits.registerExpansion({capacities:[['Light:404',{shared:2}],['Light:899',{driver:1}],['Light:2328',{pilot:1,passenger:1}],['Light:2655',{pilot:2,passenger:6}],['Light:2904',{pilot:1,passenger:2,cargo:1}],['Dark:1462',{pilot:1,passenger:6}],['Dark:2327',{pilot:1,passenger:1}],['Dark:2495',{pilot:1,passenger:8}],...['Dark:2496','Dark:2499','Dark:2500','Dark:2501'].map(id=>[id,{shared:1}]),...['Dark:2497','Dark:2498'].map(id=>[id,{shared:2}]),['Dark:2502',{}]]});
PremiereUnits.roles=function(host,card,...args){return enUnitBase.roles(host,card,...args).filter(role=>!enEnabled()||!(host.id==='Light:899'&&role==='driver'&&!enTrait(card,'ewok')||card.id==='Light:1895'&&role==='pilot'&&!enBike(host)));};
PremiereUnits.accepts=function(host,card,role,...args){if(enEnabled()&&(host.id==='Light:899'&&role==='driver'&&!enTrait(card,'ewok')||card.id==='Light:1895'&&role==='pilot'&&!enBike(host)))return false;return enUnitBase.accepts(host,card,role,...args);};
PremiereUnits.hasDock=function(c){return enEnabled()&&c?.id==='Light:2904'||enUnitBase.dock(c);};
characterLocationAllowed=function(c,loc,...args){if(enEnabled()&&enEwoks.has(c.id)&&sitePlanet(loc)!=='endor')return false;return enUnitBase.deploy(c,loc,...args);};
hothDeploymentAllowed=function(c,loc,side,...args){if(enEnabled()&&c.id==='Light:404'&&sitePlanet(loc)!=='endor'){const slot=state.locations.indexOf(loc);if(!enWith(side,slot,'Chewie')&&!enAll(PremiereGame.otherSide(side)).some(e=>e.slot===slot&&enATST(e.card)))return false;}return enUnitBase.craftAllowed(c,loc,side,...args);};
cardPowerModifier=function(c,side,slot,...args){let n=enUnitBase.power(c,side,slot,...args);if(!enEnabled())return n;const add=(x,source=c)=>{n+=combatTerm(x,source,'Endor: bedingte Power');};
 if(enLive(c)){
  add(enEwokBonus(c,slot));
  if(c.id==='Light:776'&&enForest(slot))add(1);
  if(c.id==='Light:848'&&!enOnPlanet(slot,'endor'))add(-1);
  if(c.id==='Dark:242'&&!(/forest|jungle/.test(enTitle(state.locations[slot]))||enOnPlanet(slot,'endor')))add(-1);
  if(c.id==='Dark:541'&&(/mobile|interior/i.test((state.locations[slot]?.locationTags??[]).join(' '))||/spaceport/.test(enTitle(state.locations[slot]))))add(1);
  if(c.id==='Dark:825'&&(c.weapons??[]).some(w=>/blaster/i.test(w.name)&&enLive(w)))add(2);
  if(c.id==='Dark:1533'&&enPresent(side,slot).some(x=>enTrait(x,'stormtrooper')))add(2);
  if(c.id==='Dark:1756'&&battleSession&&battleSession.initiator!==side)add(/interior/i.test((state.locations[slot]?.locationTags??[]).join(' '))?2:1);
 }
 if(c.enSpearZero?.turn===state.game.timing.turn)return -(c.power??0);
 if((c.weapons??[]).some(w=>w.id==='Light:903'&&enLive(w)))add(1,c.weapons.find(w=>w.id==='Light:903'));
 return n;
};
cardForfeitValueAt=function(c,side,slot,...args){let n=enUnitBase.forfeit(c,side,slot,...args);if(n===null||!enEnabled())return n;const add=(x,s=c)=>{n+=V3Forfeit.add(x,s,'Endor: Forfeit-Modifikator');};
 if(enLive(c)){add(enEwokBonus(c,slot));if(c.id==='Dark:242'&&enEntry(c)?.carriers.some(enBike))add(2);if(c.id==='Dark:1758'&&enWith(side,slot,'Hewex'))add(2);if(c.id==='Dark:166'&&battleSession&&enEntry(c)?.carriers.some(v=>enATST(v)&&enCrew(v).some(o=>o.card===c&&o.role==='pilot')))add(1);}
 if(enTrait(c,'ewok')&&enOnPlanet(slot,'endor')){const teebo=enAll(side,'Light:2492').find(e=>enOnPlanet(e.slot,'endor'));if(teebo)add(enPresent(side,teebo.slot).some(x=>x.id==='Light:1574')?2:1,teebo.card);}
 if(c.subType==='Rebel'&&!c.uniquenessLimit){const mothma=enAll(side,'Light:1695').find(e=>/war room/.test(enTitle(state.locations[e.slot])));if(mothma)add(2,mothma.card);}
 if(enTrait(c,'stormtrooper')&&cardAbility(c)<2){const e=enAt(side,slot,'Dark:825')[0];if(e)add(2,e.card);}
 if(enTrait(c,'trooper')&&enOnPlanet(slot,'endor')){const hewex=enAll(side,'Dark:1623').find(e=>enOnPlanet(e.slot,'endor'));if(hewex)add(1,hewex.card);}
 if(c.enGreeve?.turn===state.game.timing.turn)add(-3,c.enGreeve.source);
 // Delevar protects the final value, including reductions from earlier sets.
 const delevar=enAll(side,'Light:537').find(e=>e.slot===slot||enOnPlanet(slot,'hoth')&&/echo med lab/.test(enTitle(state.locations[e.slot])));
 if(delevar&&c.type==='Character')n=Math.max(n,c.forfeit??0);
 return Math.max(0,n);
};
crewDeployCost=function(c,side,loc,...args){let n=enUnitBase.cost(c,side,loc,...args);if(n===null||!enEnabled())return n;const slot=state.locations.indexOf(loc),p=sitePlanet(loc),add=(x,s=c)=>{n+=costTerm(x,s,'Endor: Deploy-Modifikator',slot);};
 if(enLive(c)){
  if(['Light:396','Light:2582'].includes(c.id)&&p==='endor')add(-2);
  if(c.id==='Light:644'&&['endor','dagobah'].includes(p))add(-3);
  if(c.id==='Light:1025'&&p==='endor')add(-2);
  if(c.id==='Dark:1756'&&loc.locationTags?.includes('Mobile')&&!CloudCityRules.city(loc))add(-1);
 }
 if(c.subType==='Rebel'&&enTrait(c,'scout')&&isExteriorPlanetSite(loc)&&!/rebel landing site/.test(enTitle(loc))){const page=enAt(side,slot,'Light:1532')[0];if(page)add(-1,page.card);}
 if(c.id==='Dark:825'){const scout=enAt(side,slot,'Dark:2496')[0];if(scout)add(-1,scout.card);}
 for(const e of enAll(PremiereGame.otherSide(side),'Light:544'))if(e.slot===slot&&isExteriorPlanetSite(loc)&&enBattleground(slot)&&enPresent(e.side,slot).some(x=>x!==e.card&&enTrait(x,'scout')))add(enEffects().some(e=>enTitle(e.card)==='goo nee tay')?1:2,e.card);
 const fenson=enAll(PremiereGame.otherSide(side),'Dark:1757').find(e=>/bunker/.test(enTitle(state.locations[e.slot])));if(fenson&&p==='endor'&&!/rebel landing site/.test(enTitle(loc))&&c.type==='Character'&&!['ewok','spy','scout'].some(t=>enTrait(c,t)))add(2,fenson.card);
 return costFloor(n);
};
craftDeployCost=function(c,loc,side,...args){let n=enUnitBase.craftCost(c,loc,side,...args);if(n===null||!enEnabled())return n;if(c.id==='Dark:2498'&&sitePlanet(loc)==='endor')n+=costTerm(-1,c,'Tempest Scout 2 auf Endor');if(c.id==='Dark:1462'&&enAll().some(e=>enTitle(e.card)==='sienar fleet systems')||c.id==='Dark:1462'&&enEffects().some(e=>enTitle(e.card)==='sienar fleet systems'))n+=costTerm(-1,c,'Sienar Fleet Systems');return costFloor(n);};
craftStats=function(c,slot,...args){const s=enUnitBase.craft(c,slot,...args);if(!enEnabled()||!s.powered)return s;const add=(n,source)=>{s.power+=combatTerm(n,source,'Endor: Pilot / Fahrzeug','craftPower');};
 for(const o of enCrew(c)){const p=o.card,id=p.id;if(p.set!=='8'||o.role!=='pilot'&&o.role!=='driver')continue;let n=0;
  if(o.role==='pilot'){
   if(['Light:396','Dark:1527'].includes(id))n=2;
   if(id==='Light:1025')n=3;
   if(enCombat(c)&&['Dark:166','Dark:1543'].includes(id))n=2;
   if(enCombat(c)&&['Dark:496','Dark:1625'].includes(id))n=3;
   if(enCombat(c)&&id==='Dark:1518')n=enATST(c)?3:2;
   if(enBike(c)&&['Dark:242','Dark:535','Dark:541','Dark:547','Dark:548','Dark:2229','Dark:2231'].includes(id))n=3;
   if(id==='Dark:2224')n=enBike(c)?3:2;
  }else if(id==='Dark:541')n=3;else if(id==='Dark:1527'&&/swoop/i.test(c.name))n=2;
  // The base unit engine already parses the unrestricted pilot sentence.
  const parsed=o.role==='pilot'?Number((p.gametext??'').match(/Adds (\d+) to power of anything (?:he|she) pilots/i)?.[1]??0):0;
  if(n!==parsed)add(n-parsed,p);
 }
 if(enATST(c)){const e=enAll(null,'Light:404').find(e=>e.card!==c&&e.slot===slot);if(e)add(-1,e.card);}
 if((c.weapons??[]).some(w=>w.id==='Dark:2329'&&enLive(w)))add(2,c.weapons.find(w=>w.id==='Dark:2329'));
 if(c.id==='Dark:2495')s.landspeed=Math.min(s.landspeed,c.landspeed);
 return s;
};
battleImmunity=function(side,c,slot,...args){let n=enUnitBase.immunity(side,c,slot,...args);if(!enEnabled())return n;const max=(x,source=c)=>{n=V3Protection.max(n,x,source,'Endor: Immunität gegen Attrition');};
 if(enLive(c)){
  if(c.id==='Light:644'||c.id==='Dark:2495')max(4);
  if(c.id==='Light:1025')max(3);
  if(c.id==='Light:1860')max(enForest(slot)?4:3);
  if(c.id==='Light:776'&&enDresselianBattle(side,slot))max(4);
  if(c.id==='Light:404'&&enCrew(c).some(o=>o.role==='pilot'&&enChewie(o.card)))max(4);
  if(c.id==='Dark:2497'&&enPilot(c,'Dark:1518'))max(4);
  if(c.id==='Dark:2498'&&enPilot(c,'Dark:1625'))max(3);
  if(c.id==='Dark:1533')max(PremiereGame.sides.flatMap(s=>enPresent(s,slot)).filter(x=>enTrait(x,'stormtrooper')).length);
  if(enBike(c)&&enCrew(c).some(o=>o.role==='pilot'))max(4);
 }
 const carrier=enEntry(c)?.carriers.find(enBike);if(carrier&&enTrait(c,'scout')&&enCrew(carrier).some(o=>o.role==='pilot'))max(4,carrier);
 if((c.id==='Light:1532'||c.subType==='Rebel'&&enTrait(c,'scout')&&cardAbility(c)<3)&&isExteriorPlanetSite(state.locations[slot])){const scout=enAll(side,'Light:848').find(e=>enOnPlanet(e.slot,'endor')&&(e.slot===slot||adjacentSites(e.slot,slot)));if(scout)max(2,scout.card);}
 if(Number.isFinite(n)&&n>0&&enTrait(c,'scout')){
  const madine=enAll(side,'Light:1020').find(e=>/war room/.test(enTitle(state.locations[e.slot]))||e.carriers.some(PremiereUnits.capital));if(madine)n+=1;
  if(isExteriorPlanetSite(state.locations[slot])&&enAt(side,slot,'Light:2225').some(e=>enPresent(side,slot).includes(e.card)))n+=1;
 }
 if(Number.isFinite(n)&&n>0&&enCombat(c)&&enPilot(c,'Dark:1625')&&enCrew(c).some(o=>o.card.id==='Dark:1543'))n+=2;
 return n;
};
battleDestinyDrawCount=function(side,slot,...args){let n=enUnitBase.draws(side,slot,...args);if(!enEnabled()||n===null)return n;const members=battleCandidates(side,slot);
 for(const c of members.filter(enLive)){
  if(c.id==='Light:904'&&enOnPlanet(slot,'endor')&&enPresent(side,slot).some(x=>x!==c&&enTrait(x,'ewok')))n=Math.max(1,n);
  for(const o of enCrew(c).filter(o=>o.role==='pilot')){
   if(o.card.id==='Dark:166'&&enATST(c)||o.card.id==='Dark:1518'&&c.id==='Dark:2497')n=Math.max(1,n);
   if(o.card.id==='Dark:496'&&(c.id==='Dark:2495'||!c.uniquenessLimit&&/AT-AT/i.test(c.subType)))n++;
   if(o.card.id==='Dark:1625'&&enCombat(c)&&enCrew(c).some(x=>x.card.id==='Dark:1543'))n++;
  }
  if(c.id==='Dark:541'&&isSite(state.locations[slot])&&members.some(x=>x.id==='Dark:2231'))n++;
 }
 if(battleCandidates(PremiereGame.otherSide(side),slot).some(c=>c.id==='Dark:1756'&&enLive(c))&&members.some(SpecialEditionRules.operative))n=Math.min(n,1);
 if(enDresselianBattle(PremiereGame.otherSide(side),slot))n=Math.min(n,1);
 return n;
};
const enDaughterIconBase=jpIconCalculation;
jpIconCalculation=function(game,slot,side,plan){let p=enDaughterIconBase(game,slot,side,plan);if(enEnabled()&&game===state&&side==='Light'&&isSite(state.locations[slot])&&state.locations[slot].locationTags?.includes('Exterior')&&!state.locations[slot].blownAway)for(const e of enAt('Light',slot,'Light:644'))p={value:p.value+1,details:[...p.details,V3DrainTrace.term('icons',1,e.card,'Daughter Of Skywalker: Light-Icon am äußeren Ort +1',slot)]};return p;};
PremiereWeapons.registerExpansion([
 ['Light:42',{deploy:c=>seWarrior(c)&&enTrait(c,'scout')?2:null,cost:0,adjacent:true,targets:['Character','Creature','Vehicle'],onlyPrintedTargets:true}],
 ['Light:256',{deploy:c=>seWarrior(c)&&enTrait(c,'scout')?2:null,cost:1,repeats:true,targets:['Character','Creature','Vehicle'],onlyPrintedTargets:true}],
 ['Light:399',{deploy:c=>enChewie(c)?0:enTrait(c,'wookiee')?4:null,cost:3,draws:2,targets:['Character','Creature','Vehicle'],onlyPrintedTargets:true}],
 ['Light:896',{deploy:c=>enTrait(c,'ewok')?1:null,cost:1,targets:['Character','Creature'],onlyPrintedTargets:true}],
 ['Light:903',{deploy:c=>enTrait(c,'ewok')?c.id==='Light:904'?0:2:null,cost:1,effect:'enSpear',targets:['Character','Creature'],onlyPrintedTargets:true}],
 ['Dark:164',{deploy:c=>enATST(c)?1:null,cost:1,bonus:(_,type)=>type==='Character'||type==='Creature'?1:0,repeats:true,targets:['Character','Creature','Vehicle'],onlyPrintedTargets:true}],
 ['Dark:2181',{deploy:c=>enTrait(c,'biker scout')?0:seWarrior(c)?2:null,cost:1,targets:['Character','Creature'],onlyPrintedTargets:true}],
 ['Dark:2329',{deploy:c=>enBike(c)?1:/swoop/i.test(c.name)?2:null,cost:0,bonus:1,targets:['Character','Creature','Vehicle'],onlyPrintedTargets:true}]
]);
weaponShot=function(w,h,t,d){let shot=enUnitBase.weapon(w,h,t,d);if(!shot||!enEnabled())return shot;const change=(key,v,s=w)=>V3Battle.change(shot,key,v,s,'Endor: Waffen-Spieltext');
 if(w.id==='Light:399'&&enChewie(h)){change('cost',0);shot.effect='zero';}
 if(w.id==='Dark:2181'&&(enTrait(h,'spy')||enTrait(h,'scout')))change('cost',0);
 if(h.id==='Dark:825'&&/blaster/i.test(w.name))change('cost',Math.max(0,shot.cost-1),h);
 const hostSlot=enEntry(h)?.slot;
 if(w.id==='Light:896')change('bonus',shot.bonus+enPresent(enOwner(h),hostSlot).filter(c=>c!==h&&enTrait(c,'ewok')&&(c.weapons??[]).some(x=>x.id==='Light:896'&&enLive(x))).length);
 const targetSlot=enEntry(t)?.slot;
 if(w.id==='Light:42'&&Number.isInteger(targetSlot)&&adjacentSites(hostSlot,targetSlot)&&enPresent(enOwner(h),hostSlot).filter(c=>c.type==='Character').length===1)change('bonus',shot.bonus+2);
 if(battleSession?.repeatingWeapon===w&&['Light:256','Dark:164'].includes(w.id))change('cost',2);
 if(h.id==='Dark:547'&&w.id==='Dark:2181')change('bonus',shot.bonus+1,h);
 if(h.id==='Light:2904'&&['quad laser cannon','surface defense cannon'].includes(enTitle(w)))change('cost',0,h);
 if(w.id==='Dark:164'&&h.id==='Dark:2500')shot.adjacent=true;
 return shot;
};
weaponDeployCost=function(w,h,...args){let n=enUnitBase.weaponCost(w,h,...args);if(!enEnabled())return n;if(h?.id==='Dark:2500'&&w.id==='Dark:164')return 0;if(h?.id==='Light:2904'&&['quad laser cannon','surface defense cannon'].includes(enTitle(w)))return 0;return n;};
hothWeaponDestiny=function(side,shot,...args){let n=enUnitBase.weaponDestiny(side,shot,...args);if(!enEnabled())return n;const h=shot.host;if(shot.weapon.subType==='Character'&&['Light:543','Light:1526'].includes(h.id)&&enLive(h))n+=v3WeaponTerm(1,h,'Endor: jeder Charakterwaffen-Destiny-Draw +1');if(h.id==='Dark:2495'&&enLive(h))n+=v3WeaponTerm(1,h,'Tempest 1: Waffen-Destiny +1');for(const o of enCrew(h))if(o.role==='pilot'&&o.card.id==='Dark:1543'&&enCombat(h))n+=v3WeaponTerm(h.id==='Dark:2498'||enCrew(h).some(x=>x.card.id==='Dark:1625')?2:1,o.card,'Watts: Waffen-Destiny');return n;};
applyWeaponResult=function(shot,enemy,slot,...args){if(enEnabled()&&shot.host?.id==='Light:1526'&&shot.target.type==='Character')shot.target.enGreeve={turn:state.game.timing.turn,source:V3Battle.ref(shot.host)};return enUnitBase.apply(shot,enemy,slot,...args);};
travelOptions=function(c,side,from,to,...args){let options=enUnitBase.travel(c,side,from,to,...args);if(enEnabled()&&c.id==='Dark:1462')options=options.map(o=>['Landen','Starten'].includes(o.kind)?V3CostTrace.move({...o,cost:0},o.cost,c,'Lambda: kostenlos starten/landen',to):o);return options;};
function enUnitPay(source,key,label,cost,resolve,extra={}){return enOption(source,key,[],label,side=>{if(forceBudget(side)<cost)return false;spendForce(side,cost);enMark(source,key,extra.scope??'turn');return resolve(side);},{cost,...extra});}
enProviders.push(side=>{
 const out=[],active=state.activeSide===side,deploy=active&&state.phase===2&&!battleSession,control=active&&state.phase===1&&!battleSession;
 for(const e of enAll(side)){const c=e.card,id=c.id,slot=e.slot;
  let filter=null,free=false,anywhere=false;
  if(deploy){
   if(id==='Light:375')filter=x=>x.type==='Weapon'&&x.subType==='Artillery'||enTitle(x)==='portable fusion generator';
   if(id==='Light:536')filter=x=>x.type==='Device';
   if(id==='Light:407'&&enOnPlanet(slot,'endor'))filter=x=>enTrait(x,'ewok')&&!x.uniquenessLimit;
   if(id==='Light:396'&&enOnPlanet(slot,'endor')){filter=x=>['Light:1610','Light:2835'].includes(x.id)&&!enUsed(c,'reserveDeploy:'+x.id);free=true;}
   if(id==='Dark:242')filter=enBike;
   if(id==='Light:1695'){filter=x=>x.subType==='Rebel'&&!x.uniquenessLimit;anywhere=true;}
  }
  if(filter&&(!enUsed(c,'reserveDeploy')||id==='Light:396'))out.push(...jpDeployOptions(side,c,'deck',filter,{site:anywhere?null:slot,free}).map(o=>({...o,resolve:actor=>{const r=o.resolve(actor);if(r)enMark(c,id==='Light:396'?'reserveDeploy:'+o.card.id:'reserveDeploy');return r;}})));
  if(deploy&&id==='Light:2835'&&enOnPlanet(slot,'endor')&&isExteriorPlanetSite(state.locations[slot])&&!enUsed(c,'siteDeploy')&&forceBudget(side)>=2)out.push(...jpDeployOptions(side,{...c,set:'7'},'deck',x=>isSite(x)&&sitePlanet(x)==='endor').filter(o=>o.cost+2<=forceBudget(side)).map(o=>({...o,cost:o.cost+2,resolve:actor=>{if(forceBudget(actor)<o.cost+2)return false;spendForce(actor,2);const r=o.resolve(actor);if(r)enMark(c,'siteDeploy');return r;}})));
  let search=null;
  if(deploy&&id==='Light:1020')search=x=>enTrait(x,'scout')&&cardAbility(x)<3;
  if(control&&id==='Light:1895')search=x=>enTitle(x)==='free ride';
  if(control&&id==='Dark:540')search=x=>enTitle(x)==='special delivery';
  if(search&&!enUsed(c,'search')&&enOwn(side).deck.some(search))out.push(enUnitPay(c,'search','Reserve Deck durchsuchen und mischen',0,()=>{enSearch(side,c,'deck',search);return true;}));
  if(control&&id==='Dark:548'&&!enUsed(c,'captureMissing'))for(const t of enUnits().filter(t=>t.side!==side&&t.slot===slot&&t.card.missing&&t.card.type==='Character'))out.push(enOption(c,'captureMissing',[t.card.instanceId],t.card.name+' suchen und gefangen nehmen',()=>{enMark(c,'captureMissing');drawDestinySeries(side,'enOberk',1,0,draws=>{const n=PremiereBattle.total(draws),bonus=(c.weapons??[]).some(w=>/blaster/i.test(w.name)&&enLive(w))?2:0;if(n!==null&&n+bonus>cardAbility(t.card)){delete t.card.missing;captureCharacter(t.card,slot);}});return true;}));
  if(battleSession&&!battleSession.damage&&id==='Light:899'&&activeBattleUnits(side).includes(c)&&!enUsed(c,'gliderAttack'))for(const target of enPresent(PremiereGame.otherSide(side),slot).filter(t=>['Character','Creature'].includes(t.type)))out.push(enOption(c,'gliderAttack',[target.instanceId],target.name+' mit Ewok Glider angreifen',()=>{enMark(c,'gliderAttack');drawDestinySeries(side,'enGlider',1,0,draws=>{const n=PremiereBattle.total(draws),defense=PremiereWeapons.defense(target,cardAbility(target));if(n!==null&&n-1>defense)applyWeaponResult({weapon:c,host:c,target,effect:'hit'},PremiereGame.otherSide(side),slot);});return true;}));
  if(battleSession&&!battleSession.damage&&activeBattleUnits(side).includes(c)&&id==='Light:2808'&&!enUsed(c,'exclude','battle'))for(const t of enPresent(PremiereGame.otherSide(side),slot).filter(x=>x.type==='Character'&&activeBattleUnits(PremiereGame.otherSide(side)).includes(x)))out.push(enOption(c,'exclude',[t.instanceId],t.name+' mit Wicket aus dem Battle ausschließen',()=>{enMark(c,'exclude','battle');drawDestinySeries(side,'enWicket',1,0,draws=>{const n=PremiereBattle.total(draws);if(n!==null&&n>cardAbility(t))(battleSession.excludedUnits??=new Set()).add(t);});return true;},{scope:'battle'}));
 }
 return out;
});
const enExtraUnitBase={resolve:hothResolveShot,team:hothBattlePower,drain:hothDrainTerms,generation:hothGeneration,totalRows:seWeaponTotalRows};
hothResolveShot=function(side,shot,total,draws,complete){
 if(!enEnabled()||shot.effect!=='enSpear')return enExtraUnitBase.resolve(side,shot,total,draws,complete);
 const enemy=PremiereGame.otherSide(side);drawDestinySeries(enemy,'enSpearDefense',1,0,d=>{const defense=PremiereBattle.total(d),power=Math.max(0,(shot.host.power??0)+cardPowerModifier(shot.host,side,shot.from)),hit=total!==null&&defense!==null&&total+power>defense;if(hit)shot.target.enSpearZero={turn:state.game.timing.turn,source:V3Battle.ref(shot.weapon)};if(battleSession)recordBattleShot(battleSession,side,shot,total===null?null:total+power,defense,hit);complete();});return true;
};
hothBattlePower=function(side,slot,...args){let n=enExtraUnitBase.team(side,slot,...args);if(!enEnabled()||!battleSession)return n;
 const present=enPresent(side,slot),members=activeBattleUnits(side);
 for(const c of members.filter(enLive)){
  if(c.id==='Dark:1623')n+=combatTerm(present.filter(x=>enTrait(x,'trooper')).length,c,'Hewex: anwesende Trooper','teamPower');
  if(c.id==='Dark:2501')n+=combatTerm(present.filter(x=>x!==c&&enCombat(x)&&craftStats(x,slot).powered).length,c,'Tempest Scout 5: andere pilotierte Kampffahrzeuge','teamPower');
  for(const o of enCrew(c))if(o.card.id==='Dark:547'&&members.some(x=>x.id==='Dark:2224'||enCrew(x).some(p=>p.card.id==='Dark:2224')))n+=combatTerm(craftStats(c,slot).maneuver??0,o.card,'Misik mit Barich: Fahrzeug-Maneuver','teamPower');
 }
 return n;
};
battleAttritionAgainst=function(side,...args){let n=enUnitBase.attrition(side,...args);if(!enEnabled()||!battleSession||n===null)return n;const enemy=PremiereGame.otherSide(side),members=activeBattleUnits(enemy),slot=battleSession.site,present=enPresent(enemy,slot);
 for(const c of members.filter(enLive)){
  if(c.id==='Light:2582')n+=present.filter(x=>enTrait(x,'ewok')&&members.includes(x)).length;
  if(c.id==='Dark:1527'&&isExteriorPlanetSite(state.locations[slot]))n+=2*Math.min(present.filter(x=>enTrait(x,'biker scout')).length,present.filter(x=>enTrait(x,'trooper')&&!enTrait(x,'biker scout')).length);
  if(c.id==='Dark:2497'&&enPilot(c,'Dark:1518'))n++;
  for(const o of enCrew(c))if(o.role==='pilot'&&o.card.id==='Dark:166'&&enATST(c))n++;
 }
 return Math.max(0,n);
};
hothBattleDestinyResult=function(side,draws,totals,...args){const result=enUnitBase.total(side,draws,totals,...args);if(!enEnabled()||!battleSession||!draws.some(d=>!d.cancelled))return result;const slot=battleSession.site,members=activeBattleUnits(side);let bonus=0;
 if(enOnPlanet(slot,'endor')&&members.some(c=>enTrait(c,'ewok'))&&enAll(side,'Light:1574').some(e=>enOnPlanet(e.slot,'endor')))bonus++;
 for(const c of members.filter(enLive)){
  if(c.id==='Dark:2229'&&members.some(x=>x.id==='Dark:535'||enCrew(x).some(o=>o.card.id==='Dark:535')))bonus+=2;
  for(const o of enCrew(c))if(o.role==='pilot'&&o.card.id==='Dark:535'&&enBike(c))bonus++;
 }
 const key=side.toLowerCase()+'Destiny';if(Number.isFinite(battleSession[key]))battleSession[key]+=bonus;return result;
};
seWeaponTotalRows=function(side,shot){const rows=enExtraUnitBase.totalRows(side,shot);if(enEnabled()&&enTrait(shot.host,'ewok')&&/ewok/i.test(shot.weapon.name)&&enOnPlanet(shot.from,'endor')){const lumat=enAll(side,'Light:1610').find(e=>enOnPlanet(e.slot,'endor'));if(lumat)rows.push(V3Battle.row(1,lumat.card,'Lumat: gesamte Ewok-Waffen-Destiny +1'));}return rows;};
hothDrainTerms=function(side,slot){const rows=enExtraUnitBase.drain(side,slot);if(enEnabled()&&enOnPlanet(slot,'endor')){const kazak=enAll(side,'Light:1416').find(e=>enOnPlanet(e.slot,'endor')&&PremiereLocations.present(state,e.card,e.slot));if(kazak&&enPresent(side,slot).some(c=>c!==kazak.card&&enTrait(c,'ewok')))rows.push(V3DrainTrace.term('modifier',1,kazak.card,'Kazak: anderer Ewok am Endor-Standort',kazak.slot));}return rows;};
hothGeneration=function(side){let n=enExtraUnitBase.generation(side);if(enEnabled()&&enAll(side,'Light:2130').some(e=>enOnPlanet(e.slot,'endor')))for(const slot of state.locations.keys())if(enOnPlanet(slot,'endor')&&PremiereGame.sides.some(s=>enPresent(s,slot).some(c=>enTrait(c,'ewok'))))n++;return n;};
// React clauses are supplied by endor-reacts; the Leia objective alternative
// is supplied by endor-training, and Renz/Irol by the interrupt integration.
const EndorUnitsImplemented=new Set([
 'Light:42','Light:256','Light:375','Light:396','Light:399','Light:404','Light:407','Light:536','Light:537','Light:543','Light:544','Light:644','Light:776','Light:848','Light:896','Light:897','Light:899','Light:902','Light:903','Light:904','Light:905','Light:915','Light:1020','Light:1025','Light:1057','Light:1416','Light:1526','Light:1532','Light:1574','Light:1610','Light:1695','Light:1860','Light:1895','Light:2007','Light:2130','Light:2225','Light:2226','Light:2232','Light:2328','Light:2492','Light:2582','Light:2655','Light:2808','Light:2835','Light:2904',
 'Dark:164','Dark:166','Dark:242','Dark:473','Dark:496','Dark:535','Dark:540','Dark:541','Dark:547','Dark:548','Dark:825','Dark:1462','Dark:1518','Dark:1527','Dark:1533','Dark:1543','Dark:1623','Dark:1625','Dark:1756','Dark:1757','Dark:1758','Dark:1759','Dark:2181','Dark:2224','Dark:2229','Dark:2231','Dark:2238','Dark:2240','Dark:2327','Dark:2329','Dark:2495','Dark:2496','Dark:2497','Dark:2498','Dark:2499','Dark:2500','Dark:2501','Dark:2502'
]);
if(typeof module!=='undefined')module.exports={EndorUnitsImplemented};
