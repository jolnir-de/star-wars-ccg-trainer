'use strict';
function seActiveEffects(id,side){
 return seEffects(id,side).filter(e=>{
  if(['Light:531','Light:1451'].includes(e.card.id)&&seControl(PremiereGame.otherSide(seOwner(e.card)),e.site))return false;
  return true;
 });
}
const seHasEffect=(side,id)=>seActiveEffects(id,side).length>0;
const seTimed=(side,kind)=>(state.seTimedEffects??[]).find(e=>e.side===side&&e.kind===kind&&e.until>state.game.timing.turn);
function sePermanentPilotAdjust(card,value){
 if(!seEnabled()||value!==1||/^Squadron/.test(card?.subType??''))return value;
 return seIncomCraft(card)&&seHasEffect(seOwner(card),'Light:1296')?2:value;
}
function seStartTimedEffect(side,source,kind){state.seTimedEffects=(state.seTimedEffects??[]).filter(e=>e.side!==side||e.kind!==kind);state.seTimedEffects.push({side,kind,until:state.game.timing.turn+2,source:V3Battle.ref(source)});}
const seEffectModifierBase={stats:craftStats,cost:crewDeployCost,craftCost:craftDeployCost,weaponCost:weaponDeployCost,weapon:hothWeaponDestiny,forfeit:cardForfeitValueAt,immunity:battleImmunity,alter:alterTarget,draw:drawDestinySeries,drain:forceDrainEffects,power:cardPowerModifier};
craftStats=function(card,slot,...args){
 const stats=seEffectModifierBase.stats(card,slot,...args);if(!seEnabled()||!stats.powered)return stats;const side=seOwner(card),suspended=typeof endorCrossfireSuspends==='function'&&endorCrossfireSuspends(side,slot),sfoils=suspended?null:seTimed(side,'sfoils'),flaps=suspended?null:seTimed(side,'flaps');
 const incom=seActiveEffects('Light:1296',side)[0];if(incom&&seIncomCraft(card)&&!/^Squadron/.test(card.subType??'')&&/Permanent pilot(?: aboard)? provides ability of 1/i.test(card.gametext??'')){stats.power+=combatTerm(1,incom.card,'Incom Corporation: Ersatzpilot mit Power +1','craftPower');V3CombatTrace.term('craftAbility',0,incom.card,'Incom Corporation: permanenter Ability-2-Pilot');}
 if(sfoils&&card.type==='Starship'&&/\b[XB]-wing/i.test(card.subType??'')){stats.power+=combatTerm(2,sfoils.source,'S-foils aktiviert','craftPower');stats.hyperspeed=0;}
 if(flaps&&card.type==='Vehicle'&&/^(Combat|Shuttle)/i.test(card.subType??'')){stats.power+=combatTerm(2,flaps.source,'Maneuvering Flaps aktiviert','craftPower');if(Number.isFinite(stats.maneuver))stats.maneuver+=V3CombatTrace.term('maneuver',1,flaps.source,'Maneuvering Flaps: Maneuver +1');stats.landspeed=0;}
 const cec=seActiveEffects('Light:531',side)[0];if(cec&&/freighter/i.test(card.subType??'')&&Number.isFinite(stats.hyperspeed))stats.hyperspeed++;
 const display=seActiveEffects(side==='Light'?'Light:2776':'Dark:945',side)[0];if(display&&(card.weapons??[]).filter(c=>c.subType==='Starship').length>=2)stats.power+=combatTerm(2,display.card,'Weapons Display / Firepower: mindestens zwei Schiffswaffen','craftPower');
 const failure=seActiveEffects('Light:1661').find(e=>e.target===card);if(failure)stats.power=V3CombatTrace.fixed('craftPower',stats.power,0,failure.card,'Mechanical Failure: Power 0');
 return stats;
};
cardForfeitValueAt=function(card,side,slot,...args){
 let value=seEffectModifierBase.forfeit(card,side,slot,...args);if(!seEnabled()||value===null)return value;
 const flaps=typeof endorCrossfireSuspends==='function'&&endorCrossfireSuspends(side,slot)?null:seTimed(side,'flaps');if(flaps&&card.type==='Vehicle'&&/^(Combat|Shuttle)/i.test(card.subType??''))value+=V3Forfeit.add(2,flaps.source,'Maneuvering Flaps: Forfeit +2');
 const failure=seActiveEffects('Light:1661').find(e=>e.target===card);if(failure)return V3Forfeit.set(0,failure.card,'Mechanical Failure: Forfeit 0',card);
 const uh=seActiveEffects(side==='Light'?'Light:2663':'Dark:1783',side)[0],blocked=uh&&seAll().some(e=>sePalace(e.slot)&&e.card.subType===(side==='Light'?'Rebel':'Imperial'));
 if(uh&&!blocked&&card.subType==='Alien'&&card.uniquenessLimit!==1&&(side==='Dark'||sePalace(slot)))value+=V3Forfeit.add(1,uh.card,'Palast ohne eigene Militärfraktion: nicht einzigartiger Alien Forfeit +1');
 return value;
};
craftDeployCost=function(card,loc,side,...args){
 let cost=seEffectModifierBase.craftCost(card,loc,side,...args);if(cost===null||!seEnabled())return cost;
 const cec=seActiveEffects('Light:531',side)[0];if(cec&&/freighter/i.test(card.subType??''))cost+=costTerm(-1,cec.card,'Corellian Engineering Corporation: Freighter deploy −1');
 const rendili=seActiveEffects('Dark:2086',side).find(e=>e.site===state.locations.indexOf(loc));if(rendili&&/Victory/i.test(card.subType??''))cost+=costTerm(-2,rendili.card,'Rendili StarDrive: Victory-class deploy −2');
 return costFloor(cost);
};
crewDeployCost=function(card,side,loc,...args){
 let cost=seEffectModifierBase.cost(card,side,loc,...args);if(!seEnabled())return cost;
 const enemy=PremiereGame.otherSide(side),goo=seActiveEffects('Light:1056',enemy)[0];if(goo&&card.type==='Character'&&cardAbility(card)>2)cost+=costTerm(2,goo.card,'Goo Nee Tay: Ability > 2 deploy +2');
 const uh=seActiveEffects('Light:2663',enemy)[0];if(uh&&sePalace(state.locations.indexOf(loc))&&card.subType==='Imperial'&&!seAll().some(e=>sePalace(e.slot)&&e.card.subType==='Rebel'))cost+=costTerm(2,uh.card,'Uh-oh!: Imperial deploy +2 im Palast');
 const bargain=seActiveEffects('Dark:1783',enemy)[0];if(bargain&&card.subType==='Rebel'&&!seAll().some(e=>sePalace(e.slot)&&e.card.subType==='Imperial'))cost+=costTerm(2,bargain.card,'No Bargain: Rebel deploy +2');
 return costFloor(cost);
};
weaponDeployCost=function(weapon,host,...args){
 const cost=seEffectModifierBase.weaponCost(weapon,host,...args);if(cost===null)return null;
 if(seEnabled()){
  const side=seOwner(host),cec=seActiveEffects('Light:531',side)[0],rendili=seActiveEffects('Dark:2086',side)[0];
  if(seName(weapon,'Quad Laser Cannon')&&cec)return costSet(0,cec.card,'Quad Laser Cannon deployt kostenlos');
  if(seName(weapon,'Turbolaser Battery')&&rendili)return costSet(0,rendili.card,'Turbolaser Battery deployt kostenlos');
 }return cost;
};
hothWeaponDestiny=function(side,shot,...args){
 let value=seEffectModifierBase.weapon(side,shot,...args);if(!seEnabled())return value;
 const sfoils=typeof endorCrossfireSuspends==='function'&&endorCrossfireSuspends(side,seEntry(shot.host)?.slot??shot.from)?null:seTimed(side,'sfoils');if(sfoils&&shot.host.type==='Starship'&&/\b[XB]-wing/i.test(shot.host.subType??''))value+=v3WeaponTerm(1,sfoils.source,'S-foils: jeder Waffen-Destiny-Draw +1');
 const cec=seActiveEffects('Light:531',side)[0];if(cec&&seName(shot.weapon,'Quad Laser Cannon'))value+=v3WeaponTerm(2,cec.card,'Corellian Engineering Corporation: jeder Quad-Laser-Draw +2');
 const rendili=seActiveEffects('Dark:2086',side)[0];if(rendili&&seName(shot.weapon,'Turbolaser Battery'))value+=v3WeaponTerm(1,rendili.card,'Rendili StarDrive: jeder Turbolaser-Draw +1');
 const subjugation=seActiveEffects('Dark:1912',side)[0];if(subjugation&&seName(shot.weapon,'Proton Bombs'))value+=v3WeaponTerm(1,subjugation.card,'Planetary Subjugation: Proton-Bomb-Draw +1');
 return value;
};
drawDestinySeries=function(side,kind,count,modifier,done,rows=[]){
 const source=seEnabled()&&kind==='training'&&seActiveEffects('Light:2815',side)[0];if(source){modifier++;rows=[...rows,V3Battle.row(1,source.card,'Wise Advice: Trainings-Destiny +1')];}
 return seEffectModifierBase.draw(side,kind,count,modifier,done,rows);
};
battleImmunity=function(side,card,slot,...args){
 let value=seEffectModifierBase.immunity(side,card,slot,...args);if(!seEnabled())return value;
 const kuat=seActiveEffects('Dark:1458',side)[0];if(kuat&&card.type==='Starship'&&/Imperial-Class Star Destroyer/i.test(card.subType??''))value=V3Protection.max(value,4,kuat.card,'Kuat Drive Yards: Imperial-class Star Destroyer');
 const koensayr=seActiveEffects('Light:1451',side)[0];if(koensayr&&(card.attachments??[]).some(c=>seName(c,'Special Modifications')&&seLive(c)))value=V3Protection.max(value,4,koensayr.card,'Koensayr: Special Modifications');
 return value;
};
alterTarget=function(card,slot){
 if(!seEnabled()||card?.set!=='7')return seEffectModifierBase.alter(card,slot);
 if(['Starting','Immediate','Political'].includes(card.subType))return false;
 const side=card.owner??card.side,entry=seTable().find(e=>e.card===card);
 if(['Light:1641','Light:2244'].includes(card.id))return !seAll(side).some(e=>card.id==='Light:1641'?ccPersona(e.card,'Luke')||ccPersona(e.card,'Zev'):seName(e.card,'Red Leader'));
 if(['Light:1775','Dark:281','Dark:6178'].includes(card.id))return !state.locations.some((loc,i)=>seBattleground(i)&&seOccupy(side,i));
 if(['Dark:1458','Dark:2086','Dark:2264'].includes(card.id))return !entry||!seOccupy(side,entry.site);
 return seEffectModifierBase.alter(card,slot);
};
seProviders.push(side=>{
 if(state.activeSide!==side)return [];const out=[];
 if(state.phase===1&&!battleSession)for(const e of seActiveEffects(null,side)){
  const source=e.card,key=source.id;if(seUsed(source,'controlEffect'))continue;
  if(['Light:1641','Light:2244'].includes(key)&&forceBudget(side)>=1)out.push(sePayAction(source,'controlEffect',[],'Für 1 Force bis zum nächsten Zug aktivieren',1,()=>{seStartTimedEffect(side,source,key==='Light:2244'?'sfoils':'flaps');return true;}));
  if(['Light:2185','Dark:2196'].includes(key)&&seOwn(side).deck.some(c=>seName(c,key==='Light:2185'?'Shocking Information':'Shocking Revelation')))out.push(sePayAction(source,'controlEffect',[],'Schock-Karte aus Reserve auf die Hand nehmen',0,()=>{seSearch(side,source,'deck',c=>seName(c,key==='Light:2185'?'Shocking Information':'Shocking Revelation'));return true;}));
  if(key==='Light:1451'&&seOwn(side).lost.some(c=>c.type==='Starship'&&/Y-wing/i.test(c.subType)))out.push(sePayAction(source,'controlEffect',[],'Y-wing aus Lost in Used bergen',0,()=>{seRetrieveMatching(side,source,c=>c.type==='Starship'&&/Y-wing/i.test(c.subType));return true;}));
 }
 if(state.phase===2&&!battleSession)for(const e of seActiveEffects(null,side)){
  const source=e.card,key=source.id;if(seUsed(source,'deployEffect'))continue;
  if(['Light:2776','Dark:945'].includes(key)&&forceBudget(side)>=2)for(const o of jpDeployOptions(side,source,'lost',c=>c.type==='Weapon'&&['Starship','Vehicle','Artillery'].some(t=>c.subType.startsWith(t)),{free:true}))out.push({...o,cost:2,seValue:3,resolve:s=>{spendForce(s,2);const r=o.resolve(s);if(r)seMark(source,'deployEffect');return r;}});
  if(key==='Dark:1458')out.push(...jpDeployOptions(side,source,'deck',c=>c.type==='Starship'&&/Imperial-Class Star Destroyer/i.test(c.subType),{site:e.site}).map(o=>({...o,resolve:s=>{const r=o.resolve(s);if(r)seMark(source,'deployEffect');return r;}})));
  if(key==='Dark:712')out.push(...jpDeployOptions(side,source,'deck',c=>['jabba’s influence',"jabba's influence",'death mark'].includes(seTitle(c))).map(o=>({...o,resolve:s=>{const r=o.resolve(s);if(r)seMark(source,'deployEffect');return r;}})));
 }
 return out;
});
seTiming.push(event=>{
 const tasks=[],side=state.activeSide,enemy=PremiereGame.otherSide(side);
 if(event==='phase:start'&&state.phase===1)for(const e of seActiveEffects(null,side)){
  const spec=seSystemEffects[e.card.id];if(!['celebration','occupation'].includes(spec?.[1]))continue;
  const n=seRelatedBattlegrounds(side,e.site).length;if(!n)continue;
  tasks.push(done=>{if(spec[1]==='celebration'){PremiereGame.retrieveForce(state,side,n,cards=>{seRecord(e.card,cards.length+' Force durch Celebration geborgen.');done();});}else dagoLoss(enemy,n,e.card.name,done);});
 }
 if(event==='battle:start'&&battleSession)for(const e of seActiveEffects().filter(e=>['Light:772','Dark:950'].includes(e.card.id))){const actor=battleSession.initiator;tasks.push(done=>{PremiereGame.retrieveForce(state,actor,1,()=>dagoLoss(PremiereGame.otherSide(actor),1,e.card.name,done));});}
 return tasks;
});
seContinuousProviders.push(()=>{
 for(const e of seActiveEffects().slice()){
  const side=seOwner(e.card),enemy=PremiereGame.otherSide(side),id=e.card.id;
  if(seSystemEffects[id]&&['celebration','occupation','targetSystem'].includes(seSystemEffects[id][1])&&seControl(enemy,e.site)){hothCancelEffect(e);continue;}
  if(['Light:1134','Light:1296'].includes(id)&&seControl(enemy,e.site)){hothCancelEffect(e);continue;}
  if(id==='Light:766'&&seAll().some(e=>e.card.type==='Character'&&e.side==='Dark'&&cardAbility(e.card)>5)||id==='Dark:20'&&seAll().some(e=>ccPersona(e.card,'Obi-Wan'))){hothCancelEffect(e);continue;}
 }
});

const seEffectUniquenessBase=cardUniquenessLimit;
cardUniquenessLimit=function(card){return seEnabled()&&seName(card,'Special Modifications')&&seHasEffect(card.owner??card.side,'Light:1451')?Infinity:seEffectUniquenessBase(card);};
