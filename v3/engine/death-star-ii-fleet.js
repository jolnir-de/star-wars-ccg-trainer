'use strict';
// Only cards whose entire printed text is implemented are registered below.
const DS2FleetImplemented=new Set([
 'Light:179','Light:180','Light:283','Light:284','Light:341','Light:342','Light:517','Light:691','Light:871','Light:1054','Light:1067','Light:1068','Light:1076','Light:1078','Light:1079','Light:1124','Light:1152','Light:1302','Light:1517','Light:1607','Light:1611','Light:1647','Light:1694','Light:1763','Light:1852','Light:2069','Light:2070','Light:2071','Light:2408','Light:2409',
 'Dark:56','Dark:246','Dark:410','Dark:516','Dark:638','Dark:753','Dark:833','Dark:953','Dark:970','Dark:1123','Dark:1398','Dark:1816','Dark:1840','Dark:1841','Dark:2147','Dark:2148','Dark:2149','Dark:2150','Dark:2177','Dark:2178','Dark:2179','Dark:2190','Dark:2191','Dark:2192','Dark:2245','Dark:2526','Dark:2527','Dark:2590','Dark:2601','Dark:2720'
]);
const ds2FleetBase={stats:craftStats,immunity:battleImmunity,cost:craftDeployCost,allowed:hothDeploymentAllowed,board:boardDeployCost,transport:transportOptions,weapon:weaponShot,weaponCost:weaponDeployCost,weaponDestiny:hothWeaponDestiny,apply:applyWeaponResult,formation:formationActions,draws:battleDestinyDrawCount,forfeit:cardForfeitValueAt,options:baseBattleWeaponOptions,shoot:shootWeapon,accept:PremiereUnits.accepts,multi:PremiereUnits.usesMultipleWeapons,canWeapon:PremiereUnits.canUseWeapon,blocked:seReactBlocked};
const ds2FleetCrew=c=>(c?.occupants??[]).filter(o=>PremiereUnits.active(o.card)&&ds2Live(o.card));
const ds2FleetPermanentBase=sePermanentPilotAdjust;
sePermanentPilotAdjust=function(c,n){n=ds2FleetPermanentBase(c,n);if(!ds2Enabled()||!ds2Live(c)||c.set!=='9'||c.pilotsEjected)return n;if(c.id==='Light:342'&&ds2FleetCrew(c).some(o=>o.role==='pilot'))return null;const p={'Light:341':3,'Light:1152':4,'Dark:833':2,'Dark:2526':3,'Dark:2527':3};return Object.hasOwn(p,c.id)?p[c.id]:n??(Number(c.gametext?.match(/Permanent pilot(?: aboard)? provides ability (?:of )?(\d+)/i)?.[1])||null);};
const ds2FleetPilot=(c,re)=>ds2FleetCrew(c).some(o=>o.role==='pilot'&&(typeof re==='string'?ccPersona(o.card,re):re.test(ds2Title(o.card))));
const ds2FleetAboard=(c,re)=>ds2FleetCrew(c).some(o=>typeof re==='string'?ccPersona(o.card,re):re.test(ds2Title(o.card)));
const ds2FleetWing=(c,re)=>c?.type==='Starship'&&re.test(c.subType??'');
const ds2FleetMobile=loc=>isSystem(loc)&&loc.locationTags?.includes('Mobile');
const ds2FleetPlanet=loc=>sitePlanet(loc)||(loc?.subType==='System'?ds2Title(loc):Number.isInteger(loc?.dagobahSystemSlot)?ds2Title(state.locations[loc.dagobahSystemSlot]):'');
const ds2FleetAtPlanet=(slot,planet)=>ds2FleetPlanet(state.locations[slot])===planet;
const ds2FleetMon=c=>ds2FleetWing(c,/Mon Calamari Star Cruiser/i);
const ds2FleetDestroyer=c=>ds2FleetWing(c,/Star Destroyer/i);
const ds2FleetBomber=c=>ds2FleetWing(c,/B-wing|Y-wing|TIE\/SA/i)||seTrait(c,'bomber');
const ds2FleetMissile=w=>/missile/i.test(w?.name??'');
const ds2FleetIon=w=>/ion cannon/i.test(w?.name??'');
const ds2FleetCannon=w=>/cannon/i.test(w?.name??'');
const ds2FleetTurbolaser=w=>/turbolaser batter/i.test(w?.name??'');
let ds2FleetComparing=false;
function ds2FleetHigherManeuver(side,slot,m){const previous=ds2FleetComparing;ds2FleetComparing=true;try{return ds2At(PremiereGame.otherSide(side),slot).some(e=>PremiereUnits.fighter(e.card)&&PremiereLocations.present(state,e.card,slot)&&Number(craftStats(e.card,slot,true).maneuver)>Number(m));}finally{ds2FleetComparing=previous;}}
const ds2FleetIds=['Light:179','Light:341','Light:342','Light:283','Light:284','Light:691','Light:1054','Light:1067','Light:1068','Light:1076','Light:1078','Light:1079','Light:1152','Light:1302','Light:1517','Light:1611','Light:1647','Light:1694','Light:1763','Light:2069','Light:2070','Light:2071','Light:2408','Light:2409','Dark:56','Dark:246','Dark:410','Dark:753','Dark:833','Dark:953','Dark:1398','Dark:1816','Dark:1840','Dark:1841','Dark:2147','Dark:2148','Dark:2149','Dark:2150','Dark:2177','Dark:2178','Dark:2179','Dark:2190','Dark:2191','Dark:2192','Dark:2526','Dark:2527','Dark:2590','Dark:2601','Dark:2720'];
PremiereUnits.registerExpansion({capacities:[
 ...['Light:342','Light:283','Light:1076','Light:1078','Light:2069','Light:2070','Light:2071','Light:2408','Light:2409','Dark:1816','Dark:1840','Dark:1841','Dark:2147','Dark:2148','Dark:2149','Dark:2150','Dark:2177','Dark:2178','Dark:2190','Dark:2191'].map(id=>[id,{pilot:1}]),
 ...['Light:1067','Light:1068'].map(id=>[id,{shared:2}]),['Light:1054',{pilot:2,passenger:2}],
 ...['Light:691','Light:1302','Light:1517','Light:1694'].map(id=>[id,{pilot:5,passenger:6,cargo:1,hangar:3}]),
 ['Light:1152',{pilot:Infinity,passenger:Infinity,cargo:Infinity,hangar:Infinity}],['Light:1611',{pilot:1,passenger:6}],['Light:1647',{pilot:3,passenger:4,cargo:1}],['Light:1763',{pilot:4,passenger:4,hangar:2}],
 ...['Dark:56','Dark:410','Dark:1398','Dark:2590','Dark:2720'].map(id=>[id,{pilot:6,passenger:8,cargo:2,hangar:4}]),
 ['Dark:753',{pilot:4,passenger:6,cargo:1,hangar:2}],['Dark:833',{pilot:1,passenger:4}],['Dark:953',{pilot:Infinity,passenger:Infinity,hangar:Infinity}]
]});
// Light capital ships carry any starfighter; Imperial printed hangars carry TIEs.
PremiereUnits.accepts=function(host,c,role,ignored,...args){
 if(ds2Enabled()&&role==='hangar'&&host.set==='9'&&(host.side==='Light'||host.id==='Dark:953')&&(PremiereUnits.fighter(c)||/^Squadron/.test(c.subType??''))){
  const limit=['Light:1152','Dark:953'].includes(host.id)?Infinity:host.id==='Light:1763'?2:['Light:691','Light:1302','Light:1517','Light:1694'].includes(host.id)?3:0;
  return PremiereUnits.active(host)&&PremiereUnits.active(c)&&host!==c&&(host.occupants??[]).filter(o=>o!==ignored&&o.role==='hangar').reduce((n,o)=>n+(/^Squadron/.test(o.card.subType)?3:1),0)+(/^Squadron/.test(c.subType??'')?3:1)<=limit;
 }
 return ds2FleetBase.accept(host,c,role,ignored,...args);
};
// The original roles closure calls its own accepts; expose new hangar permission.
const ds2FleetRolesBase=PremiereUnits.roles;
PremiereUnits.roles=function(host,c,ignored){const roles=ds2FleetRolesBase(host,c,ignored);if(ds2Enabled()&&!roles.includes('hangar')&&PremiereUnits.accepts(host,c,'hangar',ignored))roles.push('hangar');return roles;};
PremiereUnits.usesMultipleWeapons=function(c){return ds2Enabled()&&ds2Live(c)&&['Light:342','Light:283','Light:284'].includes(c.id)||ds2FleetBase.multi(c);};
PremiereUnits.canUseWeapon=function(game,c,w){return ds2Enabled()&&ds2Live(c)&&['Light:342','Light:283','Light:284'].includes(c.id)||ds2FleetBase.canWeapon(game,c,w);};
const ds2FleetNativeBase=ccNativeReact;
ccNativeReact=function(c,side,slot){if(ds2Enabled()&&ds2Live(c)){
 if(['Dark:56','Dark:1841','Dark:2526','Dark:2527'].includes(c.id))return true;
 if(c.id==='Dark:1816')return state.locations[slot]?.subType==='Sector'&&/asteroid|cloud/.test(ds2Title(state.locations[slot]));
 if(c.id==='Dark:1840')return ds2At(side,slot).some(e=>ds2FleetWing(e.card,/Imperial.Class Star Destroyer/i));
 if(c.id==='Dark:2150')return PremiereGame.responseWindow(state.game)?.kind==='battle'&&ds2At(side,slot).some(e=>PremiereUnits.tie(e.card));
 }return ds2FleetNativeBase(c,side,slot);};
craftStats=function(c,slot,...args){const s=ds2FleetBase.stats(c,slot,...args);if(!ds2Enabled()||!ds2Live(c))return s;const side=ds2Entry(c)?.side??c.side;
 const power=(n,source=c)=>{s.power+=combatTerm(n,source,'Death Star II: Schiffs-Spieltext','craftPower');},maneuver=(n,source=c)=>{if(Number.isFinite(s.maneuver)&&!c.ionDamage)s.maneuver+=V3CombatTrace.term('maneuver',n,source,'Death Star II: Schiffs-Spieltext');};
 if(s.powered){
  if(c.id==='Light:284')power(1);if(c.id==='Light:1079')power(2);if(c.id==='Dark:2192'){power(1);maneuver(1);}
  if(c.id==='Light:1078'&&state.locations[slot]?.subType==='Sector'&&/death star ii/.test(ds2Title(state.locations[slot])))maneuver(2);
  if(c.id==='Light:2070'&&ds2FleetPilot(c,'Hobbie'))maneuver(2);
  if(!ds2FleetComparing&&['Light:179','Light:1076','Light:1078','Light:1079'].includes(c.id)&&ds2FleetHigherManeuver(side,slot,s.maneuver))power(-1);
  if(c.id!=='Light:2071'&&PremiereUnits.fighter(c)&&/red squadron/.test(ds2Title(c))){const e=ds2At(side,slot,'Light:2071')[0];if(e)maneuver(1,e.card);}
  if(c.id==='Dark:2601'&&PremiereGame.sides.some(actor=>ds2At(actor,slot).some(e=>ds2FleetWing(e.card,/X-wing/i)&&PremiereLocations.present(state,e.card,slot))))power(1);
  if(['Dark:2526','Dark:2527'].includes(c.id)&&(ds2FleetAtPlanet(slot,c.id==='Dark:2526'?'endor':'coruscant')||ds2All(side).some(e=>ccPersona(e.card,'Emperor')&&(e.slot===slot||ds2FleetPlanet(state.locations[e.slot])&&ds2FleetPlanet(state.locations[e.slot])===ds2FleetPlanet(state.locations[slot])))))power(3);
  if(c.ds2JudicatorHit?.turn===state.game.timing.turn)power(-s.power,c.ds2JudicatorHit.source);
  if(c.ds2DefianceHit?.turn===state.game.timing.turn)power(-5,c.ds2DefianceHit.source);
  for(const w of c.weapons??[])if(['Light:1124','Dark:1123'].includes(w.id)&&ds2Live(w))power(2,w);
 }
 return s;
};
battleImmunity=function(side,c,slot,...args){let n=ds2FleetBase.immunity(side,c,slot,...args);if(!ds2Enabled()||!ds2Live(c))return n;const max=x=>{n=V3Protection.max(n,x,c,'Death Star II: Schiffs-Immunität');};
 const pilots={ 'Light:283':[/ten numb/,4],'Light:1076':[/green leader/,4],'Light:1078':[/tycho celchu/,4],'Light:2070':[/hobbie/,4],'Light:2069':[/wedge/,5],'Light:2408':[/cracken/,4],'Light:2409':[/blount/,4],'Dark:1840':[/jendon/,4],'Dark:1841':[/yorr/,4],'Dark:2147':[/fel/,5],'Dark:2148':[/phennir/,4],'Dark:2149':[/ds-181-3/,3],'Dark:2150':[/ds-181-4/,4],'Dark:2190':[/mianda/,4],'Dark:2191':[/hebsly/,4]};
 if(pilots[c.id]&&ds2FleetPilot(c,pilots[c.id][0]))max(pilots[c.id][1]);
 if(c.id==='Light:1152')max(ds2FleetPilot(c,'Ackbar')?10:8);
 if(c.id==='Light:1302')max(ds2FleetCrew(c).some(o=>o.card.subType==='Rebel'&&seTrait(o.card,'leader'))?4:3);
 if(c.id==='Dark:410')max(ds2FleetAboard(c,'Thrawn')?6:ds2FleetCrew(c).some(o=>PremiereUnits.hasSubtype(o.card,"Imperial")&&seTrait(o.card,'leader'))?5:4);
 if(c.id==='Light:1054'){const l=ds2FleetPilot(c,'Lando'),nn=ds2FleetPilot(c,'Nien Nunb');if(l||nn)max(l&&nn?6:4);}
 if(c.id==='Light:1067'&&ds2FleetPilot(c,/salm|kian/))max(4);
 if(c.id==='Light:1068'){const a=ds2FleetPilot(c,/telsij/),b=ds2FleetPilot(c,/karie neth/);if(a||b)max(a&&b?5:3);}
 if(c.id==='Dark:833'&&ds2FleetAboard(c,'Emperor'))max(Infinity);
 if(c.id==='Dark:953'&&ds2Effects().some(e=>e.target===c&&ds2Title(e.card)==='flagship operations'))max(Infinity);
 return n;
};
craftDeployCost=function(c,loc,side,...args){let n=ds2FleetBase.cost(c,loc,side,...args);if(n===null||!ds2Enabled()||!ds2Live(c))return n;const slot=state.locations.indexOf(loc);let discount=0;
 if(c.id==='Light:284'&&ds2FleetPlanet(loc)==='roche')discount=2;
 if(c.id==='Light:1054'&&ds2FleetPlanet(loc)==='endor')discount=2;
 if(c.id==='Light:1079'&&(ds2FleetPlanet(loc)==='sullust'||ds2At(side,slot).some(e=>/green leader/.test(ds2Title(e.card)))))discount=2;
 if(c.id==='Light:1647'&&ds2At(side,slot).some(e=>ds2FleetMon(e.card)&&!e.card.uniquenessLimit))discount=4;
 if(c.id==='Dark:246'&&ds2FleetMobile(loc))discount=1;
 if(c.id==='Dark:1841'&&ds2FleetMobile(loc))return costSet(0,c,'Onyx 2: kostenlos am mobilen System')+(args[0]?costPilot(args[0],side,loc,c):0);
 if(c.id==='Dark:2192'&&['endor','death star ii'].includes(ds2FleetPlanet(loc)))discount=2;
 if(c.id==='Dark:2526'&&(['endor','death star ii'].includes(ds2FleetPlanet(loc))||ds2At(side,slot).some(e=>ccPersona(e.card,'Thrawn'))))discount=2;
 if(c.id==='Dark:2527'&&['coruscant','death star ii'].includes(ds2FleetPlanet(loc)))discount=2;
 if(state.cloudCityReactDeploy&&c.id==='Dark:56')discount=3;
 if(state.cloudCityReactDeploy&&c.id==='Dark:1840'&&ds2At(side,slot).some(e=>ds2FleetWing(e.card,/Imperial.Class Star Destroyer/i)))discount=2;
 if(state.cloudCityReactDeploy&&c.id==='Dark:2150'&&ds2At(side,slot).some(e=>PremiereUnits.tie(e.card)&&/saber [1-4]|saber squadron/.test(ds2Title(e.card))))discount=c.deploy??0;
 const pilotCost=args[0]?costPilot(args[0],side,loc,c):0;return costFloor(n-pilotCost+costTerm(-discount,c,'Death Star II: Deploy-Rabatt',slot))+pilotCost;
};
hothDeploymentAllowed=function(c,loc,side,...args){if(ds2Enabled()&&ds2Live(c)&&c.id==='Light:1694'&&ds2FleetPlanet(loc)!=='mon calamari'&&!['yavin 4','hoth'].includes(ds2FleetPlanet(loc))&&!seTrait(loc,'rebel base'))return false;return ds2FleetBase.allowed(c,loc,side,...args);};
boardDeployCost=function(c,loc,side,...args){if(ds2Enabled()&&c.id==='Dark:2720'&&ds2Live(c)&&!/^rendezvous point$/.test(ds2Title(loc))&&hothDeploymentAllowed(c,loc,side)&&withinDeploymentLimit(c,side)){const n=craftDeployCost(c,loc,side);if(n!==null&&n<=forceBudget(side))return n;}return ds2FleetBase.board(c,loc,side,...args);};
transportOptions=function(side){if(!ds2Enabled())return ds2FleetBase.transport(side);const limit=forceBudget(side),options=ds2FleetBase.transport(side);const out=options.map(o=>{if(o.args[0]!=='deployAboard'||!ds2Live(o.carrier))return o;const h=o.carrier,c=o.card;let discount=0;
 if(h.id==='Light:2069'&&c.set==='9'&&ccPersona(c,'Wedge'))discount=ds2FleetAtPlanet(o.from,'endor')?o.cost:2;
 if(h.id==='Light:2070'&&ccPersona(c,'Hobbie')||h.id==='Light:2071'&&ccPersona(c,'Keir Santage')||h.id==='Dark:1816'&&/os-72-10/.test(ds2Title(c))||h.id==='Dark:2191'&&/hebsly/.test(ds2Title(c)))discount=2;
 if(h.id==='Dark:2147'&&ccPersona(c,'Fel'))discount=1;
 if(h.id==='Dark:833'&&ccPersona(c,'Emperor'))discount=o.cost;
 return discount?{...o,cost:costFloor(o.cost+costTerm(-discount,h,'Matching-Pilot-Rabatt')),label:o.label+' · Schiffs-Rabatt'}:o;
}).filter(o=>o.cost<=limit);
 if(state.activeSide===side&&state.phase===2)for(const [slot,row]of ds2Own(side).board.entries())for(const [index,host]of row.entries())if(['Light:2069','Light:2070','Light:2071','Dark:1816','Dark:2191','Dark:2147','Dark:833'].includes(host.id)&&ds2Live(host)&&PremiereUnits.active(host)&&hasDeployPresence(side,state.locations[slot]))for(const [handIndex,c]of ds2Own(side).hand.entries())if(c.type==='Character'&&(c.owner??c.side)===side&&Number.isFinite(c.deploy)&&withinDeploymentLimit(c,side)&&characterLocationAllowed(c,state.locations[slot])&&hothDeploymentAllowed(c,state.locations[slot],side)&&!activeCardRules(c,'deployUndercover').length){const cost=ds2FleetAdjustedPilotCost(c,side,state.locations[slot],host);if(cost>limit)continue;for(const role of PremiereUnits.roles(host,c)){const args=['deployAboard',slot,slot,handIndex,index,role];if(!out.some(o=>JSON.stringify(o.args)===JSON.stringify(args)))out.push({args,from:slot,to:slot,card:c,carrier:host,cost,label:'Passenden Piloten an Bord deployen'});}}
 return out;};
formationActions=function(side){const out=ds2FleetBase.formation(side);if(!ds2Enabled()||state.activeSide!==side||state.phase!==2)return out;for(const [index,c] of ds2Own(side).hand.entries())if(c.id==='Light:341'&&withinDeploymentLimit(c,side))for(const [site,row] of ds2Own(side).board.entries()){const ships=row.filter(s=>PremiereUnits.active(s)&&ds2FleetWing(s,/B-wing/i)&&PremiereUnits.fighter(s));for(let a=0;a<ships.length;a++)for(let b=a+1;b<ships.length;b++)for(let d=b+1;d<ships.length;d++){const members=[ships[a],ships[b],ships[d]];out.push({card:c,members,site,cost:0,args:['formSquadron',index,site,...members.map(s=>row.indexOf(s))],label:c.name+' · drei B-wings ersetzen; Used Pile'});}}return out;};
seReactBlocked=function(side,from,to){if(ds2Enabled()&&[from,to].some(slot=>Number.isInteger(slot)&&ds2At(PremiereGame.otherSide(side),slot,'Light:179').some(e=>PremiereLocations.present(state,e.card,slot))))return true;return ds2FleetBase.blocked(side,from,to);};
PremiereWeapons.registerExpansion([
 ['Light:180',{deploy:c=>ds2FleetWing(c,/A-wing/i)?0:null,cost:0,targets:['Starship'],onlyPrintedTargets:true}],
 ...['Light:517','Dark:516'].map(id=>[id,{deploy:c=>c?.type==='Starship'&&(ds2FleetBomber(c)||ds2FleetWing(c,id==='Light:517'?/A-wing|freighter|transport/i:/TIE Defender|freighter|transport/i))?1:null,cost:0,bonus:t=>PremiereUnits.capital(t)?0:1,targets:['Starship'],onlyPrintedTargets:true}]),
 ['Light:871',{deploy:c=>ds2FleetWing(c,/[XYB]-wing/i)?0:null,cost:1,bonus:t=>PremiereUnits.capital(t)?1:-1,targets:['Starship'],onlyPrintedTargets:true}],
 ...['Light:1124','Dark:1123'].map(id=>[id,{deploy:c=>(id==='Light:1124'?ds2FleetMon(c):ds2FleetDestroyer(c)||ds2FleetMobile(c))?4:null,cost:2,draws:2,bonus:t=>PremiereUnits.capital(t)?-1:-6,targets:['Starship'],onlyPrintedTargets:true}]),
 ['Light:1607',{deploy:c=>ccPersona(c,'Luke')?0:null,cost:0,draws:2,effect:'zero',saber:true,targets:['Character','Creature','Vehicle'],onlyPrintedTargets:true}],
 ['Dark:638',{deploy:c=>ccPersona(c,'Vader')?0:null,cost:0,draws:2,saber:true,targets:['Character','Creature'],onlyPrintedTargets:true}],
 ['Dark:970',{deploy:c=>seTrait(c,'royal guard')?0:seWarrior(c)?3:null,cost:1,bonus:1,targets:['Character','Creature'],onlyPrintedTargets:true}],
 ['Dark:2245',{deploy:c=>PremiereUnits.tie(c)?/TIE\/LN/i.test(c.subType)?0:2:null,cost:1,targets:['Starship'],onlyPrintedTargets:true}]
]);
weaponDeployCost=function(w,h,...args){const n=ds2FleetBase.weaponCost(w,h,...args);if(!ds2Enabled()||!ds2Live(h))return n;
 if(['Dark:1840','Dark:1841'].includes(h.id)&&w.subType==='Starship'&&ds2FleetCannon(w))return costFloor(w.deploy??0);
 if(h.id==='Dark:753'&&/laser cannon battery/i.test(w.name))return costFloor(w.deploy??0);
 if(h.id==='Light:1763'&&(ds2FleetTurbolaser(w)||/laser cannon/i.test(w.name))||h.id==='Dark:2590'&&ds2FleetTurbolaser(w))return 0;
 if(h.id==='Dark:2149'&&ds2FleetCannon(w)&&n!==null)return costFloor(n-2);
 return n;
};
weaponShot=function(w,h,t,d){let shot=ds2FleetBase.weapon(w,h,t,d);if(!shot||!ds2Enabled())return shot;const change=(key,n,s=w)=>V3Battle.change(shot,key,n,s,'Death Star II: Waffen-Spieltext');
 if(w.id==='Light:180'){if(!PremiereUnits.fighter(t)&&!/^Squadron/.test(t.subType))return null;change('bonus',shot.bonus+(craftStats(h,ds2Entry(h)?.slot,true).maneuver??0));change('defense',d*2);}
 if(w.id==='Light:1607'&&t.type==='Vehicle'&&!/speeder bike|swoop/i.test(t.name+' '+t.subType))return null;
 if(w.id==='Dark:970'&&seTrait(h,'royal guard'))shot.effect='ds2Pike';
 if(t.id==='Light:1647'&&ds2FleetMissile(w)&&ds2Live(t))return null;
 if(h.id==='Light:1067'&&ds2FleetIon(w)||h.id==='Dark:2590'&&ds2FleetTurbolaser(w))change('cost',0,h);
 if(['Light:517','Dark:516'].includes(w.id)&&ds2FleetWing(h,/TIE\/SA/i)){const n=ds2At(ds2Entry(h)?.side??h.side,ds2Entry(h)?.slot,'Dark:2179').filter(e=>e.card!==h).length;if(n)change('bonus',shot.bonus+n);}
 return shot;
};
hothWeaponDestiny=function(side,shot,...args){let n=ds2FleetBase.weaponDestiny(side,shot,...args);if(!ds2Enabled()||!ds2Live(shot.host))return n;const h=shot.host,w=shot.weapon;let add=0;
 if(h.id==='Light:341')add=1;
 if(['Light:283','Light:284','Light:691','Dark:1398'].includes(h.id))add=2;
 if(h.id==='Light:342'&&ds2FleetIon(w))add=3;
 if(h.id==='Light:1067'&&ds2FleetIon(w))add=2;
 return n+v3WeaponTerm(add,h,'Death Star II: jeder Waffen-Destiny-Draw');
};
applyWeaponResult=function(shot,opponent,slot,...args){if(!ds2Enabled())return ds2FleetBase.apply(shot,opponent,slot,...args);if(shot.effect==='ds2Pike'){shot.target.ds2PikeZero={turn:state.game.timing.turn,source:V3Battle.ref(shot.weapon)};shot={...shot,effect:'hit'};}const result=ds2FleetBase.apply(shot,opponent,slot,...args);if(result!==false&&shot.effect!=='ion'){
 if(shot.host?.id==='Light:691'&&PremiereUnits.capital(shot.target))shot.target.ds2DefianceHit={turn:state.game.timing.turn,source:V3Battle.ref(shot.host)};
 if(shot.host?.id==='Dark:1398'&&PremiereUnits.fighter(shot.target))shot.target.ds2JudicatorHit={turn:state.game.timing.turn,source:V3Battle.ref(shot.host)};
 }return result;};
const ds2PikePowerBase=cardPowerModifier;
cardPowerModifier=function(c,...args){const n=ds2PikePowerBase(c,...args);return ds2Enabled()&&c.ds2PikeZero?.turn===state.game.timing.turn?-(c.power??0):n;};
const ds2FleetDefense=PremiereWeapons.defense;
PremiereWeapons.defense=function(c,...args){let n=ds2FleetDefense(c,...args);if(ds2Enabled()&&Number.isFinite(n))for(const w of c.weapons??[])if(['Dark:970','Light:1607'].includes(w.id)&&ds2Live(w))n++;return n;};
battleDestinyDrawCount=function(side,slot,...args){let n=ds2FleetBase.draws(side,slot,...args);if(ds2Enabled()&&n!==null)for(const c of battleCandidates(side,slot))if(c.id==='Dark:833'&&ds2Live(c)&&ds2FleetAboard(c,'Emperor'))n++;return n;};
cardForfeitValueAt=function(c,side,slot,...args){let n=ds2FleetBase.forfeit(c,side,slot,...args);if(n!==null&&ds2Enabled()&&battleSession)for(const ship of battleCandidates(side,slot))if(ship.id==='Dark:2148'&&ds2Live(ship)&&ds2FleetPilot(ship,/phennir/)&&c!==ship&&ds2Entry(c)?.carriers.some(h=>h!==ship&&/saber [1-4]|saber squadron/.test(ds2Title(h)))&&ds2FleetCrew(ds2Entry(c).carriers[0]).some(o=>o.card===c&&o.role==='pilot'))n+=V3Forfeit.add(1,ship,'Saber 2: anderer Saber-Pilot');return n;};
// Reusing the native option builder keeps targeting, payments and responses intact.
baseBattleWeaponOptions=function(side,timing='weapons',x=battleSession,budget){if(!ds2Enabled()||!x)return ds2FleetBase.options(side,timing,x,budget);budget??=forceBudget(side);let out=ds2FleetBase.options(side,timing,x,Math.max(budget,3));
 const previous=x.usedWeapons;try{x.usedWeapons=(previous??[]).filter(w=>{const h=weaponMounts(side).find(m=>mountWeapons(m).includes(w))?.host;if(!h||!ds2Live(h))return true;return !((h.id==='Dark:2601'&&!x.ds2DoubleWeapon?.includes(h))||(h.id==='Dark:753'&&/laser cannon battery/i.test(w.name)&&!x.ds2DoubleWeapon?.includes(w)));});if(x.usedWeapons.length!==(previous??[]).length)for(const option of ds2FleetBase.options(side,timing,x,budget))if(!out.some(o=>o.weapon===option.weapon&&o.target===option.target&&JSON.stringify(o.args)===JSON.stringify(option.args)))out.push({...option,ds2SecondShot:true});}finally{x.usedWeapons=previous;}
 return out.map(o=>{if(o.weapon.id==='Light:2840'&&o.host.id==='Light:2070'||o.weapon.id==='Dark:2246'&&o.host.id==='Dark:2147'){const at=o.args.indexOf('seX');if(at>=0&&o.args[at+1]===3){const n=o.host.id==='Light:2070'?2:1;return {...o,cost:n};}}return o;}).filter(o=>o.cost<=budget);
};
shootWeapon=function(side,shot,done){if(ds2Enabled()&&shot.ds2SecondShot)(battleSession.ds2DoubleWeapon??=[]).push(shot.host.id==='Dark:2601'?shot.host:shot.weapon);return ds2FleetBase.shoot(side,shot,done);};
// Liberty's optional replacement applies to the ship; lost occupants stay lost.
const ds2FleetLoseBase=loseOwnedCard;
loseOwnedCard=function(c,side,from,slot,forfeited,...args){if(ds2Enabled()&&c.id==='Light:1517'&&ds2Live(c)&&forfeited&&!c.hitForLoss&&!c.hothWasHitForfeit&&!battleSession?.hitUnits?.[side]?.includes(c)){
 ds2Choose(side,c,'LibertyUsed',[{args:['used'],label:'Liberty auf Used Pile legen'},{args:['lost'],label:'Liberty auf Lost Pile legen'}],choice=>{if(choice.args[0]==='used')ds2Own(c.owner??side).used.push(c);else ds2FleetLoseBase(c,side,from,slot,forfeited,...args);});return;
 }return ds2FleetLoseBase(c,side,from,slot,forfeited,...args);};
const ds2FleetDrawBase=drawDestinySeries,ds2FleetDrainBase=forceDrainEffects;
drawDestinySeries=function(side,kind,count,modifier,done,rows=[]){
 const thrown=ds2Enabled()&&/duel/i.test(kind)?state.cloudCityDuel?.ds2Thrown?.[side]:null;if(thrown){modifier++;rows=[...rows,V3Battle.row(1,thrown.weapon,'Geworfenes Lichtschwert: jeder Duell-Draw +1')];}
 return ds2FleetDrawBase(side,kind,count,modifier,done,rows);
};
forceDrainEffects=function(side,slot,...args){let p=ds2FleetDrainBase(side,slot,...args);if(!p||!ds2Enabled())return p;for(const c of PremiereLocations.presentCards(state,side,slot))for(const w of c.weapons??[])if(w.id==='Light:1607'&&ds2Live(w)&&!p.weapons?.some(e=>e.weapon===w))p=V3DrainTrace.optional(p,[V3DrainTrace.term('optional',1,w,'Luke’s Lightsaber: freiwilliger Force-Drain-Bonus',slot)],[{host:c,weapon:w}]);return p;};
ds2Responses.push((side,w)=>{
 if(side!=='Dark'||w.kind!=='cloudCityDuelBegin'||w.duel.ds2Thrown?.[side])return [];
 return (w.duel.participants[side]??[]).flatMap(c=>(c.weapons??[]).filter(s=>s.id==='Dark:638'&&ds2Live(s)).map(s=>ds2Option(s,'throwSaber',[],'Vaders Lichtschwert werfen: Duell-Destiny +1',()=>{s.ds2Thrown=true;(w.duel.ds2Thrown??={})[side]={weapon:s,host:c};return true;})));
});
const ds2FleetQueueBase=queueRuleResponse;
queueRuleResponse=function(w,...args){if(ds2Enabled()&&w.kind==='cloudCityDuelEnd')for(const e of ds2Units())for(const s of [...e.card.weapons??[]])if(s.ds2Thrown){e.card.weapons.splice(e.card.weapons.indexOf(s),1);ds2Own(s.owner??s.side).used.push(s);delete s.ds2Thrown;}return ds2FleetQueueBase(w,...args);};
const ds2FleetSettleBase=settlePowerSegment;
settlePowerSegment=function(...args){if(ds2Enabled()&&battleSession&&!battleSession.ds2FleetScheduled){const x=battleSession;x.ds2FleetScheduled=true;for(const side of PremiereGame.sides)for(const c of battleCandidates(side,x.site))if(c.id==='Light:1068'&&ds2Live(c)&&ds2FleetPilot(c,/telsij/)&&ds2FleetPilot(c,/karie neth/))scheduleBattleDestiny(side,'power',1);}return ds2FleetSettleBase(...args);};
ds2Providers.push(side=>{
 const out=[];if(state.activeSide!==side)return out;
 if(battleSession?.segmented&&battleSession.segment==='weapons')for(const e of ds2All(side,'Dark:246'))if(battleCandidates(side,e.slot).includes(e.card)&&battleCandidates(side,e.slot).some(c=>ccPersona(c,'Vader')||ds2FleetAboard(c,'Vader'))&&!ds2Used(e.card,'black11','battle'))out.push(ds2Option(e.card,'black11',[],'Black 11: Destiny von gegnerischer Power abziehen',()=>{ds2Mark(e.card,'black11','battle');drawDestinySeries(side,'ds2Black11',1,0,draws=>{const n=PremiereBattle.total(draws);if(Number.isFinite(n))battleSession.ds2Black11={side:PremiereGame.otherSide(side),value:n,source:V3Battle.ref(e.card)};});return true;}));
 if(state.phase===2&&!battleSession)for(const e of ds2All(side,'Dark:2178'))if(!ds2Used(e.card,'bombs','game')&&ds2Own(side).deck.some(c=>c.id==='Dark:1961'))out.push(ds2Option(e.card,'bombs',[],'Scimitar 2: Proton Bombs aus Reserve ausspielen',()=>{ds2Mark(e.card,'bombs','game');ds2Search(side,e.card,'deck',c=>c.id==='Dark:1961',c=>{if(!c)return;const at=ds2Own(side).hand.indexOf(c);if(at>=0){ds2Own(side).hand.splice(at,1);(e.card.weapons??=[]).push(c);openDeploymentReaction(side,[c]);}});return true;}));
 if(state.phase===4&&!battleSession)for(const e of ds2All(side).filter(e=>['Dark:2190','Dark:2191'].includes(e.card.id)&&craftStats(e.card,e.slot,true).powered)){
  if(!ds2Used(e.card,'moveFire'))for(const o of controlFireOptions(side,e.card,-1,{}).filter(o=>o.shot.host===e.card&&o.shot.weapon.subType==='Starship'&&!o.shot.extraDestiny))out.push(ds2Option(e.card,'moveFire',[o.shot.weapon.instanceId,o.shot.target.instanceId],o.shot.weapon.name+' → '+o.shot.target.name+' während Move-Phase',()=>{ds2Mark(e.card,'moveFire');fireImmediateWeapon(side,o.shot,()=>{});return true;},{cost:o.shot.cost}));
  if(e.card.id==='Dark:2190'&&!ds2Used(e.card,'extraMove')&&state.movedThisTurn?.includes(e.card))for(const [to,loc]of state.locations.entries())if(to!==e.slot&&loc)for(const m of travelOptions(e.card,side,e.slot,to))if(m.cost<=forceBudget(side))out.push(ds2Option(e.card,'extraMove',[to,m.kind],e.card.name+' zusätzlich bewegen: '+loc.name,()=>{ds2Mark(e.card,'extraMove');spendForce(side,m.cost);if(!detachTableCard(side,e.slot,e.card))return false;ds2Own(side).board[to].push(e.card);noteMineTraversal(side,e.slot,to,e.card);return true;},{cost:m.cost}));
 }
 if(state.phase===2&&!battleSession)for(const c of ds2Own(side).hand.filter(c=>c.id==='Light:1852'&&withinDeploymentLimit(c,side)))for(const [slot,loc]of state.locations.entries())if(loc?.subType==='System'&&PremiereGame.sides.some(s=>ds2At(s,slot).some(e=>ds2FleetBomber(e.card))))out.push(ds2Option(c,'orbitalMineDeploy',[slot],'Orbital Mine bei '+loc.name+' ausspielen',()=>{const at=ds2Own(side).hand.indexOf(c);if(at<0)return false;ds2Own(side).hand.splice(at,1);((state.locationWeapons??={})[slot]??=[]).push(c);openDeploymentReaction(side,[c]);return true;},{site:slot}));
 if(state.phase===2&&!battleSession)for(const c of ds2Own(side).hand.filter(c=>c.id==='Dark:1123'&&withinDeploymentLimit(c,side)))for(const [slot,loc]of state.locations.entries())if(ds2FleetMobile(loc)&&hasDeployPresence(side,loc)){const cost=weaponDeployCost(c,loc);if(cost!==null&&cost<=forceBudget(side))out.push(ds2Option(c,'heavyMobileDeploy',[slot],'Heavy Turbolaser Battery bei '+loc.name+' deployen',()=>{const at=ds2Own(side).hand.indexOf(c);if(at<0)return false;spendForce(side,cost);ds2Own(side).hand.splice(at,1);((state.locationWeapons??={})[slot]??=[]).push(c);openDeploymentReaction(side,[c]);return true;},{site:slot,cost}));}
 return out;
});
const ds2FleetBattlePowerBase=hothBattlePower;
hothBattlePower=function(side,...args){let n=ds2FleetBattlePowerBase(side,...args);if(ds2Enabled()&&battleSession?.ds2Black11?.side===side)n+=combatTerm(-battleSession.ds2Black11.value,battleSession.ds2Black11.source,'Black 11: gegnerische Gesamt-Power','teamPower');return n;};
const ds2FleetMineBase=revealTrippedMines;
revealTrippedMines=function(before,...args){const result=ds2FleetMineBase(before,...args);if(!ds2Enabled()||!before)return result;for(const [key,mines]of Object.entries(state.locationWeapons??{})){const slot=Number(key);for(const mine of [...mines])if(mine.id==='Light:1852'&&ds2Live(mine)){
 const targets=PremiereGame.sides.filter(s=>s!==(mine.owner??mine.side)).flatMap(s=>ds2At(s,slot).filter(e=>e.card.type==='Starship'&&PremiereLocations.present(state,e.card,slot)&&before.get(e.card)!==slot));if(!targets.length)continue;
 mines.splice(mines.indexOf(mine),1);loseOwnedCard(mine,mine.owner??mine.side);
 const fire=entry=>drawDestinySeries(mine.owner??mine.side,'ds2OrbitalMine',1,PremiereUnits.capital(entry.card)?2:0,draws=>{const n=PremiereBattle.total(draws),def=PremiereWeapons.defense(entry.card,cardAbility(entry.card),craftStats(entry.card,slot));if(Number.isFinite(n)&&n>def&&ds2Entry(entry.card))loseTableCard(entry.side,slot,entry.card);});
 if(targets.length===1)fire(targets[0]);else ds2Choose(mine.owner??mine.side,mine,'OrbitalMineTarget',targets.map(e=>({args:[e.card.instanceId],card:e.card,label:e.card.name})),o=>fire(targets.find(e=>e.card===o.card)));
 }}return result;};
const ds2FleetTrainingBase=dagoTrainingModifier;
dagoTrainingModifier=function(effect,...args){let n=ds2FleetTrainingBase(effect,...args);if(ds2Enabled()&&(effect.apprentice?.weapons??[]).some(w=>w.id==='Light:1607'&&ds2Live(w)))n++;return n;};
const ds2FleetEncounterBase=encounterInterruptTargets,ds2FleetTallonBase=settleTallonRoll;
encounterInterruptTargets=function(side,c,index,rule){return ds2FleetEncounterBase(side,c,index,rule).filter(o=>!ds2Enabled()||rule.mode!=='tallonRoll'||o.entry?.card?.id!=='Light:1054'||!ds2Live(o.entry.card));};
settleTallonRoll=function(frame){if(!ds2Enabled()||frame.entry?.card?.id!=='Light:2069'||!ds2Live(frame.entry.card)||!ds2FleetPilot(frame.entry.card,'Wedge'))return ds2FleetTallonBase(frame);const draw=drawDestinySeries;drawDestinySeries=function(side,kind,count,modifier,done,rows){return draw(side,kind,count,modifier+(kind==='tallonRoll'&&side!==frame.side?6:0),done,rows);};try{return ds2FleetTallonBase(frame);}finally{drawDestinySeries=draw;}};
// Small, temporary rule views preserve the physical card object for all moves.
function ds2FleetAsFighter(c,work){const sub=c.subType;c.subType='Starfighter: Modified Transport';try{return work();}finally{c.subType=sub;}}
const ds2FleetTravelBase=travelOptions,ds2FleetFighterMoveBase=dagoMovesLikeFighter;
dagoMovesLikeFighter=function(c){return ds2Enabled()&&c.id==='Light:1611'&&ds2Live(c)||ds2FleetFighterMoveBase(c);};
travelOptions=function(c,...args){return ds2Enabled()&&c.id==='Light:1611'&&ds2Live(c)?ds2FleetAsFighter(c,()=>ds2FleetTravelBase(c,...args)):ds2FleetTravelBase(c,...args);};
const ds2FleetLastCost=craftDeployCost;
craftDeployCost=function(c,...args){return ds2Enabled()&&c.id==='Light:1611'&&ds2Live(c)?ds2FleetAsFighter(c,()=>ds2FleetLastCost(c,...args)):ds2FleetLastCost(c,...args);};
const ds2FleetTalaAccept=PremiereUnits.accepts;
PremiereUnits.accepts=function(host,c,role,...args){if(ds2Enabled()&&['Light:2408','Light:2409'].includes(c.id)&&ds2Live(c)&&role==='cargo')return ds2FleetTalaAccept(host,{...c,type:'Vehicle',subType:'Transport'},role,...args);return ds2FleetTalaAccept(host,c,role,...args);};
const ds2FleetLastStats=craftStats;
craftStats=function(c,slot,...args){const s=ds2FleetLastStats(c,slot,...args);if(ds2Enabled()&&ds2Live(c)&&s.powered){
 if(c.id==='Light:2408'&&(state.locations[slot]?.subType==='Sector'||state.locations[slot]?.side!==ds2Owner(c)&&state.locations[slot]?.subType==='System'&&!ds2Battleground(slot))){s.power+=combatTerm(2,c,'Tala 1: Standort-Power','craftPower');if(!c.ionDamage&&Number.isFinite(s.maneuver))s.maneuver+=V3CombatTrace.term('maneuver',2,c,'Tala 1: Standort-Maneuver');}
 if(['Dark:2177','Dark:2178','Dark:2179'].includes(c.id)&&c.dagobahBombingRun!==undefined&&battleSession?.site===slot)s.power+=combatTerm(3,c,'Scimitar: Bombing Run','craftPower');
 }return s;};
const ds2FleetLastCrewCost=crewDeployCost;
crewDeployCost=function(c,side,loc,...args){let n=ds2FleetLastCrewCost(c,side,loc,...args);if(ds2Enabled()&&n!==null&&isSite(loc)&&(seTrait(c,'spy')||seTrait(c,'scout')))for(const e of ds2All(PremiereGame.otherSide(side),'Light:2409'))if(dagoSystemSlot(e.slot)===dagoSystemSlot(state.locations.indexOf(loc))&&ds2FleetCrew(e.card).some(o=>seTrait(o.card,'spy')))n+=costTerm(2,e.card,'Tala 2: gegnerischer Spy/Scout Deploy +2');return n===null?null:costFloor(n);};
// Proton Bombs and Bombing Run retain their existing movement/return windows.
const ds2FleetSpaceBase=dagoSpaceOptions;
dagoSpaceOptions=function(side){if(!ds2Enabled())return ds2FleetSpaceBase(side);const out=ds2FleetSpaceBase(side);if(state.activeSide!==side||state.phase!==4||battleSession)return out;for(const e of ds2All(side).filter(e=>['Dark:2177','Dark:2178','Dark:2179'].includes(e.card.id)&&e.card.dagobahBombingRun===undefined&&!regularMovementUsed(e.card)&&!movementPrevented(e.card)&&craftStats(e.card,e.slot,true).powered))for(const effect of dagoEffects('Dark:299',side))if(dagoSystemSlot(effect.site)===e.slot&&isSystem(state.locations[e.slot])&&ds2Control(side,e.slot)&&forceBudget(side)>=1&&dagoRelocationAllowed(side,e.card,e.slot,effect.site,'BombingRun'))out.push(dagoOption(e.card,'bombingRun',[e.card.instanceId,effect.site],'Scimitar: Bombing Run',{from:e.slot,to:effect.site,cost:1,resolve(){spendForce(side,1);detachTableCard(side,e.slot,e.card);ds2Own(side).board[effect.site].push(e.card);e.card.dagobahBombingRun=e.slot;(state.movedThisTurn??=[]).push(e.card);return true;}}));return out;};
const ds2FleetCollapseBase=hothCollapseSite;
hothCollapseSite=function(slot,...args){const bombers=ds2Enabled()&&PremiereGame.responseWindow(state.game)?.dagobahBombers,ship=bombers?.at(-1);const rebels=ship?.id==='Dark:2177'?ds2At('Light',slot).filter(e=>e.card.subType==='Rebel').map(e=>e.card):[];const result=ds2FleetCollapseBase(slot,...args);if(ds2Enabled()&&ship?.id==='Dark:2177'&&state.locations[slot]?.collapsed){const n=rebels.filter(c=>ds2Own('Light').lost.includes(c)).length;if(n)dagoDefer(()=>dagoLoss('Light',n,'Scimitar 1: verlorene Rebels'));}return result;};
const ds2FleetMovedBase=hothMoved;
hothMoved=function(side,c,from,to,kind,...args){return ds2Enabled()&&c.id==='Light:1611'&&ds2Live(c)?ds2FleetAsFighter(c,()=>ds2FleetMovedBase(side,c,from,to,kind,...args)):ds2FleetMovedBase(side,c,from,to,kind,...args);};
ccInterruptProviders.push(({card,index,side,window,add})=>{if(!ds2Enabled()||card.id!=='Light:581'||!battleSession||!['battle','battleDestiny','weaponTarget','weaponDefense'].includes(window?.kind)&&battleSession.segment!=='weapons')return;const members=battleSession.participants?.[side]??[];if(!members.some(c=>c.id==='Light:1611'&&ds2Live(c))||members.some(c=>/shuttle/i.test(c.subType+' '+c.name)))return;add(card,index,'jp:ds2:luminousDestiny',[],'Covert Landing: Luminous fügt eine Battle Destiny hinzu',{jpResolve:(_p,done)=>{scheduleBattleDestiny(side,'battle',1);done();},pile:'Used'});});
const ds2FleetTalaRoles=PremiereUnits.roles;
PremiereUnits.roles=function(host,c,ignored){const out=ds2FleetTalaRoles(host,c,ignored);if(ds2Enabled()&&['Light:2408','Light:2409'].includes(c.id)&&!out.includes('cargo')&&PremiereUnits.accepts(host,c,'cargo',ignored))out.push('cargo');return out;};
const ds2FleetTalaTransport=transportOptions;
transportOptions=function(side){const out=ds2FleetTalaTransport(side);if(!ds2Enabled()||state.phase!==4)return out;const ships=ds2All(side).filter(e=>['Light:2408','Light:2409'].includes(e.card.id)).map(e=>({card:e.card,type:e.card.type,subType:e.card.subType}));let extra;
 try{for(const e of ships){e.card.type='Vehicle';e.card.subType='Transport';}extra=ds2FleetTalaTransport(side).filter(o=>ships.some(e=>e.card===o.card));}finally{for(const e of ships){e.card.type=e.type;e.card.subType=e.subType;}}
 return out.concat(extra.filter(o=>!out.some(a=>JSON.stringify(a.args)===JSON.stringify(o.args))));};
const ds2FleetCostPilotBase=costPilot;
function ds2FleetAdjustedPilotCost(c,side,loc,host,...args){const n=ds2FleetCostPilotBase(c,side,loc,host,...args);if(!c||!host||!ds2Enabled()||!ds2Live(host))return n;let discount=0;
 if(host.id==='Light:2069'&&c.set==='9'&&ccPersona(c,'Wedge'))discount=ds2FleetPlanet(loc)==='endor'?n:2;
 if(host.id==='Light:2070'&&ccPersona(c,'Hobbie')||host.id==='Light:2071'&&ccPersona(c,'Keir Santage')||host.id==='Dark:1816'&&/os-72-10/.test(ds2Title(c))||host.id==='Dark:2191'&&/hebsly/.test(ds2Title(c)))discount=2;
 if(host.id==='Dark:2147'&&ccPersona(c,'Fel'))discount=1;
 if(host.id==='Dark:833'&&ccPersona(c,'Emperor'))discount=n;
 return costFloor(n+costTerm(-discount,host,'Schiff: passender Pilot deployt ermäßigt an Bord'));
}
const ds2FleetMatchingCostBase=craftDeployCost;
craftDeployCost=function(c,loc,side,pilot,...args){const n=ds2FleetMatchingCostBase(c,loc,side,pilot,...args);return n===null||!pilot||!ds2Enabled()?n:costFloor(n-costPilot(pilot,side,loc,c)+ds2FleetAdjustedPilotCost(pilot,side,loc,c));};
