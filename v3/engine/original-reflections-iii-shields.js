'use strict';
// Original Decipher rules sheet (October 2001): ten physical external cards,
// three plays per game. Shield play is a top-level action, never a response.
const origR3StartingIds=new Set(['Light:107','Dark:931']);
function origR3Stack(side){return (state.originalShieldStackBySide??={})[side]??=[];}
function origR3External(side){return (state.originalExternalBySide??={})[side]??=[];}
function origReflectionsIIIStart(side,card){
 if(!origEnabled()||!origR3StartingIds.has(card?.id)||origOwner(card)!==side)return false;
 const own=origOwn(side),external=origR3External(side),stack=origR3Stack(side),shieldCards=external.filter(c=>c.id!=='Dark:6435');
 // Carbon Chamber Testing's one real prize has a separate external purpose.
 // Its setup handler takes it later; it never enters the ten-card Shield stack.
 if(origR3Starting(side)||stack.length||shieldCards.length>10||external.some(c=>c.side!==side)||!own.deck.includes(card))return false;
 own.deck.splice(own.deck.indexOf(card),1);for(const c of shieldCards){external.splice(external.indexOf(c),1);stack.push(c);}
 (state.tableEffects??=[]).push({card,target:side,originalStarting:true});
 (state.originalR3ShieldPlays??={})[side]=0;return true;
}
function origR3Starting(side){return origEffects(null,side).find(e=>origR3StartingIds.has(e.card.id));}
function origR3ShieldPlayable(side,card,pile){
 if(!origEnabled()||card?.type!=='Defensive Shield'||!OriginalReflectionsIIIShieldImplemented.has(card.id)||origOwner(card)!==side||!pile.includes(card))return false;
 if(PremiereGame.responseWindow(state.game)||state.pendingCardView||state.pendingForceLoss||state.resolvingInterrupts?.length||state.originalLightsaberCombat)return false;
 if(pile===origR3Stack(side)&&(!origR3Starting(side)||(state.originalR3ShieldPlays?.[side]??0)>=3))return false;
 return withinDeploymentLimit(card,side);
}
function origR3PlayShield(side,card,pile,site=null){
 if(!origR3ShieldPlayable(side,card,pile))return false;
 if(card.id==='Light:1911'&&(!Number.isInteger(site)||!isSite(state.locations[site])||!PremiereLocations.conditions(state,site,side).interior))return false;
 pile.splice(pile.indexOf(card),1);if(pile===origR3Stack(side))(state.originalR3ShieldPlays??={})[side]=(state.originalR3ShieldPlays?.[side]??0)+1;
 (state.tableEffects??=[]).push({card,target:side,...(Number.isInteger(site)?{site}:{})});
 origRecord(card,'Defensive Shield ausgespielt.');return true;
}
function origReflectionsIIIShieldOptions(side){
 const out=[];for(const pile of [origOwn(side).hand,origR3Stack(side)])for(const card of pile){
  if(!origR3ShieldPlayable(side,card,pile))continue;
  const slots=card.id==='Light:1911'?state.locations.flatMap((loc,i)=>isSite(loc)&&PremiereLocations.conditions(state,i,side).interior?[i]:[]):[null];
  for(const slot of slots)out.push(origOption(card,'r3Shield',[slot??-1],'Defensive Shield '+(pile===origR3Stack(side)?'aus Zusatzstapel':'aus Hand')+': '+card.name,()=>origR3PlayShield(side,card,pile,slot)));
 }return out;
}
origProviders.push(origReflectionsIIIShieldOptions);
const origR3Shield=(side,ids)=>origEffects(null,side).find(e=>ids.includes(e.card.id));
const origR3Battlegrounds=side=>state.locations.flatMap((loc,slot)=>origBattleground(slot)&&origOccupy(side,slot)?[slot]:[]);
// Keep the physical Shield as the effect source; do not clone it into an Effect.
const origR3ActiveEffectsBase=seActiveEffects;
const origR3EffectAliases={'Dark:2196':['Dark:2197','Light:75'],'Dark:6178':['Dark:485']};
seActiveEffects=function(id,side){const out=origR3ActiveEffectsBase(id,side);if(!origEnabled()||!id)return out;for(const shield of origEffects(null,side))if(origR3EffectAliases[id]?.includes(shield.card.id)&&!(shield.card.id==='Dark:485'&&!origR3Battlegrounds(origOwner(shield.card)).length)&&!out.includes(shield))out.push(shield);return out;};
const origR3LossBase=beginForceLoss;
// Core's Dagobah effect lookup may call this without altering card identity.
function origR3DagobahShieldEffects(id,side){return origEnabled()&&['Light:745','Dark:2551'].includes(id)?origEffects(id==='Light:745'?'Light:746':'Dark:2552',side):[];}
const origR3DrainPlanBase=drainPlan;
drainPlan=function(side,slot,...args){let p=origR3DrainPlanBase(side,slot,...args);if(!p||!origEnabled())return p;const source=origR3Shield('Light',['Light:212'])??origR3Shield('Dark',['Dark:209']);if(!source)return p;const occupied=origR3Battlegrounds(side);if(occupied.some(s=>isSite(state.locations[s])&&!isHoloSite(state.locations[s]))&&occupied.some(s=>isSystem(state.locations[s])))return p;if(p.trace?.some(r=>r.kind==='cost'&&r.amount===3&&['Light:211','Dark:208'].includes(r.source?.id)))return p;p=V3DrainTrace.cost(p,[V3DrainTrace.term('cost',3,source.card,'Defensive Shield: Force Drain kostet 3 Force',slot)]);return p.cost>forceBudget(side)?null:p;};
beginForceLoss=function(side,amount,terms={}){
 if(origEnabled()&&['drain','insert'].includes(terms.reason)&&origR3Shield(side,['Light:2666','Dark:2097'])){
  if(origR3Battlegrounds(side).length>=3||origR3Battlegrounds(PremiereGame.otherSide(side)).length===0)amount=Math.min(2,amount);
 }return origR3LossBase(side,amount,terms);
};
const origR3DrawCountBase=battleDestinyDrawCount;
battleDestinyDrawCount=function(side,slot,...args){let count=origR3DrawCountBase(side,slot,...args);if(!origEnabled())return count;
 if(origR3Shield(PremiereGame.otherSide(side),['Light:117','Dark:2813'])&&battleCandidates(side,slot).some(c=>!c.uniqueness&&(!/^[•*]/.test(c.name??''))&&(PremiereUnits.hasSubtype(c,'Alien')||c.type==='Starship'&&/starfighter/i.test(c.subType))))count=Math.min(2,count);return count;};
const origR3InsertBase={deploy:deployReserveInsert,reveal:revealReserveInserts};
function origR3CancelInsert(side,card){const shield=origR3Shield(side,['Light:2899','Dark:2878']);if(!shield||!PremiereGame.isReserveInsert(card))return false;const deck=origOwn(side).deck,at=deck.indexOf(card);if(at<0)return false;deck.splice(at,1);const owner=card.insertedIntoReserveBy;delete card.insertedIntoReserveBy;loseOwnedCard(card,owner);origRecord(shield.card,'Insert-Karte aufgehoben.');return true;}
deployReserveInsert=function(side,index){const card=origOwn(side).hand[index],result=origR3InsertBase.deploy(side,index);if(result&&origEnabled()&&card)origR3CancelInsert(PremiereGame.otherSide(side),card);return result;};
revealReserveInserts=function(side,...args){if(origEnabled())while(PremiereGame.isReserveInsert(origOwn(side).deck.at(-1))&&origR3CancelInsert(side,origOwn(side).deck.at(-1))){}return origR3InsertBase.reveal(side,...args);};
const origR3SiteShieldBase={cost:crewDeployCost,generation:forceFromLocations,presence:hasDeployPresence,canceled:seOnCardCanceled};
function origR3GenericSites(side,id){return origR3Shield(side,[id])?state.locations.flatMap((loc,slot)=>loc&&!loc.collapsed&&!loc.blownAway&&origOwner(loc)!==side&&SpecialEditionRules.generic(loc)?[slot]:[]):[];}
function origR3NoEscapeSites(side){const enemy=PremiereGame.otherSide(side);return origR3GenericSites(side,'Dark:1788').filter(slot=>origR3AtPhysical(enemy,slot).some(e=>e.card.type==='Creature'&&PremiereLocations.present(state,e.card,slot)));}
crewDeployCost=function(c,side,loc,...args){let n=origR3SiteShieldBase.cost(c,side,loc,...args);if(origEnabled()&&n!==null&&PremiereUnits.hasSubtype(c,'Rebel')&&origR3GenericSites(side,'Light:1867').includes(state.locations.indexOf(loc)))n=Math.max(0,n+costTerm(-2,origR3Shield(side,['Light:1867']).card,'Ounee Ta: Rebel deploy -2',state.locations.indexOf(loc)));return n;};
hasDeployPresence=function(side,loc,...args){return origEnabled()&&origR3NoEscapeSites(side).includes(state.locations.indexOf(loc))||origR3SiteShieldBase.presence(side,loc,...args);};
forceFromLocations=function(side,...args){const result=origR3SiteShieldBase.generation(side,...args);if(origEnabled()){for(const slot of origR3GenericSites(side,'Light:1867'))result.count+=origGenerationTerm(side,slot,1,origR3Shield(side,['Light:1867']).card);for(const slot of origR3NoEscapeSites(side))result.count+=origGenerationTerm(side,slot,1,origR3Shield(side,['Dark:1788']).card);}return result;};
// Shield Wise Advice intentionally has NO Jedi-training bonus. Only reuse the
// canceled-card replacement policy, rather than aliasing its richer Effect.
seOnCardCanceled=function(frame,parent){origR3SiteShieldBase.canceled(frame,parent);if(!origEnabled()||!['sense','alter'].includes(frame.interrupt))return;const c=frame.tableEffect?.card??frame.weaponTarget?.card??frame.targetEffect?.card??parent?.card,owner=c&&origOwner(c);if(c&&owner!==frame.side&&origR3Shield(owner,['Light:2816','Dark:1851'])&&!(state.seCanceledToUsed??[]).includes(c))(state.seCanceledToUsed??=[]).push(c);};
const origR3RaceTextBase=PremiereUnits.textSuppressed;
let origR3CheckingRaceSuspension=false;
PremiereUnits.textSuppressed=function(c,...args){if(origGameEnabled()&&!origR3CheckingRaceSuspension&&['Dark:2747','Light:1205'].includes(c?.id)){origR3CheckingRaceSuspension=true;try{if(c.id==='Dark:2747'&&origR3Shield('Light',['Light:16'])&&origR3Battlegrounds('Light').length>=3)return true;if(c.id==='Light:1205'&&origR3Shield('Dark',['Dark:2894'])&&origR3Battlegrounds('Light').length<3)return true;}finally{origR3CheckingRaceSuspension=false;}}return origR3RaceTextBase(c,...args);};
const origR3ImmediateFreeBase=seImmediateFree,origR3MobilizationTextBase=PremiereUnits.textSuppressed;
seImmediateFree=function(side,...args){return origEnabled()&&!!origR3Shield(side,['Light:2816','Dark:1851'])||origR3ImmediateFreeBase(side,...args);};
PremiereUnits.textSuppressed=function(c,...args){if(origGameEnabled()&&c){const title=origTitle(c),owner=origOwner(c);if(title==='mobilization points'&&origR3Shield(PremiereGame.otherSide(owner),['Light:755'])&&!origR3Battlegrounds(owner).some(slot=>isSystem(state.locations[slot])))return true;if(title==='staging areas'&&origR3Shield(PremiereGame.otherSide(owner),['Dark:927'])&&!origR3Battlegrounds(owner).some(slot=>isSystem(state.locations[slot])))return true;}return origR3MobilizationTextBase(c,...args);};
function origR3PodraceLoss(side,amount,r,winner){if(!origEnabled())return amount;if(origR3Shield(side,['Light:16']))amount=Math.min(amount,Math.ceil((OriginalTatooineRace.highest(r,winner)-OriginalTatooineRace.highest(r,side))/2));if(origR3Shield(side,['Dark:2894'])&&r.pods.some(p=>/sebulba.s podracer/i.test(p.card.name)))amount-=origR3Battlegrounds(side).length;return Math.max(0,amount);}
const origR3StealingBase={take:takeStolenTableCard,lose:loseOwnedCard,finish:finishPileInterrupt};
function origR3WeaponHost(target){return target.host??weaponRecords().find(e=>e.card===target.card)?.host??null;}
function origR3StealingSource(side,actor){return [...state.resolvingInterrupts??[],...state.hothResolvingInterrupts??[]].findLast(f=>f.side===side&&f.card?.type==='Interrupt')?.card??actor;}
function origR3ExileStealer(card){if(origEntry(card)&&origR3RemoveMaintained(card,'out'))return;for(const side of PremiereGame.sides)for(const pile of ['hand','deck','force','used','lost']){const cards=origOwn(side)[pile],at=cards.indexOf(card);if(at>=0){cards.splice(at,1);if(!state.outOfPlay?.includes(card))(state.outOfPlay??=[]).push(card);return;}}if(!state.outOfPlay?.includes(card)&&!(state.originalR3OutAfterResolution??[]).includes(card))(state.originalR3OutAfterResolution??=[]).push(card);}
takeStolenTableCard=function(side,actor,target,...args){if(!origEnabled()||target.card?.type!=='Weapon'||protectedWeapon(target.card))return origR3StealingBase.take(side,actor,target,...args);const shield=origR3Shield(PremiereGame.otherSide(side),['Light:1839','Dark:2774']),host=origR3WeaponHost(target),source=origR3StealingSource(side,actor);if(!shield||host?.type!=='Character'||origR3Episode(source))return origR3StealingBase.take(side,actor,target,...args);drawDestinySeries(side,'origWeaponTheft',1,0,draws=>{const value=PremiereBattle.total(draws),ability=cardAbility(host);if(Number.isFinite(value)&&Number.isFinite(ability)&&value+1>ability)origR3StealingBase.take(side,actor,target,...args);else{origR3ExileStealer(source);origRecord(shield.card,'Waffendiebstahl misslungen: stehlende Karte aus dem Spiel.');}});return true;};
loseOwnedCard=function(card,side,...args){const at=state?.originalR3OutAfterResolution?.indexOf(card)??-1;if(origEnabled()&&at>=0){state.originalR3OutAfterResolution.splice(at,1);if(!state.outOfPlay?.includes(card))(state.outOfPlay??=[]).push(card);return;}return origR3StealingBase.lose(card,side,...args);};
finishPileInterrupt=function(frame,...args){const exile=origEnabled()&&state.originalR3OutAfterResolution?.includes(frame.card),result=origR3StealingBase.finish(frame,...args);if(exile){for(const side of PremiereGame.sides)for(const pile of ['used','lost']){const cards=origOwn(side)[pile],at=cards.indexOf(frame.card);if(at>=0)cards.splice(at,1);}const at=state.originalR3OutAfterResolution.indexOf(frame.card);if(at>=0)state.originalR3OutAfterResolution.splice(at,1);if(!state.outOfPlay?.includes(frame.card))(state.outOfPlay??=[]).push(frame.card);}return result;};
// These shields have exactly the corresponding original Effect's loss policy.
origProviders.push(side=>{
 const out=[];for(const e of origEffects(null,side)){
  if(['Light:755','Dark:927'].includes(e.card.id)&&!origUsed(e.card,'r3Immediate','game')&&origOwn(side).deck.some(c=>c.type==='Effect'&&c.subType==='Immediate'))out.push(origOption(e.card,'r3Immediate',[],'Einmal im Spiel: Immediate Effect suchen',()=>{origMark(e.card,'r3Immediate','game');origSearch(side,e.card,'deck',c=>c.type==='Effect'&&c.subType==='Immediate');return true;}));
  if(e.card.id==='Light:1113'&&origUnits().some(x=>!x.unavailable&&origR3Persona(x.card,'Brangus Glee'))&&!origUsed(e.card,'r3DockingBays')&&origOwn(PremiereGame.otherSide(side)).lost.some(c=>/docking bay/i.test(c.name)))out.push(origOption(e.card,'r3DockingBays',[],'Gegnerische Docking Bays aus Lost aus dem Spiel legen',()=>{origMark(e.card,'r3DockingBays');const own=origOwn(PremiereGame.otherSide(side));for(let i=own.lost.length-1;i>=0;i--)if(/docking bay/i.test(own.lost[i].name))(state.outOfPlay??=[]).push(own.lost.splice(i,1)[0]);return true;}));
 }return out;
});
// Cancellation is continuous, not a response provided by playing the shield.
const origR3CanceledNames={
 'Light:1113':['responsibility of command','you overestimate their chances'],
 'Light:2899':['scanning crew'],'Light:2902':['a dangerous time'],
 'Dark:40':["don't underestimate our chances"],'Dark:927':['order to engage','scramble'],
 'Dark:2761':['frozen assets','beggar']
};
const origR3CardAllowedBase=ccCardPlayAllowed;
ccCardPlayAllowed=function(card,side,...args){if(origEnabled())for(const e of origEffects(null,PremiereGame.otherSide(side)))if(origR3CanceledNames[e.card.id]?.includes(origTitle(card)))return false;return origR3CardAllowedBase(card,side,...args);};
origContinuousProviders.push(()=>{for(const e of origEffects())for(const name of origR3CanceledNames[e.card.id]??[])for(const target of origEffects().filter(x=>origTitle(x.card)===name))hothCancelEffect(dagoOriginalEffect(target));});
const OriginalReflectionsIIIShieldImplemented=new Set(['Light:107','Dark:931','Light:75','Dark:2197','Dark:485','Light:2666','Dark:2097','Light:117','Dark:2813','Light:1113','Light:2899','Dark:2878','Light:212','Dark:209','Light:746','Dark:2552','Light:1867','Dark:1788','Light:16','Dark:2894','Light:1839','Dark:2774','Light:1911','Light:755','Dark:927','Light:2816','Dark:1851']);
OriginalRules.addImplementation('reflectionsIIIShields',OriginalReflectionsIIIShieldImplemented);
