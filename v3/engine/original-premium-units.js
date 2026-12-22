'use strict';
// Original two-player and tournament products; older saved formats never enter
// these clauses. Printed pilot power is separate from printed ship power.
const origPremiumBase={allowed:characterLocationAllowed,cost:crewDeployCost,craftCost:craftDeployCost,power:cardPowerModifier,forfeit:cardForfeitValueAt,craft:craftStats,draws:battleDestinyDrawCount,drain:forceDrainEffects,guard:squadGuardReleased,hasDock:PremiereUnits.hasDock,accepts:PremiereUnits.accepts,roles:PremiereUnits.roles,weapon:weaponDeployCost,shot:weaponShot,weaponRows:seWeaponTotalRows,control:PremiereLocations.control,permanent:sePermanentPilotAdjust,weaponDestiny:hothWeaponDestiny};
const origPremiumSpecs={
 'Light:1608':{pilot:1,passenger:1},'Light:5552':{shared:1,power:2,ability:2},'Light:5849':{power:2,ability:2},'Light:5837':{shared:1,ability:1},'Dark:6408':{pilot:1,passenger:8,ability:1},
 'Light:1055':{shared:1,power:2,ability:2},'Light:2072':{power:2,ability:2},'Light:2910':{ability:1},'Dark:251':{power:2,ability:2},'Dark:775':{pilot:3,passenger:6,hangar:4,ability:2},'Dark:1819':{power:2,ability:2}
};
sePermanentPilotAdjust=function(c,n){n=origPremiumBase.permanent(c,n);return origEnabled()&&!c.pilotsEjected&&Number.isFinite(origPremiumSpecs[c.id]?.ability)?origPremiumSpecs[c.id].ability:n;};
PremiereUnits.registerExpansion({capacities:Object.entries(origPremiumSpecs).map(([id,s])=>[id,{pilot:s.pilot??0,passenger:s.passenger??0,...(s.shared?{shared:s.shared}:{}),...(s.hangar?{hangar:s.hangar}:{})}])});
const origPremiumLiveLoc=(slot,side)=>!!state.locations[slot]&&origLive(state.locations[slot])&&!!seLocationText(slot,side);
const origPremiumControls=(side,id)=>state.locations.flatMap((c,slot)=>c?.id===id&&origPremiumLiveLoc(slot,side)&&origPremiumBase.control(state,side,slot,cardAbility)===true?[{card:c,slot}]:[]);
const origPremiumGlobalSource=(id,printed)=>PremiereGame.sides.flatMap(actor=>origPremiumControls(actor,id).filter(e=>PremiereLocations.printedSide(state,e.slot,actor)===printed).map(e=>({...e,actor})))[0];
const origPremiumCorulag=side=>origPremiumGlobalSource(side==='Light'?'Light:556':'Dark:555',side);
const origPremiumNonunique=c=>!c.uniquenessLimit&&!c.genericLimit;
const origPremiumOwnCharacters=side=>origUnits().filter(e=>e.side===side&&e.card.type==='Character');
characterLocationAllowed=function(c,loc,...args){if(origEnabled()){
 const home={'Light:1590':['tatooine',2],'Dark:2693':['death star',2],'Light:5416':['hoth',3],'Dark:6734':['hoth',3]}[c.id];
 if(home&&(!sePlanet(loc,home[0])||origPremiumOwnCharacters(PremiereGame.otherSide(origOwner(c))).filter(e=>e.card.uniquenessLimit===1).length>=home[1]))return false;
 }return origPremiumBase.allowed(c,loc,...args);};
const origPremiumLeaderAt=(side,slot,subtype)=>origAt(side,slot).some(e=>PremiereLocations.present(state,e.card,slot)&&PremiereUnits.hasSubtype(e.card,subtype)&&seTrait(e.card,'leader'));
crewDeployCost=function(c,side,loc,...args){let n=origPremiumBase.cost(c,side,loc,...args);if(!origEnabled()||n===null)return n;const slot=state.locations.indexOf(loc);
 if(c.id===(side==='Light'?'Light:2054':'Dark:2358')&&origPremiumLeaderAt(side,slot,side==='Light'?'Rebel':'Imperial'))return costSet(0,c,'Recruit / Cadet bei eigenem Leader',slot);
 for(const source of origAll(side).filter(e=>['Light:131','Dark:388'].includes(e.card.id)))if(PremiereUnits.hasSubtype(c,'Alien')&&sePlanet(loc,'tatooine')&&(source.slot===slot||adjacentSites(source.slot,slot)))n+=costTerm(-1,source.card,'Alien am selben oder benachbarten Tatooine-Ort',slot);
 if(loc.id==='Dark:6357'&&origPremiumLiveLoc(slot,side)&&PremiereLocations.printedSide(state,slot,side)==='Dark'&&PremiereUnits.hasSubtype(c,'Imperial'))n+=costTerm(-1,loc,'Mountains: Imperial Deploy −1',slot);
 if(ccPersona(c,'Tarkin')&&loc.id==='Dark:880'&&origPremiumLiveLoc(slot,side)&&PremiereLocations.printedSide(state,slot,side)==='Dark')return costSet(0,loc,'Eriadu: Tarkin kostenlos',slot);
 return costFloor(n);};
craftDeployCost=function(c,loc,side,...args){let n=origPremiumBase.craftCost(c,loc,side,...args);if(!origEnabled()||n===null)return n;const slot=state.locations.indexOf(loc),mate={'Light:1055':'Dutch','Light:2072':'Red Leader','Dark:251':'Vader'}[c.id];
 if(mate&&(sePlanet(loc,side==='Light'?'yavin 4':'death star')||origAt(side,slot).some(e=>ccPersona(e.card,mate))))n+=costTerm(-2,c,'Heimatstandort oder passender Pilot: Deploy −2',slot);
 if(c.id==='Dark:1819'&&CloudCityRules.cloud(loc))n+=costTerm(-1,c,'Obsidian Squadron: Wolkensektor',slot);
 if(loc.id==='Dark:6357'&&origPremiumLiveLoc(slot,side)&&PremiereLocations.printedSide(state,slot,side)==='Dark'&&PremiereUnits.combat(c))n+=costTerm(-1,loc,'Mountains: Kampffahrzeug Deploy −1',slot);
 return costFloor(n);};
cardPowerModifier=function(c,side,slot,...args){let n=origPremiumBase.power(c,side,slot,...args);if(!origEnabled())return n;const type=PremiereUnits.hasSubtype(c,'Rebel')?'Rebel':PremiereUnits.hasSubtype(c,'Imperial')?'Imperial':null,col=type&&origPremiumCorulag(type==='Rebel'?'Light':'Dark');if(col&&origPremiumNonunique(c))n+=combatTerm(1,col.card,'Corulag: nicht-einzigartiger Charakter');
 if(isSite(state.locations[slot])&&sePlanet(state.locations[slot],'death star')&&['Luke','Obi-Wan'].some(p=>ccPersona(c,p)))for(const source of [origPremiumGlobalSource('Light:679','Light')].filter(Boolean))n+=combatTerm(2,source.card,'Level 6 Core Shaft Corridor: Luke / Obi-Wan');return n;};
cardForfeitValueAt=function(c,side,slot,...args){let n=origPremiumBase.forfeit(c,side,slot,...args);if(!origEnabled()||n===null||c.type!=='Character')return n;
 for(const luke of origAll(side,'Light:1590'))if(PremiereUnits.hasSkill(c,'warrior')&&(luke.slot===slot||adjacentSites(luke.slot,slot)))n+=V3Forfeit.add(1,luke.card,'Luke: Krieger am selben oder benachbarten Ort');
 for(const veers of origAt(side,slot,'Dark:6734'))if(seTrait(c,'snowtrooper'))n+=V3Forfeit.add(1,veers.card,'Veers: Snowtrooper');
 const type=PremiereUnits.hasSubtype(c,'Rebel')?'Rebel':PremiereUnits.hasSubtype(c,'Imperial')?'Imperial':null,col=type&&origPremiumCorulag(type==='Rebel'?'Light':'Dark');if(col&&origPremiumNonunique(c))n+=V3Forfeit.add(1,col.card,'Corulag: nicht-einzigartiger Charakter');
 if(PremiereUnits.hasSubtype(c,'Imperial')&&cardAbility(c)>2)for(const e of [origPremiumGlobalSource('Dark:880','Dark')].filter(Boolean))n+=V3Forfeit.add(2,e.card,'Eriadu: Imperial mit Ability über 2');return n;};
squadGuardReleased=function(c,...args){if(origEnabled()&&['rebel guard','imperial trooper guard'].includes(locationTitle(c))&&origPremiumCorulag(locationTitle(c)==='rebel guard'?'Light':'Dark'))return true;return origPremiumBase.guard(c,...args);};
craftStats=function(c,slot,...args){const s=origPremiumBase.craft(c,slot,...args);if(!origEnabled()||!origLive(c)||!s.powered)return s;const spec=origPremiumSpecs[c.id];if(spec?.power&&!c.pilotsEjected)s.power+=combatTerm(spec.power,c,'Gedruckte Power des permanenten Piloten','craftPower');
 if(['Light:2910','Dark:1819'].includes(c.id)&&CloudCityRules.cloud(state.locations[slot])&&origPremiumNonunique(state.locations[slot])){s.power+=combatTerm(2,c,'Nicht-einzigartiger Wolkensektor','craftPower');if(c.id==='Light:2910'&&!c.ionDamage&&Number.isFinite(s.maneuver))s.maneuver+=V3CombatTrace.term('maneuver',2,c,'Z-95 im nicht-einzigartigen Wolkensektor');}
 if(PremiereUnits.tie(c))for(const e of origAt(origOwner(c),slot,'Dark:775'))if(PremiereLocations.present(state,e.card,slot)&&PremiereLocations.present(state,c,slot))s.power+=combatTerm(1,e.card,'Dreadnaught: TIE present','craftPower');return s;};
battleDestinyDrawCount=function(side,slot,...args){const n=origPremiumBase.draws(side,slot,...args);if(!origEnabled()||n===null||n>0)return n;const leader=battleCandidates(side,slot).find(c=>['Light:5552','Light:5849'].includes(c.id)&&origLive(c)&&!c.pilotsEjected);return leader?1:n;};
PremiereUnits.hasDock=function(c,...args){return origEnabled()&&c.id==='Dark:775'&&enLive(c)||origPremiumBase.hasDock(c,...args);};
PremiereUnits.accepts=function(h,c,r,...args){if(origEnabled()&&h.id==='Dark:775'&&r==='hangar'&&!PremiereUnits.tie(c))return false;if(origEnabled()&&c.id==='Light:2910'&&r==='cargo'&&h.type==='Starship')return origPremiumBase.accepts(h,{...c,type:'Vehicle',subType:'Transport'},r,...args);return origPremiumBase.accepts(h,c,r,...args);};
PremiereUnits.roles=function(h,c,...args){const roles=origPremiumBase.roles(h,c,...args);if(origEnabled()&&c.id==='Light:2910'&&!roles.includes('cargo')&&PremiereUnits.accepts(h,c,'cargo',...args))roles.push('cargo');return roles;};
const origPremiumFreeWeapon=(w,h)=>h?.id==='Light:2072'&&/proton torpedoes/i.test(w.name)||h?.id==='Dark:1819'&&/boosted tie cannon/i.test(w.name);
weaponDeployCost=function(w,h,...args){if(origEnabled()&&h.id==='Light:2072'&&enLive(h)&&/proton torpedoes/i.test(w.name))return costSet(0,h,'Red Squadron: Proton Torpedoes kostenlos');return origPremiumBase.weapon(w,h,...args);};
weaponShot=function(w,h,t,...args){const shot=origPremiumBase.shot(w,h,t,...args);if(shot&&origEnabled()&&origLive(h)&&origPremiumFreeWeapon(w,h))shot.cost=0;return shot;};
hothWeaponDestiny=function(side,shot,...args){let n=origPremiumBase.weaponDestiny(side,shot,...args);if(origEnabled()&&origLive(shot.host)&&(shot.host.id==='Dark:251'||shot.host.id==='Light:1055'&&/ion cannon/i.test(shot.weapon.name)))n+=v3WeaponTerm(1,shot.host,'Squadron: Waffen-Destiny +1');return n;};
forceDrainEffects=function(side,slot,...args){let p=origPremiumBase.drain(side,slot,...args);if(!p||!origEnabled()||!origPremiumLiveLoc(slot,side))return p;const c=state.locations[slot],printed=PremiereLocations.printedSide(state,slot,side),present=sePresent(side,slot);let n=0;
 if(c.id==='Dark:677'&&printed==='Light'&&present.some(c=>PremiereUnits.hasSubtype(c,'Rebel')&&cardAbility(c)>2))n=2;
 if(c.id==='Dark:880'&&printed==='Light'||c.id==='Dark:6357'&&printed==='Light')n=1;
 if(['Light:556','Dark:555'].includes(c.id)&&printed!==c.side)n=-1;
 if(c.id==='Light:2459')n=printed==='Light'?(present.some(c=>/vaporator/i.test(c.name))?2:1):present.some(c=>/tusken raider/i.test(c.name))?1:0;
 if(c.id==='Dark:2477'&&printed==='Dark')n=present.some(c=>/gaderffi stick/i.test(c.name))?2:1;
 return V3DrainTrace.modify(p,n?[V3DrainTrace.term('modifier',n,c,'Gedruckter Standort-Spieltext',slot)]:[]);};
// A controlled corridor changes the controlling threshold, not Presence.
PremiereLocations.control=function(game,side,slot,ability){const result=origPremiumBase.control(game,side,slot,ability);if(result!==true||game!==state||!origEnabled()||!isSite(game.locations[slot])||!sePlanet(game.locations[slot],'death star'))return result;
 const rival=PremiereGame.otherSide(side),source=origPremiumControls(rival,'Light:679').find(e=>PremiereLocations.printedSide(state,e.slot,rival)==='Dark');if(!source)return result;const value=PremiereLocations.entries(game,side).filter(e=>e.slot===slot&&!e.unavailable&&!e.card.undercover).reduce((n,e)=>n+(ability(e.card)??0),0);return origTotalAbility(side,slot,value,'presence')>=2;};
const OriginalPremiumUnitsImplemented=new Set(['Light:1094','Light:1491','Dark:1703','Dark:2424','Light:5416','Dark:6734','Light:5552','Light:5849','Light:5837','Dark:6408','Light:556','Dark:555','Dark:880','Dark:6357','Light:2459','Dark:2477','Light:679','Light:1055','Light:2072','Light:2910','Dark:251','Dark:775','Dark:1819']);
OriginalRules.addImplementation('premium-units',OriginalPremiumUnitsImplemented);

for(const [id,hostId,cost]of [['Dark:2644','Dark:775',3],['Dark:303','Dark:1819',1]]){const def=PremiereWeapons.definition({type:'Weapon',id}),before=def.deploy;def.deploy=(host,...args)=>origEnabled()&&host.id===hostId?cost:before(host,...args);}
