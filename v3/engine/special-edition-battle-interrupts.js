'use strict';
const seBattleInterruptBase={shoot:shootWeapon,fired:afterCharacterFires,poison:poisonStingerOptions,beforeCard:ccBeforeBattleCard,
 weaponDestiny:weaponDestinyModifier,stats:craftStats,power:cardPowerModifier,ability:battleAbilityAt,travel:travelOptions,immunity:battleImmunity};
function seTurnActive(row){return row&&state.game.timing.turn<=row.until;}
function seArmedShips(side,capital=false,tractor=false){return seAll(side).filter(e=>e.card.type==='Starship'&&(!capital||PremiereUnits.capital(e.card))&&craftStats(e.card,e.slot).powered&&
 [...e.card.weapons??[],...(tractor?e.card.attachments??[]:[])].some(w=>seLive(w)&&(w.subType==='Starship'||tractor&&/tractor beam/i.test(w.name))));}
function seShipTargets(entry,enemy){return seAt(enemy,entry.slot).filter(e=>e.card.type==='Starship'&&seSame(e,entry));}
function seTargetTurn(card,source,key,until,value=true){(card.seTurnConditions??=[]).push({key,until,value,source:V3Battle.ref(source)});}
function seCardCondition(card,key){return (card?.seTurnConditions??[]).filter(row=>row.key===key&&seTurnActive(row));}
function seMountInterruptWeapon(side,source,host,weapon,pile,done){
 const list=seOwn(side)[pile],at=list.indexOf(weapon);
 if(at<0||!seEntry(host)||weaponDeployCost(weapon,host)===null||!withinDeploymentLimit(weapon,side)){done();return;}
 list.splice(at,1);(host.weapons??=[]).push(weapon);
 if(pile==='deck')seShuffle(side);
 openDeploymentReaction(side,[weapon]);done();
}
shootWeapon=function(side,shot,done){
 if(!seEnabled())return seBattleInterruptBase.shoot(side,shot,done);
 state.seFiringShot=shot;
 return seBattleInterruptBase.shoot(side,shot,()=>{delete state.seFiringShot;done();});
};
afterCharacterFires=function(side,shooter,site,done){
 if(!seEnabled())return seBattleInterruptBase.fired(side,shooter,site,done);
 const shot=state.seFiringShot;
 withShipWeaponResponse({kind:'justFired',side,shooter,site,shot},done);
};
poisonStingerOptions=function(side,frame){return frame.shooter?.type==='Character'?seBattleInterruptBase.poison(side,frame):[];};
ccInterruptProviders.push(ctx=>{
 const {card,index,side,enemy,own,window,add}=ctx;if(!seEnabled()||card.set!=='7')return;
 const offer=(key,args,label,resolve,extra={})=>add(card,index,'jp:se:'+key,args,label,{jpResolve:resolve,...extra});
 const x=battleSession,site=window?.site??x?.site,space=Number.isInteger(site)&&!isSite(state.locations[site]),members=x?activeBattleUnits(side):[];
 const shot=window?.shot;
 if(window?.kind==='justFired'&&window.side===side&&x&&shot){
  const qualifies=card.id==='Light:718'&&shot.weapon.subType==='Vehicle'||card.id==='Light:2282'&&!/lightsaber/i.test(shot.weapon.name)||
   card.id==='Dark:254'&&shot.weapon.subType==='Character'&&seTrait(shot.host,'trooper')||
   card.id==='Dark:1204'&&shot.weapon.subType==='Starship'&&PremiereUnits.fighter(shot.host)||
   card.id==='Dark:1367'&&shot.weapon.subType==='Character'&&PremiereUnits.bountyHunter(shot.host);
  if(qualifies)offer('firedDestiny',[],'Eine Battle Destiny nach dem Schuss addieren',(_p,done)=>{scheduleBattleDestiny(side,'battle',1);done();},{pile:'Used'});
  if(card.id==='Light:2348'&&Number.isFinite(printedBattleDestiny(shot.weapon)))offer('weaponPower',[],'Waffen-Destiny '+printedBattleDestiny(shot.weapon)+' auf gesamte Power addieren',(_p,done)=>{seBattleModifier(side,'power',printedBattleDestiny(shot.weapon),card);done();},{pile:'Used'});
 }
 if(window?.kind==='justFired'&&x&&shot&&['Light:1931','Dark:2080'].includes(card.id)&&seOwner(shot.target)===enemy&&shot.target.type==='Starship'&&x.hitUnits?.[enemy]?.includes(shot.target))offer('hitShipLost',[shot.target.instanceId],shot.target.name+' sofort in die Lost Pile legen',(_p,done)=>{const entry=seEntry(shot.target);if(entry)loseTableCard(entry.side,entry.slot,entry.card);done();},{pile:'Lost'});
 if(window?.kind==='justFired'&&x&&['Light:948','Dark:2154'].includes(card.id))for(const target of x.zeroForfeit??[])if(target===shot?.target&&seOwner(target)===side&&target.type==='Character')offer('restoreForfeit',[target.instanceId],target.name+' · Forfeit wiederherstellen',(_p,done)=>{x.zeroForfeit=x.zeroForfeit.filter(c=>c!==target);done();},{pile:'Used',seSenseImmune:true});
 if(['Light:1933','Dark:526'].includes(card.id)&&window?.kind==='destiny'&&window.purpose==='battle'&&space&&!window.draw.cancelled)offer('cancelSpaceDestiny',[],'Gerade gezogene Battle Destiny aufheben',(parent,done)=>{parent.draw.cancelled=true;done();},{cost:3,pile:'Lost'});
 if(card.id==='Dark:33'&&window?.kind==='destiny'&&window.purpose==='battle'&&window.side===enemy&&x&&members.some(c=>ccPersona(c,'Lando'))&&activeBattleUnits(enemy).some(c=>ccPersona(c,'Han')))offer('landoCancel',[],'Gegnerische Battle Destiny aufheben',(parent,done)=>{parent.draw.cancelled=true;done();},{pile:'Lost'});
 if(['Light:627','Dark:2743'].includes(card.id)&&window?.kind==='cloudCityBeforeBattleCard'&&window.side===side&&space)for(const ship of members.filter(PremiereUnits.fighter)){
  const maneuver=craftStats(ship,site).maneuver;if(Number.isFinite(maneuver))offer('maneuverDestiny',[ship.instanceId],ship.name+' · Maneuver '+maneuver+' statt Battle-Destiny-Karte',(parent,done)=>{parent.seManeuverDraw={card:ship,value:maneuver,cancelled:false,substituted:true,source:V3Battle.ref(card)};done();},{pile:'Lost'});
 }
 if(window?.kind==='cloudCitySEBeforeDraw'&&window.purpose==='weapon'&&window.side===side&&shot?.target.type==='Starship'&&seOwner(shot.target)===enemy&&
  (card.id==='Light:2349'&&shot.weapon.subType==='Starship'||card.id==='Dark:959'&&(shot.weapon.subType==='Starship'||/tractor beam/i.test(shot.weapon.name)))){
  for(const [pile,amount]of [['Used',2],['Lost',4]])offer('aim',[pile],'Waffen-Destiny +'+amount+' ('+pile+')',(parent,done)=>{(parent.seBeforeRows??=[]).push(V3Battle.row(amount,card,'Einzelne Waffen-Destiny vor dem Ziehen erhöhen'));done();},{pile});
 }
 if(window?.kind==='battle'&&['Light:2024','Dark:1122'].includes(card.id))for(const host of battleCandidates(side,window.site).filter(c=>c.type==='Vehicle'||c.type==='Starship'))for(const pile of ['hand','deck'])for(const weapon of own[pile].filter(c=>c.type==='Weapon'&&['Vehicle','Starship'].includes(c.subType)&&weaponDeployCost(c,host)!==null&&withinDeploymentLimit(c,side)))offer('rapidMount',[host.instanceId,pile,weapon.instanceId],weapon.name+' kostenlos auf '+host.name,(_p,done)=>seMountInterruptWeapon(side,card,host,weapon,pile,done),{pile:'Used'});
 if(!window&&state.activeSide===side&&state.phase===2&&['Dark:254','Dark:1204','Dark:1367'].includes(card.id))for(const entry of seAll(side)){
  const host=entry.card,validHost=card.id==='Dark:254'?host.type==='Character'&&seTrait(host,'trooper'):card.id==='Dark:1367'?PremiereUnits.bountyHunter(host):host.type==='Starship';if(!validHost)continue;
  for(const weapon of own.deck.filter(c=>c.type==='Weapon'&&(card.id==='Dark:1204'?c.subType==='Starship'||/tractor beam/i.test(c.name):c.subType==='Character')&&weaponDeployCost(c,host)!==null&&weaponDeployCost(c,host)<=forceBudget(side)&&withinDeploymentLimit(c,side)))offer('deployWeapon',[host.instanceId,weapon.instanceId],weapon.name+' aus Reserve auf '+host.name,(_p,done)=>{const cost=weaponDeployCost(weapon,host);if(cost!==null&&cost<=forceBudget(side)){spendForce(side,cost);seMountInterruptWeapon(side,card,host,weapon,'deck',done);}else done();},{pile:'Used'});
 }
 if(!window){
  if(['Light:732','Dark:2562','Light:1833','Dark:2567'].includes(card.id)){
   const immobilize=['Light:1833','Dark:2567'].includes(card.id);
   for(const entry of seArmedShips(side,immobilize,card.id==='Dark:2567'))for(const target of seShipTargets(entry,enemy))offer(immobilize?'immobilize':'turnNoImmunity',[entry.card.instanceId,target.card.instanceId],target.card.name+(immobilize?' bis Ende deines nächsten Zuges festsetzen':' verliert Attrition-Immunität bis Zugende'),(_p,done)=>{seTargetTurn(target.card,card,immobilize?'immobile':'noImmunity',state.game.timing.turn+(immobilize?(state.activeSide===side?2:1):0));done();},{cost:immobilize?2:0,pile:'Used'});
  }
  if(x&&!x.damage){
   if(['Light:1931','Dark:2080'].includes(card.id)&&lifeForceRemaining(side)>0)for(const entry of seArmedShips(side).filter(e=>members.includes(e.card)))for(const target of seShipTargets(entry,enemy).filter(e=>activeBattleUnits(enemy).includes(e.card)))offer('zeroShip',[entry.card.instanceId,target.card.instanceId],target.card.name+' · Power 0 für diesen Kampf; 1 Force verlieren',(_p,done)=>{(x.seZeroPower??=[]).push({card:target.card,source:V3Battle.ref(card)});done();},{pile:'Lost',lossCost:1});
   if(['Light:1933','Dark:526'].includes(card.id)&&space&&x.weaponTurn===side)for(const shot of battleWeaponOptions(side))if(shot.weapon.subType==='Starship')offer('insteadFire',shot.args,shot.target.name+' · Power −4 statt '+shot.weapon.name+' zu feuern',(_p,done)=>{markWeaponFired(shot);seTargetTurn(shot.target,card,'power',state.game.timing.turn,-4);done();},{pile:'Used'});
  }
  if(x?.damage&&['Light:948','Dark:2154'].includes(card.id)&&x.damage.debt?.[side]?.damage>0)for(const target of own.hand.filter(c=>['Character','Vehicle','Starship'].includes(c.type)))offer('reduceDamage',[target.instanceId],target.name+' aus Hand verlieren · Battle Damage −5',(_p,done)=>{x.damage.debt[side].damage=Math.max(0,x.damage.debt[side].damage-5);done();},{pile:'Used',seSenseImmune:true,seHandLoss:target});
 }
});
ccBeforeBattleCard=function(side,draw,substitute){
 if(!seEnabled())return seBattleInterruptBase.beforeCard(side,draw,substitute);
 const frame={kind:'cloudCityBeforeBattleCard',side,site:battleSession?.site};
 withShipWeaponResponse(frame,resolved=>{if(resolved?.seManeuverDraw){substitute(resolved.seManeuverDraw);return;}const target=battleSession?.cloudCitySmoke?.[side];if(target){delete battleSession.cloudCitySmoke[side];substitute({card:target,value:cardAbility(target),cancelled:false,cloudCityReplacement:true});}else if(battleSession?.jpDroidDraw?.[side]){const card=battleSession.jpDroidDraw[side];delete battleSession.jpDroidDraw[side];substitute({card,value:printedBattleDestiny(card),cancelled:false,substituted:true});}else draw();});
};
weaponDestinyModifier=function(side,shot,...args){let value=seBattleInterruptBase.weaponDestiny(side,shot,...args);if(seEnabled())for(const row of shot.seAim??[])value+=v3WeaponTerm(row.amount,row.source,'Gezielter Schuss: Bonus je Waffen-Destiny');return value;};
craftStats=function(card,slot,...args){const result=seBattleInterruptBase.stats(card,slot,...args);if(!seEnabled())return result;
 const zero=battleSession?.seZeroPower?.find(row=>row.card===card);if(zero)result.power=V3CombatTrace.fixed('craftPower',result.power,0,zero.source,'Power für diesen Battle auf 0 gesetzt');
 for(const row of seCardCondition(card,'power'))result.power+=combatTerm(row.value,row.source,'Interrupt: Power bis Zugende','craftPower');return result;};
cardPowerModifier=function(card,...args){let value=seBattleInterruptBase.power(card,...args);if(seEnabled())for(const row of state.seFormation??[])if(row.card===card&&row.turn===state.game.timing.turn&&card.type==='Character')value+=combatTerm(row.power,row.source,'Rebel Ambush: Trooper-Power bis Zugende');return value;};
battleAbilityAt=function(card,slot,...args){if(seEnabled()&&(card.type==='Starship'&&seCardCondition(card,'immobile').length||seEntry(card)?.carriers.some(c=>seCardCondition(c,'immobile').length&&c.occupants?.some(o=>o.card===card&&o.role==='pilot'))))return 0;return seBattleInterruptBase.ability(card,slot,...args);};
travelOptions=function(card,...args){return seEnabled()&&seCardCondition(card,'immobile').length?[]:seBattleInterruptBase.travel(card,...args);};
battleImmunity=function(side,card,slot,...args){const value=seBattleInterruptBase.immunity(side,card,slot,...args),row=seEnabled()&&seCardCondition(card,'noImmunity')[0];return row?V3Protection.set(0,row.source,'Direct Assault / Coming In Too Fast: Immunität aufgehoben'):value;};
seProviders.push(side=>battleSession?.damage?.priority===side?ccInterruptOptions(side).filter(o=>o.mode==='cc:jp:se:reduceDamage').map(o=>seOption(o.card,'damageInterrupt',o.choice,o.label,()=>announceHothInterrupt(side,o),{cost:o.cost})):[]);
