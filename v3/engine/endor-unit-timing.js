'use strict';
endorTiming.push(event=>{
 if(event!=='battle:start'||!battleSession||battleSession.endorStartApplied)return [];
 battleSession.endorStartApplied=true;state.endorBattleMeta={site:battleSession.site,initiator:battleSession.initiator,battle:state.game.timing.battle};
 for(const side of PremiereGame.sides)if(endorDresselian(side))scheduleBattleDestiny(side,'power',1);
 if(battleSession.restrictedFighters)for(const side of PremiereGame.sides)if(endorBattleSources(side,'Dark:535').length)scheduleBattleDestiny(side,'power',1);
 return [];
});
endorResponses.push((side,window)=>{
 const out=[],enemy=PremiereGame.otherSide(side),site=window.site;
 if(window.kind==='battle'&&window.side===enemy&&isSite(state.locations[site])&&state.locations[site].locationTags.includes('Exterior'))for(const e of endorActive(side,'Light:2226').filter(e=>e.slot===site&&!seUsed(e.card,'endorBruckman','battle'))){
  const entries=endorAt(side,site),allScouts=entries.filter(e=>e.card.type==='Character'&&cardAbility(e.card)>0).every(e=>endorScout(e.card))&&!entries.some(e=>['Vehicle','Starship'].includes(e.card.type)&&(permanentPilotAbility(e.card)??0)>0&&craftStats(e.card,site).powered),top=seOwn(side).deck.at(-1);
  if(top&&allScouts)out.push(sePayAction(e.card,'endorBruckman',[],'Bruckman: oberste Reserve-Karte aufdecken und Scout kostenlos deployen',0,()=>{
   const offers=endorScout(top)?jpDeployOptions(side,e.card,'deck',c=>c===top,{free:true,site,shuffle:false}):[];
   seChoose(side,e.card,'EndorBruckman',[{args:['pass'],label:'Nicht deployen'},...offers.map((offer,i)=>({args:[i],label:offer.label,offer}))],choice=>{choice.offer?.resolve(side);},{shown:[top],publicView:true});return true;
  },{scope:'battle',seValue:3}));
 }
 if(window.kind==='finishedBattle'&&window.winner===enemy&&state.endorBattleMeta?.site===site&&state.endorBattleMeta.initiator===enemy)for(const e of endorActive(side,'Light:915').filter(e=>e.slot===site))out.push(seOption(e.card,'endorCharge',[],'Explosive Charge zünden: Destiny > 4 vernichtet alle Karten außer Effects',()=>{
  drawDestinySeries(side,'endorCharge',1,0,draws=>{const total=draws.length?PremiereBattle.total(draws):null;
   if(total!==null&&total>4){
    for(const actor of PremiereGame.sides)for(const card of seOwn(actor).board[site].slice())if(card.type!=='Effect')loseTableCard(actor,site,card,false,false,true,true);
    for(const card of [...state.locationWeapons?.[site]??[]])loseTableCard(seOwner(card),site,card,false,false,true,true);
    for(const effect of [...state.locationEffects?.[site]??[]])if(effect.card.type!=='Effect')cancelLocationEffect(site,effect);
   }else if(seEntry(e.card))loseTableCard(side,site,e.card);
  });return true;
 },{seValue:4}));
 return out;
});
endorResponses.push((side,window)=>{
 if(window.kind!=='battleOutcome'||!battleSession||battleSession.damage||battleSession.resolved||!battleSession.battleDrawSucceeded?.[PremiereGame.otherSide(side)])return [];
 return endorBattleSources(side,'Dark:2224').filter(e=>!seUsed(e.card,'endorBarich','battle')&&endorBattleWith(e.card,side,endorBikerScout)).map(e=>sePayAction(e.card,'endorBarich',[],'Barich: Destiny von gegnerischer Power und Attrition abziehen',0,()=>{
  drawDestinySeries(side,'endorBarich',1,0,draws=>{const amount=PremiereBattle.total(draws);if(Number.isFinite(amount)){const row={amount,source:V3Battle.ref(e.card)};(battleSession.endorBarich??={})[side]=row;endorApplyBarich(window.result,side,row);}});return true;
 },{scope:'battle',seValue:4}));
});
