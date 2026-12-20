'use strict';
const endorCombinationBase={drain:forceDrainEffects};
function endorRelatedLocations(a,b){
 const first=state.locations[a],second=state.locations[b];if(a===b||!first||!second||locationTitle(first)===locationTitle(second))return false;
 if(first.hostInstanceId&&first.hostInstanceId===second.hostInstanceId)return true;
 const system=slot=>{const loc=state.locations[slot];if(loc.hostInstanceId){const host=seUnits().find(e=>e.card.instanceId===loc.hostInstanceId);return host&&isSite(state.locations[host.slot])?system(host.slot):null;}return isSystem(loc)?locationTitle(loc):sitePlanet(loc)??(CloudCityRules.cloud(loc)?ccPlanet(loc):null);};
 const left=system(a),right=system(b);return !!left&&left===right;
}
function endorHanLeiaSites(){return state.locations.flatMap((loc,site)=>{
 if(!isSite(loc)||!seBattleground(site))return [];
 const members=PremiereGame.sides.flatMap(side=>endorPresent(side,site)).filter(c=>c.type==='Character'&&!c.undercover);
 return members.some(c=>ccPersona(c,'Han'))&&members.some(c=>ccPersona(c,'Leia'))?[site]:[];
});}
forceDrainEffects=function(side,site,...args){let plan=endorCombinationBase.drain(side,site,...args);if(!plan||!endorEnabled())return plan;
 const seen=new Set(),rows=(state.endorRightDrains??[]).filter(row=>row.side===side&&row.turn===state.game.timing.turn&&(row.related?endorRelatedLocations(row.site,site):row.site===site)&&!seen.has(row.source.id)&&seen.add(row.source.id));
 return seApplyDrainPolicies(side,site,V3DrainTrace.modify(plan,rows.map(row=>V3DrainTrace.term('modifier',row.amount,row.source,row.related?'This Is Absolutely Right: zugehöriger Drain im nächsten Zug −1':'This Is Absolutely Right: gewählter Drain in diesem Zug +1',site))));
};
ccInterruptProviders.push(({card,index,side,enemy,window,add})=>{
 if(!endorEnabled())return;
 const offer=(key,args,label,resolve,extra={})=>add(card,index,'jp:endor:'+key,args,label,{pile:'Used',jpResolve:resolve,...extra});
 if(card.id==='Light:2569'){
  const sites=endorHanLeiaSites();if(!sites.length)return;
  const cancel=target=>seName(target,'This Is Still Wrong');
  if(window){if(endorCardBeingPlayed(window)&&cancel(window.card))offer('rightCancel',[],'This Is Still Wrong aufheben',(parent,done)=>{PremiereGame.cancelResponse(state.game,parent);done();});return;}
  if(!endorTopLevelInterrupt(side))return;
  for(const site of sites){
   for(const related of [false,true])offer(related?'rightNextTurn':'rightDrain',[site],state.locations[site].name+(related?': gegnerische zugehörige Drains im nächsten Zug −1':': eigener Drain in diesem Zug +1'),(_p,done)=>{(state.endorRightDrains??=[]).push({site,related,side:related?enemy:side,turn:state.game.timing.turn+(related?1:0),amount:related?-1:1,source:V3Battle.ref(card)});done();});
  }
  for(const effect of seTable().filter(e=>e.card.type==='Effect'&&cancel(e.card)))offer('rightCancelEffect',[effect.card.instanceId],'This Is Still Wrong vom Tisch aufheben',(_p,done)=>{hothCancelEffect(dagoOriginalEffect(effect));done();});
 }
 if(card.id!=='Dark:1909'||window||!endorTopLevelInterrupt(side))return;
 if(endorBattleAction(side)&&endorBattleEntries(side).some(e=>endorScout(e.card))&&endorBattleEntries(enemy).some(e=>endorScout(e.card)||isSpyCharacter(e.card)||SpecialEditionRules.operative(e.card)))offer('pitifulBattle',[],'Eine zusätzliche Battle Destiny',(_p,done)=>{scheduleBattleDestiny(side,'battle',1);done();});
 for(const captive of seUnits().filter(e=>e.captive&&((isSpyCharacter(e.card)&&cardAbility(e.card)<3)||SpecialEditionRules.operative(e.card)))){
  const site=captive.slot;if(!(locationTitle(state.locations[site])==='endor: bunker'||PremiereLocations.prison(state.locations[site]))||!endorAt(side,site).some(e=>endorScout(e.card)||isSpyCharacter(e.card)))continue;
  const amount=2*(cardForfeitValueAt(captive.card,captive.side,site)??0);
  offer('pitifulCaptive',[captive.card.instanceId],captive.card.name+' aus dem Spiel nehmen; '+amount+' Force zurückholen',(_p,done)=>{const entry=seEntry(captive.card);if(entry?.captive&&loseTableCard(entry.side,entry.slot,captive.card,true)){clearCaptivity(captive.card);PremiereGame.retrieveForce(state,side,amount,done);}else done();},{target:captive.card});
 }
});
