'use strict';
const seInterruptSupportBase={skull:jpSkullOptions,stats:craftStats,execute:executeAction};
jpSkullOptions=function(side){return seInterruptSupportBase.skull(side).concat(!seEnabled()?[]:seOwn(side).hand.flatMap((card,index)=>card.id==='Dark:2485'?seOwn(side).lost.filter(jpSkullTarget).map((target,i)=>({card,index,target,cost:0,mode:'cc:jp:skullPower',choice:[index,'cc:jp:skullPower',seOwn(side).lost.indexOf(target)],label:card.name+' · '+target.name+' aus dem Spiel nehmen',rule:{pile:'Used'}})):[]));};
ccInterruptProviders.push(({card,index,side,enemy,own,window,add})=>{
 if(!seEnabled())return;
 const offer=(key,args,label,resolve,extra={})=>add(card,index,'jp:se:'+key,args,label,{jpResolve:resolve,...extra});
 if(card.id==='Dark:959'&&window?.kind==='cloudCitySEBeforeDraw'&&window.purpose==='tractorBeam'&&window.side===side)for(const [pile,amount]of [['Used',2],['Lost',4]])offer('tractorAim',[pile],'Traktorstrahl-Destiny +'+amount+' ('+pile+')',(parent,done)=>{(parent.seBeforeRows??=[]).push(V3Battle.row(amount,card,'Einzelne Traktorstrahl-Destiny vor dem Ziehen erhöhen'));done();},{pile});
 if(card.id!=='Dark:1295'||window||!battleSession||battleSession.damage||battleSession.segment!=='weapons'||battleSession.weaponTurn!==side)return;
 const site=battleSession.site,targets=activeBattleUnits(enemy).filter(c=>c.type==='Starship'&&PremiereLocations.present(state,c,site)&&!/mon calamari star cruiser/i.test(c.subType??''));
 for(const holder of activeBattleUnits(side).filter(c=>seLocationStarDestroyer(c)))for(const beam of (holder.attachments??[]).filter(c=>seLive(c)&&activeCardRules(c,'tractorDevice').length))for(const target of targets)offer('inRange',[holder.instanceId,beam.instanceId,target.instanceId],beam.name+' kostenlos gegen '+target.name,(_parent,done)=>{
  withShipWeaponResponse({kind:'cloudCitySETractorTarget',side,card:beam,holder,target,site,bay:site},resolved=>{
   const frame=resolved??{side,card:beam,holder,target,site,bay:site};
   if(frame.cancelled){done();return;}
   frame.hothDestinyBonus=(target.uniquenessLimit===1?2:0)+(frame.seAim??[]).reduce((n,r)=>n+r.value,0);
   settleTractorBeam(frame,captured=>{if(!captured&&seEntry(target)){seTargetTurn(target,card,'power',state.game.timing.turn,-3);seTargetTurn(target,card,'maneuver',state.game.timing.turn,-3);seRecord(card,target.name+' nicht eingefangen: Power und Maneuver bis Zugende −3.');}done();});
  });
 },{pile:'Used'});
});
craftStats=function(card,slot,...args){const stats=seInterruptSupportBase.stats(card,slot,...args);if(seEnabled()&&Number.isFinite(stats.maneuver))for(const row of seCardCondition(card,'maneuver'))stats.maneuver+=V3CombatTrace.term('maneuver',row.value,row.source,'In Range: Maneuver −3 bis Zugende');if(seEnabled()&&Number.isFinite(stats.maneuver))stats.maneuver=Math.max(0,stats.maneuver);return stats;};
executeAction=function(action){
 const o=seObjective(action.side),hunt=seEnabled()&&o?.card.id===seObjectiveIds.hunt&&!o.outOfPlay,duel=hunt&&action.kind==='duel'?duelOptions(action.side).find(x=>x.args.length===action.args.length&&x.args.every((v,i)=>v===action.args[i])):null;
 const result=seInterruptSupportBase.execute(action);
 if(result&&hunt&&(seName(action.card,'Scanning Crew')||duel&&!duel.epic))seObjectiveOut(action.side,duel?'Nicht-Epic-Duell begonnen':'Scanning Crew gespielt');return result;
};
seContinuousProviders.push(()=>{
 for(const side of PremiereGame.sides){const o=seObjective(side);if(!seBack(side,seObjectiveIds.hidden))continue;
  for(const probe of (o.probes??[]).slice())if(state.locations[probe.site]?.blownAway){seOwn(probe.card.owner??probe.side).lost.push(probe.card);o.probes.splice(o.probes.indexOf(probe),1);seRecord(o.card,'Sondenkarte am zerstörten System geht verloren.');}
  if(state.locations.some(c=>c?.blownAway&&locationTitle(c)===o.secretPlanet)){seObjectiveOut(side,'Basissystem zerstört und dadurch sondiert');for(const probe of o.probes??[])seOwn(probe.card.owner??probe.side).used.push(probe.card);o.probes=[];}
 }
});

function seBeforeDestinyCard(side,kind,draw){const shot=kind==='weapon'?state.seFiringShot:null,tractor=kind==='tractorBeam'?state.seTractorFrame:null,target=shot?.target??tractor?.target;if(!seEnabled()||!target||target.type!=='Starship'||seOwner(target)===side){draw();return;}const frame={kind:'cloudCitySEBeforeDraw',purpose:kind,side,shot,target,card:shot?.weapon??tractor.card,site:shot?.targetSlot??tractor?.site};withShipWeaponResponse(frame,resolved=>draw(resolved?.seBeforeRows??[]));}
const seTractorBefore=settleTractorBeam,seImmediateBefore=fireImmediateWeapon;
settleTractorBeam=function(frame,done=()=>{}){if(!seEnabled())return seTractorBefore(frame,done);const prior=state.seTractorFrame;state.seTractorFrame=frame;return seTractorBefore(frame,captured=>{state.seTractorFrame=prior;done(captured);});};
fireImmediateWeapon=function(side,shot,done){if(!seEnabled())return seImmediateBefore(side,shot,done);const prior=state.seFiringShot;state.seFiringShot=shot;return seImmediateBefore(side,shot,()=>{state.seFiringShot=prior;done();});};

function seOnForfeitReduced(card){if(seEnabled()&&card.type==='Character')queueRuleResponse({kind:'cloudCitySEForfeitZero',side:card.owner??card.side,target:card,site:seEntry(card)?.slot});}
ccInterruptProviders.push(({card,index,side,window,add})=>{if(!seEnabled()||!['Light:948','Dark:2154'].includes(card.id)||window?.kind!=='cloudCitySEForfeitZero'||window.side!==side||!seEntry(window.target))return;add(card,index,'jp:se:restoreOtherForfeit',[window.target.instanceId],window.target.name+' · Forfeit wiederherstellen',{pile:'Used',seSenseImmune:true,jpResolve(parent,done){const target=parent.target;if(battleSession)battleSession.zeroForfeit=(battleSession.zeroForfeit??[]).filter(c=>c!==target);delete target.seCharmed;delete target.dagobahForfeitZeroTurn;delete target.v3ForfeitZeroSource;done();}});});

const seRescueLifecycleBase={lost:loseOwnedCard,moved:hothMoved,persona:jpPersonaReplace,capture:captureCharacter};
loseOwnedCard=function(card,side,source='table',...args){const result=seRescueLifecycleBase.lost(card,side,source,...args);const owner=card.owner??card.side??side;if(seEnabled()&&source==='table'&&card.type==='Character'&&ccPersona(card,'Leia')&&seFront(owner,seObjectiveIds.rescue)){const o=seObjective(owner);o.deathStarPlansProhibited=true;seObjectiveOut(owner,'Leia vom Tisch verloren');}return result;};
hothMoved=function(side,card,from,to,...args){const result=seRescueLifecycleBase.moved(side,card,from,to,...args);if(seEnabled()&&card.type==='Character'&&ccPersona(card,'Leia')&&!card.captured&&seFront(side,seObjectiveIds.rescue)&&seSetupMatch(state.locations[to],'Yavin 4: War Room'))seObjectiveChange(side,true,'Leia zum Yavin-4-War-Room bewegt');return result;};
jpPersonaReplace=function(side,card,entry){const old=entry.card,result=seRescueLifecycleBase.persona(side,card,entry);if(result&&seEnabled()&&ccPersona(card,'Leia')){const o=seObjective(side);if(o?.card.id===seObjectiveIds.rescue&&o.leiaInstanceId===old.instanceId)o.leiaInstanceId=card.instanceId;}return result;};
captureCharacter=function(card,slot){const result=seRescueLifecycleBase.capture(card,slot),owner=card.owner??card.side;if(result&&seEnabled()&&ccPersona(card,'Leia')&&seBack(owner,seObjectiveIds.rescue))seObjectiveChange(owner,false,'Leia gefangen genommen');return result;};

function sePayInterruptCardCost(side,option){if(!seEnabled()||!option.seHandLoss)return true;const own=seOwn(side),at=own.hand.indexOf(option.seHandLoss);if(at<0||option.seHandLoss===option.card)return false;const cost=own.hand.splice(at,1)[0];loseOwnedCard(cost,side,'hand');seRecord(option.card,cost.name+' als Kosten aus der Hand verloren.');return true;}

const seLocationLossBase=loseOwnedCard;
loseOwnedCard=function(card,...args){if(seEnabled()&&SpecialEditionRules.generic(card)&&card.sePrintedName){card.name=card.sePrintedName;delete card.sePrintedName;delete card.sePlanet;}return seLocationLossBase(card,...args);};

const seBattleTheftBase=takeStolenTableCard;
takeStolenTableCard=function(side,actor,target){const battle=battleSession,result=seBattleTheftBase(side,actor,target);if(result&&seEnabled()&&battle?.segmented&&battle.site===target.slot&&target.card.type==='Starship')(battle.excludedUnits??=new Set()).add(target.card);return result;};
