'use strict';
const endorEffectEventBase={live:PremiereUnits.textSuppressed,react:reactOptions,cancel:PremiereGame.cancelResponse};
PremiereUnits.textSuppressed=function(card){return endorEnabled()&&seName(card,'Droid Merchant')&&seActiveEffects('Dark:836').length>0||endorEffectEventBase.live(card);};
function endorRelatedSystem(site){const loc=state.locations[site];if(loc?.hostInstanceId){const host=seUnits().find(e=>e.card.instanceId===loc.hostInstanceId);return host&&isSite(state.locations[host.slot])?seSystem(host.slot):-1;}return seSystem(site);}
endorResponses.push((side,window)=>{
 if(window.kind!=='battle'||window.side===side||endorReactBlocked(side,null,window.site))return [];
 const out=[];for(const e of seActiveEffects('Dark:803',side).filter(e=>seOccupy(side,e.site)&&endorRelatedSystem(e.site)===window.site&&!seUsed(e.card,'endorWarning','battle'))){
  const imperial=c=>c.type==='Starship'&&endorNonunique(c)&&c.characteristics.includes('Imperial (starship)');
  for(const free of [false,true])for(const offer of jpDeployOptions(side,e.card,'deck',c=>imperial(c)&&PremiereUnits.fighter(c)===free,{site:window.site,free,react:true}))out.push({...offer,endorWarning:true,resolve:actor=>{if(endorReactBlocked(side,null,window.site)||seUsed(e.card,'endorWarning','battle'))return false;const result=offer.resolve(actor);if(result)seMark(e.card,'endorWarning','battle');return result;}});
 }return out;
});
endorTiming.push(event=>{
 if(event!=='battle:end')return [];const site=battleSession?.site??state.endorBattleMeta?.site,tasks=[];
 for(const e of seActiveEffects('Dark:836')){const side=seOwner(e.card),enemy=PremiereGame.otherSide(side);if(seUsed(e.card,'endorNewOrder','battle')||endorAll(side).some(p=>p.card.type==='Character'&&p.card.subType==='Alien'&&cardAbility(p.card)>0))continue;
  const fallen=(state.cloudCityBattleFallen??[]).filter(r=>r.site===site&&r.turn===state.game.timing.turn&&seOwner(r.card)===enemy&&r.card.subType==='Alien').map(r=>r.card);if(!fallen.length)continue;
  const amount=fallen.some(c=>endorEwok(c)||jpSpecies(c,'elom')||SpecialEditionRules.operative(c))?2:1;
  tasks.push(done=>{seMark(e.card,'endorNewOrder','battle');PremiereGame.retrieveForce(state,side,amount,()=>done());});
 }return tasks;
});
function endorTrackingAmount(effect){const entry=seEntry(effect.host),side=seOwner(effect.card);if(!entry||state.activeSide!==side||state.phase!==1||seUsed(effect.card,'endorTracking','phase'))return 0;const scouts=endorAt(side,entry.slot).filter(e=>endorScout(e.card)&&!e.card.undercover);return scouts.length?scouts.some(e=>endorBikerScout(e.card))?3:2:0;}
function endorTrackingLoss(effect,done=()=>{}){const amount=endorTrackingAmount(effect);if(!amount){done();return;}seMark(effect.card,'endorTracking','phase');dagoLoss(PremiereGame.otherSide(seOwner(effect.card)),amount,effect.card.name,done);}
endorProviders.push(side=>state.activeSide!==side||state.phase!==1||battleSession?[]:seActiveEffects('Dark:2081',side).filter(endorTrackingAmount).map(e=>seOption(e.card,'endorTracking',[],'Relentless Tracking: Gegner verliert '+endorTrackingAmount(e)+' Force',()=>{endorTrackingLoss(e);return true;},{seValue:3})));
endorTiming.push(event=>event==='phase:end'?seActiveEffects('Dark:2081').filter(endorTrackingAmount).map(e=>done=>endorTrackingLoss(e,done)):[]);
function endorPinnedBlaster(side,site){return seActiveEffects('Dark:1905',side).length>0&&endorAt(side,site).some(e=>endorBlaster(e.card)&&PremiereLocations.presentAt(e,site));}
reactOptions=function(side,window){const offers=endorEffectEventBase.react(side,window);return endorEnabled()&&window?.kind==='battle'&&endorPinnedBlaster(PremiereGame.otherSide(side),window.site)?offers.filter(o=>o.from!==window.site||(o.to??window.site)===window.site):offers;};
PremiereGame.cancelResponse=function(game,window,canceler){
 const result=endorEffectEventBase.cancel(game,window);if(!result||!endorEnabled()||game!==state.game||window.kind!=='battle'||!PremiereGame.sides.includes(canceler))return result;
 window.endorCanceledBy=canceler;const owner=PremiereGame.otherSide(canceler);if(!endorPinnedBlaster(owner,window.site))return result;const source=seActiveEffects('Dark:1905',owner)[0].card;
 (state.hothDeferred??=[]).push(()=>drawDestinySeries(owner,'endorPinnedDown',1,0,draws=>{const amount=draws.length?PremiereBattle.total(draws):0;if(amount>0)dagoLoss(canceler,amount,source.name);}));return result;
};
