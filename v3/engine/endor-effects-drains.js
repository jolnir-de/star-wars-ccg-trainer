'use strict';
const endorEffectDrainBase={drain:forceDrainEffects};
function endorMoveEffectToUsed(effect){const list=Number.isInteger(effect.site)?state.locationEffects?.[effect.site]:state.tableEffects,at=list?.findIndex(e=>e.card===effect.card)??-1;if(at<0)return false;list.splice(at,1);seOwn(seOwner(effect.card)).used.push(effect.card);seRecord(effect.card,effect.card.name+' in Used gelegt.');return true;}
forceDrainEffects=function(side,slot,...args){let plan=endorEffectDrainBase.drain(side,slot,...args);if(!plan||!endorEnabled())return plan;
 const rows=[];for(const e of seActiveEffects('Dark:885',side).filter(e=>e.site===slot)){const amount=Math.min(3,endorScoutControlSites(side).length);if(amount)rows.push(V3DrainTrace.term('modifier',amount,e.card,'Establish Secret Base: kontrollierte Endor-Sites, höchstens +3',slot));}
 for(const row of state.endorRumorDrains??[])if(row.side===side&&row.slot===slot&&row.turn===state.game.timing.turn)rows.push(row.term);
 return seApplyDrainPolicies(side,slot,V3DrainTrace.modify(plan,rows));
};
endorResponses.push((side,window)=>{
 if(window.kind!=='drain'||window.side!==side||window.endorRumors||!isSystem(state.locations[window.site])||!seBattleground(window.site)||locationTitle(state.locations[window.site])==='endor')return [];
 const limit=state.locations.filter((loc,i)=>endorSite(loc)&&seOccupy(side,i)).length;
 return seActiveEffects('Dark:1830',side).filter(e=>(e.card.endorRumorsUsed?.turn===state.game.timing.turn?e.card.endorRumorsUsed.count:0)<limit).map(e=>seOption(e.card,'endorRumors',[],'Ominous Rumors: diesen Force Drain um 2 erhöhen',()=>{
  const used=e.card.endorRumorsUsed?.turn===state.game.timing.turn?e.card.endorRumorsUsed.count:0;e.card.endorRumorsUsed={turn:state.game.timing.turn,count:used+1};window.endorRumors=true;
  (state.endorRumorDrains??=[]).push({side,slot:window.site,turn:state.game.timing.turn,term:V3DrainTrace.term('modifier',2,e.card,'Ominous Rumors: gewählter anderer Battleground-System-Drain +2',window.site)});return true;
 },{seValue:4}));
});
endorContinuousProviders.push(()=>{
 for(const e of seActiveEffects('Dark:885'))if(seControl(PremiereGame.otherSide(seOwner(e.card)),e.site))endorMoveEffectToUsed(e);
 for(const e of seActiveEffects('Dark:1830'))if(state.locations.filter((loc,i)=>endorSite(loc)&&seControl(PremiereGame.otherSide(seOwner(e.card)),i)).length>=3)hothCancelEffect(dagoOriginalEffect(e));
});
function endorLowDestinySites(side){return state.locations.flatMap((loc,site)=>isSite(loc)&&seBattleground(site)&&seOccupy(side,site)&&endorAt(side,site).some(e=>e.card.type==='Character'&&Number.isFinite(PremiereBattle.printedDestiny(e.card))&&PremiereBattle.printedDestiny(e.card)<4)?[site]:[]);}
function endorPressureReady(effect){return state.phase===5&&!seUsed(effect.card,'endorPressure','phase')&&!endorLowDestinySites(PremiereGame.otherSide(seOwner(effect.card))).length;}
function endorPressureLoss(effect,done=()=>{}){if(!endorPressureReady(effect)){done();return;}seMark(effect.card,'endorPressure','phase');dagoLoss(PremiereGame.otherSide(seOwner(effect.card)),1,effect.card.name,done);}
endorProviders.push(side=>state.phase!==5||battleSession?[]:seActiveEffects(null,side).filter(e=>['Light:1216','Dark:2193'].includes(e.card.id)&&endorPressureReady(e)).map(e=>seOption(e.card,'endorPressure',[],'Gegner verliert 1 Force: kein passender Charakter an Battleground-Site',()=>{endorPressureLoss(e);return true;},{seValue:3})));
endorTiming.push(event=>event!=='phase:end'||state.phase!==5?[]:seActiveEffects().filter(e=>['Light:1216','Dark:2193'].includes(e.card.id)&&endorPressureReady(e)).map(e=>done=>endorPressureLoss(e,done)));
endorContinuousProviders.push(()=>{for(const e of seActiveEffects().filter(e=>['Light:1216','Dark:2193'].includes(e.card.id)))if(endorLowDestinySites(seOwner(e.card)).length<2)hothCancelEffect(dagoOriginalEffect(e));});
