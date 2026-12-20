'use strict';
const seObjectiveBase={place:placeLocationCard,drain:forceDrainEffects,plan:drainPlan,loss:beginForceLoss,draw:drawFor,actions:legalActions,cost:crewDeployCost,power:cardPowerModifier,forfeit:cardForfeitValueAt,immunity:battleImmunity,destiny:battleDestinyDrawCount,deploy:openDeploymentReaction,lose:loseOwnedCard,spy:isSpyCharacter};
placeLocationCard=function(side,card,...args){
 const result=seObjectiveBase.place(side,card,...args),o=seObjective(side);
 if(result&&o?.card.id===seObjectiveIds.hidden&&isSystem(card)){const title=locationTitle(card);o.deployedSystems??={};if(!Object.hasOwn(o.deployedSystems,title))o.deployedSystems[title]=seBattleground(state.locations.indexOf(card));}
 return result;
};
function seObjectiveDrainRows(side,slot){
 const enemy=PremiereGame.otherSide(side),o=seObjective(enemy),own=seObjective(side),rows=[];
 const add=(n,source,label)=>rows.push(V3DrainTrace.term('modifier',n,source,label,slot));
 if(o&&!o.outOfPlay&&o.flipped&&[seObjectiveIds.dbo,seObjectiveIds.ralltiir,seObjectiveIds.uprising,seObjectiveIds.occupation].includes(o.card.id))add(-1,o.card,'Objective: gegnerische Force Drains −1');
 if(own&&!own.outOfPlay&&own.flipped){
  if(own.card.id===seObjectiveIds.dbo&&isSystem(state.locations[slot])&&sePresent(side,slot).some(c=>c.type==='Starship'&&/Squadron/i.test(c.subType)))add(1,own.card,'Squadron am System: Force Drain +1');
  if(own.card.id===seObjectiveIds.isb&&isSite(state.locations[slot])&&seBattleground(slot)&&seAll(side).some(e=>e.slot===slot&&seIsbAgent(e.card,side)&&!e.card.undercover))add(1,own.card,'ISB-Agent an Battleground-Site: Force Drain +1');
 }
 if(o&&!o.outOfPlay&&o.flipped&&o.card.id===seObjectiveIds.isb&&state.locations.some((loc,i)=>isSite(loc)&&seBattleground(i)&&(i===slot||sitePlanet(loc)&&sePlanet(state.locations[slot],sitePlanet(loc)))&&seAll(enemy).some(e=>e.slot===i&&seIsbAgent(e.card,enemy)&&!e.card.undercover)))add(-1,o.card,'ISB-Agent am gleichen oder verwandten Ort: Force Drain −1');
 return rows;
}
forceDrainEffects=function(side,slot,...args){
 let plan=seObjectiveBase.drain(side,slot,...args);if(!plan||!seEnabled())return plan;
 if(seFront(side,seObjectiveIds.training)&&sePlanet(state.locations[slot],'dagobah'))return null;
 if(seBack(PremiereGame.otherSide(side),seObjectiveIds.hunt)&&sePresent(side,slot).some(c=>cardAbility(c)>5||/skywalker/i.test(c.name)))return null;
 return V3DrainTrace.modify(plan,seObjectiveDrainRows(side,slot));
};
drainPlan=function(side,slot,...args){
 let plan=seObjectiveBase.plan(side,slot,...args);if(!plan||!seEnabled())return plan;
 const o=seObjective(PremiereGame.otherSide(side));if(seBack(PremiereGame.otherSide(side),seObjectiveIds.rescue)){
  plan=V3DrainTrace.cost(plan,[V3DrainTrace.term('cost',1,o.card,'Rescue The Princess: Force Drain kostet zusätzlich 1 Force',slot)]);
  if(plan.cost>forceBudget(side))return null;
 }return plan;
};
beginForceLoss=function(payer,amount,terms){
 if(seEnabled()&&terms.reason==='drain'){
  const sourceSide=PremiereGame.otherSide(payer),slot=terms.locationIndex;
  if(seFront(sourceSide,seObjectiveIds.hidden)&&!isSite(state.locations[slot])){amount=Math.min(amount,1);seRecord(seObjective(sourceSide).card,'Hidden Base begrenzt den Force-Verlust aus diesem Drain auf 1.');}
 }
 return seObjectiveBase.loss(payer,amount,terms);
};
drawFor=function(side,...args){if(seEnabled()&&seBack(PremiereGame.otherSide(side),seObjectiveIds.hidden)){if(ownForceBudget(side)<1)return false;spendForce(side,1);seRecord(seObjective(PremiereGame.otherSide(side)).card,'Vor dem Nachziehen zahlt '+side+' 1 Force.');if(!seOwn(side).force.length){log('Force Pile nach Zahlung leer: keine Karte gezogen.');return true;}}return seObjectiveBase.draw(side,...args);};
function seObjectiveProhibits(side,card,loc){
 const o=seObjective(side);
 if(o?.deathStarPlansProhibited&&seName(card,'Death Star Plans'))return true;
 if(o&&!o.outOfPlay){
  if(o.card.id===seObjectiveIds.hidden&&o.flipped&&isSystem(card))return true;
  if(o.card.id===seObjectiveIds.carbon&&seName(card,'Dark Deal'))return true;
  if(o.card.id===seObjectiveIds.rescue&&!o.flipped){
   if(seName(card,'Nabrun Leids'))return true;
   if(loc&&sitePlanet(loc)==='death star'&&(isSpyCharacter(card)||['8d8','revolution','death star plans','death star: detention block control room'].includes(seTitle(card))))return true;
  }
 }
 return (seBack(PremiereGame.otherSide(side),seObjectiveIds.training)||seBack(PremiereGame.otherSide(side),seObjectiveIds.hunt))&&(isSense(card)||isAlter(card));
}
legalActions=function(position,side,request){
 let actions=seObjectiveBase.actions(position,side,request);if(!seEnabled())return actions;
 return actions.filter(a=>{
  const loc=state.locations[a.site??a.slot??a.to];if(a.card&&seObjectiveProhibits(side,a.card,loc))return false;
  if(a.kind==='draw'&&seBack(PremiereGame.otherSide(side),seObjectiveIds.hidden)&&ownForceBudget(side)<1)return false;
  if(a.kind==='battle'&&seBack(PremiereGame.otherSide(side),seObjectiveIds.hunt)&&sePresent(side,a.site??a.args[0]).some(c=>cardAbility(c)>5||/skywalker/i.test(c.name)))return false;
  return true;
 });
};
isSpyCharacter=function(card){return seEnabled()&&seIsbAgent(card,seOwner(card))||seObjectiveBase.spy(card);};
crewDeployCost=function(card,side,loc,...args){
 let cost=seObjectiveBase.cost(card,side,loc,...args);if(!seEnabled())return cost;
 for(const owner of PremiereGame.sides){const o=seObjective(owner);if(!o||o.outOfPlay)continue;
  if(o.card.id===seObjectiveIds.dbo&&card.subType==='Imperial'&&sePlanet(loc,'dantooine')||o.card.id===seObjectiveIds.ralltiir&&card.subType==='Rebel'&&sePlanet(loc,'ralltiir'))cost+=costTerm(2,o.card,'Objective: gegnerische Charaktere deploy +2',state.locations.indexOf(loc));
  if(o.card.id===seObjectiveIds.training&&!o.flipped&&owner===side&&ccPersona(card,'Yoda')&&(!(typeof endorEnabled==='function'&&endorEnabled())||state.endorTrainingReserve===side))cost+=costTerm(-2,o.card,'Mind What You Have Learned: Yoda deploy −2',state.locations.indexOf(loc));
 }return costFloor(cost);
};
cardPowerModifier=function(card,side,slot,...args){let power=seObjectiveBase.power(card,side,slot,...args);if(!seEnabled())return power;const o=seObjective(side);
 if(o&&!o.outOfPlay&&o.flipped&&[seObjectiveIds.uprising,seObjectiveIds.occupation].includes(o.card.id)&&SpecialEditionRules.matchingPlanet(card)===o.planet&&sitePlanet(state.locations[slot])===o.planet&&sePresent(PremiereGame.otherSide(side),slot).some(c=>side==='Light'?c.subType==='Imperial'||/AT-AT/i.test(c.subType??''):c.subType==='Rebel'))power+=combatTerm(2,o.card,'Befreiter / kontrollierter Planet: passende Operative Power +2');
 return power;
};
cardForfeitValueAt=function(card,side,slot,...args){let value=seObjectiveBase.forfeit(card,side,slot,...args);const o=seObjective(side);if(seEnabled()&&o&&!o.outOfPlay&&o.flipped&&[seObjectiveIds.uprising,seObjectiveIds.occupation].includes(o.card.id)&&SpecialEditionRules.matchingPlanet(card)===o.planet&&sitePlanet(state.locations[slot])===o.planet)value+=V3Forfeit.add(2,o.card,'Befreiter / kontrollierter Planet: Operative Forfeit +2');return value;};
battleImmunity=function(side,card,slot,...args){let value=seObjectiveBase.immunity(side,card,slot,...args);if(!seEnabled())return value;const enemy=PremiereGame.otherSide(side),o=seObjective(side);
 if(seBack(enemy,seObjectiveIds.rescue)&&(card.subType==='Imperial'||card.type==='Character'&&card.side==='Dark'&&cardAbility(card)>5||card.type==='Starship'&&card.characteristics?.includes('Imperial (starship)')))return V3Protection.set(0,seObjective(enemy).card,'Sometimes I Amaze Even Myself: Immunität aufgehoben');
 if(seBack(side,seObjectiveIds.carbon)&&(card.subType==='Alien'||card.type==='Starship')||seBack(side,seObjectiveIds.dbo)&&card.type==='Starship'&&/Squadron/i.test(card.subType??''))value=V3Protection.max(value,4,o.card,'Objective: Immun gegen Attrition < 4');
 return value;
};
battleDestinyDrawCount=function(side,slot,...args){let count=seObjectiveBase.destiny(side,slot,...args);if(!seEnabled()||count===null)return count;const o=seObjective(side);if(!o||o.outOfPlay||!o.flipped)return count;
 const members=battleCandidates(side,slot);
 if([seObjectiveIds.uprising,seObjectiveIds.occupation].includes(o.card.id)&&sitePlanet(state.locations[slot])===o.planet&&members.some(c=>SpecialEditionRules.matchingPlanet(c)===o.planet))count++;
 if(o.card.id===seObjectiveIds.rescue&&members.some(c=>ccPersona(c,'Leia')))count++;
 if(o.card.id===seObjectiveIds.dbo&&members.some(c=>c.type==='Starship'&&/Squadron/i.test(c.subType??'')))count=Math.max(count,1);
 return count;
};
loseOwnedCard=function(card,fallback,source='table',site,...args){
 const side=card.owner??card.side??fallback,enemy=PremiereGame.otherSide(side);
 if(seEnabled()&&battleSession&&source==='table'&&seBack(enemy,seObjectiveIds.rescue)&&card.uniquenessLimit===1&&['Character','Vehicle','Starship'].includes(card.type)){(state.outOfPlay??=[]).push(card);V3Battle.loss(card,side,'outOfPlay',site);return;}
 return seObjectiveBase.lose(card,fallback,source,site,...args);
};
openDeploymentReaction=function(side,cards,...args){
 const result=seObjectiveBase.deploy(side,cards,...args),o=seObjective(side);
 if(seEnabled()&&o&&!o.outOfPlay&&o.flipped&&[seObjectiveIds.uprising,seObjectiveIds.occupation].includes(o.card.id))for(const card of cards){const e=seEntry(card);if(SpecialEditionRules.matchingPlanet(card)===o.planet&&e&&sitePlanet(state.locations[e.slot])===o.planet)PremiereGame.retrieveForce(state,side,1);}
 return result;
};
function seObjectiveReserve(side,source,predicate,settings={},once=true){
 if(once&&seUsed(source,'objectiveDeploy'))return [];
 return jpDeployOptions(side,source,'deck',predicate,settings).map(offer=>({...offer,resolve:actor=>{const result=offer.resolve(actor);if(result&&once)seMark(source,'objectiveDeploy');return result;},seValue:3}));
}
seProviders.push(side=>{
 const o=seObjective(side);if(!o||o.outOfPlay||state.seStarting||battleSession)return [];
 const source=o.card,out=[],active=state.activeSide===side;
 if(active&&state.phase===2){
  if(!o.flipped&&[seObjectiveIds.dbo,seObjectiveIds.ralltiir].includes(source.id)&&!seUsed(source,'objectiveDeploy')){
   for(const slot of state.locations.keys())if(sePlanet(state.locations[slot],o.planet))out.push(...seObjectiveReserve(side,source,c=>c.type==='Character'&&c.subType===(side==='Light'?'Rebel':'Imperial')&&!c.uniquenessLimit,{site:slot}));
   out.push(...seObjectiveReserve(side,source,c=>isSite(c)&&sitePlanet(c)===o.planet));
   for(const [i,c]of seOwn(side).deck.entries())if(SpecialEditionRules.generic(c))out.push(...seGenericDeployOptions(side,c,i,'deck').filter(a=>a.planet===o.planet).map(a=>({...a,resolve:s=>{const r=a.resolve(s);if(r)seMark(source,'objectiveDeploy');return r;}})));
  }
  if(!o.flipped&&source.id===seObjectiveIds.hidden)out.push(...seObjectiveReserve(side,source,isSystem));
  if(!o.flipped&&[seObjectiveIds.uprising,seObjectiveIds.occupation].includes(source.id)&&!seUsed(source,'objectiveDeploy'))for(const [i,c]of seOwn(side).deck.entries())if(SpecialEditionRules.generic(c))out.push(...seGenericDeployOptions(side,c,i,'deck').filter(a=>a.planet===o.planet||a.label.toLowerCase().includes(o.planet)).map(a=>({...a,card:c,resolve:s=>{const r=a.resolve(s);if(r)seMark(source,'objectiveDeploy');return r;}})));
  if(!o.flipped&&source.id===seObjectiveIds.training)for(const slot of state.locations.keys())if(sitePlanet(state.locations[slot])==='dagobah')out.push(...seObjectiveReserve(side,source,c=>seTrainingTarget(c,side)||typeof endorEnabled==='function'&&endorEnabled()&&!o.endorLeia&&c.id==='Light:644'||ccPersona(c,'Yoda')||["yoda's hope",'at peace',"luke's backpack"].includes(seTitle(c)),{site:slot},false));
  if(!o.flipped&&source.id===seObjectiveIds.carbon)out.push(...seObjectiveReserve(side,source,c=>isSite(c)&&['audience chamber','docking bay 94','east platform'].some(n=>seSetupMatch(c,n))));
  if(o.flipped&&source.id===seObjectiveIds.carbon&&seUnits().some(e=>e.card.captured&&e.card.frozen&&seSetupMatch(state.locations[e.slot],'Audience Chamber')))out.push(...seObjectiveReserve(side,source,c=>seName(c,'Scum And Villainy'),{},false));
 }
 if(active&&state.phase===1){
  if(o.flipped&&source.id===seObjectiveIds.carbon&&!seUsed(source,'retrieve'))out.push(sePayAction(source,'retrieve',[],'1 Force zurückholen',0,()=>{PremiereGame.retrieveForce(state,side,1);return true;}));
  if(o.flipped&&source.id===seObjectiveIds.ralltiir&&!seUsed(source,'search')&&forceBudget(side)>=2&&seOwn(side).deck.length)out.push(sePayAction(source,'search',[],'Beliebige Karte aus Reserve auf die Hand (2 Force)',2,()=>{seSearch(side,source,'deck',()=>true);return true;}));
 }
 if(active&&state.phase===5&&o.flipped&&source.id===seObjectiveIds.isb&&!seUsed(source,'retrieveAgent')&&seOwn(side).lost.some(c=>seIsbAgent(c,side)))out.push(sePayAction(source,'retrieveAgent',[],'ISB-Agent aus Lost Pile bergen',0,()=>{seRetrieveAgent(side,source);return true;}));
 if(active&&state.phase===4&&((o.flipped&&source.id===seObjectiveIds.training)||!o.flipped&&source.id===seObjectiveIds.hunt)){
  const persona=source.id===seObjectiveIds.training?seTrainingPersona(side):'Vader',cost=source.id===seObjectiveIds.training?3:4;
  if(forceBudget(side)>=cost)for(const e of seAll(side).filter(e=>(e.card.type==='Character'&&ccPersona(e.card,persona)||persona==='Vader'&&e.card.id==='Dark:656')&&seControl(side,e.slot)))out.push(sePayAction(source,'returnCharacter',[e.card.instanceId],e.card.name+' auf die Hand ('+cost+' Force)',cost,()=>seReturnCharacter(side,e.card),{site:e.slot,seValue:-1}));
 }
 return out;
});
seResponses.push((side,window)=>{
 const o=seObjective(side);if(!o||o.outOfPlay||!o.flipped||o.card.id!==seObjectiveIds.hidden||window.kind!=='drain'||window.side===side)return [];
 const used=o.canceledDrains?.turn===state.game.timing.turn?o.canceledDrains.count:0,limit=Math.min(2,state.locations.filter((c,i)=>isSystem(c)&&seBattleground(i)&&seControl(side,i)).length);
 return used<limit?[seOption(o.card,'cancelDrain',[],'Gegnerischen Force Drain aufheben',()=>{PremiereGame.cancelResponse(state.game,window);o.canceledDrains={turn:state.game.timing.turn,count:used+1};seRecord(o.card,'Hidden Base hebt den gegnerischen Force Drain auf.');return true;},{seValue:4})]:[];
});
