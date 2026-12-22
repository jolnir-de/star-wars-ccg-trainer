'use strict';
const seCharacterBase={power:cardPowerModifier,forfeit:cardForfeitValueAt,immunity:battleImmunity,cost:crewDeployCost,deploy:characterLocationAllowed,craft:craftStats,draws:battleDestinyDrawCount,attrition:battleAttritionAgainst,weapon:weaponShot,weaponDestiny:hothWeaponDestiny,apply:applyWeaponResult,statsCost:craftDeployCost,battlePower:hothBattlePower,total:hothBattleDestinyResult,travel:travelOptions};
const seSameSide=(side,slot,predicate)=>seAll(side).some(e=>e.slot===slot&&predicate(e.card));
const seSamePlanet=(side,planet,predicate)=>seAll(side).some(e=>sePlanet(state.locations[e.slot],planet)&&predicate(e.card));
const sePalace=slot=>jpPalace(state.locations[slot]);
const seCity=slot=>CloudCityRules.city(state.locations[slot]);
const seNight=slot=>!!PremiereLocations.conditions(state,slot,'Light').night;
const seMusicians=(side,slot)=>sePresent(side,slot).filter(c=>seTrait(c,'musician'));
const seIncomCraft=card=>['Starship','Vehicle'].includes(card?.type)&&/\bX-wing|\bT-47|\bT-16|\bZ-95/i.test(card.subType??'');
function seIncomRelated(entry,slot){const loc=state.locations[entry.slot],planet=sitePlanet(loc)??(isSystem(loc)?locationTitle(loc):null);return entry.slot===slot||planet&&sePlanet(state.locations[slot],planet);}
function seIncomEmpowered(entry,side){return PremiereLocations.presentCards(state,side,PremiereLocations.physicalPlace(entry)).some(c=>seTrait(c,'maintenance droid'));}
function seCharacterPower(card,side,slot){
 const enemy=PremiereGame.otherSide(side),loc=state.locations[slot],planet=isSite(loc)?sitePlanet(loc):CloudCityRules.cloud(loc)?ccPlanet(loc):null,present=sePresent(side,slot),opponents=sePresent(enemy,slot),id=card.id;
 if(id==='Light:474')return planet==='yavin 4'?2:0;
 if(['Light:1024','Light:2230','Dark:2233','Dark:2237'].includes(id))return planet==='hoth'?0:-1;
 if(id==='Light:1082')return planet==='yavin 4'?0:-1;
 if(id==='Light:1109')return /swamp/.test(seTitle(loc))?1:0;
 if(id==='Light:1396')return planet==='endor'||seMusicians(side,slot).some(c=>c!==card)?2:0;
 if(id==='Light:1666')return seNight(slot)?2:0;
 if(id==='Light:1687')return jpAtAudience(side,'Light:128')?1:0;
 if(id==='Light:1760')return seMusicians(side,slot).some(c=>c!==card)?3:0;
 if(id==='Light:2018')return planet==='ralltiir'&&isSite(loc)?2:0;
 if(['Light:2228','Dark:2236'].includes(id))return seCity(slot)?2:0;
 if(id==='Light:2486')return opponents.some(c=>PremiereUnits.hasSubtype(c,"Alien")&&cardAbility(c)>3)?3:0;
 if(id==='Light:2822')return Number(planet==='kashyyyk'||/jungle|forest/.test(seTitle(loc)))+Number(opponents.concat(present).some(c=>PremiereUnits.hasSubtype(c,"Imperial")));
 if(id==='Light:2850')return planet==='yavin 4'&&isSite(loc)?0:-1;
 if(id==='Dark:320')return /cantina/.test(seTitle(loc))?2:0;
 if(['Dark:542','Dark:2235'].includes(id))return planet==='death star'?0:-1;
 if(id==='Dark:549')return planet==='death star'?0:-2;
 if(id==='Dark:750')return seName(loc,'Tatooine: Mos Eisley')?2:0;
 if(id==='Dark:1015')return opponents.some(c=>seTrait(c,'smuggler'))?2:0;
 if(id==='Dark:1561')return loc?.cardIcons?.includes('Scomp Link')?2:0;
 if(id==='Dark:1772')return card.seNiadoPower?.turn===state.game.timing.turn?card.seNiadoPower.amount:0;
 if(id==='Dark:2136')return (card.weapons??[]).some(w=>seName(w,'Gaderffi Stick')&&seLive(w))?3:0;
 if(id==='Dark:2145')return planet==='coruscant'&&isSite(loc)?2:0;
 if(id==='Dark:2169')return planet==='tatooine'?0:-1;
 if(id==='Dark:2668')return sePalace(slot)?2:0;
 return 0;
}
cardPowerModifier=function(card,side,slot,...args){
 let power=seCharacterBase.power(card,side,slot,...args);if(!seEnabled()||card.type!=='Character')return power;
 if(seLive(card)&&card.set==='7')power+=combatTerm(seCharacterPower(card,side,slot),card,'Bedingter Charakter-Spieltext');
 const enemy=PremiereGame.otherSide(side);
 if(seTrait(card,'jawa'))for(const e of seAll(enemy,'Dark:750').filter(e=>e.slot===slot))power+=combatTerm(-1,e.card,'Dodo Bodonawieedo schwächt gegnerische Jawas');
 if(seTrait(card,'musician')){const umpass=seAll(side,'Dark:2668').find(e=>e.slot===slot&&e.card!==card);if(umpass)power+=combatTerm(2,umpass.card,'Umpass-stay unterstützt andere Musiker');}
 if(seNight(slot)&&isSite(state.locations[slot])&&['Imperial','Alien'].some(type=>PremiereUnits.hasSubtype(card,type))){const tooex=seAll(side,'Dark:3').find(e=>e.slot===slot&&PremiereLocations.physicalPlace(e)===slot);if(tooex)power+=combatTerm(2,tooex.card,'2X-7KPR bei Nighttime');}
 return power;
};
cardForfeitValueAt=function(card,side,slot,...args){
 let value=seCharacterBase.forfeit(card,side,slot,...args);if(!seEnabled())return value;
 const add=(n,c,label)=>{value+=V3Forfeit.add(n,c,label);};
 if(seLive(card)&&card.id==='Light:349'&&seSameSide(side,slot,c=>ccPersona(c,'Fixer')))add(1,card,'Camie bei Fixer');
 if(seLive(card)&&card.id==='Light:1687'&&jpAtAudience(side,'Light:128'))add(1,card,'Ardon Crell in Audience Chamber');
 if(seLive(card)&&card.id==='Light:2850'&&sePresent(side,slot).some(c=>c.subType==='Rebel'&&seTrait(c,'leader')))add(2,card,'Yavin 4 Trooper mit Rebel-Anführer');
 if(seLive(card)&&card.id==='Dark:2145'&&sitePlanet(state.locations[slot])==='coruscant')add(2,card,'Rystall auf Coruscant');
 if(card.pilot){const lobel=seAll(PremiereGame.otherSide(side),'Dark:1560').find(e=>e.slot===slot);if(lobel)add(-2,lobel.card,'Lobel schwächt gegnerische Piloten');}
 if(PremiereUnits.hasSubtype(card,"Alien")&&card.uniquenessLimit!==1){const jabba=seAll(side,'Dark:1344').find(e=>sePalace(e.slot)&&seSetupMatch(state.locations[e.slot],'Audience Chamber'));if(jabba)add(2,jabba.card,'Jabba in Audience Chamber');}
 if(seTrait(card,'musician')){const greeata=seAll(side,'Dark:1072').find(e=>seSetupMatch(state.locations[e.slot],'Audience Chamber')&&e.card!==card);if(greeata)add(3,greeata.card,'Greeata in Audience Chamber');}
 if(card.type==='Starship'&&/\bTIE\/ln\b/i.test(card.subType)){const vengeance=seAll(side,'Dark:2712').find(e=>e.slot===slot);if(vengeance)add(2,vengeance.card,'Vengeance unterstützt TIE/lns');}
 if(card.seCharmed?.turn===state.game.timing.turn&&v3ForfeitReductionAllowed(card,side,slot))return V3Forfeit.set(0,card.seCharmed.source,'Rystall: verzaubert bis Zugende',card);
 return value===null?null:Math.max(0,value);
};
characterLocationAllowed=function(card,loc,...args){
 if(seEnabled()&&card.set==='7'){
  const p=sitePlanet(loc)??locationTitle(loc),slot=state.locations.indexOf(loc);
  if(['Light:219','Light:2548','Light:2692','Dark:1239','Dark:1762','Dark:2136','Dark:2681'].includes(card.id)&&p!=='tatooine')return false;
  if(card.id==='Light:2850'&&!(p==='yavin 4'&&isSite(loc)||/jungle/.test(seTitle(loc))))return false;
  if(card.id==='Dark:2169'&&!(p==='tatooine'||/desert/.test(seTitle(loc))))return false;
  if(card.id==='Dark:1561'&&!seCity(slot))return false;
  if(card.id==='Dark:295'&&p!=='tatooine'&&!seSameSide(seOwner(card),slot,c=>ccPersona(c,'Jabba')))return false;
 }
 return seCharacterBase.deploy(card,loc,...args);
};
crewDeployCost=function(card,side,loc,...args){
 let cost=seCharacterBase.cost(card,side,loc,...args);if(!seEnabled())return cost;
 const slot=state.locations.indexOf(loc),planet=sitePlanet(loc)??locationTitle(loc),add=(n,source,label)=>{cost+=costTerm(n,source,label,slot);};
 if(seLive(card)){
  if(card.id==='Light:349'&&seName(loc,'Tatooine: Anchorhead'))return costSet(0,card,'Camie deployt kostenlos nach Anchorhead');
  if(card.id==='Light:1687'&&(/farm/.test(seTitle(loc))||planet==='tatooine'&&loc.locationTags?.includes('Exterior')))add(-1,card,'Moisture Farmer: Farm / Tatooine außen');
  if(card.id==='Light:1628'&&loc.locationTags?.includes('Rebel Base'))add(-2,card,'Major Palo Torshan: Rebel Base');
  if(card.id==='Dark:2239'&&planet==='death star')add(-2,card,'Sergeant Torent auf Death Star');
  if(['Light:2228','Dark:2236'].includes(card.id)&&seCity(slot)&&seSamePlanet(side,'bespin',c=>ccPersona(c,'Lando')))return costSet(0,card,'Stadtwache deployt kostenlos mit Lando auf Bespin');
 }
 for(const e of seAll(side)){if(e.slot!==slot)continue;const c=e.card;
  if(c.id==='Dark:1344'&&PremiereUnits.hasSubtype(card,"Alien"))add(-1,c,'Jabba: Alien deploy −1');
  if(c.id==='Dark:1072'&&c.id!==card.id&&seTrait(card,'rodian'))add(-1,c,'Greeata: andere Rodians deploy −1');
  if(c.id==='Dark:1612'&&PremiereUnits.bountyHunter(card)){if(ccPersona(card,'Boba Fett'))return costSet(0,c,'Lyn Me: Boba Fett deployt kostenlos');add(-1,c,'Lyn Me: Bounty Hunter deploy −1');}
  if(c.id==='Dark:2233'&&planet==='hoth'&&seTrait(card,'snowtrooper'))add(-1,c,'Bursk: Snowtrooper deploy −1');
  if(c.id==='Dark:2235'&&planet==='death star'&&seTrait(card,'death star trooper'))add(-1,c,'Enfield: Death Star trooper deploy −1');
 }
 const greeata=seAll(side,'Dark:1072').find(e=>seSetupMatch(state.locations[e.slot],'Audience Chamber'));if(greeata&&card.id!=='Dark:1072'&&seTrait(card,'musician'))add(-1,greeata.card,'Greeata in Audience Chamber: Musiker deploy −1');
 const enemy=PremiereGame.otherSide(side),im4=seAll(enemy,'Dark:1252').find(e=>e.slot===slot&&seSameSide(enemy,slot,c=>seTrait(c,'trooper')));if(im4&&card.subType==='Rebel')add(2,im4.card,'IM4 mit Trooper: gegnerische Rebels deploy +2');
 return costFloor(cost);
};
craftStats=function(card,slot,...args){
 const stats=seCharacterBase.craft(card,slot,...args);if(!seEnabled()||!stats.powered)return stats;
 for(const o of seCrew(card)){const p=o.card;if(!seLive(p))continue;
  if(o.role==='pilot'&&['Light:2018','Dark:286'].includes(p.id)){stats.power+=combatTerm(2,p,'Power des eingesetzten Piloten','craftPower');if(Number.isFinite(stats.maneuver))stats.maneuver+=V3CombatTrace.term('maneuver',1,p,'Pilot: Maneuver +1');}
  if(o.role==='pilot'&&p.id==='Light:329')stats.power+=combatTerm(2,p,'Bren Quersey: durch Scan belegter Power-Bonus','craftPower');
  if(o.role==='pilot'&&p.id==='Dark:1864'&&PremiereUnits.tie(card))stats.power+=combatTerm(1,p,'OS-72-10: zusätzlicher TIE-Power-Bonus','craftPower');
  if(o.role==='pilot'&&p.id==='Dark:1876'&&card.characteristics?.includes('Independent (starship)'))stats.power+=combatTerm(1,p,'Outer Rim Scout: zusätzlicher Independent-Bonus','craftPower');
  if(o.role==='driver'&&p.id==='Dark:2394'){stats.power+=combatTerm(2,p,'Swoop Mercenary als Fahrer','craftPower');if(/swoop/i.test(card.name))stats.landspeed+=3;}
  if(p.id==='Light:1998'&&PremiereUnits.capital(card)){stats.power+=combatTerm(1,p,'R3-T2 an Bord','craftPower');if(Number.isFinite(stats.hyperspeed))stats.hyperspeed+=2;}
 }
 return stats;
};
battleImmunity=function(side,card,slot,...args){
 let value=seCharacterBase.immunity(side,card,slot,...args);if(!seEnabled())return value;
 if(seLive(card)){
  if(card.id==='Light:337')value=V3Protection.max(value,PremiereGame.sides.flatMap(s=>sePresent(s,slot)).filter(c=>PremiereUnits.hasSubtype(c,"Imperial")).length,card,'Bron Burs: Zahl der anwesenden Imperials');
  if(card.id==='Light:1666')value=V3Protection.max(value,sePresent(side,slot).filter(c=>PremiereUnits.hasSubtype(c,"Alien")).length,card,'Melas: Zahl eigener anwesender Aliens');
  if(card.id==='Light:683'&&(card.weapons??[]).some(w=>/blaster/i.test(w.name)&&seLive(w)))value=V3Protection.max(value,5,card,'Debnoli mit Blaster');
  if(card.id==='Dark:1632'&&seNight(slot))value=V3Protection.max(value,4,card,'Makurth bei Nighttime');
  if(card.id==='Dark:2233'&&battleSession&&sitePlanet(state.locations[slot])==='hoth')value=V3Protection.max(value,3,card,'Bursk im Battle auf Hoth');
 }
 if(seTrait(card,'musician')){const support=seAll(side,'Dark:2668').find(e=>e.slot===slot&&e.card!==card);if(support)value=V3Protection.max(value,3,support.card,'Umpass-stay schützt andere Musiker');}
 if(seNight(slot)&&isSite(state.locations[slot])&&['Alien','Imperial'].some(type=>PremiereUnits.hasSubtype(card,type))){const source=seAll(side,'Dark:3').find(e=>e.slot===slot);if(source)value=V3Protection.max(value,3,source.card,'2X-7KPR bei Nighttime');}
 if(seIncomCraft(card)){const eng=seAll(side,'Light:1297').filter(e=>seIncomRelated(e,slot)).sort((a,b)=>Number(seIncomEmpowered(b,side))-Number(seIncomEmpowered(a,side)))[0];if(eng)value=V3Protection.max(value,seIncomEmpowered(eng,side)?5:3,eng.card,'Incom Engineer am gleichen / verwandten Ort');}
 if(PremiereUnits.capital(card)){const r3=seCrew(card).find(o=>o.card.id==='Light:1998'&&seLive(o.card));if(r3)value=V3Protection.max(value,4,r3.card,'R3-T2 an Bord');}
 if(PremiereUnits.tie(card)&&seOnCloud(slot)){const p=seCrew(card).find(o=>o.role==='pilot'&&o.card.id==='Dark:1864'&&seLive(o.card));if(p)value=V3Protection.max(value,seName(card,'Obsidian 10')?6:4,p.card,'OS-72-10 steuert TIE im Cloud-Sektor');}
 return value;
};
battleDestinyDrawCount=function(side,slot,...args){
 let n=seCharacterBase.draws(side,slot,...args);if(!seEnabled()||n===null)return n;
 const members=battleCandidates(side,slot);
 for(const c of members){if(!seLive(c))continue;
  if(c.id==='Light:337'&&isSite(state.locations[slot])&&members.filter(m=>m.type==='Character').length===1)n=Math.max(n,1);
  if(c.id==='Dark:2394'&&sePresent(side,slot).filter(m=>m.id==='Dark:2394').length>=2)n=Math.max(n,1);
  if(c.id==='Light:2230'&&members.some(m=>m!==c&&seTrait(m,'echo base trooper'))||c.id==='Dark:2235'&&members.some(m=>m!==c&&seTrait(m,'death star trooper'))||c.id==='Dark:2237'&&sitePlanet(state.locations[slot])==='hoth'&&members.some(m=>m!==c&&seTrait(m,'snowtrooper')))n++;
  if(['Light:2548','Dark:1762'].includes(c.id)&&members.filter(m=>m!==c&&seTrait(m,'jawa')).length>=2)n++;
  if(c.type==='Starship'||c.type==='Vehicle')for(const o of seCrew(c))if(o.role==='pilot'&&seLive(o.card)){
   if(o.card.id==='Light:2018'&&state.locations.some(l=>isSystem(l)&&seName(l,'Ralltiir'))&&c.type==='Starship'||o.card.id==='Dark:1876'&&c.characteristics?.includes('Independent (starship)'))n=Math.max(n,1);
   if(o.card.id==='Dark:1864'&&PremiereUnits.tie(c)&&seOnCloud(slot))n++;
  }
 }
 return n;
};
weaponShot=function(weapon,host,target,defense){
 const shot=seCharacterBase.weapon(weapon,host,target,defense);if(!shot||!seEnabled())return shot;
 if(host.id==='Light:683'&&weapon.subType==='Character'&&seLive(host))V3Battle.change(shot,'bonus',shot.bonus+1,host,'Debnoli: gesamte Waffen-Destiny +1');
 if(host.id==='Dark:1239'&&/jawa/i.test(weapon.name)&&seLive(host))V3Battle.change(shot,'defense',shot.defense-3,host,'Iasa: gegnerischer Verteidigungswert −3');
 if(host.id==='Light:2822'&&seName(weapon,'Bowcaster'))V3Battle.change(shot,'cost',1,host,'Wookiee: Bowcaster-X = 1');
 return shot;
};
hothWeaponDestiny=function(side,shot,...args){
 let value=seCharacterBase.weaponDestiny(side,shot,...args);if(!seEnabled())return value;
 if(shot.host?.id==='Light:337'&&seLive(shot.host))value+=v3WeaponTerm(1,shot.host,'Bron Burs: jeder Waffen-Destiny-Draw +1');
 if(shot.target?.id==='Dark:1015'&&seLive(shot.target))value+=v3WeaponTerm(-1,shot.target,'Gela Yeens: jeder gegnerische Waffen-Destiny-Draw −1');
 return value;
};
applyWeaponResult=function(shot,opponent,slot,...args){
 if(seEnabled()&&shot.target.type==='Character'&&['Light:683','Dark:286'].includes(shot.host?.id)&&seLive(shot.host)&&['hit','zero'].includes(shot.effect))shot.effect='zero';
 if(seEnabled()&&shot.weapon?.subType==='Starship'&&seHasCrew(shot.host,(p,role)=>role==='pilot'&&p.id==='Light:1540'))for(const crew of seCrew(shot.target)){crew.card.dagobahForfeitZeroTurn=state.game.timing.turn;crew.card.v3ForfeitZeroSource=V3Battle.ref(seCrew(shot.host).find(o=>o.card.id==='Light:1540').card);if(typeof seOnForfeitReduced==='function')seOnForfeitReduced(crew.card);}
 return seCharacterBase.apply(shot,opponent,slot,...args);
};
