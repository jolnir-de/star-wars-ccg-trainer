'use strict';
const seEffectAbilityBase={fired:afterCharacterFires,immediate:fireImmediateWeapon,draws:battleDestinyDrawCount,ability:battleAbilityAt,highest:highestInterruptCharacters,text:PremiereUnits.textSuppressed};
function seOnWeaponHit(side,shot){
 if(!seEnabled()||!['hit','zero','destroy'].includes(shot.effect)||!['Starship','Vehicle'].includes(shot.target.type)||!seEntry(shot.target)||seOwner(shot.target)===side||!(shot.host.type==='Vehicle'||PremiereUnits.fighter(shot.host)))return;
 for(const effect of seActiveEffects('Light:2280',side))(shot.seHitRetrievals??=[]).push({side,source:V3Battle.ref(effect.card)});
}
function seHitRetrievals(shot,done){const rows=shot?.seHitRetrievals?.splice(0)??[];hothRunTasks(rows.map(row=>next=>PremiereGame.retrieveForce(state,row.side,2,()=>next())),done);}
afterCharacterFires=function(side,shooter,site,done){if(!seEnabled())return seEffectAbilityBase.fired(side,shooter,site,done);return seHitRetrievals(state.seFiringShot,()=>seEffectAbilityBase.fired(side,shooter,site,done));};
fireImmediateWeapon=function(side,shot,done){return seEffectAbilityBase.immediate(side,shot,()=>seEnabled()?seHitRetrievals(shot,done):done());};
function seMeditationInBattle(effect,side){return !!battleSession&&isSite(state.locations[battleSession.site])&&effect.meditationTurn<state.game.timing.turn&&activeBattleUnits(side).includes(effect.host);}
function seWeaponTotalRows(side,shot){return seEnabled()?seActiveEffects('Light:1662',side).filter(e=>e.host===shot.host&&seMeditationInBattle(e,side)).map(e=>V3Battle.row(3,e.card,'Meditation: gesamte Waffen-Destiny +3')):[];}
battleDestinyDrawCount=function(side,site,...args){const n=seEffectAbilityBase.draws(side,site,...args);return !seEnabled()||n===null?n:n+seActiveEffects('Light:1662',side).filter(e=>seMeditationInBattle(e,side)).length;};
battleAbilityAt=function(card,...args){if(seEnabled()&&seActiveEffects('Dark:720').some(e=>e.target===card))return 0;return seEffectAbilityBase.ability(card,...args);};
highestInterruptCharacters=function(side){return seEffectAbilityBase.highest(side).filter(e=>!seEnabled()||!seActiveEffects('Dark:720').some(effect=>effect.target===e.card));};
function seMoveHerd(effect){
 const order=boardLocationOrder(),at=order.indexOf(effect.site),candidate=direction=>order[at+direction];let direction=effect.direction??1,to=candidate(direction);
 const valid=slot=>Number.isInteger(slot)&&adjacentSites(slot,effect.site)&&isExteriorPlanetSite(state.locations[slot]);
 if(!valid(to)){direction=-direction;to=candidate(direction);}effect.direction=direction;if(!valid(to))return;
 const old=effect.site,list=state.locationEffects[old];list.splice(list.indexOf(effect),1);effect.site=to;(state.locationEffects[to]??=[]).push(effect);seRecord(effect.card,'Bantha Herd bewegt sich nach '+state.locations[to].name+'.');
}
function seTryMechanical(effect,done=()=>{}){
 const target=seEntry(effect.target);if(!target||target.slot!==effect.site){done();return;}
 effect.seReached=true;if(state.phase===4)seMark(effect.card,'mechanicalRetry','phase');
 drawDestinySeries(target.side,'seMechanicalFailure',1,0,draws=>{const value=PremiereBattle.total(draws);seRecord(effect.card,'Mechanical Failure: '+target.card.name+' zieht '+(value??'keine Destiny')+'; erforderlich > 2.');if(draws.length&&value>2)hothCancelEffect(dagoOriginalEffect(effect));done();});
}
seProviders.push(side=>{
 const out=[],own=seOwn(side),enemy=PremiereGame.otherSide(side),active=state.activeSide===side;
 for(const effect of seActiveEffects(null,side)){
  const c=effect.card;
  if(c.id==='Dark:194'&&active&&state.phase===1&&!battleSession&&!seUsed(c,'herdMove','phase'))out.push(sePayAction(c,'herdMove',[],'Bantha-Herde zum nächsten Außenstandort bewegen',0,()=>{seMoveHerd(dagoOriginalEffect(effect));return true;},{scope:'phase'}));
  if(c.id==='Dark:194'&&battleSession&&!battleSession.damage&&battleSession.site===effect.site&&!seUsed(c,'herdDestiny','battle')&&activeBattleUnits(side).some(unit=>seTrait(unit,'tusken raider')||PremiereUnits.bantha(unit)))out.push(sePayAction(c,'herdDestiny',[],'Eine Battle Destiny durch Bantha Herd addieren',0,()=>{scheduleBattleDestiny(side,'battle',1);return true;},{scope:'battle'}));
  if(c.id==='Light:2280'&&active&&state.phase===2&&!battleSession&&!seUsed(c,'bwingWeapon'))for(const e of seAll(side).filter(e=>e.card.type==='Starship'&&/\bB-wing/i.test(e.card.subType)))for(const o of jpDeployOptions(side,c,'deck',card=>card.type==='Weapon'&&card.subType==='Starship',{host:e.card}))out.push({...o,resolve:s=>{const result=o.resolve(s);if(result)seMark(c,'bwingWeapon');return result;}});
  if(c.id==='Dark:1348'&&active&&state.phase===1&&!battleSession&&!seUsed(c,'influence')&&forceBudget(side)>=3){const host=seEntry(effect.host);if(host)for(const target of seAt(enemy,host.slot).filter(e=>e.card.type==='Character'&&seSame(e,host)&&(seTrait(e.card,'smuggler')||cardAbility(e.card)===1)))out.push(sePayAction(c,'influence',[target.card.instanceId],target.card.name+' · Gegner zahlt 5 Force oder nimmt Charakter auf Hand',3,()=>{
   seChoose(enemy,c,'JabbaInfluence',[{args:['return'],label:target.card.name+' auf die Hand zurücknehmen'},...(forceBudget(enemy)>=5?[{args:['pay'],label:'5 Force verwenden und Charakter behalten'}]:[])],choice=>{if(choice.args[0]==='pay')spendForce(enemy,5);else seLoseFromTable(target.card,'hand');});return true;
  }));}
  if(['Light:1775','Dark:281'].includes(c.id)&&battleSession){
   const members=PremiereGame.sides.flatMap(s=>activeBattleUnits(s));
   for(const copy of own.hand.filter(card=>card.uniquenessLimit===1&&members.some(member=>seTitle(member)===seTitle(card)))){
    const value=Number.isFinite(copy.forfeit)?copy.forfeit:cardForfeitValueAt(copy,side,battleSession.site);if(!(value>0)||battleSession.damage&&battleSession.damage.debt[side].attrition<=0)continue;
    out.push(seOption(c,'nickOfTime',[copy.instanceId],copy.name+' aus Hand entfernen · Attrition gegen dich −'+value,()=>{const at=own.hand.indexOf(copy);if(at<0)return false;own.hand.splice(at,1);(state.outOfPlay??=[]).push(copy);if(battleSession.damage)battleSession.damage.debt[side].attrition=Math.max(0,battleSession.damage.debt[side].attrition-value);else seBattleModifier(side,'incomingReduction',value,c);return true;}));
   }
  }
 }
 if(state.phase===4)for(const effect of seActiveEffects('Light:1661').filter(e=>seEntry(e.target)?.side===side&&seEntry(e.target)?.slot===e.site&&!seUsed(e.card,'mechanicalRetry','phase')))out.push(sePayAction(effect.card,'mechanicalRetry',[],'Mechanical Failure: erneut Destiny ziehen (> 2 hebt Effect auf)',0,()=>{seTryMechanical(dagoOriginalEffect(effect));return true;},{scope:'phase'}));
 return out;
});
seTiming.push(event=>{
 const tasks=[],side=state.activeSide;
 if(event==='battle:start'&&battleSession)for(const owner of PremiereGame.sides)for(const card of activeBattleUnits(owner))card.seBattleParticipationTurn=state.game.timing.turn;
 if(event==='phase:start'&&state.phase===1)for(const e of seActiveEffects('Dark:720',side))tasks.push(done=>dagoLoss(PremiereGame.otherSide(side),1,e.card.name,done));
 if(event==='phase:end'&&state.phase===1)for(const e of seActiveEffects('Dark:194',side).filter(e=>!seUsed(e.card,'herdMove','phase')))tasks.push(done=>{seMark(e.card,'herdMove','phase');seMoveHerd(dagoOriginalEffect(e));done();});
 if(event==='phase:end'&&state.phase===4)for(const e of seActiveEffects('Light:1661').filter(e=>seEntry(e.target)?.slot===e.site&&!seUsed(e.card,'mechanicalRetry','phase')))tasks.push(done=>seTryMechanical(dagoOriginalEffect(e),done));
 if(event==='battle:start'&&battleSession)for(const e of seActiveEffects('Light:1662'))if(activeBattleUnits(seOwner(e.card)).includes(e.host)){e.host.seBattleParticipationTurn=state.game.timing.turn;if(e.meditationTurn===state.game.timing.turn)tasks.push(done=>{hothCancelEffect(dagoOriginalEffect(e));done();});else dagoOriginalEffect(e).seMeditationBattle=ccBattleKey();}
 if(event==='battle:end')for(const e of seActiveEffects('Light:1662').filter(e=>e.seMeditationBattle))tasks.push(done=>{hothCancelEffect(dagoOriginalEffect(e));done();});
 return tasks;
});
seContinuousProviders.push(()=>{
 for(const e of seActiveEffects('Light:1662').filter(e=>e.meditationTurn===state.game.timing.turn&&e.host?.seBattleParticipationTurn===state.game.timing.turn))hothCancelEffect(dagoOriginalEffect(e));
 for(const e of seActiveEffects().filter(e=>['Light:1661','Dark:720'].includes(e.card.id)&&e.target&&!seEntry(e.target)))hothCancelEffect(dagoOriginalEffect(e));
 for(const e of seActiveEffects('Dark:720').filter(e=>seEntry(e.target)?.slot===e.site))hothCancelEffect(dagoOriginalEffect(e));
 for(const e of seActiveEffects('Light:1661').filter(e=>seEntry(e.target)?.slot===e.site&&!e.seReached&&!e.seMechanicalQueued)){
  const effect=dagoOriginalEffect(e);effect.seMechanicalQueued=true;(state.hothDeferred??=[]).push(()=>{delete effect.seMechanicalQueued;seTryMechanical(effect);});
 }
 const bargain=seActiveEffects('Dark:1783')[0];if(bargain&&!seAll().some(e=>sePalace(e.slot)&&PremiereUnits.hasSubtype(e.card,"Imperial")))for(const e of seTable().filter(e=>seName(e.card,'Revolution')))hothCancelEffect(dagoOriginalEffect(e));
 const uh=seActiveEffects('Light:2663')[0];if(uh&&!seAll().some(e=>sePalace(e.slot)&&e.card.subType==='Rebel'))for(const e of seTable().filter(e=>seName(e.card,'Expand The Empire')&&sePalace(e.site)))hothCancelEffect(dagoOriginalEffect(e));
});
