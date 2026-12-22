'use strict';
ccInterruptProviders.push(({card,index,side,enemy,own,window,add})=>{
 if(!origEnabled())return;
 const offer=(key,args,label,resolve,extra={})=>add(card,index,'jp:orig:cor:'+key,args,label,{jpResolve:resolve,...extra,pile:key==='baseless'?'Lost':key==='payroll'?'Used':extra.pile});
 const senate=corSenateSlot(),allies=corPhysicalPresent(side,senate),opponents=corPhysicalPresent(enemy,senate),free=!window;
 if(free&&['Light:202','Dark:1559'].includes(card.id)&&state.phase===1)for(const e of opponents.filter(e=>card.id==='Light:202'?corSenator(e.card):corPolitics(e.card)>0))if(allies.some(e=>card.id==='Light:202'?corPolitics(e.card)>0:corSenator(e.card)))offer('baseless',[e.card.instanceId],e.card.name+': Politik und Spieltext aufheben',(_w,done)=>{corSetPolitics(e.card,card,{reset:0});seTargetTurn(e.card,card,'textOff',state.game.timing.turn);done();},{pile:'Used'});
 if(free&&card.id==='Dark:1835')for(const e of allies.filter(e=>corSenator(e.card)))for(const t of opponents.filter(t=>corMatchingAgenda(e.card,t.card)))offer('payroll',[e.card.instanceId,t.card.instanceId],e.card.name+' übernimmt Politik von '+t.card.name,(_w,done)=>{const amount=corPolitics(t.card);corSetPolitics(e.card,card,{modifier:amount});corSetPolitics(t.card,card,{reset:0});done();},{pile:'Lost'});
 if(free&&['Light:1235','Dark:1784'].includes(card.id)){
  if(state.activeSide===side&&state.phase===4)for(const e of allies.filter(e=>corPolitics(e.card)>0))offer('senatorReturn',[e.card.instanceId],e.card.name+' auf die Hand',(_w,done)=>{if(detachTableCard(side,e.slot,e.card)){for(const a of [...e.card.weapons??[],...e.card.attachments??[]])loseOwnedCard(a,origOwner(a));e.card.weapons=[];e.card.attachments=[];own.hand.push(e.card);}done();},{pile:'Used'});
  if(battleSession&&isSite(state.locations[battleSession.site])&&!battleSession.damage)for(const e of corPresent(side,battleSession.site).filter(e=>corRules.republic(e.card)&&corPolitics(e.card)>0))offer('senateDestiny',[e.card.instanceId],'+1 Battle-Destiny; '+e.card.name+' Politik/Power 0',(_w,done)=>{corSetPolitics(e.card,card,{reset:0});seTargetTurn(e.card,card,'power',state.game.timing.turn,-(e.card.power??0));scheduleBattleDestiny(side,'battle',1);done();},{pile:'Lost'});
 }
 if(free&&['Light:1769','Dark:2538'].includes(card.id)){
  if(corMajority(side))offer('majorityActivate',[],'1 Force aktivieren',(_w,done)=>{activateReserve(side,1);done();},{pile:'Used',seSenseImmune:true});
  if(corMajority(enemy))for(const e of allies.filter(e=>card.id==='Light:1769'?corPolitics(e.card)>0:corSenator(e.card)))for(const t of opponents)offer('senateExchange',[e.card.instanceId,t.card.instanceId],e.card.name+' und '+t.card.name+' in Used Piles',(_w,done)=>{for(const entry of [e,t])if(detachTableCard(entry.side,entry.slot,entry.card)){for(const a of [...entry.card.weapons??[],...entry.card.attachments??[]])loseOwnedCard(a,origOwner(a));entry.card.weapons=[];entry.card.attachments=[];origOwn(entry.side).used.push(entry.card);}done();},{pile:'Used',seSenseImmune:true});
 }
 if(free&&['Light:1675','Dark:2333'].includes(card.id)){
 const count=allies.filter(e=>corSenator(e.card)).length;if(count&&!origUsed(card,'senateRetrieval','game'))offer('senateRetrieval',[],count+' Force zurückholen',(_w,done)=>{origMark(card,'senateRetrieval','game');PremiereGame.retrieveForce(state,side,count);done();},{pile:'Used',seSenseImmune:true});
 const predicate=c=>corSenator(c)||['coruscant guard',...(card.id==='Light:1675'?['sei taria','mas amedda']:[])].includes(corRules.title(c));if(own.deck.some(predicate))offer('senatorSearch',[],'Senator oder Senatshelfer suchen',(_w,done)=>origSearch(side,card,'deck',predicate,done),{pile:'Used',seSenseImmune:true});
 }
 if(free&&['Light:2727','Dark:2726'].includes(card.id)&&state.activeSide===side&&state.phase===1)offer('voteNow',[],'Destiny ziehen und bis zu vier Karten ziehen',(_w,done)=>drawDestinySeries(side,'origCorVote',1,0,draws=>{if(PremiereBattle.total(draws)>2){const n=Math.max(0,Math.min(4,corTotal(side)-corTotal(enemy),own.deck.length));origChoose(side,card,'VoteDrawCount',Array.from({length:n+1},(_,n)=>({args:[n],label:n+' Karten ziehen'})),choice=>{PremiereGame.moveTop(own.deck,own.hand,choice.args[0]);done();});}else done();}),{pile:'Used'});
});
const OriginalCoruscantInterruptsImplemented=new Set(['Light:202','Dark:1559','Dark:1835','Light:1235','Dark:1784','Light:1769','Dark:2538','Light:1675','Dark:2333','Light:2727','Dark:2726']);
OriginalRules.addImplementation('coruscant-interrupts',OriginalCoruscantInterruptsImplemented);
