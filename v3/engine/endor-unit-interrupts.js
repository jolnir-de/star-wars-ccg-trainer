'use strict';
const endorUnitInterruptBase={live:PremiereUnits.textSuppressed,responses:interruptResponses};
PremiereUnits.textSuppressed=function(card){return endorEnabled()&&card?.endorTextOffUntil>=state.game.timing.turn||endorUnitInterruptBase.live(card);};
interruptResponses=function(side,window){const out=endorUnitInterruptBase.responses(side,window);return endorEnabled()&&(window?.immuneSense||window?.seSenseImmune)?out.filter(o=>o.kind!=='sense'&&o.interrupt!=='sense'):out;};
function endorIrolDestiny(side,vehicle){return seCrew(vehicle).some(o=>['pilot','driver'].includes(o.role)&&o.card.id==='Dark:2231'&&seOwner(o.card)===side&&seLive(o.card))?2:0;}
function endorVehicleDuel(side,source,ours,theirs,done){
 const enemy=PremiereGame.otherSide(side),a=seEntry(ours),b=seEntry(theirs);if(!a||!b){done();return;}
 const ownBonus=endorIrolDestiny(side,ours),enemyBonus=endorIrolDestiny(enemy,theirs);
 drawDestinySeries(side,'endorVehicleDuel',1,ownBonus,left=>drawDestinySeries(enemy,'endorVehicleDuel',1,enemyBonus,right=>{
  const l=left.some(d=>!d.cancelled&&Number.isFinite(d.value))?PremiereBattle.total(left):null,r=right.some(d=>!d.cancelled&&Number.isFinite(d.value))?PremiereBattle.total(right):null,entry=seEntry(ours),total=l===null?null:l+(entry?craftStats(ours,entry.slot).maneuver:0);
  if((total!==null||r!==null)&&total!==r){const target=total===null||r!==null&&total<r?ours:theirs,e=seEntry(target);if(e)loseTableCard(e.side,e.slot,target);}
  seRecord(source,'Fahrzeugduell: '+total+' gegen '+r+'.');done();
 }));
}
ccInterruptProviders.push(({card,index,side,enemy,window,add})=>{
 if(!endorEnabled()||card.set!=='8'||window)return;
 const offer=(key,args,label,resolve,extra={})=>add(card,index,'jp:endor:'+key,args,label,{jpResolve:resolve,...extra});
 if(card.id==='Dark:2885')for(const e of endorAll().filter(e=>e.card.type==='Character'&&e.card.subType==='Rebel')){
  const stormtroopers=PremiereGame.sides.flatMap(actor=>endorPresent(actor,e.slot)).filter(c=>characterTraits(c).includes('stormtrooper'));
  const present=PremiereLocations.present(state,e.card,e.slot),control=state.activeSide===side&&state.phase===1&&!battleSession;
  if(!(present&&stormtroopers.length>=2)&&!(control&&e.card.uniquenessLimit!==1))continue;
  const renz=endorActive(side,'Dark:1533').some(r=>r.slot===e.slot);
  offer('rebelScum',[e.card.instanceId],e.card.name+' Spieltext bis Zugende aufheben',(_p,done)=>{e.card.endorTextOffUntil=state.game.timing.turn;done();},{target:e.card,pile:renz?'Used':'Lost',immuneSense:renz});
 }
 if(!['Light:1032','Dark:1144'].includes(card.id))return;
 const vehicles=actor=>endorAll(actor).filter(e=>e.card.type==='Vehicle'&&!HothRules.creatureVehicle(e.card)&&isSite(state.locations[e.slot])&&PremiereLocations.present(state,e.card,e.slot)&&Number.isFinite(craftStats(e.card,e.slot).maneuver));
 for(const a of vehicles(side).filter(e=>craftStats(e.card,e.slot).powered))for(const b of vehicles(enemy).filter(b=>b.slot===a.slot))offer('vehicleDuel',[a.card.instanceId,b.card.instanceId],a.card.name+' gegen '+b.card.name+' im Maneuver-Duell',(_p,done)=>endorVehicleDuel(side,card,a.card,b.card,done),{pile:'Used'});
 if(!battleSession||battleSession.damage||battleSession.segment!=='weapons'||battleSession.weaponTurn!==side)return;
 for(const e of endorBattleEntries(side).filter(e=>endorBike(e.card)&&seHasCrew(e.card,(pilot,role)=>role==='pilot'&&(card.id==='Dark:1144'?endorBikerScout(pilot):ccPersona(pilot,'Luke')||endorScout(pilot)))))offer('bikeDestiny',[e.card.instanceId],e.card.name+': eine Battle Destiny hinzufügen',(_p,done)=>{scheduleBattleDestiny(side,'battle',1);done();},{pile:'Used'});
});
