'use strict';
const OriginalTatooineImplemented=new Set();
function origTatLandspeed(c){return origEnabled()&&origTatId(c,'Dark:2746','Dark:6748')&&origLive(c)?2:undefined;}
function origTatImmuneToControl(c){return origEnabled()&&origTatId(c,'Light:1203','Light:2801');}
const origTatAnnounceBase=announceHothInterrupt;
announceHothInterrupt=function(side,option,w=null,paid=false){
 if(!origEnabled()||!option.origTatHandRandom&&!option.origTatSaberCost)return origTatAnnounceBase(side,option,w,paid);
 const own=origOwn(side);if(own.hand[option.index]!==option.card||w&&(PremiereGame.responseWindow(state.game)!==w||w.priority!==side))return false;
 if(option.origTatHandRandom){if(own.hand.filter(c=>c!==option.card).length<option.origTatHandRandom)return false;for(let n=0;n<option.origTatHandRandom;n++){const eligible=own.hand.filter(c=>c!==option.card),c=eligible[Math.floor(PremiereGame.random(state.game)*eligible.length)];own.hand.splice(own.hand.indexOf(c),1);loseOwnedCard(c,side,'hand');}}
 if(option.origTatSaberCost){const {host,saber}=option.origTatSaberCost,at=host.weapons?.indexOf(saber)??-1;if(at<0)return false;host.weapons.splice(at,1);loseOwnedCard(saber,origOwner(saber));}
 const next={...option,index:own.hand.indexOf(option.card)};if(next.choice)next.choice=[next.index,...next.choice.slice(1)];delete next.origTatHandRandom;delete next.origTatSaberCost;return origTatAnnounceBase(side,next,w,paid);
};
const origRace=()=>state.originalPodrace??=OriginalTatooineRace.create();
const origRaceArena=()=>state.locations.findIndex(c=>c&&!c.blownAway&&[2472,2473].some(id=>c.id.endsWith(':'+id)));
const origRaceEvent=()=>origEffects().find(e=>['Light:302','Dark:301'].includes(e.card.id));
const origRaceAll=()=>origRace().pods;
const origRaceTotal=side=>OriginalTatooineRace.highest(origRace(),side);
const origRaceTurn=()=>state.game.timing.turn;
const origRaceActive=()=>origRace().started&&!origRace().finished;
const origRaceRetrievers=[];
function origRaceRetrieve(side,amount,done){for(const provider of origRaceRetrievers)if(provider(side,amount,done))return;PremiereGame.retrieveForce(state,side,amount);done();}
function origRacePlaced(p,d){queueRuleResponse({kind:'origRaceStacked',side:p.side,pod:p,draw:d,site:origRaceArena()});}
function origRaceStack(p,card,value){const d={card,value};p.stack.push(d);origRacePlaced(p,d);}
function origRaceDestiny(side,source,p,complete){const frame={kind:'origBeforeRaceDestiny',side,card:source,pod:p};withShipWeaponResponse(frame,resolved=>{const f=resolved??frame;if(f.raceReplacement)complete([f.raceReplacement]);else drawDestinySeries(side,'race',1,0,complete);});}
function origRaceSeries(side,source,p,count,complete){const all=[];const next=()=>{if(!count--){complete(all);return;}origRaceDestiny(side,source,p,draws=>{all.push(...draws);next();});};next();}
const origTatRacePassBase=resolveResponsePass;
resolveResponsePass=function(side){const w=PremiereGame.responseWindow(state.game);if(origEnabled()&&w?.kind==='origBeforeRaceDestiny'){const frame=PremiereGame.passResponse(state.game,side);if(frame&&frame!==true)frame.finish?.(frame);return !!frame;}return origTatRacePassBase(side);};
const origTatSmuggler=c=>enTrait(c,'smuggler')||enTrait(c,'thief');
const origRaceStackValue=d=>d.card.id==='Light:1992'?d.value:PremiereBattle.printedDestiny(d.card)??0;
function origRaceReturn(p,d,pile='used'){const at=p.stack.indexOf(d);if(at<0)return false;p.stack.splice(at,1);origOwn(origOwner(d.card)??p.side)[pile].push(d.card);return true;}
function origRaceChooseStack(side,source,p,draw,done,mandatory=false){
 if(!draw||draw.cancelled){done();return;}
 const choose=()=>origChoose(side,source,'RaceStack',[...(!mandatory?[{args:['used'],label:'Race-Destiny in Used Pile legen'}]:[]),{args:['stack'],card:draw.card,label:'Race-Destiny '+draw.value+' stapeln'+(p.damaged?' (1 Force verlieren)':'')}],choice=>{
  if(choice.args[0]==='stack'){
   const place=()=>{const own=origOwn(side),at=own.used.indexOf(draw.card);if(at>=0){own.used.splice(at,1);origRaceStack(p,draw.card,origRaceStackValue(draw));}done();};
   if(p.damaged)dagoLoss(side,1,'Beschädigter Podracer',place);else place();
  }else done();
 });choose();
}
function origRaceDraw(side,source,p){
 const r=origRace(),turn=origRaceTurn();if(!origRaceActive()||r.drawn[side]===turn||r.blocked[side]===turn)return false;r.drawn[side]=turn;
 const catchup=p.card?.id==='Light:110'&&p.catchupTurn===turn,count=p.card?.id==='Light:110'?catchup?3:2:1;
 // Draws retain the standard response pipeline and physical Used-Pile settlement.
 // Ordinary destiny modifiers do not apply once a card is stacked as race destiny.
 if(catchup)origRaceSeries(side,source,p,3,draws=>{
  const pending=draws.filter(d=>!d.cancelled);let remaining=Math.min(2,pending.length);
  const pick=()=>{if(!remaining||!pending.length)return;origChoose(side,source,'AnakinChoose',pending.map(d=>({args:[d.card.instanceId],card:d.card,label:d.card.name+' · '+d.value})),choice=>{const at=pending.findIndex(d=>d.card===choice.card),d=pending.splice(at,1)[0];remaining--;origRaceChooseStack(side,source,p,d,pick,true);});};pick();
 });else{let remaining=count;const next=()=>{if(!remaining--)return;origRaceDestiny(side,source,p,draws=>origRaceChooseStack(side,source,p,draws[0],next));};next();}return true;
}
function origRaceDeploy(side,card){
 const own=origOwn(side),at=own.hand.indexOf(card);if(at<0||origRaceArena()<0||state.phase!==2||state.activeSide!==side)return false;
 if(card.type==='Podracer'){if(!OriginalTatooineRace.deploy(origRace(),card,side))return false;own.hand.splice(at,1);}
 else if(['Light:302','Dark:301'].includes(card.id)&&!origRaceEvent()){own.hand.splice(at,1);(state.tableEffects??=[]).push({card,target:side,site:origRaceArena()});}else return false;
 origRecord(card,card.name+' an der Podrace Arena deployt.');return true;
}
origProviders.push(side=>{
 const out=[],r=origRace(),event=origRaceEvent(),enemy=PremiereGame.otherSide(side);
 if(!battleSession&&state.phase===2&&state.activeSide===side&&origRaceArena()>=0)for(const card of origOwn(side).hand)if(card.set==='11'&&(card.type==='Podracer'&&!r.finished&&!r.pods.some(p=>p.side===side&&p.card.id===card.id)||['Light:302','Dark:301'].includes(card.id)&&!event))out.push(origOption(card,'raceDeploy',[],card.name+' kostenlos deployen',()=>origRaceDeploy(side,card)));
 if(!event||battleSession)return out;
 if(!r.started)out.push(origOption(event.card,'raceBegin',[],'Boonta Eve Podrace starten',()=>{OriginalTatooineRace.begin(r);return true;}));
 if(origRaceActive()&&state.phase===1&&state.activeSide==='Dark'&&r.drawn[side]!==origRaceTurn()&&r.blocked[side]!==origRaceTurn())for(const p of OriginalTatooineRace.stacks(r,side))out.push(origOption(p.card??event.card,'raceDraw',[p.card?.instanceId??side],'Race-Destiny für '+(p.card?.name??'generischen Podracer')+' ziehen',()=>origRaceDraw(side,p.card??event.card,p)));
 for(const p of r.pods.filter(p=>p.side===side)){
  const c=p.card;
  if(c.id==='Light:110'&&!origUsed(c,'iDidIt','game')&&origOwn(side).deck.some(c=>c.id==='Light:1205'))out.push(origOption(c,'iDidIt',[],'I Did It! aus Reserve auf die Hand',()=>{origMark(c,'iDidIt','game');origSearch(side,c,'deck',c=>c.id==='Light:1205');return true;}));
  if(!origRaceActive())continue;
  if(c.id==='Dark:2195'&&origRaceTotal(side)===origRaceTotal(enemy)&&!r.tieTotals.includes(origRaceTotal(side))&&forceBudget(side)>=2)out.push(origOption(c,'raceBlock',[],'2 Force: Gegner zieht diese Runde keine Race-Destiny',()=>{spendForce(side,2);r.tieTotals.push(origRaceTotal(side));r.blocked[enemy]=origRaceTurn();return true;}));
  if(c.id==='Dark:220'&&state.phase===1&&state.activeSide===side&&!origUsed(c,'raceExchange')&&p.stack.length)for(const t of r.pods.filter(t=>t!==p&&t.stack.length))out.push(origOption(c,'raceExchange',[t.card.instanceId],'2 Force verlieren: oberste Race-Destiny mit '+t.card.name+' tauschen',()=>{origMark(c,'raceExchange');dagoLoss(side,2,c.name,()=>{const a=p.stack.pop(),b=t.stack.pop();p.stack.push(b);t.stack.push(a);origRacePlaced(p,b);origRacePlaced(t,a);});return true;}));
  if(c.id==='Dark:2493'&&state.activeSide===side&&!origUsed(c,'raceReroll')&&forceBudget(side)&&p.stack.length)out.push(origOption(c,'raceReroll',[],'1 Force: zufällige Race-Destiny ersetzen',()=>{spendForce(side,1);origMark(c,'raceReroll');const i=Math.floor(PremiereGame.random(state.game)*p.stack.length);origRaceReturn(p,p.stack[i]);origRaceDestiny(side,c,p,draws=>{const d=draws.find(d=>!d.cancelled);if(d){const used=origOwn(side).used,at=used.indexOf(d.card);if(at>=0){used.splice(at,1);origRaceStack(p,d.card,origRaceStackValue(d));}}});return true;}));
 }
 return out;
});
function origTatTraceEffect(side){return origEffects('Dark:1243',side).find(e=>origEffects('Dark:1222',side).some(p=>p.card.instanceId===e.origHostEffectInstanceId));}
function origTatMaulEscort(side){if(!origTatTraceEffect(side))return null;return origUnits().find(e=>e.side===side&&!e.unavailable&&ccPersona(e.card,'Maul')&&ccCaptives(e.card).some(c=>ccPersona(c,'Amidala')));}
function origTatBorrowCredit(side){
 if(!origEnabled()||state.activeSide!==side||!origTatMaulEscort(side))return 0;const selected=state.originalTatooineBorrow;
 if(selected?.side!==side||selected.turn!==origRaceTurn())return 0;
 const spent=state.originalTatooineBorrowSpent?.[side],used=spent?.turn===origRaceTurn()?spent.amount:0,rival=origOwn(PremiereGame.otherSide(side));
 return Math.min(selected.amount,Math.max(0,3-used),Math.max(0,rival.force.length-beggarCredit(side)));
}
const origTatTraceBase={effects:settleHothEffect,lost:loseTableCard,spend:spendForce,draw:drawDestinySeries,drain:forceDrainEffects};
settleHothEffect=function(frame){const r=origTatTraceBase.effects(frame);if(origEnabled()&&frame.card.id==='Dark:1222'&&!frame.cancelled)jpOfferDeploy(PremiereGame.otherSide(frame.side),frame.card,'deck',c=>ccPersona(c,'Amidala'),{},()=>{});return r;};
spendForce=function(side,n=1,reserved=0){if(!origEnabled())return origTatTraceBase.spend(side,n,reserved);const credit=Math.min(n,origTatBorrowCredit(side),Math.max(0,origOwn(PremiereGame.otherSide(side)).force.length-reserved));if(!credit)return origTatTraceBase.spend(side,n,reserved);
 const rival=origOwn(PremiereGame.otherSide(side)),paid=PremiereGame.moveTop(rival.force,rival.used,credit);const bySide=state.originalTatooineBorrowSpent??={},previous=bySide[side];bySide[side]={turn:origRaceTurn(),amount:(previous?.turn===origRaceTurn()?previous.amount:0)+credit};state.originalTatooineBorrow.amount-=credit;paid.push(...origTatTraceBase.spend(side,n-credit,reserved));return paid;
};
loseTableCard=function(side,slot,c,out=false,forfeited=false,...args){if(origEnabled()&&!out&&forfeited&&ccPersona(c,'Amidala'))for(const e of origEffects('Dark:1243'))if(origTatTraceEffect(origOwner(e.card))&&origUnits().some(m=>m.side===origOwner(e.card)&&m.slot===slot&&!m.unavailable&&ccPersona(m.card,'Maul')))return captureCharacter(c,slot);return origTatTraceBase.lost(side,slot,c,out,forfeited,...args);};
drawDestinySeries=function(side,kind,count,modifier,done,rows=[]){const escort=origEnabled()&&kind==='battle'?origTatMaulEscort(PremiereGame.otherSide(side)):null;if(escort){modifier--;rows=rows.concat(V3Battle.row(-1,origTatTraceEffect(PremiereGame.otherSide(side)).card,'Maul eskortiert Amidala'));}return origTatTraceBase.draw(side,kind,count,modifier,done,rows);};
forceDrainEffects=function(side,slot,...args){let p=origTatTraceBase.drain(side,slot,...args);if(!p||!origEnabled()||!origOnPlanet(slot,'tatooine'))return p;const escort=origTatMaulEscort(PremiereGame.otherSide(side));if(escort&&isSite(state.locations[escort.slot])&&!origOnPlanet(escort.slot,'tatooine')&&origBattleground(escort.slot))p=V3DrainTrace.modify(p,[V3DrainTrace.term('modifier',-1,origTatTraceEffect(PremiereGame.otherSide(side)).card,'Maul eskortiert Amidala an entferntem Battleground',slot)]);return p;};
origProviders.push(side=>{
 const out=[],own=origOwn(side);
 for(const e of origEffects('Dark:1222',side))if(!origUsed(e.card,'traceSearch','game')&&own.deck.some(c=>c.id==='Dark:1243'))out.push(origOption(e.card,'traceSearch',[],'If The Trace Was Correct aus Reserve auf die Hand',()=>{origMark(e.card,'traceSearch','game');origSearch(side,e.card,'deck',c=>c.id==='Dark:1243');return true;}));
 if(state.activeSide===side&&state.phase===2&&!battleSession){
  for(const c of own.hand.filter(c=>c.id==='Dark:1243'&&withinDeploymentLimit(c,side)))for(const e of origEffects('Dark:1222',side))out.push(origOption(c,'traceDeploy',[e.card.instanceId],'If The Trace Was Correct auf I Will Find Them Quickly deployen',()=>{own.hand.splice(own.hand.indexOf(c),1);(state.tableEffects??=[]).push({card:c,target:side,origHostEffectInstanceId:e.card.instanceId});return true;}));
  const trace=origTatTraceEffect(side);if(trace&&!origUsed(trace.card,'probeDeploy','phase'))out.push(...jpDeployOptions(side,trace.card,'deck',c=>c.id==='Dark:2271').map(o=>({...o,resolve:s=>{if(origUsed(trace.card,'probeDeploy','phase'))return false;const r=o.resolve(s);if(r)origMark(trace.card,'probeDeploy','phase');return r;}})));
 }
 const escort=state.activeSide===side?origTatMaulEscort(side):null;if(escort){const trace=origTatTraceEffect(side),spent=state.originalTatooineBorrowSpent?.[side],max=Math.min(3-(spent?.turn===origRaceTurn()?spent.amount:0),origOwn(PremiereGame.otherSide(side)).force.length);for(let n=0;n<=max;n++)out.push(origOption(trace.card,'traceBorrow',[n],n+' gegnerische Force zum Verwenden vormerken',()=>{state.originalTatooineBorrow={side,turn:origRaceTurn(),amount:n};return true;}));}
 return out;
});
origContinuousProviders.push(()=>{
 for(const e of origEffects('Dark:1243'))if(!origEffects('Dark:1222',origOwner(e.card)).some(p=>p.card.instanceId===e.origHostEffectInstanceId))hothCancelEffect(dagoOriginalEffect(e));
 for(const e of origEffects('Dark:1222')){const side=origOwner(e.card),enemy=PremiereGame.otherSide(side);for(const m of origUnits().filter(m=>m.side===side&&!m.unavailable&&ccPersona(m.card,'Maul')&&isSite(state.locations[m.slot])&&PremiereLocations.present(state,m.card,m.slot)))if(!origTatPresent(enemy,m.slot).some(origTatJedi))for(const c of origTatPresent(enemy,m.slot).filter(c=>ccPersona(c,'Amidala')))captureCharacter(c,m.slot);}
});
origTiming.push(event=>{if(event!=='turn:end')return [];const tasks=[];for(const side of ['Light','Dark']){const escort=origTatMaulEscort(side);if(escort&&isSite(state.locations[escort.slot])&&!origOnPlanet(escort.slot,'tatooine')&&origBattleground(escort.slot)){const e=origTatTraceEffect(side);tasks.push(done=>origChoose(side,e.card,'TraceShuffle',[{args:['pass'],label:'Gegnerische Reserve unverändert lassen'},{args:['shuffle'],label:'Gegnerische Reserve mischen'}],choice=>{if(choice.args[0]==='shuffle')seShuffle(PremiereGame.otherSide(side));done();}));}}return tasks;});
const origTatStartingBase={starting:seStartingInterrupt,effects:seStartingEffects};
seStartingInterrupt=function(c,side){return origEnabled()&&origTatId(c,'Light:1917','Dark:2346')||origTatStartingBase.starting(c,side);};
function origTatStartingEffects(side){
 const own=origOwn(side),quotes=[],phase=state.phase,active=state.activeSide,oldBattle=battleSession;
 try{state.phase=2;state.activeSide=side;battleSession=null;for(const c of own.deck)if(c.type==='Effect'&&(c.deploy??0)===0&&!/^Use \d+ Force to deploy/i.test(c.gametext??'')){
  own.hand.push(c);try{for(const q of hothEffectOptions(side))if(q.card===c&&q.cost===0)quotes.push(q);}finally{own.hand.splice(own.hand.lastIndexOf(c),1);}
 }}finally{state.phase=phase;state.activeSide=active;battleSession=oldBattle;}return quotes;
}
seStartingEffects=function(side,source,done){
 if(!origEnabled()||!origTatId(source,'Light:1917','Dark:2346'))return origTatStartingBase.effects(side,source,done);
 const r=origRace(),own=origOwn(side),enemy=PremiereGame.otherSide(side);
 const finish=()=>{const at=own.lost.indexOf(source);if(at>=0)own.lost.splice(at,1);own.deck.push(source);seShuffle(side);done();};
 const effect=()=>{const options=origTatStartingEffects(side);if(!options.length){finish();return;}origChoose(side,source,'RaceStartingEffect',options.map((q,i)=>({args:[i],card:q.card,label:q.label,quote:q})),choice=>{const q=choice.quote,at=own.deck.indexOf(q.card);if(at>=0){own.deck.splice(at,1);settleHothEffect({...q,side});}finish();});};
 const epic=()=>seSetupTake(side,'Boonta Eve Podrace',source,c=>{if(c)(state.tableEffects??=[]).push({card:c,target:side,site:origRaceArena()});effect();});
 const pod=(who,optional,next)=>{const cards=origOwn(who).deck.filter(c=>c.type==='Podracer'&&!r.pods.some(p=>p.side===who&&p.card.id===c.id)&&withinDeploymentLimit(c,who));if(!cards.length){next();return;}origChoose(who,source,'RaceStartingPod',[...(optional?[{args:['pass'],label:'Keinen Podracer deployen'}]:[]),...cards.map(card=>({args:[card.instanceId],card,label:card.name}))],choice=>{if(choice.card&&OriginalTatooineRace.deploy(r,choice.card,who))origOwn(who).deck.splice(origOwn(who).deck.indexOf(choice.card),1);if(who!==side)seShuffle(who);next();});};
 seSetupTake(side,'Podrace Arena',source,c=>{if(c)seSetupLocation(side,c);pod(side,false,()=>pod(enemy,true,epic));});
};
ccInterruptProviders.push(({card,index,side,own,window:w,add})=>{
 if(!origEnabled())return;
 if(card.id==='Light:1917'&&w?.kind==='origBeforeRaceDestiny'&&w.side===side&&!w.raceReplacement)for(const t of own.hand.filter(t=>t!==card))add(card,index,'jp:orig:tat:podracePrep',[t.instanceId],t.name+' statt Race-Destiny verwenden',{pile:'Lost',jpResolve(parent,done){const at=own.hand.indexOf(t);if(at>=0){own.hand.splice(at,1);own.used.push(t);parent.raceReplacement={card:t,value:PremiereBattle.printedDestiny(t)??0,cancelled:false,substituted:true};}done();}});
 if(card.id==='Dark:2346'&&!w&&own.deck.length)add(card,index,'jp:orig:tat:enginesPeek',[],'Oberste drei Reservekarten ansehen und eine behalten',{pile:'Lost',jpResolve(_p,done){const cards=own.deck.slice(-3);origChoose(side,card,'EnginesPeek',cards.map(t=>({args:[t.instanceId],card:t,label:t.name})),choice=>{for(const t of cards)if(t!==choice.card){const at=own.deck.indexOf(t);if(at>=0)own.lost.push(own.deck.splice(at,1)[0]);}done();},{shown:cards});}});
});
const origTatWantBase={text:PremiereUnits.textSuppressed,draw:drawDestinySeries,lost:loseOwnedCard};
function origTatLukeSaberOnTable(){return origUnits().some(e=>origTitle(e.card)==="luke's lightsaber"||e.card.type==='Character'&&origTitle(enhPermanent(e.card,false))==="luke's lightsaber");}
PremiereUnits.textSuppressed=function(c){if(origEnabled()&&origTitle(c)==="luke's lightsaber"&&(state.tableEffects??[]).some(e=>e.card.id==='Dark:2887'&&!origTatWantBase.text(e.card)))return true;return origTatWantBase.text(c);};
drawDestinySeries=function(side,kind,count,modifier,done,rows=[]){if(origEnabled()&&kind==='battle'&&origTatLukeSaberOnTable())for(const e of origEffects('Dark:2887',PremiereGame.otherSide(side))){const n=e.card.originalStack?.length??0;modifier-=n;rows=rows.concat(V3Battle.row(-n,e.card,"You Want This, Don't You?"));}return origTatWantBase.draw(side,kind,count,modifier,done,rows);};
loseOwnedCard=function(c,side,...args){if(origEnabled()&&c.id==='Dark:2887')for(const stored of c.originalStack?.splice(0)??[])origTatWantBase.lost(stored,origOwner(stored),'support');return origTatWantBase.lost(c,side,...args);};
origProviders.push(side=>origEffects('Dark:2887',PremiereGame.otherSide(side)).map(e=>origOption(e.card,'wantOpponentCancel',[],'2 Force verlieren: You Want This, Don’t You? aufheben',()=>{dagoLoss(side,2,e.card.name,()=>hothCancelEffect(dagoOriginalEffect(e)));return true;})));
ccInterruptProviders.push(({card,index,side,enemy,window:w,add})=>{
 if(!origEnabled()||card.id!=='Dark:1397'||w?.kind!=='cloudCityHit'||w.side!==side||!ccPersona(w.target,'Luke')||!ccPersona(w.shot?.host,'Vader')||!/lightsaber/i.test(w.shot?.weapon?.name??'')||!origEntry(w.target)||forceBudget(side)<3)return;
 add(card,index,'jp:orig:tat:joinMe',[w.target.instanceId],'3 Force: Luke nach Used oder vor Forfeit schützen und später bekehren',{pile:'Lost',cost:3,jpResolve(parent,done){const target=parent.target;origChoose(enemy,card,'JoinMe',[{args:['used'],label:'Luke in eigenen Used Pile legen'},{args:['cross'],label:'Luke bleibt ohne Treffer, darf nicht forfeitet werden und wechselt am Zugende'}],choice=>{
  const at=origEntry(target);if(!at){done();return;}
  if(choice.args[0]==='used'){if(detachTableCard(at.side,at.slot,target))PremiereUnits.remove(target,c=>c===target?origOwn(origOwner(c)).used.push(c):loseOwnedCard(c,origOwner(c)),c=>loseOwnedCard(c,origOwner(c)));refreshBattleParticipants();done();return;}
  if(battleSession){battleSession.hitUnits[enemy]=(battleSession.hitUnits[enemy]??[]).filter(c=>c!==target);const i=origOwn(enemy).board[at.slot].indexOf(target);battleSession.weaponHits[enemy]=(battleSession.weaponHits[enemy]??[]).filter(n=>n!==i);target.originalJoinBattle=ccBattleKey();}
  delete target.hitForLoss;target.originalJoinTurn=origRaceTurn();(state.originalJoinPending??=[]).push({instanceId:target.instanceId,turn:origRaceTurn()});done();
 });}});
});
const origTatJoinBase=battleDamageOptions;
battleDamageOptions=function(side){return origTatJoinBase(side).filter(o=>!origEnabled()||!o.kind.toLowerCase().includes('forfeit')||o.card?.originalJoinBattle!==ccBattleKey());};
origTiming.push(event=>{
 if(event!=='turn:end')return [];const tasks=[];
 for(const p of [...state.originalJoinPending??[]])if(p.turn===origRaceTurn()){state.originalJoinPending.splice(state.originalJoinPending.indexOf(p),1);tasks.push(done=>{const at=origUnits().find(e=>e.card.instanceId===p.instanceId);if(at&&ccPersona(at.card,'Luke'))ccCrossLuke(at.card,at.slot);done();});}
 return tasks;
});
const origTatCampActive=()=>origEnabled()&&(origEffects('Light:2516').length||origEffects('Dark:1146').length);
const origTatCampBay=slot=>origTatCampActive()&&state.locations[slot]?.locationTags?.includes('Docking Bay')&&!origBattleground(slot);
const origTatCampBase={cost:crewDeployCost,generation:forceFromLocations};
crewDeployCost=function(c,side,loc,...args){let n=origTatCampBase.cost(c,side,loc,...args);if(!origEnabled()||n===null||!PremiereUnits.hasSubtype(c,'Alien'))return n;const slot=state.locations.indexOf(loc);if(!origOnPlanet(slot,'tatooine'))return n;
 for(const e of origEffects().filter(e=>origOwner(e.card)!==side&&origTatId(e.card,'Light:2516','Dark:1146'))){const nonUnique=c.uniquenessLimit!==1,jedi=origUnits().some(u=>u.side===origOwner(e.card)&&u.slot===slot&&!u.unavailable&&origTatJedi(u.card));const extra=nonUnique&&jedi?4:nonUnique||jedi?2:1;n+=costTerm(extra,e.card,'Tatooine: gegnerischer Alien deploy +'+extra,slot);}return n;};
forceFromLocations=function(side,...args){return origTatCampBase.generation(side,...args);};
const origTatBlown=name=>state.locations.some(c=>c?.blownAway&&origTitle(c)===name);
const origTatStarshipBase=openDeploymentReaction;
openDeploymentReaction=function(side,cards,...args){const result=origTatStarshipBase(side,cards,...args);if(origEnabled())for(const c of cards){
 const at=origEntry(c);if(c.type!=='Starship'||c.uniquenessLimit!==1||!at||!isSystem(state.locations[at.slot]))continue;
 if(origTatBlown('death star'))for(const e of origEffects('Light:1070',side))PremiereGame.retrieveForce(state,side,3);
 if(origTatBlown('alderaan')&&/star destroyer/i.test(c.subType??''))for(const e of origEffects('Dark:31',side))PremiereGame.retrieveForce(state,side,3);
 }return result;};
origProviders.push(side=>{
 if(state.activeSide!==side||state.phase!==2||battleSession)return [];const out=[];
 if(origTatBlown('death star'))for(const e of origEffects('Light:1070',side))if(!origUsed(e.card,'greatShotDeploy'))for(const pile of ['hand','deck'])out.push(...jpDeployOptions(side,e.card,pile,c=>c.type==='Starship',{free:true}).map(o=>({...o,resolve:s=>{if(origUsed(e.card,'greatShotDeploy'))return false;const r=o.resolve(s);if(r){origMark(e.card,'greatShotDeploy');seShuffle(side);}return r;}})));
 return out;
});
const origTatStrike=side=>origTitle(seObjective(side)?.card)==='rebel strike team'||origEffects(null,side).some(e=>origTitle(e.card)==='rebel strike team');
const origTatShieldBase={generation:forceFromLocations};
forceFromLocations=function(side,...args){const result=origTatShieldBase.generation(side,...args);if(origEnabled()&&origTatStrike(side)&&origEffects('Light:2542',side).length)for(const [i,c]of state.locations.entries())if(c&&!c.blownAway&&isSite(c)&&origOnPlanet(i,'endor'))result.count+=typeof origGenerationTerm==='function'?origGenerationTerm(side,i,1,origEffects('Light:2542',side)[0].card):1;return result;};
origProviders.push(side=>{if(state.phase!==2||state.activeSide!==side||battleSession||!origTatStrike(side))return [];return origEffects('Light:2542',side).flatMap(e=>jpDeployOptions(side,e.card,'deck',c=>isSite(c)&&/back door/.test(origTitle(c))));});
const origTatBunkerBase=enBlowSite;
enBlowSite=function(slot){const bunker=origEnabled()&&state.locations[slot]&&!state.locations[slot].blownAway&&seSetupMatch(state.locations[slot],'Bunker'),effects=bunker?origEffects('Light:2542'):[];const r=origTatBunkerBase(slot);if(bunker&&state.locations[slot]?.blownAway)for(const e of effects){const side=origOwner(e.card),enemy=PremiereGame.otherSide(side);PremiereGame.retrieveForce(state,side,8);origOwn(enemy).used.push(...origOwn(enemy).hand.splice(0));}return r;};
const origTatDoubleBase={stats:craftStats,loss:hothForceLoss,attack:ds2AttackCore,draw:drawDestinySeries};
craftStats=function(c,slot,...args){const s=origTatDoubleBase.stats(c,slot,...args);if(origEnabled()&&ds2Sector(state.locations[slot])&&PremiereUnits.fighter(c)&&origEffects('Dark:2756',PremiereGame.otherSide(origOwner(c))).length&&Number.isFinite(s.maneuver))s.maneuver=Math.max(0,s.maneuver-5);return s;};
hothForceLoss=function(side,n,reason,done){if(origEnabled()&&side==='Light'&&ds2Epic()?.card.name===reason&&origEffects('Dark:2756','Dark').length)n++;return origTatDoubleBase.loss(side,n,reason,done);};
ds2AttackCore=function(source,ship){if(!origEnabled())return origTatDoubleBase.attack(source,ship);const old=state.originalTatooineCoreAttack;state.originalTatooineCoreAttack=origOwner(ship);try{return origTatDoubleBase.attack(source,ship);}finally{state.originalTatooineCoreAttack=old;}};
drawDestinySeries=function(side,kind,count,modifier,done,rows=[]){if(origEnabled()&&kind==='epic'&&state.originalTatooineCoreAttack===side&&origEffects('Dark:2756',PremiereGame.otherSide(side)).length){const e=origEffects('Dark:2756',PremiereGame.otherSide(side))[0];modifier-=2;rows=rows.concat(V3Battle.row(-2,e.card,'We Shall Double Our Efforts: Death-Star-II-Angriff'));}return origTatDoubleBase.draw(side,kind,count,modifier,done,rows);};
const origTatMiningFlipBase=seObjectiveChange;
seObjectiveChange=function(side,flipped,...args){if(origEnabled()&&!flipped&&seObjective(side)?.card.id==='Light:5817'&&seObjective(side).flipped&&origEffects('Light:1424',side).length)return false;return origTatMiningFlipBase(side,flipped,...args);};
origContinuousProviders.push(()=>{
 for(const e of origEffects('Light:1424')){
  const side=origOwner(e.card),objective=seObjective(side);
  if(objective?.card.id==='Light:5817'&&!objective.flipped&&!objective.outOfPlay&&state.locations.filter((c,i)=>isSite(c)&&/cloud city/.test(origTitle(c))&&origControl(side,i)).length>=2&&state.locations.some((c,i)=>isSystem(c)&&origTitle(c)==='bespin'&&origOccupy(side,i)))seObjectiveChange(side,true,'Keeping The Empire Out Forever');
 }
});
origProviders.push(side=>{
 const objective=seObjective(side),own=origOwn(side);if(objective?.card.id!=='Light:5817'||!objective.flipped||objective.outOfPlay||!own.force.length)return [];
 return origEffects('Light:1424',side).filter(e=>!origUsed(e.card,'keepingSearch')).map(e=>origOption(e.card,'keepingSearch',[],'Eine Karte aus Force Pile auf die Hand nehmen',()=>{origMark(e.card,'keepingSearch');origSearch(side,e.card,'force',()=>true,()=>{const shuffled=PremiereGame.shuffle(own.force,state.game);own.force.splice(0,own.force.length,...shuffled);});return true;}));
});
origProviders.push(side=>{
 if(state.activeSide!==side||state.phase!==2||battleSession||origRace().winner!==side)return [];
 return origOwn(side).hand.filter(c=>c.id==='Light:1205'&&withinDeploymentLimit(c,side)).map(c=>origOption(c,'iDidItDeploy',[],'I Did It! als Epic Event auf den Tisch',()=>{origOwn(side).hand.splice(origOwn(side).hand.indexOf(c),1);(state.tableEffects??=[]).push({card:c,target:side});return true;}));
});
const origTatMosBase={power:cardPowerModifier,forfeit:cardForfeitValueAt,drain:forceDrainEffects};
cardPowerModifier=function(c,side,slot,...args){let n=origTatMosBase.power(c,side,slot,...args);if(origEnabled()&&state.locations[slot]?.id==='Dark:2467'&&side==='Dark'&&origTatSmuggler(c))n+=combatTerm(1,state.locations[slot],'Mos Espa: Schmuggler/Dieb');return n;};
cardForfeitValueAt=function(c,side,slot,...args){let n=origTatMosBase.forfeit(c,side,slot,...args);if(origEnabled()&&n!==null&&state.locations[slot]?.id==='Dark:2467'&&side==='Dark'&&origTatSmuggler(c))n+=V3Forfeit.add(1,state.locations[slot],'Mos Espa: Schmuggler/Dieb');return n;};
forceDrainEffects=function(side,slot,...args){let p=origTatMosBase.drain(side,slot,...args);if(origEnabled()&&p&&state.locations[slot]?.id==='Dark:2467'&&side==='Light'&&!origAt(side,slot).some(e=>origTatSmuggler(e.card)))p=V3DrainTrace.modify(p,[V3DrainTrace.term('modifier',-1,state.locations[slot],'Mos Espa: kein eigener Schmuggler/Dieb',slot)]);return p;};
origProviders.push(side=>{
 const out=[],own=origOwn(side);
 for(const e of origEffects('Light:335',side)){
  const c=e.card;
  if(state.activeSide===side&&state.phase===2&&!origUsed(c,'briskyDeploy','game'))out.push(...jpDeployOptions(side,c,'deck',t=>ccPersona(t,'Jar Jar')).map(o=>({...o,resolve:s=>{const r=o.resolve(s);if(r)origMark(c,'briskyDeploy','game');return r;}})));
  if(forceBudget(side)>=3)for(const t of c.originalJarJar??[])out.push(origOption(c,'briskyReturn',[t.instanceId],'Jar Jar auf die Hand (3 Force)',()=>{spendForce(side,3);c.originalJarJar.splice(c.originalJarJar.indexOf(t),1);own.hand.push(t);return true;}));
 }
 return out;
});
origResponses.push((side,w)=>{
 if(w.kind!=='originalCharacterLost'||w.side!==side||!ccPersona(w.target,'Jar Jar')||!isSite(state.locations[w.site])||!origOwn(side).lost.includes(w.target))return [];
 return origEffects('Light:335',side).map(e=>origOption(e.card,'briskySave',[],'Verlorenen Jar Jar auf Brisky Morning Munchen legen',()=>{const lost=origOwn(side).lost,at=lost.indexOf(w.target);if(at<0)return false;lost.splice(at,1);(e.card.originalJarJar??=[]).push(w.target);return true;}));
});
origProviders.push(side=>{
 const out=[],own=origOwn(side);
 for(const e of origEffects(null,side)){
  const c=e.card;
  if(c.id==='Light:1205'){
   const event=origRaceEvent();if(event&&!origUsed(c,'iDidItRetrieve','game'))out.push(origOption(c,'iDidItRetrieve',[],'Boonta Eve Podrace aus dem Spiel: 4 Force zurückerhalten',()=>{origMark(c,'iDidItRetrieve','game');const original=dagoOriginalEffect(event),list=state.tableEffects,at=list.indexOf(original);if(at>=0){list.splice(at,1);(state.outOfPlay??=[]).push(event.card);PremiereGame.retrieveForce(state,side,4);}return true;}));
   if(state.activeSide===side&&state.phase===1&&!origUsed(c,'iDidItBottom')&&own.lost.length&&state.locations.some((l,i)=>isSite(l)&&origBattleground(i)&&origOccupy(side,i))&&state.locations.some((l,i)=>isSystem(l)&&origBattleground(i)&&origOccupy(side,i)))out.push(origOption(c,'iDidItBottom',[],'Unterste Lost-Karte auf Force Pile legen',()=>{origMark(c,'iDidItBottom');own.force.push(own.lost.shift());return true;}));
  }
  if(c.id==='Dark:31'&&(c.originalMillionUses??0)<2)for(const pile of ['deck','lost'])if(own[pile].some(t=>origTitle(t)==='commence primary ignition'))out.push(origOption(c,'millionSearch',[pile],'Commence Primary Ignition aus '+pile+' auf die Hand',()=>{c.originalMillionUses=(c.originalMillionUses??0)+1;origSearch(side,c,pile,t=>origTitle(t)==='commence primary ignition');return true;}));
  if(c.id==='Dark:2882'&&!origUsed(c,'landingSearch','game')&&own.deck.some(t=>origTitle(t)==='walker garrison'||PremiereLocations.hothMarker(t)===3))out.push(origOption(c,'landingSearch',[],'Walker Garrison und 3rd Marker suchen',()=>{origMark(c,'landingSearch','game');origSearch(side,c,'deck',t=>origTitle(t)==='walker garrison',()=>origSearch(side,c,'deck',t=>PremiereLocations.hothMarker(t)===3));return true;}));
 }
 return out;
});
origTiming.push(event=>{
 const tasks=[],side=state.activeSide,enemy=PremiereGame.otherSide(side);
 if(event==='turn:end')for(const e of origEffects('Light:1205',enemy))tasks.push(done=>origChoose(side,e.card,'IDidItEnd',[{args:['lose'],label:'2 Force verlieren'},{args:['pile'],label:'Force Pile auf Used Pile legen'}],choice=>{if(choice.args[0]==='lose')dagoLoss(side,2,e.card.name,done);else{origOwn(side).used.push(...origOwn(side).force.splice(0));done();}}));
 if(event==='phase:start'&&state.phase===1)for(const e of origEffects('Dark:2882',side)){const n=state.locations.filter((l,i)=>PremiereLocations.hothMarker(l)!==null&&origOccupy(side,i)&&origAt(side,i).some(e=>/AT-AT/i.test(e.card.subType??''))).length;if(n)tasks.push(done=>dagoLoss(enemy,n,e.card.name,done));}
 return tasks;
});
origContinuousProviders.push(()=>{
 const r=origRace();if(!origRaceActive())return;
 if(state.phase===5&&state.activeSide==='Light')for(const p of r.pods)if(p.card.id==='Light:110'&&origRaceTotal('Dark')>OriginalTatooineRace.total(p))p.catchupTurn=origRaceTurn()+1;
 if(state.phase!==4||state.pendingCardView||PremiereGame.responseWindow(state.game))return;const winner=OriginalTatooineRace.winner(r);if(!winner)return;
 r.winner=winner;r.resolving=true;r.finished=true;
 const loser=PremiereGame.otherSide(winner),box=origEffects('Dark:2747').length?5:0;
 const loss=typeof origR3PodraceLoss==='function'?origR3PodraceLoss(loser,6+box,r,winner):6+box;
 origRaceRetrieve(winner,6+box,()=>dagoLoss(loser,loss,'Boonta Eve Podrace',()=>{OriginalTatooineRace.cleanup(r,(side,c)=>origOwn(side).used.push(c),(side,c)=>origOwn(side).lost.push(c));r.resolving=false;}));
});
const origTatBase={drain:forceDrainEffects,battle:canInitiateBattleFor};
function origRaceArenaClosed(slot){return origEnabled()&&slot===origRaceArena()&&(origRace().resolving||origRaceTotal('Light')>0||origRaceTotal('Dark')>0);}
forceDrainEffects=function(side,slot,...args){return origRaceArenaClosed(slot)?null:origTatBase.drain(side,slot,...args);};
canInitiateBattleFor=function(side,slot,...args){return origRaceArenaClosed(slot)?false:origTatBase.battle(side,slot,...args);};
function origTatDiscardTriples(side,enemy,done){const hand=origOwn(enemy).hand,counts=new Map();for(const c of hand)counts.set(origTitle(c),(counts.get(origTitle(c))??0)+1);origChoose(side,{name:'Hand aufdecken'},'RevealTriples',[{args:['done'],label:'Aufgedeckte Hand bestätigen'}],()=>{for(const c of [...hand])if(counts.get(origTitle(c))>=3){hand.splice(hand.indexOf(c),1);origOwn(enemy).lost.push(c);}done();},{shown:[...hand],publicView:true});}
ccInterruptProviders.push(({card,index,side,enemy,own,window,add})=>{
 if(!origEnabled()||card.set!=='11')return;
 const offer=(key,args,label,resolve,extra={})=>add(card,index,'jp:orig:tat:'+key,args,label,{pile:'Lost',jpResolve:resolve,...extra});
 const r=origRace(),pods=origRaceAll();
 if(card.id==='Light:35'&&!window){
  if(pods.some(p=>p.stack.length))offer('stepBack',[],'Oberste Race-Destiny jedes Podracers nach Used',(_p,done)=>{for(const p of pods)if(p.stack.length)origRaceReturn(p,p.stack.at(-1));done();});
  if(own.hand.filter(c=>c!==card).length>=3&&own.lost.some(c=>c.type==='Character'))offer('stepRecover',[],'3 zufällige Handkarten verlieren: Charakter aus Lost auf die Hand',(_p,done)=>origSearch(side,card,'lost',c=>c.type==='Character',()=>done()),{origTatHandRandom:3});
 }
 if(['Light:1582','Dark:1907'].includes(card.id)&&!window){
  if(origRaceActive()){
   for(const p of pods){if(p.side===side&&p.damaged&&forceBudget(side)>=1)offer('repair',[p.card.instanceId],'1 Force: '+p.card.name+' reparieren',(_p,done)=>{OriginalTatooineRace.repair(p);done();},{cost:1});offer('damage',[p.card.instanceId],p.card.name+' beschädigen',(_p,done)=>drawDestinySeries(side,'podracerDamage',1,0,ds=>{const n=PremiereBattle.total(ds);if(n!==null&&n>PremiereBattle.printedDestiny(p.card))OriginalTatooineRace.damage(p);done();}));}
  }
  if(card.id==='Light:1582'&&battleSession&&origOwn(enemy).lost.length)offer('losingTrack',[],'Oberste gegnerische Lost-Karte auf Reserve legen',(_p,done)=>{origOwn(enemy).deck.push(origOwn(enemy).lost.pop());done();},{pile:'Used'});
  if(card.id==='Dark:1907'&&forceBudget(side)>=3)offer('pitReveal',[],'3 Force: gegnerische Hand aufdecken; Drillinge verlieren',(_p,done)=>origTatDiscardTriples(side,enemy,done),{cost:3});
 }
 if(card.id==='Light:1764'&&!window){
  if(origRaceActive()&&Math.abs(origRaceTotal(side)-origRaceTotal(enemy))<4)offer('neckBlock',[],'1 Force verlieren: nächste Race-Destiny des Gegners verhindern',(_p,done)=>{r.blocked[enemy]=origRaceTurn()+1;done();},{lossCost:1});
  if(lifeForceRemainingSafe(side)<10&&lifeForceRemainingSafe(enemy)<10)offer('neckRetrieve',[],'Beide Spieler erhalten 4 Force zurück',(_p,done)=>{PremiereGame.retrieveForce(state,side,4);PremiereGame.retrieveForce(state,enemy,4);done();});
 }
 if(card.id==='Dark:1148'&&!window&&state.activeSide===side&&state.phase===1&&origRaceActive()&&forceBudget(side)>=2)for(const p of pods.filter(p=>p.side===enemy&&OriginalTatooineRace.stacks(r,side).some(q=>Math.abs(OriginalTatooineRace.total(q)-OriginalTatooineRace.total(p))<=4)))offer('hitRacer',[p.card.instanceId],'2 Force: '+p.card.name+' angreifen',(_p,done)=>{drawDestinySeries(side,'podracerDamage',1,0,ds=>{const n=PremiereBattle.total(ds);if(n!==null&&n>PremiereBattle.printedDestiny(p.card)){OriginalTatooineRace.damage(p);r.blocked[enemy]=origRaceTurn();}done();});},{cost:2});
 if(card.id==='Dark:1918'&&!window&&origRaceActive())for(const p of pods.filter(p=>p.stack.length))offer('collision',[p.card.instanceId],'1 Force verlieren: zufällige Race-Destiny auf Besitzerhand',(_p,done)=>{origRaceReturn(p,p.stack[Math.floor(PremiereGame.random(state.game)*p.stack.length)],'hand');done();},{lossCost:1});
 if(['Light:390','Dark:1918'].includes(card.id)&&window?.kind==='originalReserveVerified'&&window.side===side)for(const t of origOwn(enemy).deck.filter(c=>c.type==='Interrupt'))offer('verifiedRemove',[t.instanceId],t.name+' aus gegnerischer Reserve aus dem Spiel',(_p,done)=>{origOwn(enemy).deck.splice(origOwn(enemy).deck.indexOf(t),1);(state.outOfPlay??=[]).push(t);done();},{pile:'Used'});
 if(card.id==='Light:390'&&window?.kind==='destiny'&&!window.cancelled&&!window.draw?.cancelled&&window.side===enemy&&['battle','wattoCube'].includes(window.purpose))offer('changeOdds',[],'Gegnerische Destiny −1',(parent,done)=>{V3Battle.drawChange(parent.draw,parent.draw.value-1,card,'Changing The Odds');done();},{pile:'Used'});
 if(card.id==='Light:2614'&&window?.card&&!window.cancelled&&['Dark:1148','Dark:1918'].includes(window.card.id))offer('racerCancel',[],'Hit Racer oder Podracer Collision aufheben',(parent,done)=>{PremiereGame.cancelResponse(state.game,parent);done();});
 if(['Light:818','Dark:2886'].includes(card.id)&&!window&&own.deck.length&&origOwn(enemy).deck.length)offer('eitherWay',[],'Gegner wählt Aktivierung oder Rückgewinnung',(_p,done)=>origChoose(enemy,card,'EitherWay',[{args:['activate'],label:'Bis 2 Force aktivieren; Gegner bis 4'},{args:['retrieve'],label:'1 Force zurückerhalten; Gegner 3'}],choice=>{
  if(choice.args[0]==='retrieve'){PremiereGame.retrieveForce(state,enemy,1);PremiereGame.retrieveForce(state,side,3);done();return;}
  const activation=(s,max,next)=>origChoose(s,card,'EitherActivate',Array.from({length:Math.min(max,origOwn(s).deck.length)+1},(_,n)=>({args:[n],label:n+' Force aktivieren'})),choice=>{PremiereGame.moveTop(origOwn(s).deck,origOwn(s).force,choice.args[0]);next();});activation(enemy,2,()=>activation(side,4,done));
 }));
 if(card.id==='Light:893'){
  if(window?.kind==='battleInitiated'&&own.used.length)offer('eventualTop',[],'Oberste Used-Karte auf Reserve',(parent,done)=>{own.deck.push(own.used.pop());done();},{pile:'Used'});
  if(!window&&forceBudget(side)>=3)offer('eventualReveal',[],'3 Force: gegnerische Drillinge verlieren',(_p,done)=>origTatDiscardTriples(side,enemy,done),{cost:3});
 }
});
// Responses supplied by cards on the table retain their physical source.
origResponses.push((side,w)=>{
 const out=[],enemy=PremiereGame.otherSide(side),r=origRace();
 if(!w.cancelled&&w.card&&['Light:1582','Light:1764'].includes(w.card.id)&&origRaceAll().some(p=>p.card.id==='Dark:2195'))for(const p of r.pods.filter(p=>p.side===side&&p.card.id==='Dark:795'))out.push(origOption(p.card,'dudCancel',[],"Dud Bolt's Podracer verlieren: Interrupt aufheben",()=>{if(PremiereGame.responseWindow(state.game)!==w||w.cancelled||!r.pods.includes(p)||PremiereGame.cancelResponse(state.game,w)===false)return false;for(const d of [...p.stack])origRaceReturn(p,d);r.pods.splice(r.pods.indexOf(p),1);origOwn(side).lost.push(p.card);return true;}));
 return out;
});
const origTatLossBase=loseTableCard;
loseTableCard=function(side,slot,c,...args){const sabers=(c.weapons??[]).filter(w=>/lightsaber/i.test(w.name)),hadSaber=ownLightsaber(c),aurra=origEnabled()?origTatPresent(PremiereGame.otherSide(side),slot).filter(c=>origTatId(c,'Dark:172','Dark:6105')):[];const r=origTatLossBase(side,slot,c,...args);if(origEnabled()&&c.type==='Character'&&origOwn(origOwner(c)).lost.includes(c))queueRuleResponse({kind:'originalCharacterLost',side:origOwner(c),target:c,site:slot,hadSaber,sabers,aurra});return r;};
ccInterruptProviders.push(({card,index,side,enemy,own,window:w,add})=>{
 if(!origEnabled()||card.set!=='11')return;
 if(card.id==='Light:29'&&w?.kind==='originalCharacterLost'&&w.side===side&&w.hadSaber&&own.lost.includes(w.target))add(card,index,'jp:orig:tat:resilienceRecover',[w.target.instanceId],w.target.name+' aus Lost auf die Hand',{pile:'Lost',jpResolve(parent,done){const at=own.lost.indexOf(parent.target);if(at>=0)own.hand.push(own.lost.splice(at,1)[0]);done();}});
 if(card.id==='Light:840'){
  if(!w)for(const e of origEffects().filter(e=>origTitle(e.card)==='overseeing it personally'))add(card,index,'jp:orig:tat:endReignCancel',[e.card.instanceId],'Overseeing It Personally aufheben',{pile:'Used',jpResolve(_p,done){hothCancelEffect(dagoOriginalEffect(e));done();}});
  if(!w&&forceBudget(side)>=4)for(const e of origUnits().filter(e=>e.side===enemy&&!e.unavailable&&ccPersona(e.card,'Vader')))add(card,index,'jp:orig:tat:endReignVader',[e.card.instanceId],'4 Force: Vaders Spieltext bis Zugende aufheben',{pile:'Used',cost:4,jpResolve(_p,done){seTargetTurn(e.card,card,'textOff',origRaceTurn());done();}});
  if(w?.kind==='originalCharacterLost'&&ccPersona(w.target,'Emperor'))add(card,index,'jp:orig:tat:endReignEmperor',[],'Destiny ziehen: Gegner verliert so viel Force',{pile:'Lost',jpResolve(_p,done){drawDestinySeries(side,'endReign',1,0,ds=>dagoLoss(enemy,PremiereBattle.total(ds)??0,card.name,done));}});
 }
});
origResponses.push((side,w)=>{
 if(w.kind!=='originalCharacterLost'||w.side===side)return [];
 const out=[];for(const c of w.aurra??[])if(origOwner(c)===side&&origLive(c)&&!origUsed(c,'aurraSteal'))for(const saber of w.sabers.filter(s=>origOwn(origOwner(s)).lost.includes(s)))out.push(origOption(c,'aurraSteal',[saber.instanceId],saber.name+' als gestohlenes Lichtschwert nehmen',()=>{origMark(c,'aurraSteal');const lost=origOwn(origOwner(saber)).lost;lost.splice(lost.indexOf(saber),1);saber.originalStolen=true;(c.weapons??=[]).push(saber);return true;}));return out;
});
const origTatAurraBase=PremiereUnits.canUseWeapon;
PremiereUnits.canUseWeapon=function(game,c,w,...args){if(origEnabled()&&origTatId(c,'Dark:172','Dark:6105')&&w.originalStolen&&/lightsaber/i.test(w.name)&&origLive(c)&&origLive(w))return true;return origTatAurraBase(game,c,w,...args);};
const origTatDenebLossBase=PremiereGame.lossChoices;
PremiereGame.lossChoices=function(game,side,preferred){
 const loss=game.pendingForceLoss;
 if(origEnabled()&&game===state&&loss?.reason==='drain'&&loss.payer===side&&origOwn(side).force.length&&!origAll().some(e=>origTitle(e.card)==='graak')&&origAll(PremiereGame.otherSide(side),'Light:699').some(e=>origBattleground(e.slot)&&(e.slot===loss.locationIndex||adjacentSites(e.slot,loss.locationIndex))))preferred='force';
 return origTatDenebLossBase(game,side,preferred);
};
const origTatMaulTheftBase=theftTargets;
theftTargets=function(...args){return origTatMaulTheftBase(...args).filter(e=>!origEnabled()||e.card.id!=='Dark:1658'||!(e.carriers??[]).some(c=>ccPersona(c,'Maul')));};
const origTatFiringBase=shootWeapon;
shootWeapon=function(side,shot,done){if(!origEnabled())return origTatFiringBase(side,shot,done);const old=state.originalTatooineShot;state.originalTatooineShot=shot;return origTatFiringBase(side,shot,()=>{state.originalTatooineShot=old;done();});};
ccInterruptProviders.push(({card,index,side,own,window:w,add})=>{
 if(!origEnabled())return;
 if(card.id==='Dark:2695'&&w?.kind==='destiny'&&!w.cancelled&&!w.draw?.cancelled&&w.purpose==='weapon'&&w.side===side&&state.originalTatooineShot&&state.originalTatooineShot!==state.seFiringShot&&/lightsaber/i.test(state.originalTatooineShot.weapon?.name??''))add(card,index,'jp:orig:tat:angerWeapon',[],'Gezogene Lichtschwert-Destiny +1',{pile:'Used',jpResolve(parent,done){V3Battle.drawChange(parent.draw,parent.draw.value+1,card,"Vader's Anger");done();}});
 if(card.id==='Dark:2550'&&w?.kind==='battleEnd'&&w.winner===side&&(w.participants?.[side]??[]).some(c=>c.subType==='Imperial'&&cardAbility(c)>2))for(const e of origEffects('Light:1207').filter(e=>e.card.support?.length))add(card,index,'jp:orig:tat:conflictRecover',[e.card.instanceId],'Zufällige Karte von I Feel The Conflict auf die Hand',{pile:'Used',seSenseImmune:true,jpResolve(_p,done){const stack=e.card.support,i=Math.floor(PremiereGame.random(state.game)*stack.length);own.hand.push(stack.splice(i,1)[0]);done();}});
});
const origTatSorryBase={allowed:ccCardPlayAllowed,interrupts:hothInterruptOptions};
const origTatProhibited=(c,side)=>origEnabled()&&origEffects('Dark:1232',side).length&&['scanning crew','imperial barrier'].includes(origTitle(c));
ccCardPlayAllowed=function(c,side,...args){return !origTatProhibited(c,side)&&origTatSorryBase.allowed(c,side,...args);};
hothInterruptOptions=function(side,w=null){return origTatSorryBase.interrupts(side,w).filter(o=>!origTatProhibited(o.card,side));};
origProviders.push(side=>{
 const out=[],own=origOwn(side);
 for(const e of origEffects('Dark:1232',side))if(!origUsed(e.card,'sorrySearch','game')&&(origEffects().some(e=>origTitle(e.card)==='this deal is getting worse all the time')||origTitle(seObjective(side)?.card)==='this deal is getting worse all the time')){
  const valid=c=>isSite(c)&&/cloud city/.test(origTitle(c))&&c.locationTags?.includes('Interior')&&c.icons.light>0&&c.icons.dark>0;
  if(own.deck.some(valid))out.push(origOption(e.card,'sorrySearch',[],'Bis zwei innere Cloud-City-Battlegrounds aus Reserve nehmen',()=>{origMark(e.card,'sorrySearch','game');let left=2;const next=()=>{const cards=own.deck.filter(valid);if(!left||!cards.length){seShuffle(side);return;}origChoose(side,e.card,'SorrySearch',[{args:['done'],label:'Suche beenden'},...cards.map(card=>({args:[card.instanceId],card,label:card.name}))],choice=>{if(!choice.card){seShuffle(side);return;}own.deck.splice(own.deck.indexOf(choice.card),1);own.hand.push(choice.card);left--;next();});};next();return true;}));
 }return out;
});
origContinuousProviders.push(()=>{
 const seen=state.originalTatooineSeenOut??=[];
 for(const c of state.outOfPlay??[])if(!seen.includes(c.instanceId)){seen.push(c.instanceId);if(ccPersona(c,'Obi-Wan'))queueRuleResponse({kind:'origObiOut',side:origOwner(c),target:c});}
});
const origTatImmediateBase={options:hothEffectOptions,settle:settleHothEffect,draw:drawDestinySeries};
hothEffectOptions=function(side,w=null){const out=origTatImmediateBase.options(side,w);if(!origEnabled()||!w)return out;for(const [index,card]of origOwn(side).hand.entries()){
 if(!withinDeploymentLimit(card,side))continue;
 if(card.id==='Light:1203'&&w.kind==='origObiOut'&&forceBudget(side)>=1)out.push({card,index,choice:[index,'origCantBelieve'],cost:1,label:card.name+' nach Obi-Wans Verlust'});
 if(card.id==='Light:2801'&&w.kind==='cloudCityDuelBegin'&&!w.cancelled&&w.side!==side)for(const host of w.duel?.participants?.[side]??[])if(origTatJedi(host)&&!host.captured)for(const [to,loc]of state.locations.entries())if(isSite(loc)&&adjacentSites(w.site,to)&&dagoRelocationAllowed(side,host,w.site,to,'What Was It'))out.push({card,index,choice:[index,'origWhatWasIt',host.instanceId,to],host,origTo:to,origParent:w,cost:0,label:card.name+' · '+host.name+' nach '+loc.name});
 }return out;};
settleHothEffect=function(frame){if(!origEnabled()||!origTatId(frame.card,'Light:1203','Light:2801'))return origTatImmediateBase.settle(frame);if(frame.cancelled){loseOwnedCard(frame.card,frame.side);return;}
 const e={card:frame.card,target:frame.side,host:frame.host};(state.tableEffects??=[]).push(e);if(frame.host)(frame.host.attachments??=[]).push(frame.card);
 if(frame.card.id==='Light:2801'){frame.origParent.cancelled=true;const at=origEntry(frame.host);if(at&&detachTableCard(frame.side,at.slot,frame.host))origOwn(frame.side).board[frame.origTo].push(frame.host);}
};
drawDestinySeries=function(side,kind,count,modifier,done,rows=[]){if(origEnabled()&&kind==='cloudCityDuel')for(const e of origEffects('Light:2801',side)){modifier++;rows=rows.concat(V3Battle.row(1,e.card,'What Was It: Duell-Destiny +1'));}return origTatImmediateBase.draw(side,kind,count,modifier,done,rows);};
origResponses.push((side,w)=>{
 if(w.kind!=='battle'||!isSite(state.locations[w.site])||!forceBudget(side))return [];
 return origEffects('Light:1203',side).filter(e=>!w.originalCantBelieve?.includes(e.card.instanceId)).map(e=>origOption(e.card,'cantBelievePower',[],'1 Force: gesamte Power im begonnenen Kampf +5',()=>{spendForce(side,1);(w.originalCantBelieve??=[]).push(e.card.instanceId);battleSession[side.toLowerCase()+'PowerMod']=(battleSession[side.toLowerCase()+'PowerMod']??0)+5;return true;}));
});
origAbilityOverrides.push(({side,slot})=>{
 if(!origEnabled()||!isSite(state.locations[slot]))return null;
 const maul=origAt(PremiereGame.otherSide(side),slot).find(e=>origTatId(e.card,'Dark:629','Dark:6219'));
 if(maul&&!origUnits().some(e=>e.side===side&&e.slot===slot&&!e.unavailable&&e.card.type==='Character'&&cardAbility(e.card)>3))return {value:0,source:maul.card,label:'Darth Maul: gegnerische Gesamt-Ability = 0'};
 for(const e of origEffects('Dark:1980',side)){
  const aurra=origEntry(e.host);if(aurra?.slot!==slot||!origLive(e.host))continue;
  if(!origUnits().some(u=>u.side===side&&u.slot===slot&&u.card!==e.host&&!u.unavailable&&(u.card.type==='Character'||cardAbility(u.card)>0)))return {value:0,source:e.card,label:'Quietly Observing: Aurra allein, Gesamt-Ability = 0'};
 }
 return null;
});
const origTatQuietBase={options:hothEffectOptions,settle:settleHothEffect};
hothEffectOptions=function(side,w=null){const out=origTatQuietBase.options(side,w);if(!origEnabled()||w||battleSession||state.activeSide!==side||state.phase!==2)return out;for(const [index,card]of origOwn(side).hand.entries())if(card.id==='Dark:1980'&&withinDeploymentLimit(card,side))for(const e of origAll(side).filter(e=>origTatId(e.card,'Dark:172','Dark:6105')))out.push({card,index,choice:[index,'origQuiet',e.card.instanceId],host:e.card,cost:0,label:card.name+' auf '+e.card.name});return out;};
settleHothEffect=function(frame){if(!origEnabled()||frame.card.id!=='Dark:1980')return origTatQuietBase.settle(frame);if(frame.cancelled){loseOwnedCard(frame.card,frame.side);return;}(frame.host.attachments??=[]).push(frame.card);(state.tableEffects??=[]).push({card:frame.card,target:frame.side,host:frame.host});};
origProviders.push(side=>{
 if(state.activeSide!==side||state.phase!==4||battleSession)return [];const out=[];
 for(const e of origEffects('Dark:1980',side)){
  const aurra=e.host,at=origEntry(aurra);if(!at)continue;
  for(const host of origTatPresent(PremiereGame.otherSide(side),at.slot))for(const saber of (host.weapons??[]).filter(w=>/lightsaber/i.test(w.name)&&!(w.id==='Dark:1658'&&ccPersona(host,'Maul'))))out.push(origOption(e.card,'quietSteal',[saber.instanceId],'Quietly Observing verlieren: '+saber.name+' stehlen',()=>{hothCancelEffect(dagoOriginalEffect(e));drawDestinySeries(side,'quietSteal',1,0,ds=>{const n=PremiereBattle.total(ds);if(n!==null&&n>3&&host.weapons.includes(saber)&&origEntry(aurra)){host.weapons.splice(host.weapons.indexOf(saber),1);saber.originalStolen=true;(aurra.weapons??=[]).push(saber);}});return true;}));
 }return out;
});
PremiereUnits.registerExpansion({capacities:[['Light:877',{pilot:0,passenger:2}]]});
const origTatEopieBase={ability:cardAbility,travel:travelOptions,draws:battleDestinyDrawCount,generation:forceFromLocations};
const origTatJarJarDeployBase=characterDeployCost;
characterDeployCost=function(c,loc,side,...args){if(origEnabled()&&c.id==='Light:1370')return isSite(loc)&&withinDeploymentLimit(c,side)?crewDeployCost(c,side,loc):null;return origTatJarJarDeployBase(c,loc,side,...args);};
cardAbility=function(c,...args){return origEnabled()&&c?.id==='Light:877'?0.25:origTatEopieBase.ability(c,...args);};
travelOptions=function(c,side,from,to,...args){const moves=origTatEopieBase.travel(c,side,from,to,...args);return origEnabled()&&c.id==='Light:877'&&origLive(c)?moves.map(m=>({...m,cost:0})):moves;};
battleDestinyDrawCount=function(side,slot,...args){let n=origTatEopieBase.draws(side,slot,...args);if(!origEnabled()||n===null)return n;for(const c of battleCandidates(side,slot))if(c.id==='Light:877'&&origLive(c)&&(c.occupants??[]).some(o=>ccPersona(o.card,'Amidala')&&PremiereUnits.active(o.card)))n++;return n;};
forceFromLocations=function(side,...args){const result=origTatEopieBase.generation(side,...args);if(origEnabled())for(const e of origAll(side,'Dark:1034')){const n=origUnits().filter(t=>t.side!==side&&!t.unavailable&&PremiereUnits.hasSubtype(t.card,'Alien')&&(t.slot===e.slot||adjacentSites(t.slot,e.slot))).length;result.count+=typeof origGenerationTerm==='function'?origGenerationTerm(side,e.slot,n,e.card):n;}return result;};
origResponses.push((side,w)=>{
 const out=[],enemy=PremiereGame.otherSide(side),own=origOwn(side);
 if(w.kind==='drain'&&!w.cancelled&&w.side===enemy)for(const e of origAll(side,'Dark:1034').filter(e=>adjacentSites(e.slot,w.site)))out.push(origOption(e.card,'ghanaCancel',[],'1 Force verlieren: benachbarten Force Drain aufheben',()=>{if(PremiereGame.responseWindow(state.game)!==w||w.cancelled)return false;dagoLoss(side,1,e.card.name,()=>PremiereGame.cancelResponse(state.game,w));return true;}));
 if(w.kind==='deployment'&&w.side===side&&!w.originalDeneb)for(const c of w.cards??[w.card])if(c?.id==='Light:699')for(const n of [1,2].filter(n=>n<=own.deck.length))out.push(origOption(c,'denebDraw',[n],n+' Reservekarten ziehen',()=>{if(w.originalDeneb)return false;w.originalDeneb=true;PremiereGame.moveTop(own.deck,own.hand,n);return true;}));
 return out;
});
const origTatSuspendBase=PremiereUnits.textSuppressed;
PremiereUnits.textSuppressed=function(c){if(origEnabled()){
 const side=origOwner(c),enemy=PremiereGame.otherSide(side),name=origTitle(c);
 const counter=name==='mobilization points'?'Light:754':name==='staging areas'?'Dark:926':null;
 if(counter&&(state.tableEffects??=[]).some(e=>e.card.id===counter&&origOwner(e.card)===enemy&&!origTatSuspendBase(e.card))&&!state.locations.some((l,i)=>isSystem(l)&&origBattleground(i)&&origOccupy(side,i)))return true;
 }return origTatSuspendBase(c);};
const origTatDeviceBase={options:hothEffectOptions,settle:settleHothEffect};
hothEffectOptions=function(side,w=null){const out=origTatDeviceBase.options(side,w);if(!origEnabled()||w||battleSession||state.activeSide!==side||state.phase!==2||forceBudget(side)<2)return out;for(const [index,card]of origOwn(side).hand.entries())if(card.id==='Dark:1657'&&withinDeploymentLimit(card,side))for(const e of origAll(side).filter(e=>ccPersona(e.card,'Maul')))out.push({card,index,choice:[index,'origTatooineDevice',e.card.instanceId],host:e.card,cost:2,label:card.name+' auf '+e.card.name});return out;};
settleHothEffect=function(frame){if(!origEnabled()||frame.card.id!=='Dark:1657')return origTatDeviceBase.settle(frame);if(frame.cancelled){loseOwnedCard(frame.card,frame.side);return;}(frame.host.attachments??=[]).push(frame.card);};
origProviders.push(side=>{
 const out=[],enemy=PremiereGame.otherSide(side),own=origOwn(side);
 for(const e of origAll(side))if(e.card.id==='Dark:1657'&&forceBudget(side)&&own.force.length)out.push(origOption(e.card,'maulPeek',[],'1 Force: oberste Force-Karte ansehen und ggf. auf Reserve legen',()=>{spendForce(side,1);const t=own.force.at(-1);origChoose(side,e.card,'MaulPeek',[{args:['stay'],label:'Auf Force Pile lassen'},{args:['move'],label:'Auf Reserve Deck legen'}],choice=>{if(choice.args[0]==='move'&&own.force.at(-1)===t)own.deck.push(own.force.pop());},{shown:[t]});return true;}));
 for(const [slot,loc]of state.locations.entries()){
  if(loc?.id==='Light:2474'&&origControl(side,slot)&&!origUsed(loc,'baySwap'))for(const p of OriginalTatooineRace.stacks(origRace(),side).filter(p=>p.stack.length))if(own.lost.length)out.push(origOption(loc,'baySwap',[p.card?.instanceId??side],'Oberste Race-Destiny mit oberster Lost-Karte tauschen',()=>{origMark(loc,'baySwap');const d=p.stack.pop(),t=own.lost.pop();origOwn(origOwner(d.card)).lost.push(d.card);origRaceStack(p,t,PremiereBattle.printedDestiny(t)??0);return true;}));
  const search=loc?.id==='Light:2441'?origTatJedi:loc?.id==='Light:2475'?c=>ccPersona(c,'Shmi'):null;
  if(search&&side==='Light'&&state.phase===2&&state.activeSide===side&&!origUsed(loc,'locDeploy','game'))out.push(...jpDeployOptions(side,loc,'deck',search,{site:slot}).map(o=>({...o,resolve:s=>{const r=o.resolve(s);if(r)origMark(loc,'locDeploy','game');return r;}})));
  if(loc?.id==='Light:2468'&&side==='Light'&&state.activeSide===side&&state.phase===1)for(const e of origAll(side).filter(e=>state.locations[e.slot]?.id==='Light:2475'&&e.card.type==='Character'))out.push(origOption(loc,'mosEspaMove',[e.card.instanceId],e.card.name+' aus Slave Quarters hierher versetzen',()=>{if(detachTableCard(side,e.slot,e.card))own.board[slot].push(e.card);return true;}));
 }
 return out;
});
const origTatLocBase={travel:travelOptions,drain:forceDrainEffects};
travelOptions=function(c,side,from,to,...args){const moves=origTatLocBase.travel(c,side,from,to,...args);if(origEnabled()&&state.locations[to]?.id==='Light:2441'&&ccPersona(c,'Maul'))return moves.map(m=>m.kind==='Landspeed'?{...m,cost:0}:m);return moves;};
forceDrainEffects=function(side,slot,...args){let p=origTatLocBase.drain(side,slot,...args);if(!origEnabled()||!p)return p;const loc=state.locations[slot],rows=[];
 if(loc?.id==='Light:2475'&&side==='Dark'&&origTatPresent(side,slot).some(c=>ccPersona(c,'Watto')))rows.push(V3DrainTrace.term('modifier',1,loc,'Watto an Slave Quarters',slot));
 if(loc?.id==='Dark:2445'){
  if(side==='Dark'&&origUnits().some(e=>origOwner(e.card)==='Light'&&ccPersona(e.card,'Amidala')&&(e.card.captured||isSite(state.locations[e.slot])&&origBattleground(e.slot))))return null;
  if(side==='Dark'&&origAt(side,slot).some(e=>ccPersona(e.card,'Maul'))&&origEffects('Dark:1243').length)rows.push(V3DrainTrace.term('modifier',2,loc,'Maul und If The Trace Was Correct',slot));
 }
 return V3DrainTrace.modify(p,rows);
};
const origTatBattleBase={shot:weaponShot,draws:battleDestinyDrawCount,draw:drawDestinySeries,total:hothBattleDestinyResult,settle:PremiereBattle.settle};
weaponShot=function(w,h,t,d,...args){if(origEnabled()&&battleSession?.originalNoSabers&&t.type==='Character'&&/lightsaber/i.test(w.name))return null;return origTatBattleBase.shot(w,h,t,d,...args);};
battleDestinyDrawCount=function(side,slot,...args){const n=origTatBattleBase.draws(side,slot,...args);return !origEnabled()||n===null?n:n+(battleSession?.originalExtraDestiny?.[side]??0);};
drawDestinySeries=function(side,kind,count,modifier,done,rows=[]){if(origEnabled()&&kind==='battle'&&battleSession){const bonus=battleSession.originalDrawBonus?.[side]??0;modifier+=bonus;if(bonus)rows=rows.concat(V3Battle.row(bonus,battleSession.originalDrawSource,'There Is No Conflict'));}return origTatBattleBase.draw(side,kind,count,modifier,done,rows);};
hothBattleDestinyResult=function(side,draws,totals,...args){const r=origTatBattleBase.total(side,draws,totals,...args);if(origEnabled()&&battleSession?.originalZeroDestiny?.includes(side))battleSession[side.toLowerCase()+'Destiny']=0;return r;};
PremiereBattle.settle=function(piles,d){if(origEnabled()&&d?.lost){piles.lost.push(d.card);return d;}return origTatBattleBase.settle(piles,d);};
ccInterruptProviders.push(({card,index,side,enemy,own,window:w,add})=>{
 if(!origEnabled()||card.set!=='11')return;
 const offer=(key,label,resolve,extra={})=>add(card,index,'jp:orig:tat:'+key,[],label,{jpResolve:resolve,pile:'Lost',...extra});
 const members=battleSession?activeBattleUnits(side):[],armed=members.filter(c=>c.type==='Character'&&ownLightsaber(c));
 if(origTatId(card,'Light:26','Dark:1553')&&w?.kind==='battle'&&armed.length)offer('noSabers','Charaktere können diesen Kampf nicht mit Lichtschwertern angegriffen werden',(_p,done)=>{battleSession.originalNoSabers=true;done();},{pile:'Used'});
 if(card.id==='Light:27'&&!w&&battleSession&&armed.length)offer('focusPower','Gegnerische Aliens Power −1 (nicht-einzigartige −2) bis Zugende',(_p,done)=>{for(const t of origAt(enemy,battleSession.site).filter(e=>e.card.subType==='Alien'))seTargetTurn(t.card,card,'power',origRaceTurn(),t.card.uniquenessLimit===1?-1:-2);done();},{pile:'Used'});
 if(card.id==='Light:28'&&!w&&battleSession&&battleSession.initiator===enemy&&armed.length)offer('patiencePower','Verteidigenden Kampf: gesamte Power +2',(_p,done)=>{battleSession[side.toLowerCase()+'PowerMod']=(battleSession[side.toLowerCase()+'PowerMod']??0)+2;done();},{pile:'Used'});
 if(card.id==='Light:874'&&!w){
  if(!origUsed(card,'arenaSearch','game')&&own.deck.some(c=>c.id==='Light:2474'))offer('arenaSearch','Einmal im Spiel: Podracer Bay aus Reserve auf die Hand',(_p,done)=>{origMark(card,'arenaSearch','game');origSearch(side,card,'deck',c=>c.id==='Light:2474',()=>done());},{pile:'Used'});
  if(battleSession&&state.locations[battleSession.site]?.id==='Light:2474')offer('arenaBattle','Eine zusätzliche Battle-Destiny',(_p,done)=>{(battleSession.originalExtraDestiny??={})[side]=(battleSession.originalExtraDestiny?.[side]??0)+1;done();});
 }
 if(card.id==='Light:2614'&&w?.kind==='weaponTarget'&&!w.cancelled&&w.shot?.target?.type==='Character'&&origOwner(w.shot.target)===side)offer('tooClose','Gegner muss 2 Force verwenden oder Waffen-Zielauswahl aufheben',(parent,done)=>origChoose(enemy,card,'TooClose',[...(forceBudget(enemy)>=2?[{args:['pay'],label:'2 Force verwenden'}]:[]),{args:['cancel'],label:'Zielauswahl aufheben'}],choice=>{if(choice.args[0]==='pay')spendForce(enemy,2);else parent.cancelled=true;done();}),{pile:'Used'});
 if(card.id==='Dark:2270'&&!w&&battleSession)for(const h of members)for(const saber of (h.weapons??[]).filter(w=>/lightsaber/i.test(w.name)))add(card,index,'jp:orig:tat:sithFuryAliens',[saber.instanceId],'Lichtschwert verlieren: alle nicht-einzigartigen Aliens anwesend verlieren',{pile:'Used',origTatSaberCost:{host:h,saber},jpResolve(_p,done){for(const s of ['Light','Dark'])for(const t of [...origTatPresent(s,battleSession.site)])if(t.subType==='Alien'&&t.uniquenessLimit!==1)loseTableCard(s,battleSession.site,t);done();}});
 if(card.id==='Dark:2270'&&w?.kind==='cloudCityDuelBegin')offer('sithFuryDuel','Sith Fury: 2 gegen 3 Destiny; Verlierer riskiert 6 Force',(parent,done)=>drawDestinySeries(side,'sithFury',2,0,a=>drawDestinySeries(enemy,'sithFury',3,0,b=>{const x=PremiereBattle.total(a),y=PremiereBattle.total(b);if(!a.length&&b.length)parent.duel.sithFuryLoser=side;else if(a.length&&!b.length)parent.duel.sithFuryLoser=enemy;else if(x!==y)parent.duel.sithFuryLoser=x<y?side:enemy;done();})));
 if(card.id==='Dark:2550'&&!w&&members.some(c=>ccPersona(c,'Vader')))offer('noConflict','Gegnerische Battle-Destiny jeweils −2',(_p,done)=>{(battleSession.originalDrawBonus??={})[enemy]=(battleSession.originalDrawBonus?.[enemy]??0)-2;battleSession.originalDrawSource=card;done();});
 if(card.id==='Dark:2748'&&!w&&battleSession&&isSite(state.locations[battleSession.site])&&members.some(c=>ccPersona(c,'Watto')))offer('wattoCube',"Watto's Chance Cube: ungerade 0 Battle-Destiny; gerade +2 Battle-Destiny",(_p,done)=>drawDestinySeries(side,'wattoCube',1,0,ds=>{const n=PremiereBattle.total(ds);if(Number.isInteger(n)){if(n%2)(battleSession.originalZeroDestiny??=[]).push(side);else(battleSession.originalExtraDestiny??={})[side]=(battleSession.originalExtraDestiny?.[side]??0)+2;}done();}),{pile:'Used'});
});
const origTatTableIds=new Set(['Light:335','Light:754','Light:1070','Light:1424','Light:2516','Light:2542','Dark:31','Dark:926','Dark:1146','Dark:1222','Dark:1232','Dark:1771','Dark:2747','Dark:2756','Dark:2882','Dark:2887']);
const origTatEffectsBase={options:hothEffectOptions,settle:settleHothEffect,alter:alterTarget};
hothEffectOptions=function(side,window=null){const out=origTatEffectsBase.options(side,window);if(!origEnabled()||window||battleSession||state.phase!==2||state.activeSide!==side)return out;for(const [index,card]of origOwn(side).hand.entries())if(origTatTableIds.has(card.id)&&withinDeploymentLimit(card,side)){
 if(card.id==='Dark:2747'&&origRaceTotal(side)!==0||card.id==='Light:1205'&&origRace().winner!==side||card.id==='Dark:2882'&&!state.locations.some(c=>PremiereLocations.hothMarker(c)===5))continue;
 out.push({card,index,choice:[index,'origTatooineEffect'],label:card.name+' · auf dem Tisch deployen',cost:0});
 }return out;};
settleHothEffect=function(frame){if(!origEnabled()||!origTatTableIds.has(frame.card.id))return origTatEffectsBase.settle(frame);if(frame.cancelled){loseOwnedCard(frame.card,frame.side);return;}const e={card:frame.card,target:frame.side};(state.tableEffects??=[]).push(e);origRecord(frame.card,frame.card.name+' liegt aktiv aus.');};
alterTarget=function(c,...args){if(origEnabled()&&c?.set==='11'&&/Immune to Alter/i.test(c.gametext??''))return false;return origTatEffectsBase.alter(c,...args);};
origProviders.push(side=>{
 const out=[],enemy=PremiereGame.otherSide(side),own=origOwn(side);
 for(const e of origEffects(null,side)){
  const c=e.card;
  if(origTatId(c,'Light:754','Dark:926')&&!origUsed(c,'immediateSearch','game')&&own.deck.some(c=>/immediate/i.test(c.subType??'')))out.push(origOption(c,'immediateSearch',[],'Einmal im Spiel: Immediate Effect aus Reserve auf die Hand',()=>{origMark(c,'immediateSearch','game');origSearch(side,c,'deck',c=>/immediate/i.test(c.subType??''));return true;}));
  if(c.id==='Dark:1771'){
   if(forceBudget(side)&&!origUsed(c,'removeBays')&&origOwn(enemy).lost.some(c=>c.locationTags?.includes('Docking Bay')))out.push(origOption(c,'removeBays',[],'1 Force: gegnerische Docking Bays aus Lost aus dem Spiel',()=>{spendForce(side,1);origMark(c,'removeBays');for(const t of [...origOwn(enemy).lost])if(t.locationTags?.includes('Docking Bay')){origOwn(enemy).lost.splice(origOwn(enemy).lost.indexOf(t),1);(state.outOfPlay??=[]).push(t);}return true;}));
   if(!origUsed(c,'sebulbaDeploy','game')&&state.phase===2&&state.activeSide===side)out.push(...jpDeployOptions(side,c,'deck',t=>ccPersona(t,'Sebulba')).map(o=>({...o,resolve:s=>{const r=o.resolve(s);if(r)origMark(c,'sebulbaDeploy','game');return r;}})));
  }
  if(c.id==='Dark:2887'&&!origUsed(c,'wantStack'))for(const t of own.hand)out.push(origOption(c,'wantStack',[t.instanceId],'Handkarte auf You Want This stapeln',()=>{origMark(c,'wantStack');own.hand.splice(own.hand.indexOf(t),1);(c.originalStack??=[]).push(t);return true;}));
 }
 return out;
});
origContinuousProviders.push(()=>{
 for(const e of origEffects('Dark:926'))for(const t of origEffects())if(['order to engage','scramble'].includes(origTitle(t.card)))hothCancelEffect(dagoOriginalEffect(t));
});
const origTatUnitsBase={power:cardPowerModifier,cost:crewDeployCost,immune:battleImmunity,weapon:weaponShot,travel:travelOptions,deploy:openDeploymentReaction,draw:drawDestinySeries};
const origTatId=(c,...ids)=>ids.includes(c?.id);
const origTatJedi=c=>c?.type==='Character'&&!isDroid(c)&&cardAbility(c)>=6;
const origTatPresent=(side,slot)=>PremiereLocations.presentCards(state,side,slot);
cardPowerModifier=function(c,side,slot,...args){let n=origTatUnitsBase.power(c,side,slot,...args);if(!origEnabled())return n;const own=origTatPresent(side,slot),enemy=origTatPresent(PremiereGame.otherSide(side),slot);
 if(origLive(c)){
  if(c.id==='Light:1571'&&battleSession?.site===slot&&isSite(state.locations[slot]))n+=combatTerm(origOwn(PremiereGame.otherSide(side)).hand.length,c,"Loci Rosen: gegnerische Handkarten");
  if(origTatId(c,'Light:1981','Light:5814')&&origUnits().some(e=>e.side!==side&&e.slot===slot&&!e.unavailable&&ccPersona(e.card,'Maul')))n+=combatTerm(1,c,'Qui-Gon: Maul am selben Ort');
  if(c.id==='Dark:1005'&&origOnPlanet(slot,'tatooine'))n+=combatTerm(-2,c,'Gamall: auf Tatooine');
  if(c.id==='Dark:1058'&&/mos espa/.test(origTitle(state.locations[slot])))n+=combatTerm(2,c,'Gragra: Mos Espa');
 }
 if(c.subType==='Alien')for(const {card:q}of origAt(PremiereGame.otherSide(side),slot).filter(e=>origTatId(e.card,'Light:1981','Light:5814')))n+=combatTerm(-1,q,'Qui-Gon: gegnerischer Alien');
 if(c.type==='Vehicle'&&/combat/i.test(c.subType??''))for(const {card:y}of origAt(PremiereGame.otherSide(side),slot,'Light:2874'))n+=combatTerm(-2,y,'Yotts Orren: gegnerisches Kampffahrzeug');
 return n;};
crewDeployCost=function(c,side,loc,...args){let n=origTatUnitsBase.cost(c,side,loc,...args);if(!origEnabled()||n===null)return n;const slot=state.locations.indexOf(loc);if(origTatId(c,'Light:1981','Light:5814','Light:1806','Light:5766','Dark:629','Dark:6219')&&origOnPlanet(slot,'tatooine'))n=Math.max(0,n+costTerm(-2,c,'Tatooine: Jedi-Deploy −2',slot));if(c.id==='Light:2251'&&loc?.id==='Light:2475')return 0;if(ccPersona(c,'Maul')&&loc?.id==='Dark:2445')return 0;return n;};
battleImmunity=function(side,c,slot,...args){let n=origTatUnitsBase.immune(side,c,slot,...args);if(!origEnabled()||!origLive(c))return n;let value=0;if(origTatId(c,'Light:1981','Light:5814'))value=Infinity;if(origTatId(c,'Light:1806','Light:5766'))value=4;if(origTatId(c,'Dark:629','Dark:6219'))value=5;if(origTatId(c,'Dark:172','Dark:6105'))value=ownLightsaber(c)?5:3;return value?V3Protection.max(n,value,c,'Tatooine: Immunität gegen Attrition'):n;};
PremiereWeapons.registerExpansion([
 ...['Light:1984','Light:5815'].map(id=>[id,{deploy:h=>ccPersona(h,'Qui-Gon')?0:null,cost:0,draws:2,targets:['Character','Creature'],effect:'zero',onlyPrintedTargets:true,saber:true}]),
 ['Dark:1658',{deploy:h=>ccPersona(h,'Maul')?0:null,cost:0,draws:2,targets:['Character','Creature'],effect:'zero',onlyPrintedTargets:true,saber:true}]
]);
weaponShot=function(w,h,t,d,...args){if(origEnabled()){
 const side=origOwner(t),slot=origEntry(t)?.slot;
 const targetEntry=origEntry(t);
 if(battleSession?.site===slot&&origOwner(h)!==side&&origAt(side,slot,'Dark:1005').some(e=>e.card!==t&&targetEntry&&PremiereLocations.physicalPlace(e)===PremiereLocations.physicalPlace(targetEntry)&&activeBattleUnits(side).includes(e.card)))return null;
 if(ccPersona(t,'Amidala')&&isSite(state.locations[slot])&&origTatPresent(side,slot).some(c=>origTatId(c,'Light:1888','Light:5787')&&origLive(c))&&origTatPresent(side,slot).some(origTatJedi))return null;
 }return origTatUnitsBase.weapon(w,h,t,d,...args);};
origProviders.push(side=>{
 const out=[],enemy=PremiereGame.otherSide(side),own=origOwn(side),active=state.activeSide===side,control=active&&state.phase===1&&!battleSession,deploy=active&&state.phase===2&&!battleSession;
 for(const e of origAll(side)){
  const c=e.card,slot=e.slot;
  if(origTatId(c,'Dark:2746','Dark:6748')&&active&&!origUsed(c,'wattoSearch')&&own.deck.some(c=>c.id==='Dark:2748'))out.push(origOption(c,'wattoSearch',[],"Watto's Chance Cube aus Reserve auf die Hand",()=>{origMark(c,'wattoSearch');origSearch(side,c,'deck',c=>c.id==='Dark:2748');return true;}));
  if(origTatId(c,'Light:2583','Light:5976')){
   if(!origUsed(c,'threepioCycle')&&own.deck.length)for(const card of own.hand)out.push(origOption(c,'threepioCycle',[card.instanceId],'Handkarte nach Used: oberste Reservekarte ziehen',()=>{origMark(c,'threepioCycle');own.hand.splice(own.hand.indexOf(card),1);own.used.push(card);PremiereGame.moveTop(own.deck,own.hand,1);return true;}));
   if(battleSession?.site===slot&&isSite(state.locations[slot])&&activeBattleUnits(side).includes(c)&&origTatPresent(side,slot).some(c=>ccPersona(c,'Shmi'))&&!origUsed(c,'threepioTop','battle')&&own.used.length)out.push(origOption(c,'threepioTop',[],'Oberste Used-Karte auf Reserve legen',()=>{origMark(c,'threepioTop','battle');own.deck.push(own.used.pop());return true;}));
  }
  if(c.id==='Light:2874'&&!origUsed(c,'yottsSearch','game')){
   const filters=[c=>origTitle(c)==='mechanical failure',c=>origTitle(c)==='free ride'];
   if(own.deck.some(c=>filters.some(f=>f(c))))out.push(origOption(c,'yottsSearch',[],'Mechanical Failure und/oder Free Ride aus Reserve nehmen',()=>{origMark(c,'yottsSearch','game');const next=()=>{const f=filters.shift();if(!f)return;const cards=own.deck.filter(f);if(!cards.length){next();return;}origChoose(side,c,'YottsSearch',[{args:['pass'],label:'Diese Karte nicht nehmen'},...cards.map(card=>({args:[card.instanceId],card,label:card.name}))],choice=>{if(choice.card){own.deck.splice(own.deck.indexOf(choice.card),1);own.hand.push(choice.card);}seShuffle(side);next();});};next();return true;}));
  }
  if(origTatId(c,'Light:1888','Light:5787')&&deploy&&(c.originalPadmeUses??0)<2)out.push(...jpDeployOptions(side,c,'deck',t=>ccPersona(t,'Qui-Gon')||ccPersona(t,'Obi-Wan'),{site:slot}).map(o=>({...o,resolve:s=>{const r=o.resolve(s);if(r)c.originalPadmeUses=(c.originalPadmeUses??0)+1;return r;}})));
  if(c.id==='Light:2251'&&!origUsed(c,'shmiSearch','game')&&own.deck.some(c=>origTatId(c,'Light:2583','Light:5976')))out.push(origOption(c,'shmiSearch',[],'Tatooine-Threepio aus Reserve auf die Hand',()=>{origMark(c,'shmiSearch','game');origSearch(side,c,'deck',c=>origTatId(c,'Light:2583','Light:5976'));return true;}));
  if(origTatId(c,'Dark:2194','Dark:6620')){
   if(battleSession?.site===slot&&activeBattleUnits(side).includes(c)&&!origUsed(c,'sebulbaPower','battle')&&forceBudget(side))for(const t of origTatPresent(enemy,slot).filter(c=>c.type==='Character'&&cardAbility(c)<3))out.push(origOption(c,'sebulbaPower',[t.instanceId],t.name+' Power −3 bis Zugende (1 Force)',()=>{spendForce(side,1);origMark(c,'sebulbaPower','battle');seTargetTurn(t,c,'power',origRaceTurn(),-3);return true;}));
   if(control&&forceBudget(side)>=3)for(const t of origTatPresent(enemy,slot).filter(t=>ccPersona(t,'Jar Jar')))out.push(origOption(c,'sebulbaJarJar',[t.instanceId],'Jar Jar aus dem Spiel nehmen (3 Force)',()=>{spendForce(side,3);if(detachTableCard(enemy,slot,t))(state.outOfPlay??=[]).push(t);return true;}));
  }
  if(c.id==='Dark:1481'){
   if(!origUsed(c,'latheShuffle')&&forceBudget(side))out.push(origOption(c,'latheShuffle',[],'Gegnerische Reserve mischen (1 Force)',()=>{spendForce(side,1);origMark(c,'latheShuffle');seShuffle(enemy);return true;}));
   const aliens=origTatPresent(enemy,slot).filter(t=>t.subType==='Alien'),titles=[...new Set(aliens.map(origTitle))];for(const title of titles){const targets=aliens.filter(t=>origTitle(t)===title);if(targets.length>=2)out.push(origOption(c,'latheSacrifice',[title],'Lathe verlieren: alle '+targets[0].name+' verlieren',()=>{loseTableCard(side,slot,c);for(const t of targets)loseTableCard(enemy,slot,t);return true;}));}
  }
  if(c.id==='Dark:1908'&&origRaceActive())for(const p of origRaceAll().filter(p=>p.side===side)){
   if(state.phase===1&&p.damaged&&forceBudget(side))out.push(origOption(c,'pitRepair',[p.card.instanceId],p.card.name+' reparieren (1 Force)',()=>{spendForce(side,1);OriginalTatooineRace.repair(p);return true;}));
   if(control&&state.locations[slot]?.id==='Light:2474'&&!origUsed(c,'pitDestiny')&&p.stack.length)out.push(origOption(c,'pitDestiny',[p.card.instanceId],'1 Force verlieren: oberste Race-Destiny ersetzen',()=>{origMark(c,'pitDestiny');dagoLoss(side,1,c.name,()=>{origRaceReturn(p,p.stack.at(-1),'lost');origRaceDestiny(side,c,p,ds=>origRaceChooseStack(side,c,p,ds[0],()=>{}));});return true;}));
  }
 }
 if(state.activeSide===enemy&&state.phase===2&&!battleSession)for(const e of origAll(enemy,'Light:1571'))for(const t of own.hand)out.push(origOption(e.card,'lociDiscard',[t.instanceId],t.name+' freiwillig in Used legen',()=>{own.hand.splice(own.hand.indexOf(t),1);own.used.push(t);return true;}));
 return out;
});
origResponses.push((side,w)=>{
 const out=[],enemy=PremiereGame.otherSide(side);
 if(w.kind==='battle'&&w.side===enemy)for(const e of origAll(side).filter(e=>origTatId(e.card,'Light:1806','Light:5766')&&e.slot!==w.site&&origOnPlanet(e.slot,'tatooine')&&origOnPlanet(w.site,'tatooine')))if(forceBudget(side)>=2)out.push(origOption(e.card,'obiReact',[w.site],'Obi-Wan zum Tatooine-Kampf versetzen (2 Force)',()=>{spendForce(side,2);if(detachTableCard(side,e.slot,e.card))origOwn(side).board[w.site].push(e.card);refreshBattleParticipants();return true;}));
 if(w.kind==='destiny'&&w.purpose==='cloudCityDuel'&&!w.cancelled&&!w.draw.cancelled)for(const e of origAll(side).filter(e=>origTatId(e.card,'Light:1981','Light:5814')&&state.cloudCityDuel?.participants?.[side]?.includes(e.card)))if(!state.cloudCityDuel.redrawUsed.includes(e.card.instanceId))out.push(origOption(e.card,'quiGonRedraw',[],'Qui-Gon: Duell-Destiny neu ziehen',()=>{if(w.cancelled||w.draw.cancelled)return false;state.cloudCityDuel.redrawUsed.push(e.card.instanceId);w.draw.cancelled=true;w.redraw=true;return true;}));
 return out;
});
drawDestinySeries=function(side,kind,count,modifier,done,rows=[]){if(origEnabled()&&kind==='battle'&&battleSession){const sources=origAt(PremiereGame.otherSide(side),battleSession.site,'Light:2251').filter(e=>activeBattleUnits(e.side).includes(e.card));modifier-=sources.length;rows=rows.concat(sources.map(e=>V3Battle.row(-1,e.card,'Shmi Skywalker')));}return origTatUnitsBase.draw(side,kind,count,modifier,done,rows);};
// The common pre-result boundary permits cancellation before ANY duel loss.
function origTatDuelResult(frame,duel,winner,loser,resolve){
 const response={kind:'cloudCityDuelResult',side:frame.side,card:frame.card,site:frame.site,duel,winner,loser};
 withShipWeaponResponse(response,answer=>resolve(answer??response));
}
function origTatDuelDraw(side,c,count,bonus,done){if(typeof origR3DuelDestiny==='function')return origR3DuelDestiny(side,c,count,bonus,'cloudCityDuel',done);return drawDestinySeries(side,'cloudCityDuel',count,bonus,done);}
const origTatEpicBase=ccEpicDuel;
ccEpicDuel=function(frame){
 if(!origEnabled())return origTatEpicBase(frame);
 const {side,site,vader:dark,obi:light}=frame,duel={side,card:frame.card,site,participants:{Dark:[dark],Light:[light]},extra:{Light:0,Dark:0},original:true,bonuses:{Light:0,Dark:0},redrawUsed:[]};state.cloudCityDuel=duel;
 const finish=(winner,fallen=[],returnCard=false)=>{delete state.cloudCityDuel;if(!frame.sourceIsCharacter){if(returnCard)origOwn(side).hand.push(frame.card);else loseOwnedCard(frame.card,side);}queueRuleResponse({kind:'cloudCityDuelEnd',side,winner,site,participants:duel.participants,fallen});if(frame.duringBattle&&battleSession?.weaponTurn===side)finishWeaponAction(side,false);};
 const begin={kind:'cloudCityDuelBegin',side,card:frame.card,site,duel};
 withShipWeaponResponse(begin,answer=>{
  if((answer??begin).cancelled){finish(null,[],!!(answer??begin).returnInterrupt);return;}
  const draws=frame.originalMaul||frame.originalObsession?2:frame.originalSurprises?null:frame.epic?2:0;
  origTatDuelDraw('Dark',dark,(frame.originalSurprises?2:draws)+duel.extra.Dark,frame.epic&&ownLightsaber(dark)?1:0,dd=>origTatDuelDraw('Light',light,(frame.originalSurprises?1:draws)+duel.extra.Light,frame.epic&&ownLightsaber(light)?1:0,ld=>{
   const base=(c,s)=>frame.originalMaul?0:frame.epic?cardAbility(c):Math.max(0,(c.power??0)+cardPowerModifier(c,s,site)-tacticalPenalty(c))+(frame.originalObsession?0:ownLightsaber(c)?2:0);
   const d=(PremiereBattle.total(dd)??0)+base(dark,'Dark')+duel.bonuses.Dark,l=(PremiereBattle.total(ld)??0)+base(light,'Light')+duel.bonuses.Light;
   if(d===l){finish(null);return;}const winner=d>l?'Dark':'Light',loser=d>l?light:dark,losingSide=PremiereGame.otherSide(winner);
   origTatDuelResult(frame,duel,winner,loser,result=>{
    if(result.cancelled){finish(null,[],!!result.returnInterrupt);return;}
    const resolve=()=>{
     if(frame.originalSurprises){if(detachTableCard(losingSide,site,loser))(state.outOfPlay??=[]).push(loser);finish(winner,[loser]);return;}
     if(!frame.epic){loseTableCard(losingSide,site,loser,!frame.originalMaul&&!frame.originalMaulLost&&!frame.originalObsession);if(frame.originalObsession){const amount=Math.floor(Math.abs(d-l));PremiereGame.retrieveForce(state,winner,amount,()=>dagoLoss(losingSide,amount,frame.card.name,()=>finish(winner,[loser])));}else finish(winner,[loser]);return;}
     if(winner==='Light'){loseTableCard('Dark',site,dark,true);dagoLoss('Dark',ccPersona(light,'Luke')?9:6,'Epic Duel',()=>finish(winner,[dark]));return;}
     if(!ccPersona(light,'Luke')){loseTableCard('Light',site,light,true);dagoLoss('Light',9,'Epic Duel',()=>finish(winner,[light]));return;}
     const ability=cardAbility(light);origChoose('Light',frame.card,'LukeFate',[{args:['cross'],label:'Zur Dark Side wechseln und '+ability+' Force verlieren'},{args:['lost'],label:'Luke und '+3*ability+' Force verlieren'}],choice=>{
      if(choice.args[0]==='lost'){loseTableCard('Light',site,light);dagoLoss('Light',3*ability,'Epic Duel',()=>finish(winner,[light]));return;}
      const cross={kind:'cloudCityLukeCross',side:'Dark',card:frame.card,target:light,site};withShipWeaponResponse(cross,answer=>{if((answer??cross).loseInstead)loseTableCard('Light',site,light);else ccCrossLuke(light,site);dagoLoss('Light',ability,'Epic Duel',()=>finish(winner));});
     });
    };
    const penalty=duel.sithFuryLoser===losingSide?6:0;if(penalty)dagoLoss(losingSide,penalty,'Sith Fury',resolve);else resolve();
   });
  }));
 });
};
origProviders.push(side=>{
 if(side!=='Dark'||state.activeSide!==side||state.phase!==1||battleSession||state.cloudCityDuel)return [];
 return origAll(side).filter(e=>origTatId(e.card,'Dark:629','Dark:6219')).flatMap(e=>origTatPresent('Light',e.slot).filter(origTatJedi).map(t=>origOption(e.card,'maulDuel',[t.instanceId],'1 Force verlieren: Jedi-Duell mit '+t.name,()=>{dagoLoss(side,1,e.card.name,()=>ccEpicDuel({side,site:e.slot,card:e.card,vader:e.card,obi:t,sourceIsCharacter:true,originalMaul:true}));return true;})));
});
ccInterruptProviders.push(({card,index,side,enemy,own,window:w,add})=>{
 if(!origEnabled()||card.set!=='11')return;
 const offer=(key,label,resolve,extra={})=>add(card,index,'jp:orig:tat:'+key,[],label,{jpResolve:resolve,pile:'Lost',...extra});
 const duel=state.cloudCityDuel;
 if(origTatId(card,'Light:26','Dark:1553')&&w?.kind==='cloudCityDuelBegin'&&!w.cancelled&&w.side===enemy)offer('duelPressure','Gegner verliert 4 Force oder hebt das Duell auf',(parent,done)=>origChoose(enemy,card,'DuelPressure',[{args:['lose'],label:'4 Force verlieren'},{args:['cancel'],label:'Duell aufheben'}],choice=>{if(choice.args[0]==='cancel'){parent.cancelled=true;done();}else dagoLoss(enemy,4,card.name,done);}));
 if(card.id==='Light:1382'&&w?.kind==='cloudCityDuelBegin'&&!w.cancelled&&w.side===enemy&&forceBudget(side)&&w.duel?.participants?.[side]?.some(c=>origTatJedi(c)&&!c.captured))offer('jediEscape','1 Force: Duell aufheben; Charaktere versetzen',(parent,done)=>{parent.cancelled=true;const targets=origUnits().filter(e=>e.side===side&&e.slot===parent.site&&!e.unavailable&&e.card.type==='Character').map(e=>e.card);const move=()=>{const t=targets.shift();if(!t){done();return;}const adjacent=state.locations.map((loc,slot)=>({loc,slot})).filter(e=>isSite(e.loc)&&adjacentSites(parent.site,e.slot)&&dagoRelocationAllowed(side,t,parent.site,e.slot,'Jedi Escape'));origChoose(side,card,'JediEscape',[{args:['stay'],label:t.name+' bleibt'},...adjacent.map(e=>({args:[e.slot],label:t.name+' nach '+e.loc.name}))],choice=>{if(choice.args[0]!=='stay'&&detachTableCard(side,parent.site,t))origOwn(side).board[choice.args[0]].push(t);move();});};move();},{cost:1});
 if(card.id==='Light:29'&&w?.kind==='cloudCityDuelResult'&&!w.cancelled&&w.side===enemy&&w.winner===enemy)offer('duelResilience','1 Force verlieren: verlorenes Duell vor dem Ergebnis aufheben',(parent,done)=>{parent.cancelled=true;parent.returnInterrupt=true;done();},{lossCost:1});
 if(card.id==='Light:27'&&w?.kind==='cloudCityDuelBegin'&&own.lost.length)offer('duelFocus','Destiny der obersten Lost-Karte zum Duell addieren',(parent,done)=>{parent.duel.bonuses[side]+=PremiereBattle.printedDestiny(own.lost.at(-1))??0;done();});
 if(card.id==='Light:28'&&w?.kind==='destiny'&&w.purpose==='cloudCityDuel'&&w.side===side&&!w.cancelled&&!w.draw.cancelled)offer('duelPatience','Eigene Duell-Destiny neu ziehen',(parent,done)=>{parent.draw.cancelled=true;parent.redraw=true;done();});
 if(card.id==='Dark:2695'&&w?.kind==='cloudCityDuelBegin'&&own.used.length)offer('angerTop','Oberste Used-Karte auf Reserve legen',(parent,done)=>{own.deck.push(own.used.pop());done();});
 if(card.id==='Dark:2695'&&w?.kind==='destiny'&&!w.cancelled&&!w.draw?.cancelled&&w.purpose==='weapon'&&w.side===side&&state.seFiringShot&&/lightsaber/i.test(state.seFiringShot.weapon?.name??''))offer('angerWeapon','Gezogene Lichtschwert-Destiny +1',(parent,done)=>{V3Battle.drawChange(parent.draw,parent.draw.value+1,card,"Vader's Anger");done();},{pile:'Used'});
 if(card.id==='Light:2891'&&!w&&!duel&&forceBudget(side)>=1)for(const e of origUnits().filter(e=>e.side===side&&!e.unavailable&&ccPersona(e.card,'Luke')&&isSite(state.locations[e.slot])))for(const t of origTatPresent(enemy,e.slot).filter(t=>ccPersona(t,'Vader')))add(card,index,'jp:orig:tat:surprises',[e.slot],'1 Force: Luke gegen Vader',{pile:'Lost',cost:1,jpResolve(_p,done){ccEpicDuel({side,site:e.slot,card,vader:t,obi:e.card,sourceIsCharacter:true,originalSurprises:true});done();}});
});
origProviders.push(side=>{
 const out=[],enemy=PremiereGame.otherSide(side),own=origOwn(side),control=state.activeSide===side&&state.phase===1&&!battleSession;
 for(const e of origAll(side)){
  const c=e.card,slot=e.slot;
  if(c.id==='Light:1370'&&battleSession?.site===slot&&activeBattleUnits(side).includes(c)&&forceBudget(side))for(const t of origTatPresent(enemy,slot).filter(c=>c.type==='Character'))out.push(origOption(c,'jarJar',[t.instanceId],'1 Force: Jar Jar lenkt '+t.name+' ab',()=>{spendForce(side,1);drawDestinySeries(side,'jarJar',1,0,a=>drawDestinySeries(enemy,'jarJar',1,0,b=>{const x=PremiereBattle.total(a),y=PremiereBattle.total(b);if(x!==null&&y!==null&&x+2>y+cardAbility(t)){loseTableCard(side,slot,c);loseTableCard(enemy,slot,t);}}));return true;}));
  if(c.id==='Dark:2271'&&control&&forceBudget(side)>=3&&origTatPresent(enemy,slot).some(c=>ccPersona(c,'Amidala')))for(const m of origAll(side).filter(e=>ccPersona(e.card,'Maul')&&e.slot!==slot))out.push(origOption(c,'probeSwap',[m.card.instanceId],'3 Force: Maul zu Amidala; Droide zu Maul',()=>{spendForce(side,3);if(detachTableCard(side,slot,c)&&detachTableCard(side,m.slot,m.card)){own.board[m.slot].push(c);own.board[slot].push(m.card);}return true;}));
  if(c.id==='Light:1085'&&state.phase===2&&state.activeSide===side&&/cloud city/.test(origTitle(state.locations[slot]))&&!origUsed(c,'grugnakMove'))for(const t of origAt(side,slot).filter(t=>t.card.type==='Character'))for(const [to,loc]of state.locations.entries())if(to!==slot&&isSite(loc)&&/cloud city/.test(origTitle(loc))){const cost=cardAbility(t.card);for(const pay of ['use','lose'])if(pay==='lose'||forceBudget(side)>=cost)out.push(origOption(c,'grugnakMove',[t.card.instanceId,to,pay],t.card.name+' nach '+loc.name+' ('+cost+' Force '+pay+')',()=>{origMark(c,'grugnakMove');const move=()=>{if(detachTableCard(side,slot,t.card))own.board[to].push(t.card);};if(pay==='lose')dagoLoss(side,cost,c.name,move);else{spendForce(side,cost);move();}return true;}));}
 }
 return out;
});
const origTatMoreBase={deploy:openDeploymentReaction,battle:canInitiateBattleFor,shot:applyWeaponResult,cost:crewDeployCost,drain:forceDrainEffects};
crewDeployCost=function(c,side,loc,...args){if(origEnabled()&&c.id==='Dark:2271'&&origAt(side,state.locations.indexOf(loc),'Dark:2271').length)return null;return origTatMoreBase.cost(c,side,loc,...args);};
openDeploymentReaction=function(side,cards,...args){const result=origTatMoreBase.deploy(side,cards,...args);if(origEnabled())for(const c of cards)if(c.id==='Dark:2271')PremiereGame.retrieveForce(state,side,1);return result;};
canInitiateBattleFor=function(side,slot,...args){if(origEnabled()&&!origAll().some(e=>origTitle(e.card)==='great warrior')&&origAt(PremiereGame.otherSide(side),slot,'Light:346').length&&origAt(side,slot).reduce((n,e)=>n+(cardAbility(e.card)??0),0)>=8)return false;return origTatMoreBase.battle(side,slot,...args);};
applyWeaponResult=function(shot,side,slot,...args){const result=origTatMoreBase.shot(shot,side,slot,...args);if(origEnabled()&&shot.target?.id==='Dark:1005'&&(shot.target.hitForLoss||battleSession?.hitUnits?.[side]?.includes(shot.target))){const c=shot.target;if(detachTableCard(side,slot,c)){for(const a of [...c.weapons??[],...c.attachments??[]])loseOwnedCard(a,origOwner(a));c.weapons=[];c.attachments=[];delete c.hitForLoss;if(battleSession?.hitUnits?.[side])battleSession.hitUnits[side]=battleSession.hitUnits[side].filter(t=>t!==c);origOwn(origOwner(c)).used.push(c);refreshBattleParticipants();}}return result;};
forceDrainEffects=function(side,slot,...args){let p=origTatMoreBase.drain(side,slot,...args);if(!origEnabled()||!p)return p;const rows=[];for(const e of origAt(side,slot,'Dark:2008'))if(isSite(state.locations[slot])&&(e.card.weapons??[]).some(origLive))rows.push(V3DrainTrace.term('modifier',1,e.card,'Rachalt Hyst: bewaffnet am Ort',slot));p=V3DrainTrace.modify(p,rows);const sabers=origTatPresent(side,slot).flatMap(h=>(h.weapons??[]).filter(w=>origTatId(w,'Light:1984','Light:5815','Dark:1658')&&origLive(w)).map(weapon=>({host:h,weapon})));return V3DrainTrace.optional(p,sabers.map(({weapon})=>V3DrainTrace.term('optional',1,weapon,'Tatooine-Lichtschwert',slot)),sabers);};
origResponses.push((side,w)=>{
 const out=[],enemy=PremiereGame.otherSide(side),own=origOwn(side);
 if(w.kind==='battle'&&!w.originalCaldera?.includes(side))for(const e of origAt('Light',w.site,'Light:346'))if(own.deck.length)for(const n of [1,2].filter(n=>n<=own.deck.length))out.push(origOption(e.card,'calderaDraw',[n],n+' Reservekarten wegen Caldera ziehen',()=>{if(w.originalCaldera?.includes(side))return false;(w.originalCaldera??=[]).push(side);PremiereGame.moveTop(own.deck,own.hand,n);return true;}));
 if(w.kind==='deployment'&&w.side===enemy)for(const e of origAt(side,w.site,'Dark:1058'))if(!origUsed(e.card,'gragra')&&forceBudget(side))for(const t of w.cards??[w.card])if(t&&cardAbility(t)>0)out.push(origOption(e.card,'gragra',[t.instanceId],'1 Force: Gegner zahlt 2 Force oder '+t.name+' zurück',()=>{spendForce(side,1);origMark(e.card,'gragra');origChoose(enemy,e.card,'Gragra',[...(forceBudget(enemy)>=2?[{args:['pay'],label:'2 Force verwenden'}]:[]),{args:['return'],label:t.name+' auf die Hand'}],choice=>{if(choice.args[0]==='pay')spendForce(enemy,2);else if(detachTableCard(enemy,w.site,t))origOwn(enemy).hand.push(t);});return true;}));
 if(w.kind==='destiny'&&w.side===enemy&&w.purpose==='battle'&&w.draw.card?.type==='Interrupt'&&battleSession)for(const e of origAt(side,battleSession.site,'Dark:2008'))if(activeBattleUnits(side).includes(e.card)&&forceBudget(side)>=2&&!w.originalRachalt)out.push(origOption(e.card,'rachaltLost',[],'2 Force: gezogenen Interrupt verlieren',()=>{spendForce(side,2);w.originalRachalt=true;w.draw.lost=true;return true;}));
 if(w.kind==='battle'&&w.side===enemy&&!w.originalDaroe&&isSystem(state.locations[w.site]))for(const e of origAt(side,w.site,'Dark:628'))if(own.deck.length)out.push(origOption(e.card,'daroeReveal',[],'Oberste Reservekarte aufdecken: Star Destroyer kostenlos deployen',()=>{if(w.originalDaroe)return false;w.originalDaroe=true;const c=own.deck.pop();if(/star destroyer/i.test(c.subType??'')&&withinDeploymentLimit(c,side)){own.board[w.site].push(c);openDeploymentReaction(side,[c]);refreshBattleParticipants();}else own.lost.push(c);return true;}));
 return out;
});
// Reviewable allowlist: imported cards with remaining clauses stay unavailable.
for(const id of ['Light:35','Light:110','Light:302','Light:818','Light:877','Light:1085','Light:1370','Light:1571','Light:1764','Light:1806','Light:5766','Light:1888','Light:5787','Light:1981','Light:5814','Light:2251','Light:2441','Light:2468','Light:2473','Light:2474','Light:2475','Light:2583','Light:5976','Light:2874','Dark:220','Dark:301','Dark:628','Dark:795','Dark:926','Dark:1034','Dark:1058','Dark:1481','Dark:2194','Dark:6620','Dark:2195','Dark:2271','Dark:2493','Dark:2747','Dark:2886'])OriginalTatooineImplemented.add(id);
OriginalTatooineImplemented.add('Dark:2746');OriginalTatooineImplemented.add('Dark:6748');
for(const id of ['Light:26','Light:27','Light:28','Light:29','Light:335','Light:346','Light:390','Light:754','Light:840','Light:874','Light:893','Light:1205','Light:1582','Light:1984','Light:2614','Light:2891','Dark:1148','Dark:1553','Dark:1657','Dark:1771','Dark:1907','Dark:1918','Dark:2008','Dark:2472','Dark:2748','Dark:2882'])OriginalTatooineImplemented.add(id);
for(const id of ['Light:5766','Light:5787','Light:5814','Light:5976','Dark:6620','Dark:6748'])OriginalTatooineImplemented.delete(id);
for(const id of ['Light:699','Light:1424','Dark:172','Dark:629','Dark:1005','Dark:1232','Dark:1658','Dark:1908','Dark:1980','Dark:2270','Dark:2445','Dark:2467','Dark:2550','Dark:2695'])OriginalTatooineImplemented.add(id);
for(const id of ['Light:1070','Light:1203','Light:1382','Light:1917','Light:2516','Light:2542','Light:2801','Dark:31','Dark:1146','Dark:1222','Dark:1243','Dark:1397','Dark:2346','Dark:2756','Dark:2887'])OriginalTatooineImplemented.add(id);
OriginalRules.addImplementation('tatooine',OriginalTatooineImplemented);
origUnitRemovalHooks.push(card=>{delete card.originalJoinBattle;delete card.originalJoinTurn;delete card.originalStolen;if(state.originalJoinPending)state.originalJoinPending=state.originalJoinPending.filter(p=>p.instanceId!==card.instanceId);return false;});
// Apply location ceilings after the module's location-specific bonuses.
const origTatCappedGenerationBase=forceFromLocations;
forceFromLocations=function(side,...args){const result=origTatCappedGenerationBase(side,...args);if(!origTatCampActive()||typeof origGenerationContextActive==='function'&&origGenerationContextActive())return result;
 for(const [slot,c]of state.locations.entries())if(origTatCampBay(slot)){
  if(PremiereLocations.effectsAt(state,slot).some(e=>e.justiceMode==='generation'))continue;
  let local=PremiereLocations.icons(state,slot,side)??0;
  for(const e of origAll(side,'Dark:1034').filter(e=>e.slot===slot))local+=origUnits().filter(t=>t.side!==side&&!t.unavailable&&PremiereUnits.hasSubtype(t.card,'Alien')&&(t.slot===slot||adjacentSites(t.slot,slot))).length;
  if(origEffects('Light:2542',side).length&&origTatStrike(side)&&origOnPlanet(slot,'endor'))local++;
  if(origEffects('Dark:1684',side).length&&origOccupy(side,slot))local+=origControl(side,slot)?2:1;
  if(!origOnPlanet(slot,'tatooine'))local+=origAt(side,slot,'Light:1593').length;
  result.count-=Math.max(0,local-1);
 }
 return result;
};
