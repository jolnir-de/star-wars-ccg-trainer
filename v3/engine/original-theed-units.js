'use strict';
const origTheedBase={power:cardPowerModifier,forfeit:cardForfeitValueAt,cost:crewDeployCost,craftCost:craftDeployCost,stats:craftStats,immune:battleImmunity,draws:battleDestinyDrawCount,draw:hothDrawModifier,travel:travelOptions,ability:cardAbility,attrition:battleAttritionAgainst,defense:updatedShotDefense,shot:weaponShot,land:PremiereUnits.landspeedCost,crew:PremiereUnits.stats,react:reactOptions};
const otDistinct=list=>[...new Map(list.map(e=>[(e.card??e).id,e])).values()];
const otPhysical=(side,slot)=>sePresent(side,slot).filter(c=>PremiereUnits.active(c));
const otGungan=c=>seTrait(c,'gungan'),otRepublic=c=>PremiereUnits.hasSubtype(c,'Republic'),otDroid=c=>c?.type==='Character'&&isDroid(c)&&c.cardIcons?.includes('Presence'),otAAT=c=>c?.type==='Vehicle'&&/AAT|Armored Attack Tank/i.test(c.subType+' '+c.name),otBattleship=c=>c?.type==='Starship'&&/battleship/i.test(c.subType+' '+(c.characteristics??[]).join(' ')),otDroidShip=c=>c?.type==='Starship'&&/droid/i.test(c.subType+' '+c.name);
const otNaboo=slot=>sePlanet(state.locations[slot],'naboo'),otUnderwater=slot=>state.locations[slot]?.locationTags?.includes('Underwater'),otPresent=(side,slot)=>sePresent(side,slot).filter(origLive),otWith=(c,predicate)=>{const e=origEntry(c);return !!e&&otPhysical(e.side,e.slot).some(x=>x!==c&&predicate(x));};
const otPilot=(ship,id)=>(ship.occupants??[]).some(o=>o.role==='pilot'&&o.card.id===id&&PremiereUnits.active(o.card)&&origLive(o.card));
const otBravoPilots={'Light:321':'Ric','Light:322':'Dolphe','Light:323':'Arven','Light:324':'Rya','Light:325':'Ellberger'};
const otMatch=c=>(c.occupants??[]).some(o=>o.role==='pilot'&&PremiereUnits.active(o.card)&&ccPersona(o.card,otBravoPilots[c.id]??'___'));
const otShips=[['Light:321',{pilot:1}],['Light:322',{pilot:1}],['Light:323',{pilot:1}],['Light:324',{pilot:1}],['Light:325',{pilot:1}],['Light:326',{}],['Light:925',{passenger:2}],['Light:1038',{driver:1,passenger:3}],['Light:1405',{passenger:1}],['Dark:44',{pilot:1,passenger:3}],['Dark:134',{pilot:1,passenger:3}],['Dark:275',{pilot:4,passenger:4,cargo:2,hangar:4}],['Dark:725',{}],['Dark:726',{}],['Dark:727',{}],['Dark:728',{}],['Dark:1711',{pilot:1,passenger:7}],['Dark:2268',{pilot:1}],['Dark:2623',{pilot:2,cargo:6}],['Dark:2641',{passenger:7}],['Dark:2642',{passenger:4,cargo:3}]];
PremiereUnits.registerExpansion({capacities:otShips});
cardAbility=function(c,...args){if(origEnabled()&&['Light:925','Light:1405'].includes(c?.id)&&PremiereUnits.active(c)&&!c.asleep)return V3CombatTrace.term('ability',0.5,c,'Kreaturenfahrzeug: Ability ½');return origTheedBase.ability(c,...args);};
const otSameBattleship=(side,slot)=>origAt(side,slot).some(e=>otBattleship(e.card)&&PremiereLocations.present(state,e.card,slot));
crewDeployCost=function(c,side,loc,...args){let n=origTheedBase.cost(c,side,loc,...args);if(!origEnabled()||n===null)return n;const slot=state.locations.indexOf(loc);let discount=0;
 if(otNaboo(slot)&&['Light:550','Light:1087','Light:1523','Light:1973'].includes(c.id))discount=1;
 if(c.id==='Light:1616'&&otNaboo(slot))discount=2;
 if(c.id==='Light:1392'&&origAt(side,slot).some(e=>ccPersona(e.card,'Amidala')))discount=2;
 if(c.id==='Light:2088'&&otUnderwater(slot))discount=1;
 if(c.id==='Light:1891'&&isSite(loc)&&otNaboo(slot))return costSet(0,c,'Panaka: kostenlos an Naboo-Site',slot);
 if(discount)n+=costTerm(-discount,c,'Theed Palace: eigener Deploy-Rabatt',slot);
 if(otDroid(c)&&/infantry/i.test(c.name+' '+c.subType))for(const e of otDistinct(origAt(side,slot,'Dark:206')))n+=costTerm(-1,e.card,'Battle Droid Officer: Infanterie Deploy −1',slot);
 for(const e of origAt(PremiereGame.otherSide(side),slot,'Dark:2335'))if(cardAbility(c)>=6&&!isDroid(c))n+=costTerm(4,e.card,'SSA-1015: gegnerischer Jedi Deploy +4',slot);
 for(const e of origAt(PremiereGame.otherSide(side),slot,'Dark:2336'))if(seTrait(c,'spy')||seTrait(c,'smuggler'))n+=costTerm(4,e.card,'SSA-306: Spy / Smuggler Deploy +4',slot);
 return costFloor(n);};
craftDeployCost=function(c,loc,side,...args){let n=origTheedBase.craftCost(c,loc,side,...args);if(!origEnabled()||n===null)return n;const slot=state.locations.indexOf(loc);
 if((Object.hasOwn(otBravoPilots,c.id)&&otNaboo(slot))||(c.id==='Dark:725'&&(otNaboo(slot)||otSameBattleship(side,slot)))||(['Dark:726','Dark:727'].includes(c.id)&&otSameBattleship(side,slot)))n+=costTerm(-1,c,'Theed Palace: Schiff-Deploy −1',slot);
 if(otDroidShip(c))for(const e of origAt(PremiereGame.otherSide(side),slot).filter(e=>e.card.id==='Light:1535'&&e.carriers.some(host=>host.id==='Light:324')))n+=costTerm(2,e.card,'Rya an Bord von Bravo 4: Droid-Starfighter Deploy +2',slot);
 return costFloor(n);};
cardPowerModifier=function(c,side,slot,...args){let n=origTheedBase.power(c,side,slot,...args);if(!origEnabled())return n;const own=otPhysical(side,slot),rival=otPhysical(PremiereGame.otherSide(side),slot),live=origLive(c);
 if(otGungan(c))for(const t of origAt(side,slot,'Light:371'))if(c!==t.card)n+=combatTerm(1,t.card,'Captain Tarpals: anderer Gungan');
 if(live&&c.id==='Light:1088'&&otNaboo(slot)&&battleSession&&battleSession.initiator!==side)n+=combatTerm(4,c,'Gungan Guard verteidigt auf Naboo');
 if(live&&c.id==='Light:2135'&&!otNaboo(slot))n+=combatTerm(-1,c,'Royal Naboo Security Officer außerhalb Naboo');
 if(live&&c.id==='Dark:1305'&&battleSession?.initiator===side)n+=combatTerm(1,c,'Infantry Battle Droid greift an');
 if(live&&c.id==='Dark:1885')n+=combatTerm(rival.filter(c=>!isDroid(c)&&cardAbility(c)>=6).length,c,'OWO-1: gegnerische Jedi');
 if(otDroid(c))for(const e of origAt(side,slot,'Dark:2335'))if(e.card!==c&&rival.some(c=>!isDroid(c)&&cardAbility(c)>=6))n+=combatTerm(1,e.card,'SSA-1015 mit gegnerischem Jedi');
 if(live&&c.id==='Dark:2337'&&own.some(x=>x!==c&&otDroid(x)))n+=combatTerm(3,c,'SSA-719 mit anderem Battle Droid');
 if(live&&c.id==='Dark:2140'&&own.some(otDroid))n+=combatTerm(2,c,'Rune Haako mit Battle Droid');
 if(c.origTheedPower?.turn===state.game.timing.turn)n+=combatTerm(c.origTheedPower.amount,c,'Bok Askol: Power bis Zugende');
 return n;};
cardForfeitValueAt=function(c,side,slot,...args){let n=origTheedBase.forfeit(c,side,slot,...args);if(!origEnabled()||n===null)return n;
 if(otGungan(c))for(const e of otDistinct(origAt(side,slot,'Light:1087')))n+=V3Forfeit.add(2,e.card,'Gungan General: Gungan Forfeit +2');
 if(otGungan(c)||otRepublic(c))for(const e of otDistinct(origAt(PremiereGame.otherSide(side),slot,'Dark:1305')))n+=V3Forfeit.add(-1,e.card,'Infantry Battle Droid: Forfeit −1');
 if(origLive(c)&&c.id==='Dark:2417'&&origEntry(c)?.carriers.some(otAAT)&&c===origEntry(c).carriers.find(otAAT)?.occupants?.find(o=>o.role==='pilot'&&o.card===c)?.card)n+=V3Forfeit.add(2,c,'Tank Commander als AAT-Pilot');
 if(otBravoPilot(c))for(const e of origAt(side,slot,'Light:322'))if(isSystem(state.locations[slot])&&otNaboo(slot))n+=V3Forfeit.add(2,e.card,'Bravo 2: Bravo-Piloten am Naboo-System');return Math.max(0,n);};
craftStats=function(c,slot,...args){const s=origTheedBase.stats(c,slot,...args);if(!origEnabled()||!s.powered)return s;const side=origOwner(c);
 for(const o of c.occupants??[])if(o.role==='pilot'&&PremiereUnits.active(o.card)&&origLive(o.card)){
  if(o.card.id==='Light:1823')s.power+=combatTerm(2,o.card,'Ellberger: Pilot Power +2','craftPower');
  if(o.card.id==='Dark:207')s.power+=combatTerm(otBattleship(c)?1:0,o.card,'Battle Droid Pilot: Battleship +1 zusätzlich','craftPower');
  if(o.card.id==='Dark:357'&&PremiereUnits.capital(c))s.power+=combatTerm(3,o.card,'Daultay Dofine: Capital-Ship-Pilot','craftPower');
  if(o.card.id==='Dark:2417'&&otAAT(c))s.power+=combatTerm(3,o.card,'Tank Commander: AAT-Pilot','craftPower');
 }
 if(otBattleship(c)&&otNaboo(slot))for(const e of origAt(PremiereGame.otherSide(side),slot,'Light:325'))s.power+=combatTerm(-1,e.card,'Bravo 5: gegnerisches Battleship Power −1','craftPower');
 if(origLive(c)&&c.id==='Dark:728'&&otSameBattleship(side,slot))s.power+=combatTerm(3,c,'DFS-327 beim eigenen Battleship','craftPower');
 if(origLive(c)&&c.id==='Dark:134'&&Number.isFinite(s.landspeed))s.landspeed=Math.min(c.landspeed,s.landspeed);
 return s;};
battleImmunity=function(side,c,slot,...args){let n=origTheedBase.immune(side,c,slot,...args);if(!origEnabled())return n;const raise=(value,source,label)=>{n=V3Protection.max(n,value,source,label);};
 if(origLive(c)){
  if(Object.hasOwn(otBravoPilots,c.id)&&otMatch(c))raise(c.id==='Light:325'?3:4,c,'Bravo-Schiff mit passendem Piloten');
  if(c.id==='Dark:44')raise(5,c,'AAT Assault Leader');if(c.id==='Dark:134')raise(4,c,'Armored Attack Tank');
  if(['Dark:1711','Dark:2641','Dark:2642'].includes(c.id))raise(c.id!=='Dark:1711'&&otPresent(side,slot).some(x=>otAAT(x)||x.id==='Dark:2268')?5:3,c,'MTT: gedruckte Immunität');
  if(c.id==='Dark:633')raise(Infinity,c,'Darth Sidious: immun gegen Attrition');
  if(c.id==='Light:1616')raise(otNaboo(slot)?5:3,c,'Mace Windu: Naboo-Immunität');
  if(c.id==='Light:1891'&&otNaboo(slot))raise(5,c,'Panaka auf Naboo');
  if(c.id==='Dark:1801')raise(2*otPhysical(side,slot).filter(otDroid).length,c,'Nute Gunray: zweimal anwesende Presence-Droiden');
 }
 const queen=otPresent(side,slot).find(x=>x.id==='Light:1973');if(queen&&(c===queen||otRepublic(c)))raise(3,queen,'Queen Amidala: Republic-Immunität');
 for(const e of origAt(side,slot).filter(e=>e.card.id==='Dark:134'||e.card.id==='Dark:44'))for(const o of e.card.occupants??[])if(o.role==='pilot'&&o.card.id==='Dark:2417'&&c!==o.card&&otDroid(c)&&origLive(o.card))raise(4,o.card,'Tank Commander: andere Presence-Droiden');
 if(c.type==='Starship')for(const o of c.occupants??[])if(origLive(o.card)&&PremiereUnits.active(o.card)){if(o.card.id==='Dark:357'&&c.id==='Dark:275')raise(5,o.card,'Dofine auf Blockade Flagship');if(o.card.id==='Dark:2265'&&otBattleship(c))raise(4,o.card,'Sil Unch auf Battleship');}
 return n;};
weaponShot=function(w,h,t,...args){const shot=origTheedBase.shot(w,h,t,...args);if(!shot||!origEnabled())return shot;const e=origEntry(t);if(!e)return shot;const ours=otPresent(e.side,e.slot);
 if(otGungan(t)&&seTrait(t,'leader')&&ours.some(c=>c.id==='Light:1088'))return null;
 if(ccPersona(t,'Amidala')&&otNaboo(e.slot)&&ours.some(c=>c.id==='Light:1891'))return null;
 if(seTrait(t,'leader')&&battleSession&&ours.some(c=>c.id==='Light:1392')&&ours.some(c=>ccPersona(c,'Amidala')||ccPersona(c,'Leia')))return null;return shot;};

const otExtraBase={destinyRows:seDestinyCardRows,drain:forceDrainEffects,ability:battleAbilityAt};
const otBossNass=side=>origAll(side,'Light:307').find(e=>otUnderwater(e.slot)&&origPhysicalEntries(side).filter(e=>e.card.type==='Character'&&otNaboo(e.slot)).every(e=>otGungan(e.card)));
const otBravoPilot=c=>c.pilot&&(origEntry(c)?.carriers.some(host=>Object.hasOwn(otBravoPilots,host.id))||['Light:1519','Light:1535','Light:1822','Light:1823','Light:2112'].includes(c.id)||/bravo squadron/i.test(c.lore??''));
battleDestinyDrawCount=function(side,slot,...args){let n=origTheedBase.draws(side,slot,...args);if(!origEnabled()||n===null)return n;const members=battleCandidates(side,slot).filter(origLive),all=otPhysical(side,slot),system=isSystem(state.locations[slot]),hasOtherDroid=c=>all.some(x=>x!==c&&otDroid(x));let minimum=0;
 if(isSite(state.locations[slot])&&otNaboo(slot)&&otBossNass(side))n++;
 for(const c of otDistinct(members)){
  const carrier=origEntry(c)?.carriers?.[0],pilot=carrier?.occupants?.some(o=>o.card===c&&o.role==='pilot');
  if(c.id==='Light:1982'&&PremiereGame.sides.flatMap(s=>battleCandidates(s,slot)).some(t=>ccPersona(t,'Maul')&&origEntry(t)&&origEntry(c)&&origSame(origEntry(c),origEntry(t))))n++;
  if(c.id==='Light:321'&&otMatch(c))minimum=Math.max(minimum,1);
  if(c.id==='Light:1535'&&carrier?.id==='Light:324'||c.id==='Light:1822'&&carrier?.id==='Light:322')minimum=Math.max(minimum,1);
  if(c.id==='Light:2112'&&pilot&&system&&battleCandidates(side,slot).filter(x=>Object.hasOwn(otBravoPilots,x.id)&&craftStats(x,slot).powered).length>=2)n+=2;
  if(c.id==='Light:2135'&&otNaboo(slot)&&isSite(state.locations[slot])&&origPhysicalEntries(side).filter(e=>e.card.id==='Light:2135').filter(e=>e.card!==c&&isSite(state.locations[e.slot])&&otNaboo(e.slot)).length>=3)minimum=Math.max(minimum,1);
  if(c.id==='Dark:44'&&craftStats(c,slot).powered&&all.some(x=>x!==c&&otAAT(x))||c.id==='Dark:134'&&craftStats(c,slot).powered&&all.some(otDroid))n+=2;
  if(['Dark:8','Dark:2335','Dark:2336'].includes(c.id)&&isSite(state.locations[slot])&&hasOtherDroid(c))minimum=Math.max(minimum,1);
  if(c.id==='Dark:1885'&&isSite(state.locations[slot])&&hasOtherDroid(c))minimum=Math.max(minimum,2);
  if(c.id==='Dark:207'&&pilot&&otBattleship(carrier)||c.id==='Dark:2265'&&otBattleship(carrier)||c.id==='Dark:2417'&&pilot&&otAAT(carrier)||c.origTheedDestinyTurn===state.game.timing.turn)minimum=Math.max(minimum,1);
 }
 n=Math.max(minimum,n);if(system&&otPresent(PremiereGame.otherSide(side),slot).some(c=>c.id==='Dark:727'&&otWith(c,otDroidShip)))n=Math.min(1,n);return Math.max(minimum,n);};
seDestinyCardRows=function(side,card,kind){const rows=otExtraBase.destinyRows(side,card,kind);if(!origEnabled())return rows;const slot=battleSession?.site;
 if(kind==='battle'&&battleSession){const members=activeBattleUnits(side).filter(origLive),enemy=PremiereGame.otherSide(side);
  for(const c of otDistinct(members)){
   if(c.id==='Light:1038')rows.push(V3Battle.row(Math.min(3,otPhysical(side,slot).filter(c=>/royal naboo security/i.test(c.name)).length),c,'Gian Speeder: Royal Naboo Security (Maximum +3)'));
   if(c.id==='Light:1088'&&battleSession.initiator!==side&&otNaboo(slot)&&otGungan(card))rows.push(V3Battle.row(3,c,'Gungan Guard: Gungan als Battle Destiny'));
  }
  for(const {card:c} of otDistinct(origAt(enemy,slot))){
   if(c.id==='Light:323'&&isSystem(state.locations[slot])&&otNaboo(slot))rows.push(V3Battle.row(-1,c,'Bravo 3 am Naboo-System'));
   if(c.id==='Light:1822'&&origEntry(c)?.carriers.some(h=>h.id==='Light:322'))rows.push(V3Battle.row(-2,c,'Dolphe in Bravo 2'));
  }
 }
 if(['battle','weapon'].includes(kind)&&(otDroid(card)||otAAT(card))){const nute=origAll(side,'Dark:1801')[0];if(nute)rows.push(V3Battle.row(1,nute.card,'Nute Gunray: Presence-Droide / AAT als Destiny'));}return rows;};
const otTotalDestinyBase=hothBattleDestinyResult;
hothBattleDestinyResult=function(side,draws,totals,...args){const result=otTotalDestinyBase(side,draws,totals,...args);if(origEnabled()&&battleSession&&draws.some(d=>!d.cancelled)){const source=activeBattleUnits(side).find(c=>c.id==='Dark:206'&&origLive(c)&&otWith(c,otDroid)),key=side.toLowerCase()+'Destiny';if(source&&Number.isFinite(battleSession[key])){battleSession[key]++;(battleSession.seBattleDestinyRows??={})[side]=[...(battleSession.seBattleDestinyRows?.[side]??[]),{source:V3Battle.ref(source),value:1,label:'Battle Droid Officer mit anderem Battle Droid'}];}}return result;};
origBattleDestinySchedulers.push(x=>PremiereGame.sides.flatMap(side=>otDistinct(activeBattleUnits(side).filter(origLive)).flatMap(c=>{const carrier=origEntry(c)?.carriers?.[0],pilot=carrier?.occupants?.some(o=>o.role==='pilot'&&o.card===c);return pilot&&(c.id==='Light:1519'&&carrier.id==='Light:323'&&otPhysical(PremiereGame.otherSide(side),x.site).some(otBattleship)||c.id==='Light:1823'&&carrier.id==='Light:325'&&otPhysical(PremiereGame.otherSide(side),x.site).some(otDroidShip))?[{side,purpose:'attrition',count:1,source:c}]:[];})));
forceDrainEffects=function(side,slot,...args){let p=otExtraBase.drain(side,slot,...args);if(!p||!origEnabled())return p;const rows=[];
 if(isSystem(state.locations[slot])&&otNaboo(slot))for(const e of origAt(side,slot,'Light:324'))rows.push(V3DrainTrace.term('modifier',1,e.card,'Bravo 4 am Naboo-System',slot));
 if(state.locations[slot]?.locationTags?.includes('Swamp'))for(const e of otDistinct(origAt(side,slot,'Light:1405')))rows.push(V3DrainTrace.term('modifier',1,e.card,'Kaadu am Sumpf',slot));
 for(const e of origAll(PremiereGame.otherSide(side),'Dark:1885'))if(adjacentSites(e.slot,slot))rows.push(V3DrainTrace.term('modifier',-1,e.card,'OWO-1 am benachbarten Ort',e.slot));return V3DrainTrace.modify(p,rows);};
battleAbilityAt=function(c,slot,...args){if(origEnabled()&&(seTrait(c,'spy')||seTrait(c,'smuggler'))&&origAt(PremiereGame.otherSide(origOwner(c)),slot,'Dark:2336').length)return 0;return otExtraBase.ability(c,slot,...args);};

const OriginalTheedUnitsImplemented=new Set();
OriginalRules.addImplementation('theed-units',OriginalTheedUnitsImplemented);

function origTheedBattleDestinyMinimum(side,slot){if(!origEnabled())return 0;let minimum=0;const members=battleCandidates(side,slot).filter(origLive),all=otPhysical(side,slot);for(const c of members){const carrier=origEntry(c)?.carriers?.[0],pilot=carrier?.occupants?.some(o=>o.role==='pilot'&&o.card===c),other=all.some(x=>x!==c&&otDroid(x));if(c.id==='Light:321'&&otMatch(c)||c.id==='Light:1535'&&carrier?.id==='Light:324'||c.id==='Light:1822'&&carrier?.id==='Light:322'||['Dark:8','Dark:2335','Dark:2336'].includes(c.id)&&isSite(state.locations[slot])&&other||c.id==='Dark:207'&&pilot&&otBattleship(carrier)||c.id==='Dark:2265'&&otBattleship(carrier)||c.id==='Dark:2417'&&pilot&&otAAT(carrier)||c.origTheedDestinyTurn===state.game.timing.turn)minimum=Math.max(minimum,1);if(c.id==='Dark:1885'&&isSite(state.locations[slot])&&other)minimum=2;if(c.id==='Light:2135'&&otNaboo(slot)&&isSite(state.locations[slot])&&origPhysicalEntries(side).filter(e=>e.card.id==='Light:2135'&&e.card!==c&&isSite(state.locations[e.slot])&&otNaboo(e.slot)).length>=3)minimum=Math.max(minimum,1);}const o=typeof otObjective==='function'&&otObjective(side);if(o?.flipped&&o.card.id==='Dark:6418'&&isSite(state.locations[slot])){const d=members.filter(otDroid);if(new Set(d.map(origTitle)).size>=2||d.length&&members.some(c=>seTrait(c,'neimoidian')))minimum=2;}return minimum;}
