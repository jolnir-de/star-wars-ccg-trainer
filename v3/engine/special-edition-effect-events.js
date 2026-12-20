'use strict';
const seEffectEventBase={lost:queueCharacterLoss,deployed:openDeploymentReaction,capture:captureCharacter,custody:resolveCustody,reward:ccCaptiveReward,clear:clearCaptivity,finish:finishPileInterrupt,counter:counterResponses,cancelTable:cancelTableEffect,cancelSite:cancelLocationEffect};
queueCharacterLoss=function(side,card,site,...args){
 seEffectEventBase.lost(side,card,site,...args);
 if(seEnabled()&&card.type==='Starship'&&Number.isInteger(site))queueRuleResponse({kind:'cloudCitySELostShip',side,fallen:card,site});
};
seResponses.push((side,window)=>{
 if(window.kind!=='cloudCitySELostShip'||window.side!==side||!seOwn(side).lost.includes(window.fallen))return [];
 const out=[];
 for(const effect of seActiveEffects(null,side)){
  if(['Light:748','Dark:2107'].includes(effect.card.id)&&!effect.seRepairShip)out.push(seOption(effect.card,'storeRepair',[window.fallen.instanceId],window.fallen.name+' im Reparaturdock ablegen',()=>{const lost=seOwn(side).lost,at=lost.indexOf(window.fallen);if(at<0)return false;lost.splice(at,1);dagoOriginalEffect(effect).seRepairShip=window.fallen;return true;}));
  if(effect.card.id==='Dark:2264'&&PremiereUnits.tie(window.fallen)&&!seUsed(effect.card,'sienarRescue'))out.push(seOption(effect.card,'sienarRescue',[window.fallen.instanceId],window.fallen.name+' in Used statt Lost verlagern',()=>{const lost=seOwn(side).lost,at=lost.indexOf(window.fallen);if(at<0)return false;seMark(effect.card,'sienarRescue');seOwn(side).used.push(lost.splice(at,1)[0]);return true;}));
 }return out;
});
seProviders.push(side=>state.activeSide!==side||state.phase!==2||battleSession?[]:seActiveEffects(null,side).filter(e=>['Light:748','Dark:2107'].includes(e.card.id)&&e.seRepairShip&&!seUsed(e.card,'repair','phase')).flatMap(e=>{
 const ship=e.seRepairShip,cost=seRepairCost(ship,side);if(!Number.isFinite(cost)||cost>forceBudget(side))return [];
 return [seOption(e.card,'repairShip',[ship.instanceId],ship.name+' für '+cost+' Force auf die Hand nehmen',()=>{spendForce(side,cost);seMark(e.card,'repair','phase');seOwn(side).hand.push(ship);delete dagoOriginalEffect(e).seRepairShip;return true;},{cost})];
}));
openDeploymentReaction=function(side,cards,...args){
 if(seEnabled())for(const c of cards)if(PremiereUnits.tie(c))for(const e of seActiveEffects('Dark:2264',side))(state.hothDeferred??=[]).push(()=>PremiereGame.retrieveForce(state,side,1));
 return seEffectEventBase.deployed(side,cards,...args);
};
captureCharacter=function(card,slot){const result=seEffectEventBase.capture(card,slot);if(result&&seEnabled())for(const e of seTable().filter(e=>e.card.id==='Dark:2427'&&e.host===card))dagoOriginalEffect(e).seBountyCaptured=true;return result;};
resolveCustody=function(option){const pending=state.pendingCustody?.[0],result=seEffectEventBase.custody(option);if(result&&seEnabled()&&pending&&option.args[0]==='seize'&&(PremiereUnits.bountyHunter(option.escort)||PremiereUnits.hasSubtype(option.escort,"Imperial")))for(const e of seTable().filter(e=>e.card.id==='Dark:2427'&&e.host===pending.card&&e.seBountyCaptured))dagoOriginalEffect(e).seBountySeized=true;return result;};
ccCaptiveReward=function(card,escort,slot){
 const result=seEffectEventBase.reward(card,escort,slot);
 if(seEnabled()&&seName(state.locations[slot],'Death Star: Detention Block Corridor'))for(const e of seTable().filter(e=>e.card.id==='Dark:2427'&&e.host===card&&e.seBountyCaptured&&e.seBountySeized)){
  const amount=(cardForfeitValueAt(card,'Light',slot)??0)+(ccPersona(card,'Leia')?4:0);PremiereGame.retrieveForce(state,'Dark',amount,()=>hothCancelEffect(dagoOriginalEffect(e)));
 }return result;
};
clearCaptivity=function(card){if(seEnabled())for(const e of seTable().filter(e=>e.card.id==='Dark:2427'&&e.host===card)){delete dagoOriginalEffect(e).seBountyCaptured;delete dagoOriginalEffect(e).seBountySeized;}return seEffectEventBase.clear(card);};
counterResponses=function(side,window){const options=seEffectEventBase.counter(side,window);return seEnabled()&&seName(window.card,'Shocking Information')&&seHasEffect(window.side,'Light:2185')?options.filter(o=>o.interrupt!=='sense'):options;};
function seBoShudaProtected(effect){return seEnabled()&&seName(effect.card,'Bo Shuda')&&(seActiveEffects('Light:2663').length&&!seAll().some(e=>sePalace(e.slot)&&e.card.subType==='Rebel')||seGlobalLocation('Light:2453','Light',i=>sePrintedOwn(i,'Light')&&seOccupy('Light',i)&&sePresent('Light',i).some(c=>PremiereUnits.hasSubtype(c,"Alien"))).length>0);}
cancelTableEffect=function(effect,...args){if(seBoShudaProtected(effect))return false;if(seEnabled()&&effect.seRepairShip){loseOwnedCard(effect.seRepairShip,seOwner(effect.card),'support');delete effect.seRepairShip;}return seEffectEventBase.cancelTable(effect,...args);};
cancelLocationEffect=function(site,effect,...args){return seBoShudaProtected(effect)?false:seEffectEventBase.cancelSite(site,effect,...args);};
// The actual pile inspection marks the Interrupt, not a guess from its title.
function seExaminesPile(frame,owner,zone){if(seEnabled()&&['used','force'].includes(zone)&&seHasEffect(owner,'Light:2185')&&frame?.card?.type==='Interrupt')frame.seScrambledLost=true;}
finishPileInterrupt=function(frame){if(seEnabled()&&frame.seScrambledLost)frame={...frame,rule:{...frame.rule,pile:'Lost'},felthUsed:false};return seEffectEventBase.finish(frame);};
