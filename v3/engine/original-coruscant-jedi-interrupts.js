'use strict';
const corJediInterruptBase={immune:battleImmunity};
battleImmunity=function(side,c,slot,...args){const n=corJediInterruptBase.immune(side,c,slot,...args);if(origEnabled()&&c.corBrainDeadTurn===state.game.timing.turn&&!corPhysicalPresent(PremiereGame.otherSide(side),slot).some(e=>seTrait(e.card,'dark jedi')||String(e.card.subType).includes('Dark Jedi')))return V3Protection.max(n,Infinity,c.corBrainDeadSource,'Are You Brain Dead?!: immun gegen Attrition');return n;};
ccInterruptProviders.push(({card,index,side,enemy,own,window:w,add})=>{if(!origEnabled())return;const offer=(key,args,label,resolve,extra={})=>add(card,index,'jp:orig:corJediInterrupt:'+key,args,label,{jpResolve:resolve,...extra});
 if(card.id==='Dark:731'&&!w){
  const targets=origUnits().filter(e=>e.side===enemy&&!e.unavailable&&corJedi(e.card));
  if(forceBudget(side)>=2)for(let a=0;a<targets.length;a++)for(let b=a+1;b<targets.length;b++){const x=targets[a],y=targets[b];if(x.slot===y.slot&&isSite(state.locations[x.slot])&&state.locations[x.slot].locationTags?.includes('Interior')&&origBattleground(x.slot))offer('dioxisExclude',[x.card.instanceId,y.card.instanceId],'Dioxis: zwei Jedi für diesen Zug aus Battles ausschließen',(_p,done)=>{x.card.noBattleTurn=y.card.noBattleTurn=state.game.timing.turn;if(battleSession)refreshBattleParticipants();done();},{cost:2,pile:'Lost'});}
  for(const e of targets)offer('dioxisText',[e.card.instanceId],e.card.name+': Destiny > 2 hebt Spieltext bis Zugende auf',(_p,done)=>drawDestinySeries(side,'origCorDioxis',1,0,draws=>{const n=PremiereBattle.total(draws);if(n!==null&&n>2)seTargetTurn(e.card,card,'textOff',state.game.timing.turn);done();}),{pile:'Lost'});
 }
 if(card.id==='Dark:1655'){
  if(!w&&!state.cloudCityDuel){if(forceBudget(side)>=1&&own.deck.some(c=>/lightsaber/i.test(c.name)))offer('maulSaber',[],'1 Force: Lichtschwert aus Reserve suchen',(_p,done)=>origSearch(side,card,'deck',c=>/lightsaber/i.test(c.name),done),{cost:1,pile:'Lost'});
   for(const e of origAll(side).filter(e=>ccPersona(e.card,'Maul')))for(const t of corPhysicalPresent(enemy,e.slot).filter(t=>corJedi(t.card)))offer('maulDuel',[e.card.instanceId,t.card.instanceId],'Maul duelliert '+t.card.name+' mit je zwei Destiny',(_p,done)=>{ccEpicDuel({side,site:e.slot,card,vader:e.card,obi:t.card,sourceIsCharacter:true,originalMaul:true,originalMaulLost:true,duringBattle:!!battleSession});done();},{pile:'Lost'});
  }
  if(battleSession&&!battleSession.damage&&(!w||w.kind==='battle')&&activeBattleUnits(side).some(c=>ccPersona(c,'Maul'))){const jedis=activeBattleUnits(enemy).filter(corJedi);if(jedis.length)offer('maulDestiny',[],'Maul gegen Jedi: '+(jedis.some(c=>ccPersona(c,'Qui-Gon'))?2:1)+' zusätzliche Battle-Destiny',(_p,done)=>{scheduleBattleDestiny(side,'battle',jedis.some(c=>ccPersona(c,'Qui-Gon'))?2:1);done();},{pile:'Lost'});}
 }
 if(card.id==='Light:129'){
  if(battleSession?.initiator===enemy&&!battleSession.damage&&(!w||w.kind==='battle'))for(const t of activeBattleUnits(side).filter(c=>corJedi(c)&&c.cardIcons?.includes('Episode I')))offer('brainDeadImmunity',[t.instanceId],t.name+': immun gegen Attrition bis Zugende',(_p,done)=>{t.corBrainDeadTurn=state.game.timing.turn;t.corBrainDeadSource=V3Battle.ref(card);done();},{pile:'Used'});
  if(w?.kind==='characterLost'&&w.side===side&&w.forfeited&&corCouncilMember(w.fallen)&&own.lost.includes(w.fallen)&&battleSession?.damage&&(side==='Light'?battleSession.damage.result.lightTotal<battleSession.damage.result.darkTotal:battleSession.damage.result.darkTotal<battleSession.damage.result.lightTotal)){const debt=battleSession.damage.debt[side];if(debt?.damage>0||debt?.attrition>0)offer('brainDeadRelief',[w.fallen.instanceId],'Gerade geopferten Council Member nach Used: gesamten Battle-Verlust aufheben',(_p,done)=>{const at=own.lost.indexOf(w.fallen);if(at>=0)own.used.push(own.lost.splice(at,1)[0]);debt.damage=0;debt.attrition=0;debt.forceOnly=0;done();},{pile:'Lost'});}
 }
});
OriginalRules.addImplementation('coruscant-jedi-interrupts',['Dark:731','Dark:1655','Light:129']);
