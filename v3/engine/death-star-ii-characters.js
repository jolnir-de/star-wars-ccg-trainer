'use strict';
// Only entries whose entire printed text is represented are registered below.
const DS2CharactersImplemented=new Set([
 'Light:58','Light:373','Light:471','Light:477','Light:545','Light:546','Light:949','Light:1017','Light:1031','Light:1069','Light:1075','Light:1080','Light:1411','Light:1425','Light:1439','Light:1520','Light:1536','Light:1541','Light:1595','Light:1622','Light:1627','Light:1629','Light:1777','Light:2503','Light:2654','Light:2787',
 'Dark:59','Dark:63','Dark:200','Dark:359','Dark:361','Dark:370','Dark:374','Dark:472','Dark:476','Dark:500','Dark:788','Dark:789','Dark:832','Dark:1369','Dark:1525','Dark:1529','Dark:1581','Dark:1626','Dark:1630','Dark:1631','Dark:1686','Dark:1717','Dark:2134','Dark:2267'
]);
const ds2CharBase={power:cardPowerModifier,forfeit:cardForfeitValueAt,cost:crewDeployCost,craftCost:craftDeployCost,allowed:characterLocationAllowed,craft:craftStats,immunity:battleImmunity,draws:battleDestinyDrawCount,weapon:weaponShot,weaponCost:weaponDeployCost,weaponDestiny:hothWeaponDestiny,weaponTotal:seWeaponTotalRows,total:hothBattleDestinyResult,transport:transportOptions,travel:travelOptions,drain:hothDrainTerms,generation:hothGeneration,defense:updatedShotDefense,react:reactOptions};
const ds2CharCrew=c=>(c?.occupants??[]).filter(o=>PremiereUnits.active(o.card)&&ds2Live(o.card));
const ds2CharPilot=c=>ds2CharCrew(c).filter(o=>o.role==='pilot');
const ds2CharTrait=(c,t)=>seTrait(c,t);
const ds2CharType=(c,t)=>String((c?.subType??'')+' '+(c?.characteristics??[]).join(' ')).toLowerCase().includes(t.toLowerCase());
const ds2CharArmed=(c,t)=>!!(c?.weapons??[]).find(w=>ds2Live(w)&&ds2Title(w).includes(t));
const ds2CharRelated=(a,b)=>a===b||!!locationGroup(state.locations[a])&&locationGroup(state.locations[a])===locationGroup(state.locations[b])||seSystem(a)>=0&&seSystem(a)===seSystem(b);
const ds2CharPresent=(side,slot)=>PremiereLocations.presentCards(state,side,slot).filter(ds2Live);
const ds2CharWith=(c,id)=>{const a=ds2Entry(c);return !!a&&ds2All(a.side,id).some(b=>b.card!==c&&b.slot===a.slot);};
const ds2CharEmperor=c=>ds2Title(c)==='emperor palpatine'||ds2Title(c)==='the emperor';
const ds2CharEmperorAt=slot=>ds2All('Dark').some(e=>e.slot===slot&&ds2CharEmperor(e.card));
const ds2CharContainsEmperor=c=>c?.id==='Dark:832'||ds2CharCrew(c).some(o=>ds2CharContainsEmperor(o.card));
const ds2CharNeverAt=(c,side,slot)=>ds2Enabled()&&ds2CharContainsEmperor(c)&&isSite(state.locations[slot])&&ds2Occupy(PremiereGame.otherSide(side),slot);
function ds2CharacterCrossModifier(target){if(!ds2Enabled()||!target)return 0;if(target.id==='Light:1595'&&!PremiereUnits.textSuppressed(target)&&(ds2Live(target)||target.captured))return -3;const at=ds2Entry(target);return ccPersona(target,'Vader')&&at&&ds2All().some(e=>e.card.id==='Dark:832'&&PremiereLocations.present(state,e.card,e.slot))?-3:0;}
function ds2CharacterDeathStarAttackModifier(ship){return ds2Enabled()&&ds2CharPilot(ship).some(o=>o.card.id==='Light:1017')?2:0;}
function ds2CharDeployDiscount(c,host){
 const name=ds2Title(host),starCruiser=ds2CharType(host,'star cruiser');
 if(['Light:58','Light:949','Light:1595'].includes(c.id)&&name==='home one')return c.id==='Light:1595'?3:2;
 if(c.id==='Light:1622'&&starCruiser||c.id==='Light:1031'&&starCruiser)return 2;
 if(c.id==='Light:471'&&name==='tala 1'||c.id==='Light:1017'&&/falcon/.test(name)||c.id==='Light:2503'&&name==='blue squadron 5'||c.id==='Light:2654'&&name==='green squadron 3'||c.id==='Dark:63'&&name==='executor'||c.id==='Dark:361'&&name==='scimitar 2'||c.id==='Dark:1630'&&name==='scimitar 1'||c.id==='Dark:1581'&&name==='executor')return 2;
 return 0;
}
characterLocationAllowed=function(c,loc,...args){if(ds2Enabled()){
 const slot=state.locations.indexOf(loc),side=ds2Owner(c);
 if(ds2CharNeverAt(c,side,slot))return false;
 if(['Dark:1717','Dark:2134'].includes(c.id)&&sitePlanet(loc)!=='coruscant'&&!ds2All('Dark').some(e=>ds2CharEmperor(e.card)&&isSite(state.locations[e.slot])&&isSite(loc)&&ds2CharRelated(e.slot,slot)))return false;
 if(c.type==='Character'&&ds2CharTrait(c,'spy')&&/death star ii:/.test(ds2Title(loc))&&ds2At(PremiereGame.otherSide(side),slot,'Dark:1686').length)return false;
 }return ds2CharBase.allowed(c,loc,...args);};
crewDeployCost=function(c,side,loc,...args){let n=ds2CharBase.cost(c,side,loc,...args);if(!ds2Enabled()||n===null||!ds2Live(c))return n;const slot=state.locations.indexOf(loc);let discount=0;
 if(c.id==='Light:1595'&&sePlanet(loc,'endor'))discount=3;
 if(c.id==='Dark:1581'&&['endor','death star ii','executor'].some(p=>sePlanet(loc,p)))discount=2;
 if(['Dark:1369','Dark:2267'].includes(c.id)&&ds2CharEmperorAt(slot)&&isSite(loc))discount=3;
 if(c.id==='Dark:1525'&&/docking bay|launch bay/.test(ds2Title(loc)))discount=2;
 if(c.id==='Light:1031'&&ds2At(side,slot).some(e=>ds2CharTrait(e.card,'admiral')))discount=2;
 return costFloor(n+costTerm(-discount,c,'Death Star II: Charakter-Deploy',slot));};
transportOptions=function(side,...args){
 // The core filters on the unmodified cost. Quote aboard discounts before that
 // affordability check, while preserving the original card and Force budget.
 const quote=crewDeployCost;let options;
 if(ds2Enabled())crewDeployCost=function(c,s,loc,...rest){const n=quote(c,s,loc,...rest);if(n===null)return n;const slot=state.locations.indexOf(loc),hosts=(ds2Own(s).board[slot]??[]).filter(h=>PremiereUnits.roles(h,c).length);return Math.max(0,n-Math.max(0,...hosts.map(h=>ds2CharDeployDiscount(c,h))));};
 try{options=ds2CharBase.transport(side,...args);}finally{crewDeployCost=quote;}
 if(!ds2Enabled())return options;
 return options.filter(o=>!ds2CharNeverAt(o.card,side,['dock','swap','role'].includes(o.args[0])?o.from:o.args[0]==='deployAboard'?o.from:o.to)).map(o=>{
 if(o.args[0]!=='deployAboard')return o;const host=o.carrier??o.host,base=quote(o.card,side,state.locations[o.from]);if(base===null)return null;const cost=Math.max(0,base-ds2CharDeployDiscount(o.card,host));return cost<=forceBudget(side)?{...o,cost}:null;
 }).filter(Boolean);
};
travelOptions=function(c,side,from,to,...args){return ds2CharNeverAt(c,side,to)?[]:ds2CharBase.travel(c,side,from,to,...args);};
cardPowerModifier=function(c,side,slot,...args){let n=ds2CharBase.power(c,side,slot,...args);if(!ds2Enabled()||!ds2Live(c))return n;
 if(c.id==='Light:1595'&&ds2CharArmed(c,'lightsaber'))n+=combatTerm(2,c,'Luke: mit Lichtschwert');
 if(c.id==='Dark:472'&&isExteriorPlanetSite(state.locations[slot]))n+=combatTerm(2,c,'Davod Jon: äußerer Planetenort');
 if(c.id==='Light:1627'&&ds2CharPresent(side,slot).some(x=>x.id==='Light:1629')&&PremiereLocations.present(state,c,slot))n+=combatTerm(1,c,'Olander Brit: Panno anwesend');
 return n;};
cardForfeitValueAt=function(c,side,slot,...args){let n=ds2CharBase.forfeit(c,side,slot,...args);if(!ds2Enabled()||n===null||!ds2Live(c))return n;
 if(c.id==='Light:1080'&&ds2Entry(c)?.carriers.some(h=>ds2CharType(h,'A-wing')&&ds2CharPilot(h).some(o=>o.card===c)))n+=V3Forfeit.add(2,c,'Green Squadron Pilot: A-wing');
 if(c.id==='Light:1627'&&ds2CharPresent(side,slot).some(x=>x.id==='Light:1629')&&PremiereLocations.present(state,c,slot))n+=V3Forfeit.add(1,c,'Olander Brit: Panno anwesend');
 if(ds2CharType(c,'A-wing'))for(const e of ds2All(side,'Light:1031'))if(ds2CharRelated(e.slot,slot))n+=V3Forfeit.add(1,e.card,'Walex Blissex: A-wing');
 return n;};
craftStats=function(c,slot,...args){const s=ds2CharBase.craft(c,slot,...args);if(!ds2Enabled()||!s.powered)return s;
 for(const {card:p}of ds2CharPilot(c).filter(o=>o.card.set==='9')){
 const id=p.id,name=ds2Title(c);let power=Number((p.gametext??'').match(/Adds (\d+) to (?:the )?power of anything (?:he|she) pilots/i)?.[1]??0),parsed=Number((p.gametext??'').match(/Adds (\d+) to power of anything (?:he|she) pilots/i)?.[1]??0);
 if(['Light:58','Light:949','Dark:359'].includes(id))power=PremiereUnits.capital(c)?3:0;
 if(['Light:1622','Dark:1686'].includes(id))power=PremiereUnits.capital(c)?2:0;
 if(id==='Dark:63')power=ds2CharType(c,'star destroyer')?3:2;
 if(id==='Dark:374')power=PremiereUnits.fighter(c)?3:2;
 if(id==='Dark:476')power=3;
 if(['Dark:789','Dark:1626','Dark:1631'].includes(id))power=ds2CharType(c,'TIE')?3:0;
 if(id==='Light:2654')power=PremiereUnits.fighter(c)?3:0;
 if(power!==parsed)s.power+=combatTerm(power-parsed,p,'Death Star II: Pilot','craftPower');
 if(id==='Light:1017'&&ds2CharType(c,'freighter'))s.maneuver=(s.maneuver??0)+1;
 if(id==='Dark:476'||id==='Dark:200'&&name==='saber 1'||id==='Light:2787'&&name==='red 2')s.maneuver=(s.maneuver??0)+(id==='Dark:476'?1:2);
 if(id==='Light:1622'&&ds2CharType(c,'star cruiser')){s.hyperspeed=(s.hyperspeed??0)+1;s.armor=(s.armor??0)+1;}
 }
 for(const {card:p}of ds2CharCrew(c))if(p.id==='Dark:359'&&ds2CharType(c,'star destroyer')){s.hyperspeed=(s.hyperspeed??0)+1;s.armor=(s.armor??0)+1;}
 if(ds2CharType(c,'A-wing'))for(const e of ds2All(ds2Owner(c),'Light:1031'))if(ds2CharRelated(e.slot,slot))s.power+=combatTerm(1,e.card,'Walex Blissex: A-wing','craftPower');
 if(c.ds2Hebsly?.turn===state.game.timing.turn)s.maneuver=(s.maneuver??0)-1;
 return s;};
battleImmunity=function(side,c,slot,...args){let n=ds2CharBase.immunity(side,c,slot,...args);if(!ds2Enabled()||!ds2Live(c))return n;let value=0;
 if(c.id==='Dark:832')value=Infinity;
 if(c.id==='Dark:1581')value=6;
 if(c.id==='Dark:1369'||c.id==='Dark:472'&&isExteriorPlanetSite(state.locations[slot]))value=3;
 if(c.id==='Dark:2267')value=4;
 if(c.id==='Light:1595'){const entry=ds2Entry(c),alone=entry&&!ds2All(side).some(e=>e.card!==c&&e.card.type==='Character'&&ds2Same(entry,e));value=5+Number(!!alone)+Number(ds2CharArmed(c,'lightsaber'));}
 return value?V3Protection.max(n,value,c,'Death Star II: Immunität gegen Attrition'):n;};
battleDestinyDrawCount=function(side,slot,...args){let n=ds2CharBase.draws(side,slot,...args);if(!ds2Enabled()||n===null)return n;const members=battleCandidates(side,slot),live=members.filter(ds2Live);
 for(const c of live){
 if(c.id==='Dark:472'&&isExteriorPlanetSite(state.locations[slot]))n=Math.max(1,n);
 if(c.id==='Light:1627'&&isSite(state.locations[slot])&&ds2CharWith(c,'Light:1629')||c.id==='Light:1777'&&ds2CharWith(c,'Light:1017')&&battleSession?.ds2NienExtra?.includes(c.instanceId)||c.id==='Dark:2267'&&ds2All(side).some(e=>ds2CharEmperor(e.card)&&ds2Entry(c)?.slot===e.slot))n++;
 if((c.id==='Dark:1717'||c.id==='Dark:2134'&&battleSession?.initiator!==side)&&ds2CharArmed(c,'force pike'))n++;
 for(const {card:p}of ds2CharPilot(c)){
 const id=p.id,name=ds2Title(c),fallback=id==='Light:471'&&name==='tala 1'||id==='Light:1017'&&ds2CharType(c,'freighter')||id==='Light:1069'&&ds2CharType(c,'Y-wing')||id==='Light:1075'&&name==='green squadron 1'||id==='Light:1080'&&ds2CharType(c,'A-wing')||id==='Light:1520'&&name==='tala 2'||id==='Light:2654'&&(name==='green squadron 3'||ds2CharType(c,'X-wing'))||id==='Light:2787'||id==='Dark:476'&&name==='onyx 1'||id==='Dark:788'&&name==='saber 3'||id==='Dark:1631'&&name==='saber 2';
 if(fallback)n=Math.max(1,n);
 if(id==='Dark:200'&&name==='saber 1'||id==='Dark:374'&&ds2CharType(c,'TIE Defender')&&ds2CharWith(p,'Dark:476'))n++;
 }
 }return n;};
weaponShot=function(w,h,t,d){const shot=ds2CharBase.weapon(w,h,t,d);if(!shot||!ds2Enabled())return shot;const slot=ds2Entry(h)?.slot,side=ds2Owner(h);
 if(ds2CharEmperor(t)&&ds2All(ds2Owner(t),'Dark:2134').some(e=>ds2Same(e,ds2Entry(t)))&&ds2All(ds2Owner(t)).some(e=>ds2CharTrait(e.card,'Royal Guard')&&!e.card.hit&&!e.card.hitForLoss&&!battleSession?.hitUnits?.[e.side]?.includes(e.card)&&ds2Same(e,ds2Entry(t))))return null;
 if(w.subType==='Starship')for(const e of ds2At(side,slot,'Light:373'))V3Battle.change(shot,'cost',Math.max(0,shot.cost-1),e.card,'Verrack: Feuerkosten -1');
 if(t.id==='Dark:1581'&&ds2Live(t)&&ds2CharArmed(t,'lightsaber'))V3Battle.change(shot,'defense',shot.defense+2,t,'Lord Vader: Verteidigung +2');
 if(ds2CharTrait(t,'Royal Guard'))for(const e of ds2All(ds2Owner(t),'Dark:1717'))if(e.card!==t&&ds2CharRelated(e.slot,ds2Entry(t)?.slot))V3Battle.change(shot,'defense',shot.defense+1,e.card,'Myn Kyneugh: Verteidigung +1');
 return shot;};
updatedShotDefense=function(shot,...args){return ds2CharBase.defense(shot,...args);};
weaponDeployCost=function(w,h,...args){let n=ds2CharBase.weaponCost(w,h,...args);if(!ds2Enabled()||n===null||w.subType!=='Starship')return n;for(const e of ds2At(ds2Owner(h),ds2Entry(h)?.slot,'Light:373'))n=Math.max(0,n+costTerm(-1,e.card,'Verrack: Waffen-Deploy -1'));return n;};
hothWeaponDestiny=function(side,shot,...args){let n=ds2CharBase.weaponDestiny(side,shot,...args);if(!ds2Enabled())return n;const h=shot.host,slot=shot.from;
 if(ds2Live(h)&&h.id==='Dark:1581'&&/lightsaber/.test(ds2Title(shot.weapon)))n+=v3WeaponTerm(1,h,'Lord Vader: Lichtschwert-Destiny +1');
 if(ds2Live(h)&&h.id==='Light:546'&&shot.weapon.subType==='Character'){const all=ds2CharPresent(side,slot).filter(c=>cardAbility(c)>0);n+=v3WeaponTerm(/rifle/.test(ds2Title(shot.weapon))&&all.length&&all.every(c=>ds2CharTrait(c,'scout'))?2:1,h,'Midge: Charakterwaffen-Destiny');}
 for(const {card:p}of ds2CharCrew(h)){
 if(h.type!=='Starship')break;
 let bonus=p.id==='Light:1439'?2:p.id==='Light:1411'?(ds2Title(h)==='gray squadron 2'||ds2CharCrew(h).some(o=>o.card.id==='Light:1541')?2:1):p.id==='Light:373'&&PremiereUnits.capital(h)?(PremiereUnits.capital(shot.target)?2:1):0;
 if(bonus)n+=v3WeaponTerm(bonus,p,'Death Star II: Bordschütze');
 }return n;};
seWeaponTotalRows=function(side,shot){const rows=ds2CharBase.weaponTotal(side,shot);if(!ds2Enabled())return rows;for(const {card:p}of ds2CharPilot(shot.host)){
 let n=p.id==='Light:2503'&&ds2CharType(shot.host,'B-wing')||p.id==='Dark:1626'&&ds2CharType(shot.host,'TIE/ln')?2:0;
 if(p.id==='Light:1075'&&PremiereUnits.fighter(shot.host)&&PremiereUnits.fighter(shot.target)&&craftStats(shot.host,shot.from).maneuver>craftStats(shot.target,ds2Entry(shot.target)?.slot??shot.from).maneuver)n=3;
 if(n)rows.push(V3Battle.row(n,p,'Death Star II: gesamte Waffen-Destiny'));
 }return rows;};
hothBattleDestinyResult=function(side,draws,totals,...args){const result=ds2CharBase.total(side,draws,totals,...args);if(!ds2Enabled()||!battleSession||!draws.some(d=>!d.cancelled))return result;const members=activeBattleUnits(side);if(members.some(c=>ds2CharPilot(c).some(o=>o.card.id==='Dark:200'))){const bonus=members.filter(c=>ds2CharType(c,'TIE Interceptor')&&craftStats(c,battleSession.site,true).powered).length;const key=side.toLowerCase()+'Destiny';if(Number.isFinite(battleSession[key]))battleSession[key]+=bonus;}return result;};
hothDrainTerms=function(side,slot){const rows=ds2CharBase.drain(side,slot);if(!ds2Enabled())return rows;
 if(ds2OnPlanet(slot,'endor')&&isExteriorPlanetSite(state.locations[slot])&&ds2CharPresent(side,slot).some(c=>ds2CharTrait(c,'scout')&&cardAbility(c)>2)&&!ds2CharPresent(side,slot).some(c=>ds2CharTrait(c,'ewok')))for(const e of ds2All(side,'Light:546').filter(e=>ds2OnPlanet(e.slot,'endor')))rows.push(V3DrainTrace.term('modifier',1,e.card,'Midge: Scout am äußeren Endor-Ort',slot));
 for(const e of ds2At(side,slot,'Dark:1369'))if(ds2Battleground(slot)&&ds2All(side).some(x=>ds2CharEmperor(x.card)&&e.slot===x.slot))rows.push(V3DrainTrace.term('modifier',1,e.card,'Janus mit Imperator',slot));
 for(const e of ds2At(side,slot,'Light:1439'))if((isSystem(state.locations[slot])||/sector/i.test(state.locations[slot]?.subType??''))&&e.carriers.some(c=>c.uniquenessLimit===1&&/gray squadron/.test(ds2Title(c))&&ds2CharType(c,'Y-wing')))rows.push(V3DrainTrace.term('modifier',1,e.card,'Kin Kian: Gray-Squadron-Y-wing',slot));
 return rows;};
hothGeneration=function(side){let n=ds2CharBase.generation(side);if(!ds2Enabled())return n;for(const e of ds2All(side,'Light:1629'))if(isSystem(state.locations[e.slot])||isExteriorPlanetSite(state.locations[e.slot])&&ds2Battleground(e.slot)){const count=state.locations.filter((loc,slot)=>ds2CharRelated(e.slot,slot)&&isExteriorPlanetSite(loc)&&ds2Battleground(slot)&&ds2Occupy(side,slot)&&ds2CharPresent(side,slot).some(c=>ds2CharTrait(c,'scout'))).length;n+=Math.min(4,2*count);}return n;};
ds2Providers.push(side=>{
 const out=[],own=ds2Own(side),active=state.activeSide===side,deploy=active&&state.phase===2&&!battleSession;
 for(const e of ds2All(side)){const c=e.card,id=c.id,slot=e.slot;let filter=null,scope='turn';
 if(id==='Light:58'){filter=x=>x.type==="Admiral's Order"||x.type==='Character'&&ds2CharTrait(x,'Mon Calamari');scope='game';}
 if(id==='Dark:63'){filter=x=>x.type==="Admiral's Order"||ds2CharTrait(x,'commander');scope='game';}
 if(id==='Dark:1631'){filter=x=>ds2Title(x)==='fighters coming in';scope='game';}
 if(id==='Dark:832')filter=x=>ds2Title(x)==='force lightning';
 if(id==='Dark:789'&&deploy)filter=x=>x.uniquenessLimit===1&&ds2CharType(x,'TIE Interceptor');
 if(id==='Dark:1686'&&active)filter=x=>ds2Title(x)==='superlaser mark ii'||x.type==='Location'&&ds2Title(x).startsWith('death star ii:')&&/sector/i.test(x.subType??'');
 if(filter&&!ds2Used(c,'search',scope)&&own.deck.some(filter))out.push(ds2Option(c,'charSearch',[],c.name+': Reserve durchsuchen',()=>{ds2Mark(c,'search',scope);ds2Search(side,c,'deck',filter);return true;},{scope}));
 if(id==='Light:1777'&&state.locations[slot]?.locationTags?.includes('Mobile')&&/sector/i.test(state.locations[slot]?.subType??'')&&!ds2Used(c,'peek')&&own.deck.length)out.push(ds2Option(c,'nienPeek',[],'Nien Nunb: oberste Reserve-Karte ansehen',()=>{ds2Mark(c,'peek');const top=own.deck.at(-1);ds2Choose(side,c,'NienPeek',[{args:['used'],label:top.name+' auf Used Pile',card:top},{args:['keep'],label:top.name+' oben lassen',card:top}],choice=>{if(choice.args[0]==='used')own.used.push(own.deck.pop());});return true;}));
 if(id==='Dark:1369'&&!ds2Used(c,'exchange')&&own.hand.length&&own.deck.length&&forceBudget(side)>=1)out.push(ds2Option(c,'janusExchange',[],'Janus: Handkarte tauschen (1 Macht)',()=>{spendForce(side,1);ds2Mark(c,'exchange');ds2Choose(side,c,'Janus',own.hand.map(x=>({args:[x.instanceId],card:x,label:x.name+' unter Used Pile'})),choice=>{const at=own.hand.indexOf(choice.card);if(at>=0){own.used.unshift(own.hand.splice(at,1)[0]);own.hand.push(own.deck.pop());}});return true;},{cost:1}));
 if(id==='Dark:2267'&&!ds2Used(c,'peek')&&forceBudget(side)>=1){const foe=ds2Own(PremiereGame.otherSide(side));if(foe.deck.length)out.push(ds2Option(c,'simPeek',[],'Sim Aloo: gegnerische Reserve ansehen (1 Macht)',()=>{spendForce(side,1);ds2Mark(c,'peek');const top=foe.deck.at(-1);ds2Choose(side,c,'SimPeek',[{args:['bottom'],label:top.name+' unter Reserve Deck',card:top},{args:['keep'],label:top.name+' oben lassen',card:top}],choice=>{if(choice.args[0]==='bottom')foe.deck.unshift(foe.deck.pop());});return true;},{cost:1}));}
 }
 return out;
});
ds2Responses.push((side,w)=>{
 if(w.kind!=='destiny'||w.purpose!=='battle'||w.draw.cancelled||!battleSession)return [];const out=[],members=activeBattleUnits(side);
 for(const c of ds2All(side).map(e=>e.card).filter(c=>members.includes(c)&&!ds2Used(c,'battleCancel','battle'))){
 const host=ds2Entry(c)?.carriers.find(h=>ds2CharPilot(h).some(o=>o.card===c)),salm=c.id==='Light:477'&&w.side===side&&host&&ds2CharType(host,'Y-wing'),wedge=c.id==='Light:2787'&&members.some(x=>x!==c&&/red squadron|rogue squadron/i.test((x.characteristics??[]).join(' ')));
 if(salm||wedge)out.push(ds2Option(c,'battleCancel',[],salm?'Salm: eigene Battle Destiny neu ziehen':'Wedge: Battle Destiny aufheben',()=>{ds2Mark(c,'battleCancel','battle');w.draw.cancelled=true;if(salm)w.redraw=true;return true;},{scope:'battle'}));
 }return out;
});
// Continuous Objective prohibitions are checked before the older automatic
// flip calculation as well as when a forced flip is requested.
function ds2CharObjectiveBlocked(side){
 if(!ds2Enabled())return false;const o=seObjective(side);if(!o||o.outOfPlay)return false;
 if(o.card.id===seObjectiveIds.occupation)return ds2All(PremiereGame.otherSide(side),'Light:477').some(e=>isSystem(state.locations[e.slot])&&ds2Title(state.locations[e.slot])===o.planet&&ds2Occupy(e.side,e.slot));
 if(o.card.id===seObjectiveIds.isb)return ds2All(PremiereGame.otherSide(side),'Light:1520').some(e=>sePlanet(state.locations[e.slot],'coruscant')&&ds2Occupy(e.side,e.slot));
 if(o.card.id===seObjectiveIds.uprising)return ds2All(PremiereGame.otherSide(side),'Dark:370').some(e=>isSystem(state.locations[e.slot])&&ds2Title(state.locations[e.slot])===o.planet&&ds2Occupy(e.side,e.slot));
 return false;
}
const ds2CharObjectiveChange=seObjectiveChange;
seObjectiveChange=function(side,flipped,reason){if(flipped&&ds2CharObjectiveBlocked(side))return;return ds2CharObjectiveChange(side,flipped,reason);};
ds2ContinuousProviders.push(()=>{for(const side of PremiereGame.sides)if(ds2CharObjectiveBlocked(side))ds2CharObjectiveChange(side,false,'Death Star II: gegnerischer Charakter verhindert die 7-Seite');});

craftDeployCost=function(c,loc,side,...args){let n=ds2CharBase.craftCost(c,loc,side,...args);if(!ds2Enabled()||n===null)return n;const slot=state.locations.indexOf(loc);
 if(PremiereUnits.capital(c)&&isSystem(loc))for(const e of ds2At(side,slot,side==='Light'?'Light:58':'Dark:63'))n+=costTerm(-1,e.card,'Admiral: Großkampfschiff zum selben System',slot);
 const id=ds2CharType(c,'X-wing')?'Light:1425':ds2CharType(c,'Y-wing')?'Light:1541':null;
 if(id&&c.uniquenessLimit===1&&(isSystem(loc)||/sector/i.test(loc.subType??'')||loc.locationTags?.includes('Docking Bay'))){const e=ds2At(side,slot,id).find(e=>!ds2Used(e.card,'fighterDiscount'));if(e)n+=costTerm(-2,e.card,'Einmal pro Deploy-Phase: einzigartiger Jäger',slot);}
 return costFloor(n);};

const ds2CharDeployment=openDeploymentReaction;
openDeploymentReaction=function(side,cards){if(ds2Enabled())for(const c of cards){const at=ds2Entry(c);if(!at)continue;
 if(c.type==='Character'&&(ds2CharTrait(c,'spy')||ds2CharTrait(c,'scout'))&&isExteriorPlanetSite(state.locations[at.slot]))for(const e of ds2All(PremiereGame.otherSide(side),'Light:471'))if(ds2CharRelated(e.slot,at.slot))(state.hothDeferred??=[]).push(()=>dagoLoss(side,1,e.card.name,()=>{}));
 if(c.type==='Starship'&&PremiereUnits.fighter(c)){
 const source=ds2CharType(c,'X-wing')?'Light:1425':ds2CharType(c,'Y-wing')?'Light:1541':null;
 if(source&&c.uniquenessLimit===1)for(const e of ds2At(side,at.slot,source).filter(e=>!ds2Used(e.card,'fighterDiscount')))ds2Mark(e.card,'fighterDiscount');
 }
 }return ds2CharDeployment(side,cards);};
ds2Responses.push((side,w)=>{
 const out=[];if(w.kind!=='deployment')return out;
 for(const deployed of w.targets??[]){const c=deployed.card??deployed,entry=ds2Entry(c);if(!entry)continue;
 if(w.side===side&&PremiereUnits.fighter(c)&&state.locations[entry.slot]?.locationTags?.includes('Docking Bay'))for(const e of ds2At(side,entry.slot,'Light:545'))if(!ds2Used(e.card,'retrieve'))out.push(ds2Option(e.card,'marmorRetrieve',[],'Marmor: 1 Macht zurückholen',()=>{ds2Mark(e.card,'retrieve');PremiereGame.retrieveForce(state,side,1);return true;}));
 }return out;
});

const ds2CharDrawSeries=drawDestinySeries;
drawDestinySeries=function(side,kind,count,modifier,done,rows){const context=state.ds2CharIonChoice;if(!ds2Enabled()||kind!=='weapon'||!context||context.side!==side||count!==1||ds2Used(context.card,'ionChoice'))return ds2CharDrawSeries(side,kind,count,modifier,done,rows);state.ds2CharIonChoice=null;
 return ds2Choose(side,context.card,'IonDouble',[{args:['draw'],label:'Zwei Waffen-Destiny ziehen und eine wählen'},{args:['pass'],label:'Normale Waffen-Destiny ziehen'}],choice=>{
 if(choice.args[0]==='pass')return ds2CharDrawSeries(side,kind,count,modifier,done,rows);
 ds2Mark(context.card,'ionChoice');ds2CharDrawSeries(side,kind,2,modifier,draws=>{if(draws.length<2){done(draws);return;}ds2Choose(side,context.card,'IonSelect',draws.map((draw,index)=>({args:[index],card:draw.card,draw,label:draw.card.name+' · '+draw.value})),choice=>done([choice.draw]));},rows);
 });};
const ds2CharWeaponModifier=weaponDestinyModifier;
weaponDestinyModifier=function(side,shot,...args){const n=ds2CharWeaponModifier(side,shot,...args);if(ds2Enabled()){state.ds2CharIonChoice=null;if(/ion cannon/i.test(shot.weapon.name)){const pilot=ds2CharPilot(shot.host).find(o=>o.card.id==='Light:1069');if(pilot)state.ds2CharIonChoice={side,card:pilot.card};}}return n;};

const ds2CharRepair=seRepairCost;
seRepairCost=function(c,side){const n=ds2CharRepair(c,side);return ds2Enabled()&&ds2CharType(c,'Star Cruiser')&&ds2Has(side,'Light:545')?Math.max(0,n-3):n;};
const ds2CharEffectOptions=characterEffectOptions;
characterEffectOptions=function(side,c,index,rule,budget){const out=ds2CharEffectOptions(side,c,index,rule,budget);return ds2Enabled()&&ds2Title(c)==='uncontrollable fury'?out.filter(o=>o.host?.id!=='Dark:1581'||!ds2Live(o.host)):out;};

ds2ContinuousProviders.push(()=>{
 for(const effect of ds2Effects('Dark:1480')){const target=effect.target??effect.host,entry=ds2Entry(target);if(!entry||!isSystem(state.locations[entry.slot]))continue;const haash=ds2At('Light',entry.slot,'Light:1622').find(e=>e.carriers.some(c=>ds2CharType(c,'Star Cruiser')&&ds2CharPilot(c).some(o=>o.card===e.card)));if(haash)hothCancelEffect(dagoOriginalEffect(effect));}
});

ds2Providers.push(side=>{
 const out=[],enemy=PremiereGame.otherSide(side),active=state.activeSide===side,deploy=active&&state.phase===2&&!battleSession;
 for(const e of ds2All(side)){const c=e.card,slot=e.slot;
 if(c.id==='Dark:1529'&&!ds2Used(c,'hebsly')&&e.carriers.some(h=>ds2Title(h)==='scythe 3'&&ds2CharPilot(h).some(o=>o.card===c)))for(const t of ds2At(enemy,slot).filter(t=>PremiereUnits.fighter(t.card)))out.push(ds2Option(c,'hebsly',[t.card.instanceId],t.card.name+': Maneuver −1 bis Zugende',()=>{ds2Mark(c,'hebsly');t.card.ds2Hebsly={turn:state.game.timing.turn};return true;}));
 if(c.id==='Dark:359'&&active&&state.phase===4&&!ds2Used(c,'claw')&&e.carriers.some(h=>ds2CharType(h,'Star Destroyer')))for(const t of ds2At(enemy,slot)){const claw=t.card.attachments?.find(x=>x.id==='Light:1464'&&ds2Live(x));if(claw)out.push(ds2Option(c,'godherdtClaw',[claw.instanceId],'Godherdt: Landing Claw aufheben',()=>{ds2Mark(c,'claw');dagoReleaseClaw(t.card);t.card.attachments.splice(t.card.attachments.indexOf(claw),1);loseOwnedCard(claw,ds2Owner(claw));return true;}));}
 if(deploy&&c.id==='Dark:500'&&!ds2Used(c,'systemDeploy')&&ds2CharScomp(e))out.push(...jpDeployOptions(side,c,'deck',x=>isSystem(x)&&(x.icons?.light??0)>0&&(x.icons?.dark??0)>0).map(o=>({...o,resolve:s=>{const r=o.resolve(s);if(r)ds2Mark(c,'systemDeploy');return r;}})));
 if(deploy&&c.id==='Light:1536'&&state.locations[slot]?.locationTags?.includes('Docking Bay')&&!ds2Used(c,'weaponDeploy'))for(const host of ds2CharPresent(side,slot).filter(PremiereUnits.fighter))for(const weapon of ds2Own(side).deck.filter(w=>w.type==='Weapon'&&w.subType==='Starship'&&withinDeploymentLimit(w,side))){const cost=weaponDeployCost(weapon,host);if(cost===null||cost>forceBudget(side))continue;out.push(ds2Option(c,'stooveesWeapon',[host.instanceId,weapon.instanceId],weapon.name+' aus Reserve auf '+host.name,()=>{const deck=ds2Own(side).deck,at=deck.indexOf(weapon);if(at<0||!ds2Entry(host))return false;spendForce(side,cost);deck.splice(at,1);(host.weapons??=[]).push(weapon);ds2Mark(c,'weaponDeploy');seShuffle(side);openDeploymentReaction(side,[weapon]);return true;},{cost}));}
 }return out;
});
function ds2CharScomp(entry){return !!entry&&(state.locations[entry.slot]?.cardIcons?.includes('Scomp Link')&&PremiereLocations.present(state,entry.card,entry.slot)||ds2All(entry.side).some(e=>e.card.cardIcons?.includes('Scomp Link')&&ds2Same(entry,e)));}
const ds2CharSettleInterrupt=settlePileInterrupt;
settlePileInterrupt=function(frame){if(ds2Enabled()&&!frame.cancelled&&['counter assault','surprise assault'].includes(ds2Title(frame.card))){const side=PremiereGame.otherSide(frame.side),id=ds2Title(frame.card)==='counter assault'?'Light:1627':'Dark:472',slot=frame.site??frame.entry?.slot??frame.targetSlot;if(Number.isInteger(slot)&&ds2At(side,slot).some(e=>ds2CharTrait(e.card,'spy')||ds2CharTrait(e.card,'scout'))&&ds2All(side,id).some(e=>ds2CharRelated(e.slot,slot)&&ds2CharScomp(e)))frame.cancelled=true;}return ds2CharSettleInterrupt(frame);};
const ds2CharTravelRhymer=travelOptions;
travelOptions=function(c,side,from,to,...args){const out=ds2CharTravelRhymer(c,side,from,to,...args);if(!ds2Enabled()||c.type!=='Character')return out;return ds2At(PremiereGame.otherSide(side),from).some(e=>e.card.dagobahBombingRun!==undefined&&ds2CharPilot(e.card).some(o=>o.card.id==='Dark:1630'))?out.filter(o=>o.kind!=='Landspeed'):out;};

const ds2CharReactDeploy=reactDeployOptions;
function ds2CharReactBlocked(side,slot){return ds2Enabled()&&(isSystem(state.locations[slot])||/sector/i.test(state.locations[slot]?.subType??''))&&ds2At(PremiereGame.otherSide(side),slot,'Dark:788').length>0;}
reactDeployOptions=function(side,w){return w&&ds2CharReactBlocked(side,w.site)?[]:ds2CharReactDeploy(side,w);};
reactOptions=function(side,w){let out=ds2CharBase.react(side,w);if(!ds2Enabled()||!w)return out;if(ds2CharReactBlocked(side,w.site)||enReactBlocked(side,null,w.site))return [];
 const myn=ds2At(side,w.site,'Dark:1717')[0];if(!myn||w.side===side||!['battle','drain'].includes(w.kind)||w.cancelled)return out;
 for(const [from,row]of ds2Own(side).board.entries())for(const [index,c]of row.entries())if(from!==w.site&&(ds2CharTrait(c,'trooper')||ds2CharTrait(c,'Royal Guard'))&&PremiereUnits.active(c)&&!reactMovementUsed(c)&&!movementPrevented(c))for(const m of travelOptions(c,side,from,w.site,true)){const previous=out.find(o=>o.card===c&&o.from===from&&(o.to??w.site)===w.site&&o.movement===m.kind);if(previous)previous.cost=0;else out.push({card:c,from,to:w.site,index,cost:0,movement:m.kind,label:c.name+' kostenlos zu Myn Kyneugh reagieren'});}
 return out;};

ds2Responses.push((side,w)=>{
 const out=[];if(w.kind!=='destiny'||w.purpose!=='battle'||w.side===side||!battleSession)return out;
 for(const e of ds2All(side,'Light:949')){const host=e.carriers.find(h=>ds2CharType(h,'Star Cruiser')&&ds2CharPilot(h).some(o=>o.card===e.card));if(!host||!activeBattleUnits(side).includes(host)||!ds2CharCrew(host).some(o=>o.card!==e.card&&o.card.pilot&&ds2CharTrait(o.card,'Mon Calamari'))||battleSession.ds2ThaneespiZero?.includes(w.side))continue;const ability=ds2At(w.side,e.slot).filter(t=>t.carriers.some(h=>ds2CharPilot(h).some(o=>o.card===t.card))).reduce((n,t)=>n+cardAbility(t.card),0);if(ability>6)continue;
 out.push(ds2Option(e.card,'thaneespiZero',[],'Thaneespi: gegnerische gesamte Battle Destiny auf 0 setzen',()=>{(battleSession.ds2ThaneespiZero??=[]).push(w.side);return true;}));
 }return out;
});
const ds2CharThaneespiTotal=hothBattleDestinyResult;
hothBattleDestinyResult=function(side,...args){const r=ds2CharThaneespiTotal(side,...args);if(ds2Enabled()&&battleSession?.ds2ThaneespiZero?.includes(side))battleSession[side.toLowerCase()+'Destiny']=0;return r;};
ds2Timing.push(event=>{if(event!=='battle:start'||!battleSession)return [];for(const side of PremiereGame.sides)for(const e of ds2At(side,battleSession.site,'Light:1536'))if(activeBattleUnits(side).includes(e.card)&&isSite(state.locations[e.slot])&&ds2At(side,e.slot).some(x=>x.card.id==='Light:545'||ccPersona(x.card,'Lando')))scheduleBattleDestiny(side,'power',1);return [];});

const ds2CharRemoveBattle=removeBattleUnit;
removeBattleUnit=function(side,c,...args){const entry=ds2Entry(c),jonus=ds2Enabled()&&ds2Live(c)&&c.id==='Dark:361'&&entry?.carriers.some(h=>ds2CharType(h,'TIE/sa')&&ds2CharPilot(h).some(o=>o.card===c));const result=ds2CharRemoveBattle(side,c,...args);if(result!==false&&jonus&&battleSession?.damage?.debt[side]){const debt=battleSession.damage.debt[side];debt.attrition=0;debt.damage=0;debt.forceOnly=0;}return result;};

const ds2CharDrain=hothDrainTerms;
hothDrainTerms=function(side,slot){const rows=ds2CharDrain(side,slot);if(!ds2Enabled()||!ds2Battleground(slot)||!isSystem(state.locations[slot]))return rows;
 for(const e of ds2All(side,'Dark:59')){const host=e.carriers.find(h=>ds2CharType(h,'Star Destroyer')&&ds2CharPilot(h).some(o=>o.card===e.card)),origin=state.locations[e.slot],target=state.locations[slot];if(!host||!isSystem(origin)||!ds2Battleground(e.slot))continue;
 if(slot===e.slot||Number.isFinite(origin.parsec)&&Number.isFinite(target.parsec)&&Math.abs(origin.parsec-target.parsec)<=2&&ds2Control(side,slot)&&ds2At(side,slot).some(x=>ds2CharType(x.card,'Star Destroyer')))rows.push(V3DrainTrace.term('modifier',1,e.card,'Chiraneau: Star-Destroyer-Netz innerhalb 2 Parsec',slot));
 }return rows;};
const ds2CharIcon=jpIconCalculation;
jpIconCalculation=function(game,slot,side,plan){const p=ds2CharIcon(game,slot,side,plan);if(!ds2Enabled()||game!==state||ds2BattlegroundForSarkli(slot)||state.locations[slot]?.side!==side)return p;const sarkli=ds2At(PremiereGame.otherSide(side),slot,'Dark:370').find(e=>ds2Control(e.side,slot));return sarkli?{value:0,details:[...p.details,V3DrainTrace.term('icons',-p.value,sarkli.card,'Sarkli: keine gegnerische Force-Erzeugung',slot)]}:p;};
// Do not call ds2Battleground from iconCalculation (that would recurse).
function ds2BattlegroundForSarkli(slot){const loc=state.locations[slot];return !!loc&&(loc.icons?.light??0)>0&&(loc.icons?.dark??0)>0;}
const ds2CharRelocationAllowed=dagoRelocationAllowed,ds2CharRelocate=jpRelocate;
dagoRelocationAllowed=function(side,c,from,to,...args){return !ds2CharNeverAt(c,side,to)&&ds2CharRelocationAllowed(side,c,from,to,...args);};
jpRelocate=function(c,to,...args){return ds2CharNeverAt(c,ds2Owner(c),to)?false:ds2CharRelocate(c,to,...args);};
ds2Responses.push((side,w)=>w.kind!=='battle'||!battleSession?[]:ds2At(side,w.site,'Light:1777').filter(e=>activeBattleUnits(side).includes(e.card)&&ds2CharWith(e.card,'Light:1017')&&!battleSession.ds2NienExtra?.includes(e.card.instanceId)).map(e=>ds2Option(e.card,'nienBattleDestiny',[],'Nien Nunb: eine zusätzliche Battle Destiny',()=>{(battleSession.ds2NienExtra??=[]).push(e.card.instanceId);return true;})));
