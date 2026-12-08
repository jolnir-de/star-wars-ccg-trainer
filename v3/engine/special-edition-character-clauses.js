'use strict';
const seCharacterClauseBase={weaponDeploy:weaponDeployCost,device:devicePlacementOptions,weaponUse:PremiereUnits.canUseWeapon,transport:transportOptions,travel:travelOptions,craftCost:craftDeployCost,planner:rebelPlannerPower,alter:alterTarget,mission:locationEffectOptions,finish:finishPileInterrupt,draw:drawDestinySeries,actions:hothActionOptions};
function seCrewCostForHost(card,host,side,cost){
 if(!seEnabled()||!host||cost===null||!seLive(card))return cost;
 const independent=host.type==='Starship'&&host.characteristics?.includes('Independent (starship)')&&seOwner(host)===side;
 if(card.id==='Dark:1015'&&independent)return costSet(0,card,'Gela Yeens deployt kostenlos auf eigenes Independent-Schiff');
 if(card.id==='Dark:1876'&&independent||card.id==='Light:1540'&&PremiereUnits.fighter(host)&&host.uniquenessLimit===1&&host.characteristics?.includes('Rebel (starship)')&&seOwner(host)===side)return costFloor(cost+costTerm(-1,card,'Piloten-Discount auf passendem eigenen Schiff'));
 return cost;
}
transportOptions=function(side){return seCharacterClauseBase.transport(side).map(o=>{
 if(!seEnabled()||o.args[0]!=='deployAboard')return o;const cost=seCrewCostForHost(o.card,o.carrier,side,o.cost);
 return cost===o.cost?o:{...V3CostTrace.change(o,cost,o.card,'Charakter-Discount an Bord'),label:o.label.replace(/\(\d+ Force\)/,'('+cost+' Force)')};
});};
craftDeployCost=function(card,loc,side,...args){let cost=seCharacterClauseBase.craftCost(card,loc,side,...args);if(cost===null||!seEnabled())return cost;const slot=state.locations.indexOf(loc);
 if(PremiereUnits.fighter(card)&&PremiereLocations.conditions(state,slot,side).dockingBay)for(const e of seAll(side,'Light:947').filter(e=>e.slot===slot))cost+=costTerm(-2,e.card,'Firin Morett: Starfighter am selben Docking Bay deploy −2');
 if(card.type==='Vehicle')for(const e of seAll(side,'Light:145').filter(e=>e.slot===slot).slice(0,1))cost+=costTerm(-1,e.card,'ASP-707: Vehicle am selben Ort deploy −1');return costFloor(cost);
};
weaponDeployCost=function(weapon,host,...args){if(seEnabled()&&host?.id==='Dark:1772'&&seLive(host))return null;if(seEnabled()&&host?.id==='Light:2822'&&seLive(host)&&seName(weapon,'Bowcaster'))return costTerm(1,host,'Wookiee: Bowcaster-X = 1');return seCharacterClauseBase.weaponDeploy(weapon,host,...args);};
PremiereUnits.canUseWeapon=function(position,host,...args){return !(seEnabled()&&host?.id==='Dark:1772'&&seLive(host))&&seCharacterClauseBase.weaponUse(position,host,...args);};
devicePlacementOptions=function(side,card,...args){return seCharacterClauseBase.device(side,card,...args).filter(o=>!seEnabled()||o.host?.id!=='Dark:1772'||!seLive(o.host)).map(o=>{
 if(!seEnabled())return o;const sources=seAll(side,'Light:145').filter(e=>e.slot===o.slot).slice(0,1),cost=costFloor(o.cost-sources.length);return cost===o.cost?o:{...o,cost,costRows:[...o.costRows??[],...sources.map(e=>V3CostTrace.row(-1,e.card,'ASP-707: Device am selben Ort deploy −1',o.slot))]};
});};
travelOptions=function(card,side,from,to,...args){const moves=seCharacterClauseBase.travel(card,side,from,to,...args);if(!seEnabled())return moves;
 const source=seAll(side).find(e=>['Light:1432','Dark:320'].includes(e.card.id)&&[from,to].includes(e.slot)&&isSite(state.locations[e.slot]));
 return source?moves.map(m=>m.kind==='Docking-Bay-Transit'?V3CostTrace.change(m,0,source.card,'Ketwol / Brangus Glee: eigener Docking-Bay-Transit kostenlos'):m):moves;
};
function seLandspeedSurcharge(card){return seEnabled()&&card?.id==='Dark:1344'&&seLive(card)?1:0;}
function seFeynPlanner(){return seTable().find(e=>seName(e.card,'Rebel Planners')&&seLive(e.card)&&seAll(seOwner(e.card),'Light:474').some(c=>c.slot===e.site&&PremiereLocations.present(state,c.card,e.site)));}
rebelPlannerPower=function(side,slot){const effect=seEnabled()&&side==='Light'&&seFeynPlanner(),loc=state.locations[slot];if(!effect||!isSystem(loc))return seCharacterClauseBase.planner(side,slot);
 const ships=sePresent(side,slot).filter(c=>c.type==='Starship'&&PremiereUnits.active(c)).length,dodonna=seAll(side).find(e=>activeCardRules(e.card,'plannerSupport').length),value=dodonna?dodonna.slot===effect.site?ships*2:ships+1:ships;return combatTerm(value,effect.card,'Colonel Feyn Gospic: Rebel Planners gilt für dieses System separat','teamPower',effect.site);
};
alterTarget=function(card,...args){return !(seEnabled()&&seFeynPlanner()?.card===card)&&seCharacterClauseBase.alter(card,...args);};
locationEffectOptions=function(side,index){return seCharacterClauseBase.mission(side,index).map(o=>seEnabled()&&seName(o.card,'Kessel Run')&&o.target?.id==='Light:2018'&&seLive(o.target)&&seName(state.locations[o.origin],'Ralltiir')?{...o,distance:o.distance*2,label:o.label+' · Ralltiir Freighter Captain: X verdoppelt'}:o);};
function seInterruptBecomesUsed(frame){
 if(!seEnabled()||frame.cancelled)return false;const name=seTitle(frame.card),site=battleSession?.site;
 if(name==='wookiee strangle'&&seAll(null,'Light:2822').length)return true;
 if(!battleSession)return false;
 if(["warrior's courage",'blast the door, kid!'].includes(name)&&seAll(null,'Light:2850').some(e=>e.slot===site))return true;
 const id=name==='trooper charge'?'Dark:2235':name==='precise attack'?'Dark:2237':null;
 return !!id&&seAll(null,id).some(e=>isSite(state.locations[e.slot])&&isSite(state.locations[site])&&sitePlanet(state.locations[e.slot])===sitePlanet(state.locations[site]));
}
finishPileInterrupt=function(frame){if(seInterruptBecomesUsed(frame)&&!frame.seScrambledLost)frame={...frame,rule:{...frame.rule,pile:'Used'}};return seCharacterClauseBase.finish(frame);};
drawDestinySeries=function(side,kind,count,modifier,done,rows=[]){
 if(seEnabled()&&kind==='battle'&&battleSession&&isSite(state.locations[battleSession.site])&&sitePlanet(state.locations[battleSession.site])==='tatooine'&&sePresent(side,battleSession.site).some(c=>seTrait(c,'tusken raider'))){
  for(const e of seAll(side,'Dark:2681').filter(e=>isSite(state.locations[e.slot])&&(seSetupMatch(state.locations[e.slot],'Tusken Canyon')||seSetupMatch(state.locations[e.slot],'Jundland Wastes')||sitePlanet(state.locations[e.slot])==='tatooine'&&seAt(side,e.slot).some(c=>ccPersona(c.card,"URoRRuR'R'R"))))){modifier+=2;rows=[...rows,V3Battle.row(2,e.card,'Ur’Ru’r: Tusken Raider an Tatooine-Battle-Site')];}
 }
 return seCharacterClauseBase.draw(side,kind,count,modifier,done,rows);
};
function seLobotProtects(){return seAll('Dark','Dark:1561').some(e=>seCity(e.slot)&&PremiereLocations.present(state,e.card,e.slot)&&sePresent('Dark',e.slot).some(c=>ccPersona(c,'Lando')));}
function seConvertLobot(card,entry){
 const old=entry.card,side='Light',own=seOwn(side);if(!own.hand.includes(card)||!detachTableCard('Dark',entry.slot,old))return false;
 own.hand.splice(own.hand.indexOf(card),1);const original=seCatalog.find(c=>c.id===old.id),excluded=new Set(['instanceId','owner','controller','side','weapons','attachments']);
 for(const key of Object.keys(old))if(!excluded.has(key)&&!Object.hasOwn(original??{},key))card[key]=old[key];
 for(const key of ['weapons','attachments']){card[key]=[];for(const item of old[key]??[])if(jpReplacementAttachmentAllowed(item,card))card[key].push(item);else loseOwnedCard(item,item.owner??item.side);old[key]=[];}
 jpReplaceReferences(old,card);own.board[entry.slot].push(card);seOwn('Dark').lost.push(old);seResetLeavingUnit(old);seRecord(card,card.name+' wird auf die Light Side konvertiert; kein Deploy und kein Gerade-verloren-Ereignis.');return true;
}
seProviders.push(side=>side!=='Light'||state.activeSide!==side||state.phase!==2||battleSession||seLobotProtects()||seAll(side).some(e=>ccPersona(e.card,'Lobot'))?[]:seAll('Dark','Dark:1561').filter(e=>isSite(state.locations[e.slot])&&PremiereLocations.present(state,e.card,e.slot)).flatMap(e=>seOwn(side).hand.filter(c=>c.type==='Character'&&ccPersona(c,'Lobot')).map(c=>seOption(c,'convertLobot',[c.instanceId,e.card.instanceId],'Gegnerischen Lobot konvertieren (kostenfrei)',()=>seConvertLobot(c,e),{site:e.slot,seValue:4}))));
hothActionOptions=function(side){return seCharacterClauseBase.actions(side).filter(o=>!seEnabled()||o.mode!=='cc:convertLando');};

const seTorentDrainBase=forceDrainEffects;
forceDrainEffects=function(side,slot,...args){const plan=seTorentDrainBase(side,slot,...args);if(!plan||!seEnabled()||!seBattleground(slot))return plan;const orbit=seDeathStarOrbit(),sources=Number.isInteger(orbit)&&slot!==orbit&&sePlanet(state.locations[slot],locationTitle(state.locations[orbit]))?seAll(side,'Dark:2239').filter(e=>seOnPlanet(e.slot,'death star')):[];return V3DrainTrace.modify(plan,sources.map(e=>V3DrainTrace.term('modifier',1,e.card,'Sergeant Torent auf Death Star: Battleground am umkreisten System',e.slot)));};

seProviders.push(side=>side!=='Light'||state.activeSide!==side||state.phase!==2||battleSession||seLobotProtects()||seAll(side).some(e=>ccPersona(e.card,'Lando'))||state.outOfPlay?.some(c=>ccPersona(c,'Lando'))?[]:seAll('Dark','Dark:1465').filter(e=>isSite(state.locations[e.slot])&&PremiereLocations.present(state,e.card,e.slot)).flatMap(e=>seOwn(side).hand.filter(c=>c.type==='Character'&&ccPersona(c,'Lando')).map(c=>seOption(c,'convertLando',[c.instanceId,e.card.instanceId],'Gegnerischen Lando konvertieren (kostenfrei)',()=>seConvertLobot(c,e),{site:e.slot,seValue:4}))));
