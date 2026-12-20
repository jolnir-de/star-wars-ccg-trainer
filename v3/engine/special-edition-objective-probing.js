'use strict';
function seRetrieveAgent(side,source){
 const own=seOwn(side),choices=own.lost.filter(c=>seIsbAgent(c,side));
 seChoose(side,source,'RetrieveAgent',choices.map(card=>({args:[card.instanceId],card,label:card.name+' in die Used Pile bergen'})),choice=>{
  const at=own.lost.indexOf(choice.card);if(at>=0)PremiereGame.retrieveCard(state,side,at);
 });
}
seProviders.push(side=>{
 if(state.phase!==2||battleSession)return [];
 const owner=PremiereGame.otherSide(side),o=seObjective(owner),out=[];
 if(!seBack(owner,seObjectiveIds.hidden)||!seOwn(side).hand.length)return out;
 for(const [slot,system]of state.locations.entries())if(isSystem(system)&&!system.blownAway&&seOccupy(side,slot)&&!o.probes?.some(p=>p.site===slot)){
  out.push(seOption(o.card,'probe',[slot],'System '+system.name+' sondieren · Handkarte verdeckt ablegen',()=>{
   seChoose(side,o.card,'ProbeCard',seOwn(side).hand.map(card=>({args:[card.instanceId],card,label:card.name+' verdeckt als Probe ablegen'})),choice=>{
    const own=seOwn(side),at=own.hand.indexOf(choice.card);if(at<0)return;
    const card=own.hand.splice(at,1)[0];(o.probes??=[]).push({site:slot,card,side});
    seRecord(o.card,side+' sondiert '+system.name+' mit einer verdeckten Handkarte.');
    if(locationTitle(system)!==o.secretPlanet)return;
    seObjectiveOut(owner,'geheime Basis bei '+system.name+' sondiert');
    let retrieval=0;for(const probe of o.probes){seOwn(probe.card.owner??probe.side).used.push(probe.card);if(/probe droid/i.test(probe.card.name))retrieval++;}
    o.probes=[];if(typeof endorHiddenBaseProbed==='function')endorHiddenBaseProbed(side,owner,slot);if(retrieval)seChoose(side,o.card,'ProbeDroidRetrieval',Array.from({length:retrieval+1},(_,n)=>({args:[n],label:n?n+' Force durch Probe Droids bergen':'Keine Force bergen'})),choice=>{if(choice.args[0])PremiereGame.retrieveForce(state,side,choice.args[0]);});
    seRecord(o.card,'Geheime Basis aufgedeckt. Alle Probe-Karten gehen in die Used Pile; '+retrieval+' optionale Force-Retrievals durch Probe Droids verfügbar.');
   },{publicView:false});return true;
  },{site:slot,seValue:1.5}));
 }return out;
});
const seProbeViewBase=PremiereGame.playerView;
PremiereGame.playerView=function(game,side){
 const view=seProbeViewBase(game,side);if(!seEnabled()||game!==state)return view;
 for(const item of view.objectives??[]){const o=seObjective(item.side);item.probes=(o.probes??[]).map(p=>({site:p.site,side:p.side,faceDown:true,...(p.side===side?{card:structuredClone(p.card)}:{})}));}
 return view;
};
const seObjectiveFinishingBase={loss:dagoLoss,attrition:battleAttritionAgainst,destiny:hothBattleDestinyResult,draw:drawDestinySeries,drain:resolveForceDrain,play:performAction};
dagoLoss=function(side,amount,reason,next=()=>{}){
 if(seBack(side,seObjectiveIds.hunt)&&reason==='Visage Of The Emperor'){seRecord(seObjective(side).card,'Their Fire Has Gone Out Of The Universe verhindert den eigenen Force-Verlust durch Visage.');next();return;}
 return seObjectiveFinishingBase.loss(side,amount,reason,next);
};
battleAttritionAgainst=function(side,...args){let value=seObjectiveFinishingBase.attrition(side,...args);if(value!==null&&battleSession&&seBack(PremiereGame.otherSide(side),seObjectiveIds.rescue))value+=2;return value;};
hothBattleDestinyResult=function(side,draws,totals,...args){
 const result=seObjectiveFinishingBase.destiny(side,draws,totals,...args);
 if(seBack(side,seObjectiveIds.ralltiir)){
  const extra=state.locations.filter((loc,i)=>sePlanet(loc,'ralltiir')&&seAll(side).some(e=>e.slot===i&&e.card.subType==='Imperial'&&PremiereLocations.occupy(state,side,i,cardAbility))).length,key=side.toLowerCase();
  if(Number.isFinite(battleSession?.[key+'Destiny'])){battleSession[key+'Destiny']+=extra;(battleSession.seTotalDestinyRows??=[]).push(V3Battle.row(extra,seObjective(side).card,'Ralltiir: von Imperialen besetzte Orte'));}
 }return result;
};
drawDestinySeries=function(side,kind,count,modifier,done,rows=[]){
 const enemy=PremiereGame.otherSide(side);
 if(seBack(enemy,seObjectiveIds.hunt)&&kind==='battle'&&seAll(enemy).some(e=>ccPersona(e.card,'Vader')&&seSetupMatch(state.locations[e.slot],'Meditation Chamber'))){modifier-=2;rows=[...rows,V3Battle.row(-2,seObjective(enemy).card,'Vader an Meditation Chamber: jeder Battle-Destiny-Draw −2')];}
 return seObjectiveFinishingBase.draw(side,kind,count,modifier,done,rows);
};
resolveForceDrain=function(side,site,...args){
 const loc=state.locations[site],result=seObjectiveFinishingBase.drain(side,site,...args),o=seObjective(side);
 if(result!==false&&o&&!o.outOfPlay){
  if(o.card.id===seObjectiveIds.hunt&&/^executor:/.test(seTitle(loc)))seObjectiveOut(side,'Force Drain an einer Executor-Site');
  if(o.card.id===seObjectiveIds.training&&o.flipped&&sePlanet(loc,'dagobah')){seObjectiveOut(side,'Force Drain auf Dagobah');for(const e of (state.tableEffects??[]).slice())if(e.seCompletedTest&&seOwner(e.card)===side){state.tableEffects.splice(state.tableEffects.indexOf(e),1);loseOwnedCard(e.card,side,'effect');}}
 }return result;
};
performAction=function(action,...args){
 const o=seObjective(action.side),id=action.card?.id,wasHunt=seObjectiveIds.hunt===o?.card.id&&!o.outOfPlay;
 const result=seObjectiveFinishingBase.play(action,...args);
 if(result&&wasHunt&&(seName(action.card,'Scanning Crew')||action.kind==='duel'&&!action.epic))seObjectiveOut(action.side,seName(action.card,'Scanning Crew')?'Scanning Crew gespielt':'Nicht-Epic-Duell begonnen');
 return result;
};
