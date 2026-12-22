'use strict';
const R2UnitsImplemented=new Set();
const r2UnitBase={power:cardPowerModifier,cost:crewDeployCost,craft:craftStats,immune:battleImmunity,forfeit:cardForfeitValueAt,defense:PremiereWeapons.defense,draws:battleDestinyDrawCount,minAbility:minimumBattleDestinyAbility,presence:battlePresence,damage:battleDamagePreview,accept:PremiereUnits.accepts,roles:PremiereUnits.roles,pilot:sePermanentPilotAdjust,allowed:characterLocationAllowed,travel:travelOptions,moved:hothMoved,shot:weaponShot,control:ccCardPlayAllowed,lost:loseTableCard,weaponResult:applyWeaponResult};
PremiereUnits.registerExpansion({capacities:[['Light:1879',{pilot:2,passenger:1}],['Light:1965',{pilot:2,passenger:6}],['Dark:2351',{pilot:1,passenger:0}],['Dark:2719',{pilot:1,passenger:0}]]});
const r2NamedShipPilot=c=>c.id==='Dark:2351'?'Guri':c.id==='Dark:2719'?'Xizor':null;
sePermanentPilotAdjust=function(c,n){n=r2UnitBase.pilot(c,n);if(!origGameEnabled()||!r2NamedShipPilot(c)||c.pilotsEjected)return n;return r2Pilots(c).some(o=>r2Persona(o.card,r2NamedShipPilot(c)))?null:1;};
function r2PilotPermitted(h,c,role){if(!origGameEnabled()||role!=='pilot')return true;if(c.id==='Light:137'&&origLive(c)&&!r2Persona(h,'Falcon'))return false;const name=r2NamedShipPilot(h);return !name||r2Persona(c,name);}
PremiereUnits.accepts=function(h,c,role,...args){return r2PilotPermitted(h,c,role)&&r2UnitBase.accept(h,c,role,...args);};
PremiereUnits.roles=function(h,c,...args){return r2UnitBase.roles(h,c,...args).filter(r=>r2PilotPermitted(h,c,r));};
craftStats=function(c,slot,...args){const s=r2UnitBase.craft(c,slot,...args);if(!origEnabled()||!s.powered)return s;
 for(const {card:p}of r2Pilots(c).filter(o=>origLive(o.card))){let extra=0;
  if(p.id==='Light:397'&&r2Persona(c,'Falcon'))extra=1;
  if(p.id==='Light:553'){extra=2;if(Number.isFinite(s.maneuver))s.maneuver+=2;}
  if(p.id==='Dark:358'&&PremiereUnits.capital(c)){extra=r2Persona(c,'Chimaera')?3:2;if(r2Persona(c,'Chimaera')&&r2Aboard(c).some(o=>r2Persona(o.card,'Thrawn'))){s.armor=(s.armor??0)+2;s.hyperspeed=(s.hyperspeed??0)+2;}}
  if(p.id==='Dark:769'||p.id==='Dark:1060'&&c.type==='Starship')extra=3;
  if(extra)s.power+=combatTerm(extra,p,'Reflections II: Pilot','craftPower');
 }
 for(const {card:p}of r2Aboard(c))if(p.id==='Light:5668'&&origLive(p)&&r2Freighter(c))s.hyperspeed=(s.hyperspeed??0)+2;
 if(r2Persona(c,'Chimaera')&&r2Aboard(c).some(o=>o.card.id==='Dark:358'&&origLive(o.card)&&o.role!=='pilot')&&r2Aboard(c).some(o=>r2Persona(o.card,'Thrawn'))){s.armor=(s.armor??0)+2;s.hyperspeed=(s.hyperspeed??0)+2;}
 if(r2SunsdownAt(slot)&&c.type==='Vehicle'&&c.subType!=='Creature'){s.power=0;s.maneuver=0;s.landspeed=0;}return s;};
crewDeployCost=function(c,side,loc,...args){let n=r2UnitBase.cost(c,side,loc,...args);if(n===null||!origEnabled())return n;const slot=state.locations.indexOf(loc);
 if(c.id==='Light:397'&&r2HasPhysical(side,slot,'Leia'))n=Math.max(0,n+costTerm(-3,c,'Chewbacca: Leia am selben Ort',slot));
 if(c.id==='Light:1884'&&seSetupMatch(loc,"Lars' Moisture Farm")||c.id==='Dark:2716'&&origOnPlanet(slot,'coruscant')||c.id==='Dark:358'&&r2HasPhysical(side,slot,'Thrawn'))return 0;
 if(c.id==='Dark:2293'&&(r2Physical(null,slot).some(e=>r2Smuggler(e.card))||origEffects().some(e=>e.host&&origEntry(e.host)?.slot===slot&&/bounty/i.test(e.card.subType+' '+e.card.gametext))))n=Math.max(0,n+costTerm(-3,c,'Snoova: Schmuggler oder Bounty',slot));return n;};
cardPowerModifier=function(c,side,slot,...args){let n=r2UnitBase.power(c,side,slot,...args);if(!origEnabled())return n;
 if(origLive(c)&&c.id==='Light:553'&&battleSession?.site===slot&&activeBattleUnits(PremiereGame.otherSide(side)).some(t=>enTrait(t,'spy')||PremiereUnits.bountyHunter(t)))n+=combatTerm(3,c,'Corran: gegnerischer Spion oder Kopfgeldjäger');
 if(origLive(c)&&c.id==='Dark:769'&&r2Present(PremiereGame.otherSide(side),slot).some(t=>ownLightsaber(t)))n+=combatTerm(-3,c,'Evazan/Ponda: gegnerisches Lichtschwert anwesend');
 if(r2Persona(c,'Luke'))for(const row of state.originalR2LarsPower??[])if(row.until>=state.game.timing.turn)n+=combatTerm(6,row.source,'Owen und Beru verloren: Luke +6');
 if(battleSession?.originalR2Power?.[c.instanceId])n+=combatTerm(battleSession.originalR2Power[c.instanceId].value,battleSession.originalR2Power[c.instanceId].source,'Outrider reduziert gegnerische Schiffs-Power');
 return n;};
battleImmunity=function(side,c,slot,...args){let n=r2UnitBase.immune(side,c,slot,...args);if(!origEnabled())return n;let value=0;
 if(origLive(c)){if(c.id==='Light:553')value=3;if(c.id==='Light:1596')value=5;if(c.id==='Dark:130')value=4;if(c.id==='Dark:1090')value=5;if(c.id==='Dark:2522')value=Infinity;if(c.id==='Dark:1941'&&!r2HasPhysical(null,slot,'Vader'))value=5;
  const pilots=r2Pilots(c);if(c.id==='Light:1879'&&pilots.some(o=>r2Id(o.card,'Light:641','Light:5668')))value=4;if(c.id==='Light:1965'&&pilots.some(o=>['Booster','Mirax','Wedge'].some(p=>r2Persona(o.card,p))))value=5;if(r2NamedShipPilot(c)&&pilots.some(o=>r2Persona(o.card,r2NamedShipPilot(c))))value=5;
 }
 if(value)n=V3Protection.max(n,value,c,'Reflections II: Immunität');if(r2Persona(c,'Luke'))for(const e of r2Aricas(PremiereGame.otherSide(side),slot))n=Math.max(0,n-2);return n;};
cardForfeitValueAt=function(c,side,slot,...args){let n=r2UnitBase.forfeit(c,side,slot,...args);if(!origEnabled()||n===null)return n;
 if(r2Persona(c,'Luke'))for(const e of r2Aricas(PremiereGame.otherSide(side),slot))n+=V3Forfeit.add(-2,e.card,'Arica: Lukes Forfeit −2');
 if(r2Smuggler(c))for(const e of r2LiveEntries(side,slot).filter(e=>e.card.id==='Light:2411'))n+=V3Forfeit.add(2,e.card,'Talon Karrde: eigener Schmuggler');
 const at=origEntry(c);if(at)for(const e of r2LiveEntries(side,slot).filter(e=>e.card.id==='Dark:358'&&e.card!==c))if(PremiereUnits.hasSubtype(c,'Imperial')&&at.carriers.some(h=>PremiereUnits.capital(h)&&e.carriers.includes(h)))n+=V3Forfeit.add(2,e.card,'Pellaeon: anderer Imperial an Bord desselben Großkampfschiffs');
 if(c.id==='Dark:2716'&&origLive(c)&&r2Present(side,slot).some(t=>t!==c&&(r2Persona(t,'Xizor')||t.id==='Dark:2716')))n+=V3Forfeit.add(2,c,'Vigo mit Xizor oder anderem Vigo');return n;};
PremiereWeapons.defense=function(c,...args){let n=r2UnitBase.defense(c,...args);if(origEnabled()&&Number.isFinite(n)&&r2Smuggler(c)){const at=origEntry(c);if(at)for(const e of r2LiveEntries(at.side,at.slot).filter(e=>e.card.id==='Light:2411'))n+=2;}return n;};
minimumBattleDestinyAbility=function(side,slot,...args){let n=r2UnitBase.minAbility(side,slot,...args);if(origEnabled()&&isSite(state.locations[slot])&&r2LiveEntries(PremiereGame.otherSide(side),slot).some(e=>e.card.id==='Dark:1941'&&battleCandidates(e.side,slot).includes(e.card)))n=Math.max(6,n);return n;};
battleDestinyDrawCount=function(side,slot,...args){let n=r2UnitBase.draws(side,slot,...args);if(n===null||!origEnabled())return n;const members=battleCandidates(side,slot);
 for(const c of members.filter(origLive)){
  if(r2Id(c,'Light:1884','Dark:769')||c.id==='Dark:1941'&&isSite(state.locations[slot]))n=Math.max(1,n);
  if(c.type==='Starship')for(const {card:p}of r2Pilots(c).filter(o=>origLive(o.card))){if(p.id==='Dark:1060'&&/star destroyer/i.test(c.subType??'')||r2NamedShipPilot(c)&&r2Persona(p,r2NamedShipPilot(c)))n++;if(p.id==='Light:641'&&c.id==='Light:1879'||p.id==='Light:1681'&&c.id==='Light:1965')n=Math.max(1,n);}
  if(c.type==='Starship'&&r2Freighter(c)&&r2Aboard(c).some(o=>o.card.id==='Light:5668'&&origLive(o.card)))n=Math.max(1,n);
  if(c.id==='Dark:1441'&&(c.weapons??[]).some(w=>/force pike/i.test(w.name)&&origLive(w)))n++;
 }
 const enemy=PremiereGame.otherSide(side);if(!r2HasPhysical(null,slot,'Vader')&&r2LiveEntries(enemy,slot).some(e=>e.card.id==='Dark:1090'))n=Math.min(1,n);return n;};
function origR2BattleDestinyMinimum(side,slot){if(!origEnabled())return null;for(const c of battleCandidates(side,slot).filter(origLive)){if(r2Id(c,'Light:1884','Dark:769')||c.id==='Dark:1941'&&isSite(state.locations[slot]))return 1;if(c.type==='Starship'&&(r2Pilots(c).some(o=>origLive(o.card)&&(o.card.id==='Light:641'&&c.id==='Light:1879'||o.card.id==='Light:1681'&&c.id==='Light:1965'))||r2Freighter(c)&&r2Aboard(c).some(o=>o.card.id==='Light:5668'&&origLive(o.card))))return 1;}return null;}
battlePresence=function(side,slot,...args){return r2UnitBase.presence(side,slot,...args)||origEnabled()&&battleCandidates(side,slot).some(c=>PremiereLocations.present(state,c,slot)&&isDroid(c)&&(r2Id(c,'Light:137','Light:5668')&&origLive(c)||r2LiveEntries().some(e=>e.card.id==='Light:137')));};
battleDamagePreview=function(...args){const r=r2UnitBase.damage(...args);if(!r||!origEnabled()||!r2LiveEntries().some(e=>e.card.id==='Light:137'))return r;const totals=battleTotals(battleSession.site);for(const side of ['Light','Dark'])if((totals[side.toLowerCase()+'Ability']??0)===0)r[side.toLowerCase()+'Damage']=0;return r;};
weaponShot=function(w,h,t,d,...args){if(origEnabled()&&r2Persona(t,'Xizor')){const at=origEntry(t);if(at&&r2Present(at.side,at.slot).some(c=>c.id==='Dark:1090'&&origLive(c)))return null;}return r2UnitBase.shot(w,h,t,d,...args);};
origProviders.push(side=>{
 const out=[],own=origOwn(side),enemy=PremiereGame.otherSide(side),active=state.activeSide===side,control=active&&state.phase===1&&!battleSession;
 for(const e of r2LiveEntries(side)){
  const c=e.card,slot=e.slot;
  if(c.id==='Light:137'&&!origUsed(c,'r2BadFeeling')&&own.deck.some(t=>/bad feeling/i.test(t.name)))out.push(origOption(c,'r2BadFeeling',[],'Bad-Feeling-Karte aus Reserve nehmen',()=>{origMark(c,'r2BadFeeling');origSearch(side,c,'deck',t=>/bad feeling/i.test(t.name));return true;}));
  if(c.id==='Light:397'&&!origUsed(c,'r2ChewieBlank'))for(const t of r2Physical(enemy,slot).filter(t=>t.card.type==='Character'&&(t.card.power??0)+cardPowerModifier(t.card,enemy,slot)<4))out.push(origOption(c,'r2ChewieBlank',[t.card.instanceId],t.card.name+' Spieltext bis Zugende aufheben',()=>{origMark(c,'r2ChewieBlank');seTargetTurn(t.card,c,'textOff',state.game.timing.turn);return true;}));
  if(c.id==='Light:553'&&active&&state.phase===4&&forceBudget(side))for(const t of origUnits().filter(t=>t.side===enemy&&t.slot===slot&&t.card.undercover&&!t.card.inactive&&!t.card.captured&&!t.card.missing&&PremiereLocations.physicalPlace(t)===PremiereLocations.physicalPlace(e)))out.push(origOption(c,'r2CorranCover',[t.card.instanceId],'1 Force: '+t.card.name+' enttarnen',()=>{spendForce(side,1);breakSpyCover(t.card);return true;}));
  if(c.id==='Light:1681'&&!origUsed(c,'r2Mirax')&&forceBudget(side)&&own.deck.length)for(const t of own.hand)out.push(origOption(c,'r2Mirax',[t.instanceId],'1 Force: Handkarte unter Used legen und Reservekarte ziehen',()=>{spendForce(side,1);origMark(c,'r2Mirax');own.hand.splice(own.hand.indexOf(t),1);own.used.unshift(t);PremiereGame.moveTop(own.deck,own.hand,1);return true;}));
  if(c.id==='Light:2411'&&control&&!origUsed(c,'r2TalonPeek')&&(origOwn(enemy).hand.length||origOwn(enemy).deck.length))out.push(origOption(c,'r2TalonPeek',[],'Gegnerische Handkarte oder oberste Reservekarte ansehen',()=>{origMark(c,'r2TalonPeek');origChoose(side,c,'R2TalonPile',[...(origOwn(enemy).hand.length?[{args:['hand'],label:'Eine verdeckte Handkarte wählen'}]:[]),...(origOwn(enemy).deck.length?[{args:['deck'],label:'Oberste Reservekarte'}]:[])],choice=>{if(choice.args[0]==='deck')jpPeek(side,c,[origOwn(enemy).deck.at(-1)]);else origChoose(side,c,'R2TalonHand',origOwn(enemy).hand.map((card,i)=>({args:[i],pick:card,label:'Verdeckte Karte '+(i+1)})),pick=>jpPeek(side,c,[pick.pick]));});return true;}));
  if(c.id==='Light:1596')for(const t of r2Physical(null,slot).filter(e=>e.card.type==='Vehicle'))if(!(battleSession?battleSession.originalR2NoImmune?.includes(t.card.instanceId):t.card.originalR2NoImmuneTurn===state.game.timing.turn)&&battleImmunity(t.side,t.card,slot,[])>0)out.push(origOption(c,'r2LukeVehicle',[t.card.instanceId],t.card.name+' Immunität gegen Attrition aufheben',()=>{if(battleSession)(battleSession.originalR2NoImmune??=[]).push(t.card.instanceId);else t.card.originalR2NoImmuneTurn=state.game.timing.turn;return true;}));
  if(c.id==='Dark:2293'&&active&&state.phase===2&&!battleSession)out.push(...jpDeployOptions(side,c,'deck',t=>t.type==='Weapon'&&/vibro-ax/i.test(t.name),{host:c,site:slot,free:true}));
 }
 if(battleSession&&!battleSession.resolved){for(const ship of activeBattleUnits(side).filter(c=>c.id==='Light:1879'&&origLive(c)&&r2Pilots(c).some(o=>o.card.id==='Light:641'&&origLive(o.card)))){const dash=r2Pilots(ship).find(o=>o.card.id==='Light:641').card;if(!origUsed(dash,'r2OutriderPower','battle'))for(const t of activeBattleUnits(enemy).filter(c=>c.type==='Starship'))out.push(origOption(dash,'r2OutriderPower',[t.instanceId],t.name+' Power um Outriders Power senken',()=>{origMark(dash,'r2OutriderPower','battle');(battleSession.originalR2Power??={})[t.instanceId]={value:-Math.max(0,craftStats(ship,battleSession.site,true).power+cardPowerModifier(ship,side,battleSession.site)),source:dash};return true;}));}}
 return out;
});
const r2SuppressionBase=PremiereUnits.textSuppressed;
PremiereUnits.textSuppressed=function(c){return origEnabled()&&origTitle(c)==='bad feeling have i'&&r2Physical().some(e=>e.card.id==='Light:137'&&!r2SuppressionBase(e.card))||r2SuppressionBase(c);};
const r2FinalImmunityBase=battleImmunity;
battleImmunity=function(side,c,slot,...args){const n=r2FinalImmunityBase(side,c,slot,...args);return origEnabled()&&(battleSession?.originalR2NoImmune?.includes(c.instanceId)||c.originalR2NoImmuneTurn===state.game.timing.turn)?0:n;};
const r2AboardBase=transportOptions;
transportOptions=function(side,...args){
 if(!origEnabled())return r2AboardBase(side,...args);const quote=crewDeployCost,discount=(c,h)=>enLive(h)&&(h.id==='Dark:2351'&&c.id==='Dark:1090'?Infinity:h.id==='Dark:2719'&&r2Persona(c,'Xizor')?3:0);
 const cut=(c,loc)=>{const slot=state.locations.indexOf(loc);return Math.max(0,...(origOwn(side).board[slot]??[]).map(h=>discount(c,h)));};
 crewDeployCost=function(c,s,loc,...rest){const n=quote(c,s,loc,...rest),amount=s===side?cut(c,loc):0;return n===null?n:Math.max(0,n-amount);};let out;try{out=r2AboardBase(side,...args);}finally{crewDeployCost=quote;}
 return out.map(o=>{if(o.args[0]!=='deployAboard')return o;const loc=state.locations[o.from],base=quote(o.card,side,loc),relaxed=base===null?null:Math.max(0,base-cut(o.card,loc)),amount=discount(o.card,o.carrier);if(base===null||relaxed===null)return null;return {...o,cost:Math.max(0,o.cost+base-relaxed-amount)};}).filter(o=>o&&o.cost<=forceBudget(side));
};
const r2PurchaseBase=theftTargets,r2BoltBase=boltDeployOptions;
theftTargets=function(actor,mode,...args){return r2PurchaseBase(actor,mode,...args).filter(e=>!origEnabled()||mode!=='wioslea'||e.card.id!=='Dark:1090');};
boltDeployOptions=function(...args){return r2BoltBase(...args).filter(o=>!origEnabled()||o.host?.id!=='Dark:1090');};
const r2ShipTextBase={alter:alterTarget,mission:retrieveLocationMission};
function r2RetrievalMission(c){return c?.type==='Effect'&&/utinni/i.test(c.subType??'')&&/retriev/i.test(c.gametext??'');}
alterTarget=function(c,...args){const card=c?.card??c;if(origEnabled()&&r2RetrievalMission(card)&&r2LiveEntries().some(e=>e.card.id==='Light:1879'))return false;return r2ShipTextBase.alter(c,...args);};
retrieveLocationMission=function(site,effect,count){
 if(!origEnabled())return r2ShipTextBase.mission(site,effect,count);const side=origOwner(effect.card),name=origTitle(effect.card),target=origEntry(effect.target),pulsar=name==='kessel run'&&target?.carriers.find(c=>c.id==='Light:1965'&&origLive(c)),bonus=pulsar&&effect.target?.uniquenessLimit===1&&r2Smuggler(effect.target)?cardAbility(effect.target):0;
 const complete=n=>{const out=r2RetrievalMission(effect.card)&&r2LiveEntries().some(e=>e.card.id==='Light:1879');PremiereGame.retrieveForce(state,side,n??0,()=>{
  if(["rycar's run",'kessel run'].includes(name)){const bySide=state.originalR2CompletedRuns??={},runs=bySide[side]??={kessel:0,rycar:0};runs[name==='kessel run'?'kessel':'rycar']++;}
  if(out){const list=state.locationEffects[site],at=list.findIndex(e=>e.card===effect.card);if(at>=0)list.splice(at,1);(state.outOfPlay??=[]).push(effect.card);}else cancelLocationEffect(site,effect);
 });};
 if(bonus>0)origChoose(side,pulsar,'R2KesselAbility',[{args:['base'],label:'X = '+count},{args:['add'],label:'Schmuggler-Ability addieren: X = '+(count+bonus)}],choice=>complete(count+(choice.args[0]==='add'?bonus:0)));else complete(count);
};
origTiming.push(event=>{
 const out=[],side=state.activeSide;
 if(event==='phase:start'&&state.phase===1){const runs=state.originalR2CompletedRuns?.[side],n=Number((runs?.kessel??0)>0)+Number((runs?.rycar??0)>0);if(n)for(const e of r2LiveEntries(side).filter(e=>e.card.id==='Light:5668'))out.push(done=>dagoLoss(PremiereGame.otherSide(side),n,e.card.name,done));}
 if(event==='phase:start'&&state.phase===2)for(const e of r2LiveEntries(side).filter(e=>e.card.id==='Dark:1441'))out.push(done=>{const emperor=r2Physical().some(e=>r2Persona(e.card,'Emperor')),own=origOwn(side);origChoose(side,e.card,'R2KanosMaintenance',[{args:['used'],label:'Kanos und Karten auf ihm nach Used'},...(lifeForceRemainingSafe(side)>0?[{args:['lose'],label:'1 Force verlieren'}]:[]),...(emperor&&forceBudget(side)>0?[{args:['use'],label:'1 Force verwenden'}]:[])],choice=>{
  if(choice.args[0]==='use'){spendForce(side,1);done();return;}if(choice.args[0]==='lose'){dagoLoss(side,1,e.card.name,done);return;}if(detachTableCard(side,e.slot,e.card))PremiereUnits.remove(e.card,c=>origOwn(origOwner(c)).used.push(c),c=>origOwn(origOwner(c)).used.push(c));done();
 });});return out;
});
const r2LarsBase=loseTableCard;
loseTableCard=function(side,slot,c,...args){const eligible=origEnabled()&&c.id==='Light:1884'&&origLive(c)&&state.activeSide!==side,r=r2LarsBase(side,slot,c,...args);if(eligible&&origOwn(origOwner(c)).lost.includes(c))(state.originalR2LarsPower??=[]).push({source:V3Battle.ref(c),until:state.game.timing.turn+1});return r;};
ccCardPlayAllowed=function(c,side,...args){if(origEnabled()&&origTitle(c)==='harvest'&&r2LiveEntries(side).some(e=>e.card.id==='Light:1884')&&r2Physical(PremiereGame.otherSide(side)).some(e=>origOnPlanet(e.slot,'tatooine')&&enTrait(e.card,'stormtrooper')))return false;return r2UnitBase.control(c,side,...args);};
origResponses.push((side,w)=>{
 if(w.kind!=='cloudCityHit'||w.target?.type!=='Character'||!origEntry(w.target)||!PremiereLocations.present(state,w.target,w.site))return [];const out=[];
 for(const e of r2LiveEntries(side,w.site).filter(e=>e.card.id==='Dark:769'&&e.card!==w.target&&PremiereLocations.present(state,e.card,w.site)))out.push(origOption(e.card,'r2EvazanKill',[w.target.instanceId],'Gerade getroffenen Charakter verlieren lassen',()=>{const at=origEntry(w.target);if(at)loseTableCard(at.side,at.slot,w.target);return true;}));return out;
});
const r2AricaBase={deploy:openDeploymentReaction,cost:characterDeployCost,replace:jpPersonaReplace,permitted:characterLocationAllowed,craftCost:craftDeployCost,aboard:PremiereUnits.accepts,transport:transportOptions};
characterDeployCost=function(c,loc,side,...args){if(origEnabled()&&c.id==='Dark:130')return isSite(loc)&&withinDeploymentLimit(c,side)?crewDeployCost(c,side,loc):null;return r2AricaBase.cost(c,loc,side,...args);};
openDeploymentReaction=function(side,cards,...args){if(origEnabled())for(const c of cards)if(c.id==='Dark:130'){c.undercover=true;c.tableSide=PremiereGame.otherSide(side);}return r2AricaBase.deploy(side,cards,...args);};
jpPersonaReplace=function(side,c,e){const old=e.card,r=r2AricaBase.replace(side,c,e);if(r&&origEnabled()){if(old.id==='Dark:130'&&c.id!=='Dark:130'){delete c.undercover;delete c.tableSide;}if(c.id==='Dark:130'){c.undercover=true;c.tableSide=PremiereGame.otherSide(side);}}return r;};
function r2EmperorForbidden(c,side,slot){return origEnabled()&&r2AboardTree(c).some(t=>t.id==='Dark:2522')&&isSite(state.locations[slot])&&origOccupy(PremiereGame.otherSide(side),slot);}
function r2AboardTree(c){return [c,...(c.occupants??[]).flatMap(o=>r2AboardTree(o.card))];}
characterLocationAllowed=function(c,loc,...args){if(origEnabled()&&c.id==='Dark:2522'&&!['coruscant','death star ii'].some(p=>sePlanet(loc,p)))return false;return r2AricaBase.permitted(c,loc,...args);};
travelOptions=function(c,side,from,to,...args){return r2EmperorForbidden(c,side,to)?[]:r2UnitBase.travel(c,side,from,to,...args);};
PremiereUnits.accepts=function(h,c,role,...args){if(origEnabled()&&r2EmperorForbidden(c,origOwner(c),origEntry(h)?.slot))return false;return r2AricaBase.aboard(h,c,role,...args);};
transportOptions=function(side,...args){return r2AricaBase.transport(side,...args).filter(o=>!r2EmperorForbidden(o.card,side,['role','dock','swap'].includes(o.args[0])?o.from:o.to));};
origProviders.push(side=>{
 const out=[],enemy=PremiereGame.otherSide(side),turn=state.game.timing.turn;
 if(state.activeSide===enemy&&state.phase===1&&!battleSession)for(const e of r2Aricas(side))if(e.card.undercover&&e.card.weapons?.length)out.push(origOption(e.card,'r2AricaBreak',[],'Arica enttarnen und eine Waffe kostenlos abfeuern',()=>{breakSpyCover(e.card);state.originalR2AricaFire={instanceId:e.card.instanceId,turn};hothContinuous();return true;}));
 const pending=state.originalR2AricaFire;if(pending?.turn===turn&&!state.pendingCustody?.length&&!battleSession){const entry=r2Physical(side).find(e=>e.card.instanceId===pending.instanceId);if(entry&&origLive(entry.card)){
  const before=quotingForce;let shots;try{quotingForce=true;shots=controlFireOptions(side,entry.card,-1,{pile:'Used'}).filter(o=>o.shot.host===entry.card&&o.shot.extraDestiny===0).map(o=>({...o.shot,cost:0}));}finally{quotingForce=before;}
  for(const shot of shots)out.push(origOption(entry.card,'r2AricaShot',[shot.weapon.instanceId,shot.target.instanceId],shot.weapon.name+' kostenlos auf '+shot.target.name,()=>{delete state.originalR2AricaFire;fireImmediateWeapon(side,shot,()=>{});return true;}));
  out.push(origOption(entry.card,'r2AricaNoShot',[],'Nach Enttarnung keine Waffe mehr abfeuern',()=>{delete state.originalR2AricaFire;return true;}));
 }}
 if(state.activeSide===side&&state.phase===4&&!battleSession){const luke=origUnits().find(e=>e.card.id==='Light:1596'&&e.card.captured&&!e.card.frozen),vader=luke&&r2Physical('Dark').find(e=>r2Persona(e.card,'Vader')&&ccCaptives(e.card).includes(luke.card));if(luke&&vader&&origOwner(luke.card)===side&&origEffects().some(e=>origTitle(e.card)==="take your father's place")){const to=state.locations.findIndex(c=>seSetupMatch(c,'Death Star II: Throne Room'));if(to>=0&&to!==vader.slot)out.push(origOption(luke.card,'r2LukeEscortRoom',[to],'Vader mit Luke zum Throne Room versetzen',()=>{if(detachTableCard(vader.side,vader.slot,vader.card))origOwn(vader.side).board[to].push(vader.card);return true;}));}}
 return out;
});
const r2AttritionBase=battleAttritionAgainst;
battleAttritionAgainst=function(side,...args){let n=r2AttritionBase(side,...args);if(!origEnabled()||!battleSession||!Number.isFinite(n))return n;const owner=PremiereGame.otherSide(side);if(!r2Physical().some(e=>r2Persona(e.card,'Luke')))for(const e of r2LiveEntries(owner).filter(e=>e.card.id==='Dark:2522'&&e.slot!==battleSession.site))if(r2HasPhysical(null,e.slot,'Vader')||r2HasPhysical(null,e.slot,'Xizor'))n+=2;return n;};
const r2SnoovaResultBase=applyWeaponResult;
applyWeaponResult=function(shot,side,slot,...args){if(origEnabled()&&shot.effect==='exclude'&&shot.host?.id==='Dark:2293'&&origLive(shot.host)&&/vibro-ax/i.test(shot.weapon?.name??'')){origChoose(origOwner(shot.host),shot.host,'R2SnoovaCapture',[{args:['exclude'],label:shot.target.name+' vom Kampf ausschließen'},{args:['capture'],label:shot.target.name+' stattdessen gefangen nehmen'}],choice=>{if(choice.args[0]==='capture')captureCharacter(shot.target,slot);else r2SnoovaResultBase(shot,side,slot,...args);});return true;}return r2SnoovaResultBase(shot,side,slot,...args);};
const r2ThrawnOrderBase=ds2DeployOrder;
ds2DeployOrder=function(side,c){if(!origEnabled())return r2ThrawnOrderBase(side,c);const previous=ds2AnyOrder();if(previous?.card.id===c.id&&c.uniquenessLimit===1)return false;const thrawn=previous&&r2LiveEntries(origOwner(previous.card)).find(e=>e.card.id==='Dark:1060');
 if(thrawn&&!r2Physical().some(e=>e.card!==thrawn.card&&(enTrait(e.card,'admiral')||e.card.type==='Starship'&&/star cruiser/i.test(e.card.subType??'')))){origChoose(origOwner(thrawn.card),thrawn.card,'R2ThrawnOrder',[{args:['used'],label:'Bisherigen Admiral’s Order nach Used legen'},{args:['hand'],label:'Bisherigen Admiral’s Order auf die Hand nehmen'}],choice=>{if(choice.args[0]==='hand'){const at=state.tableEffects.indexOf(previous);if(at>=0)state.tableEffects.splice(at,1);origOwn(origOwner(previous.card)).hand.push(previous.card);}r2ThrawnOrderBase(side,c);});return true;}
 return r2ThrawnOrderBase(side,c);
};
const r2StomachBase=hothInterruptOptions;
hothInterruptOptions=function(side,w=null){return r2StomachBase(side,w).filter(o=>!origEnabled()||!w?.cancelled||o.card.id!=='Dark:101'||!o.mode?.endsWith('wilderness')).map(o=>{if(!origEnabled()||o.card.id!=='Dark:101'||w?.kind!=='drain'||!o.mode?.endsWith('wilderness'))return o;return {...o,jpResolve(parent,done){if(parent.cancelled){done();return;}PremiereGame.cancelResponse(state.game,parent);const characters=r2Present(PremiereGame.otherSide(side),parent.site).filter(c=>c.type==='Character');drawDestinySeries(side,'enWilderness',1,0,ds=>{const n=PremiereBattle.total(ds),eligible=characters.filter(c=>c.id!=='Light:1596'||!origLive(c));if(!ds.length||n===null||n<=characters.length||!eligible.length){done();return;}origChoose(side,o.card,'R2StomachMissing',eligible.map(card=>({args:[card.instanceId],card,label:card.name+' wird vermisst'})),choice=>{choice.card.missing=true;done();});});}};});};
const r2VigoDrainBase=forceDrainEffects;
forceDrainEffects=function(side,slot,...args){let p=r2VigoDrainBase(side,slot,...args);if(!p||!origEnabled()||!isSite(state.locations[slot])||origOnPlanet(slot,'coruscant')||!origBattleground(slot))return p;const objective=seObjective(side);if(objective?.card.id!=='Dark:6079'||!objective.flipped)return p;for(const e of r2LiveEntries(side,slot).filter(e=>e.card.id==='Dark:2716'))p=V3DrainTrace.modify(p,[V3DrainTrace.term('modifier',1,e.card,'Vigo bei Vengeance Of The Dark Prince',slot)]);return p;};
for(const id of ['Light:137','Light:397','Light:553','Light:641','Light:5668','Light:1596','Light:1681','Light:1879','Light:1884','Light:1965','Light:2411','Dark:130','Dark:358','Dark:769','Dark:1060','Dark:1090','Dark:1441','Dark:1941','Dark:2293','Dark:2351','Dark:2522','Dark:2716','Dark:2719'])R2UnitsImplemented.add(id);
OriginalRules.addImplementation('reflections-ii-units',R2UnitsImplemented);
origUnitRemovalHooks.push(c=>{delete c.originalR2NoImmuneTurn;if(state.originalR2AricaFire?.instanceId===c.instanceId)delete state.originalR2AricaFire;return false;});
