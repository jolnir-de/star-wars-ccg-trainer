'use strict';
// Lightsaber combat is a separate action. Duel modifiers never enter this path.
const origR3EpicIds=new Set(['Light:1312','Dark:686']);
const origR3ObjectiveIds=new Set(['Light:6014','Dark:6485']);
const origR3CombatBase={setup:seSetupObjective,play:ccCardPlayAllowed,remove:PremiereUnits.remove,battle:canInitiateBattleFor,drain:forceDrainEffects,cancel:PremiereGame.cancelResponse,reductions:forceLossReductionOptions};
const origR3Objective=side=>{const o=seObjective(side);return o&&!o.outOfPlay&&origR3ObjectiveIds.has(o.card.id)?o:null;};
function origR3IsJedi(c,side){return c?.type==='Character'&&(cardAbility(c)>=6||c.extraText?.some(t=>/Jedi Knight|Jedi Master/i.test(t)))&&origOwner(c)===side;}
const origR3Cards=c=>c.originalCombatCards??=[];
function origR3CombatEligible(c){const e=origEntry(c);return e&&!e.unavailable&&PremiereUnits.active(c)&&origR3IsJedi(c,e.side);}
function origR3CombatSources(c){const list=[c];if(ccPersona(c,'Qui-Gon')){const e=origEntry(c);if(e)for(const o of origAt(e.side,e.slot,'Light:1805'))if(origSame(e,o))list.push(o.card);}return list;}
function origR3CombatDestiny(side,c,count,done,settings={}){
 const draws=[],purpose=settings.purpose??'origLightsaberCombat',bonus=settings.bonus??0;let attempted=0;
 const next=()=>{
  if(attempted++>=count){done(draws);return;}
  const choices=[{args:['draw'],label:'Destiny ziehen'}],epic=origEffects(side==='Light'?'Light:1312':'Dark:686',side)[0];
  if(epic&&PremiereGame.reserveCards(origOwn(side).deck).length)for(const source of settings.duel?[c]:origR3CombatSources(c))for(const card of origR3Cards(source))choices.push({args:[source.instanceId,card.instanceId],source,card,label:'Combat Card verwenden: '+card.name});
  const draw=(penalty=0)=>drawDestinySeries(side,purpose,1,bonus-penalty,d=>{draws.push(...d);next();});
  if(choices.length===1){draw();return;}
  origChoose(side,c,'R3CombatDestiny',choices,choice=>{
   if(!choice.card){draw();return;}
   const card=choice.card,frame={kind:'originalCombatCard',side,combatCard:card,combatant:c,combatSource:choice.source,immuneSense:true};
   origRecord(c,'Combat Card aufgedeckt: '+card.name+'.');
   withShipWeaponResponse(frame,response=>{
    const list=origR3Cards(choice.source),at=list.indexOf(card);if(at<0){draw();return;}
    list.splice(at,1);origOwn(origOwner(card)).used.push(card);
    if((response??frame).cancelled){draw((response??frame).destinyPenalty??0);return;}
    // Substituted destiny receives no ordinary draw modifier or just-drawn action.
    draws.push({card,value:PremiereBattle.printedDestiny(card),originalCombatCard:true,substituted:true});next();
   });
  });
 };next();
}
function origR3DuelDestiny(side,c,count,bonus,purpose,done){return origEnabled()?origR3CombatDestiny(side,c,count,done,{bonus,purpose,duel:true}):drawDestinySeries(side,purpose,count,bonus,done);}
function origR3CombatTotal(c,draws){if(!draws.length)return 0;let total=PremiereBattle.total(draws);if(total===null)return null;for(const w of c.weapons??[])if(origLive(w)&&(w.id==='Light:1986'||w.id==='Dark:1656'&&ccPersona(c,'Maul'))&&PremiereUnits.canUseWeapon(state,c,w)){total++;PremiereUnits.recordWeaponUse(state,c,w);}return total;}
function origR3CombatPlayerDraw(frame,side,c,done){const clinging=frame.clingingSide===side;origR3CombatDestiny(side,c,clinging?3:2,draws=>{if(!clinging||draws.length<3){done(draws);return;}origChoose(side,c,'R3ClingingUnused',draws.map((draw,index)=>({args:[index],draw,label:'Nicht verwenden: '+draw.card.name+' (Destiny '+draw.value+')'})),choice=>{const unused=choice.draw,kept=draws.filter(d=>d!==unused),own=origOwn(side),at=own.used.indexOf(unused.card);if(at<0||unused.originalCombatCard){done(kept);return;}origChoose(side,c,'R3ClingingDestination',[{args:['hand'],label:unused.card.name+' auf die Hand'},{args:['deck'],label:unused.card.name+' oben auf Reserve'}],destination=>{const i=own.used.indexOf(unused.card);if(i>=0)own[destination.args[0]].push(own.used.splice(i,1)[0]);done(kept);});});});}
function origR3LightsaberCombat(side,source,target,objective){
 if(state.originalLightsaberCombat||!origR3CombatEligible(source)||!origR3CombatEligible(target)||!origSame(origEntry(source),origEntry(target)))return false;
 const frame={kind:'originalLightsaberCombat',side,source,target,site:origEntry(source).slot,objective,draws:{},totals:{}};state.originalLightsaberCombat=frame;
 const begin={kind:'originalLightsaberCombatBegin',side,source,target,site:frame.site,combat:frame};withShipWeaponResponse(begin,answer=>{if((answer??begin).cancelled){state.originalLightsaberCombat=null;return;}origR3CombatPlayerDraw(frame,side,source,draws=>{frame.draws[side]=draws;const enemy=PremiereGame.otherSide(side);origR3CombatPlayerDraw(frame,enemy,target,other=>{frame.draws[enemy]=other;frame.totals[side]=origR3CombatTotal(source,draws);frame.totals[enemy]=origR3CombatTotal(target,other);const a=frame.totals[side],b=frame.totals[enemy];if(a===null||b===null||a===b){state.originalLightsaberCombat=null;return;}const loser=a<b?side:enemy,winner=PremiereGame.otherSide(loser),winning=a>b?source:target,losing=a<b?source:target,difference=Math.abs(a-b),amount=2+(['Light:1983','Dark:1580'].includes(winning.id)&&origLive(winning)?2:0);frame.winner=winning;frame.loser=losing;frame.difference=difference;
 const finish=()=>{if(difference>=5){const e=origEntry(losing);if(e)loseTableCard(e.side,e.slot,losing);}state.originalLastLightsaberCombat={winnerId:winning.instanceId,loserId:losing.instanceId,site:frame.site,turn:state.game.timing.turn};origRecord(objective,'Lightsaber Combat: '+winning.name+' gewinnt; Differenz '+difference+'.');state.originalLightsaberCombat=null;queueRuleResponse({kind:'originalLightsaberCombatEnd',side,winner:winning,loser:losing,site:frame.site,difference});};
 if(!beginForceLoss(loser,amount,{reason:'originalLightsaberCombat',unmodifiable:true,hoth:true,after:finish,...(difference>=5?{from:'deck'}:{})}))finish();
 });});});return true;
}
seSetupObjective=function(side,done){const o=origEnabled()&&origR3Objective(side);if(!o)return origR3CombatBase.setup(side,done);return seSetupSequence(side,o.card,['Theed Palace Generator Core','Theed Palace Generator',side==='Light'?'Inner Strength':'Deep Hatred'],done);};
ccCardPlayAllowed=function(card,side,...args){if(origEnabled()&&origEffects(side==='Light'?'Light:1312':'Dark:686',side).length&&(side==='Light'?['sorry about the mess','clash of sabers']:['sniper','you are beaten']).includes(origTitle(card)))return false;return origR3CombatBase.play(card,side,...args);};
function origR3BeforeUnitRemove(c){if(origGameEnabled()&&c.originalCombatCards?.length)for(const card of c.originalCombatCards.splice(0))origOwn(origOwner(card)).used.push(card);}
PremiereUnits.remove=function(c,process,survive,...args){origR3BeforeUnitRemove(c);return origR3CombatBase.remove(c,process,unit=>{survive(unit);if(!origEntry(unit))origR3BeforeUnitRemove(unit);},...args);};
origProviders.push(side=>{const out=[];if(state.originalLightsaberCombat||battleSession)return out;
 if(state.activeSide===side&&state.phase===2)for(const card of origOwn(side).hand)if(origR3EpicIds.has(card.id)&&withinDeploymentLimit(card,side))out.push(origOption(card,'r3Epic',[],'Epic Event auslegen',()=>{const pile=origOwn(side).hand,at=pile.indexOf(card);if(at<0)return false;pile.splice(at,1);(state.tableEffects??=[]).push({card,target:side});return true;}));
 if(state.phase===2)for(const epic of origEffects(side==='Light'?'Light:1312':'Dark:686',side))if(!origUsed(epic.card,'r3CombatPlacement','phase'))for(const e of origUnits().filter(e=>e.side===side&&origR3CombatEligible(e.card)&&origR3Cards(e.card).length<2))for(const card of origOwn(side).hand)out.push(origOption(epic.card,'r3CombatCard',[e.card.instanceId,card.instanceId],'Combat Card unter '+e.card.name+' legen',()=>{const hand=origOwn(side).hand,at=hand.indexOf(card);if(at<0||origR3Cards(e.card).length>=2||origUsed(epic.card,'r3CombatPlacement','phase'))return false;origMark(epic.card,'r3CombatPlacement','phase');origR3Cards(e.card).push(hand.splice(at,1)[0]);return true;}));
 const o=origR3Objective(side);if(!o||state.activeSide!==side)return out;
 if(!o.flipped&&state.phase===1&&!origUsed(o.card,'r3Assassinate','phase'))for(const e of origUnits().filter(e=>e.side===side&&origR3CombatEligible(e.card)&&PremiereLocations.present(state,e.card,e.slot)&&origOnPlanet(e.slot,'naboo')&&/theed palace/i.test(state.locations[e.slot]?.name)&&PremiereLocations.conditions(state,e.slot,side).interior))for(const t of origR3AtPhysical(PremiereGame.otherSide(side),e.slot).filter(t=>t.card.type==='Character'&&PremiereLocations.present(state,t.card,e.slot)))out.push(origOption(o.card,'r3Assassinate',[e.card.instanceId,t.card.instanceId],'Gegnerischen Charakter durch Objective verlieren',()=>{origMark(o.card,'r3Assassinate','phase');loseTableCard(t.side,t.slot,t.card);return true;}));
 if(o.flipped&&state.phase===4&&!origUsed(o.card,'r3Combat','phase'))for(const e of origUnits().filter(e=>e.side===side&&origR3CombatEligible(e.card)))for(const t of origR3AtPhysical(PremiereGame.otherSide(side),e.slot).filter(t=>origR3CombatEligible(t.card)&&origSame(e,t)))out.push(origOption(o.card,'r3Combat',[e.card.instanceId,t.card.instanceId],'Lightsaber Combat: '+e.card.name+' gegen '+t.card.name,()=>{origMark(o.card,'r3Combat','phase');return origR3LightsaberCombat(side,e.card,t.card,o.card);}));return out;
});
origContinuousProviders.push(()=>{if(state.originalLightsaberCombat)return;for(const side of PremiereGame.sides){const o=origR3Objective(side);if(!o)continue;const opposing=origUnits().some(e=>e.side!==side&&origR3CombatEligible(e.card)&&PremiereLocations.present(state,e.card,e.slot)&&origOnPlanet(e.slot,'naboo')&&origBattleground(e.slot)&&PremiereLocations.conditions(state,e.slot,side).interior);if(opposing&&!o.flipped)o.flipped=true;else if(!opposing&&o.flipped){o.flipped=false;PremiereGame.retrieveForce(state,side,1);}}});
canInitiateBattleFor=function(side,slot,...args){const o=origEnabled()&&origR3Objective(side);if(o?.flipped&&origR3AtPhysical(side,slot).some(e=>origR3IsJedi(e.card,side)))return false;return origR3CombatBase.battle(side,slot,...args);};
forceDrainEffects=function(side,slot,...args){const p=origR3CombatBase.drain(side,slot,...args);if(!p||!origEnabled())return p;const own=origR3Objective(side),enemy=origR3Objective(PremiereGame.otherSide(side));if((own?.flipped||enemy&&!enemy.flipped)&&origR3AtPhysical(side,slot).some(e=>origR3IsJedi(e.card,side)))return null;return p;};
function origR3ObjectiveDrainProtected(side,slot){const o=origEnabled()&&origR3Objective(side);return !!(o&&!o.flipped&&origOnPlanet(slot,'naboo')&&origR3AtPhysical(side,slot).some(e=>origR3IsJedi(e.card,side)));}
PremiereGame.cancelResponse=function(game,frame,...args){if(game===state.game&&frame?.kind==='drain'&&origR3ObjectiveDrainProtected(frame.side,frame.site))return false;return origR3CombatBase.cancel(game,frame,...args);};
forceLossReductionOptions=function(side,debt,key,...args){return origEnabled()&&debt?.unmodifiable?[]:origR3CombatBase.reductions(side,debt,key,...args);};
const OriginalReflectionsIIICombatImplemented=new Set(['Light:1312','Dark:686','Light:6014','Dark:6485']);
OriginalRules.addImplementation('reflectionsIIICombat',OriginalReflectionsIIICombatImplemented);
