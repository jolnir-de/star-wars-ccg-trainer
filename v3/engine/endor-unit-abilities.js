'use strict';
const endorAbilityBase={reward:ccCaptiveReward,end:endBattleTiming,damage:prepareDamageSegment};
function endorDrazinCards(source,count){
 const lost=seOwn(seOwner(source)).lost;if(!count||!lost.length)return;
 seChoose(seOwner(source),source,'EndorDrazin',[{args:['pass'],label:'Keine weitere Karte nehmen'},...lost.map(card=>({args:[card.instanceId],card,label:card.name+' auf die Hand nehmen'}))],choice=>{
  if(!choice.card)return;const at=lost.indexOf(choice.card);if(at>=0)seOwn(seOwner(source)).hand.push(lost.splice(at,1)[0]);endorDrazinCards(source,count-1);
 });
}
ccCaptiveReward=function(card,escort,slot,...args){
 const drazin=endorEnabled()&&escort?.id==='Dark:540'&&seLive(escort)&&!card.cloudCityDelivered,result=endorAbilityBase.reward(card,escort,slot,...args),view=state.pendingCardView;
 if(drazin&&view?.card?.id==='Dark:2323'&&view.mode==='hothDagCloudSpecialDelivery'){
  const choose=view.choose;view.choose=choice=>{const done=choose(choice);if(choice?.card)endorDrazinCards(escort,2);return done;};
 }return result;
};
endorProviders.push(side=>{
 if(!battleSession||battleSession.damage||battleSession.resolved)return [];
 const slot=battleSession.site;return endorBattleSources(side,'Light:899').filter(e=>!seUsed(e.card,'endorGlider')).flatMap(e=>PremiereGame.sides.flatMap(actor=>endorPresent(actor,slot).filter(c=>c.type==='Character'||c.type==='Creature'||HothRules.creatureVehicle(c)).map(target=>{
  const defense=PremiereWeapons.defense(target,cardAbility(target),craftStats(target,slot));if(!Number.isFinite(defense))return null;
  return sePayAction(e.card,'endorGlider',[target.instanceId],target.name+' aus dem Ewok Glider anvisieren',0,()=>{drawDestinySeries(side,'endorGlider',1,-1,draws=>{const total=draws.length?PremiereBattle.total(draws):null;if(total!==null&&total>defense)applyWeaponResult({host:e.card,weapon:e.card,target,effect:'hit'},actor,slot);seRecord(e.card,'Glider-Destiny nach −1: '+total+' gegen '+defense+'.');});return true;},{target,seValue:3});
 })).filter(Boolean));
});
prepareDamageSegment=function(...args){
 if(endorEnabled()&&battleSession)state.endorBattleMeta={...state.endorBattleMeta,site:battleSession.site,battle:state.game.timing.battle,initiator:battleSession.initiator,activeParticipants:Object.fromEntries(PremiereGame.sides.map(side=>[side,activeBattleUnits(side).slice()]))};
 return endorAbilityBase.damage(...args);
};
endBattleTiming=function(site,result,participants,...args){
 if(endorEnabled()){const same=state.endorBattleMeta?.site===site&&state.endorBattleMeta.battle===state.game.timing.battle;state.endorBattleMeta={...(same?state.endorBattleMeta:{}),site,winner:!result||result.lightTotal===result.darkTotal?null:result.lightTotal>result.darkTotal?'Light':'Dark',activeParticipants:same&&state.endorBattleMeta.activeParticipants?state.endorBattleMeta.activeParticipants:participants};}
 return endorAbilityBase.end(site,result,participants,...args);
};
endorTiming.push(event=>{
 const meta=state.endorBattleMeta;if(event!=='battle:end'||!meta?.winner||meta.orrimaarkoApplied)return [];
 meta.orrimaarkoApplied=true;const side=meta.winner,enemy=PremiereGame.otherSide(side);
 if(!meta.activeParticipants?.[enemy]?.some(c=>c.subType==='Imperial'))return [];
 const source=endorActive(side,'Light:1860').find(e=>e.slot===meta.site&&meta.activeParticipants?.[side]?.includes(e.card));
 return source?[done=>dagoLoss(enemy,2,'Orrimaarko: Battle gegen einen Imperial gewonnen',done)]:[];
});
