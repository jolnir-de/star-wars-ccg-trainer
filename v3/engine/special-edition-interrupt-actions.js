'use strict';
const seStarDestroyer=card=>!!card&&PremiereUnits.capital(card)&&/star destroyer/i.test(card.subType??'');
const seStartingIds=['Light:760','Dark:2382'];
function seStartingInterrupt(card,side){return seEnabled()&&seStartingIds.includes(card.id)&&state.locations.some((loc,slot)=>loc&&(loc.owner??loc.side)===side&&seBattleground(slot));}
function seStartingEffects(side,source,done){
 const allowed=source.id==='Light:760'?['Light:2665','Light:2185','Light:745']:['Dark:2096','Dark:2196','Dark:2551'];
 const next=()=>{
  const cards=seOwn(side).deck.filter(c=>allowed.includes(c.id)&&withinDeploymentLimit(c,side));
  const finish=()=>{const lost=seOwn(side).lost,at=lost.indexOf(source);if(at>=0)lost.splice(at,1);seOwn(side).deck.push(source);done();};
  if(!cards.length){finish();return;}
  seChoose(side,source,'StartingEffects',[{args:['done'],label:'Auswahl abschließen'},...cards.map(card=>({args:[card.instanceId],card,label:card.name+' aus Reserve deployen'}))],choice=>{
   if(choice.args[0]==='done'){finish();return;}
   const at=seOwn(side).deck.indexOf(choice.card);if(at>=0){seOwn(side).deck.splice(at,1);(state.tableEffects??=[]).push({card:choice.card,target:side});seRecord(source,choice.card.name+' durch Starting Interrupt deployed.');}next();
  },{botChoice:offers=>offers.find(o=>o.card)??offers[0]});
 };next();
}
function seSabaccVariant(card){return seEnabled()&&['Light:2639','Dark:2638'].includes(card?.id);}
function seTrooperSabaccEligible(e){return !e.unavailable&&e.card.type==='Character'&&isSite(state.locations[e.slot])&&PremiereLocations.present(state,e.card,e.slot)&&(seTrait(e.card,'gambler')||seTrait(e.card,'trooper'));}
function seTrooperSabaccWild(card){const player=state.cloudCitySabacc.players[card.owner??card.side];return card.type==='Character'&&['Rebel','Imperial'].some(type=>PremiereUnits.hasSubtype(card,type))&&seTrait(card,'leader')||card.type==='Weapon'&&seTrait(player,'trooper');}
const seActionInterruptBase={shot:weaponShot,options:hothInterruptOptions,finishPile:finishPileInterrupt,allowed:ccCardPlayAllowed,ability:battleAbilityAt,live:PremiereUnits.textSuppressed,bonus:attackRunBonus};
hothInterruptOptions=function(side,window=null){
 const out=seActionInterruptBase.options(side,window);if(!seEnabled()||window||battleSession||state.cloudCitySabacc||!PremiereGame.sides.every(s=>PremiereGame.reserveCards(seOwn(s).deck).length>=2))return out;
 seOwn(side).hand.forEach((card,index)=>{if(!seSabaccVariant(card))return;for(const e of seUnits().filter(e=>e.side===side&&seTrooperSabaccEligible(e)))out.push({card,index,mode:'cc:jp:sabacc',choice:[index,'cc:jp:sabacc',e.card.instanceId],label:card.name+' · '+e.card.name,cost:0,rule:{pile:'Used'},participant:e.card});});return out;
};
ccInterruptProviders.push(ctx=>{
 const {card,index,side,enemy,own,all,window,add}=ctx;if(!seEnabled()||card.set!=='7')return;
 const offer=(key,args,label,resolve,extra={})=>add(card,index,'jp:se:'+key,args,label,{jpResolve:resolve,...extra});
 const active=state.activeSide===side,control=active&&state.phase===1&&!battleSession;
 if(seStartingIds.includes(card.id)&&window?.kind==='destiny'&&window.purpose==='weapon'&&window.side===side&&!window.draw.cancelled)offer('weaponDraw',[],'Gerade gezogene Waffen-Destiny +1',(parent,done)=>{V3Battle.drawChange(parent.draw,parent.draw.value+1,card,'Starting / Used Interrupt: Waffen-Destiny +1');done();},{pile:'Used'});
 if(card.id==='Light:2566'&&window?.kind==='react'&&window.side===enemy)offer('reactTax',[],'React aufheben, falls Gegner keine zusätzlichen 2 Force verwendet',(parent,done)=>seChoose(enemy,card,'TrackingReact',[{args:['cancel'],label:'React aufheben'},...(forceBudget(enemy)>=2?[{args:['pay'],label:'Zusätzliche 2 Force verwenden'}]:[])],choice=>{if(choice.args[0]==='pay')spendForce(enemy,2);else PremiereGame.cancelResponse(state.game,parent);done();}),{pile:'Lost'});
 if(card.id==='Light:2566'&&window?.kind==='hothLocationDeployed'&&window.side===enemy&&isSite(window.card)&&sitePlanet(window.card)){
  for(const system of own.deck.filter(c=>isPlanetSystem(c)&&locationTitle(c)===sitePlanet(window.card)&&withinDeploymentLimit(c,side)))for(const position of locationPositionsForCard(side,system))offer('relatedSystem',[system.instanceId,position],system.name+' aus Reserve deployen',(_p,done)=>{const at=own.deck.indexOf(system);if(at>=0){own.deck.splice(at,1);placeLocationCard(side,system,position);seShuffle(side);}done();},{pile:'Lost'});
 }
 if(card.id==='Light:2342'&&window&&window.side===enemy&&(window.kind==='deployment'&&(window.targets??[]).some(seStarDestroyer)||window.kind==='hothMoved'&&seStarDestroyer(window.card)))offer('starDestroyer',[],'„Star Destroyer!“ · Used Pile anschließend auf Reserve legen',(_p,done)=>{state.seStarDestroyerPile=card;done();},{pile:'Used'});
 if(!window){
  if(['Light:2348','Light:2380'].includes(card.id)&&control){
   const before=quotingForce,oldFree=state.seControlFireFree;let shots;quotingForce=true;state.seControlFireFree=card.id;try{shots=controlFireOptions(side,card,index,{pile:'Used',mode:'controlFire'});}finally{quotingForce=before;state.seControlFireFree=oldFree;}
   const unique=new Set();for(const candidate of shots){const shot=candidate.shot,key=[shot.host.instanceId,shot.weapon.instanceId,shot.target.instanceId].join(':');if(unique.has(key))continue;unique.add(key);
    const valid=card.id==='Light:2348'?shot.weapon.subType==='Starship':/blaster/i.test(shot.weapon.name)&&seTrait(shot.host,'trooper')||PremiereWeapons.projector(shot.weapon)||PremiereWeapons.seeker(shot.weapon);if(!valid)continue;
    const bonus=card.id==='Light:2348'&&shot.host.occupants?.some(e=>PremiereUnits.active(e.card)&&(ccPersona(e.card,'Han')||seTrait(e.card,'gunner')))?[0,2]:[0];
    for(const n of bonus)offer('controlShot',[key,n],shot.weapon.name+' → '+shot.target.name+' kostenlos'+(n?' · Destiny +2':''),(_p,done)=>fireImmediateWeapon(side,{...shot,cost:0,extraDestiny:n},done),{pile:'Used'});
   }
  }
  if(card.id==='Light:1111'){
   const owen=seAll(side).find(e=>ccPersona(e.card,'Owen')&&seContributesRetrieval(e.card)),beru=seAll(side).find(e=>ccPersona(e.card,'Beru')&&seContributesRetrieval(e.card));
   const count=owen&&beru?(seName(state.locations[owen.slot],"Tatooine: Lars' Moisture Farm")&&seSame(owen,beru)&&sePresent(side,owen.slot).includes(owen.card)&&sePresent(side,beru.slot).includes(beru.card)?4:2):owen||beru?1:0;
   if(count&&own.lost.length)offer('harvestRetrieve',[count],'Bis zu '+count+' bestimmte Karten zurückholen',(_p,done)=>seHarvestRetrieve(side,card,count,done),{pile:'Lost'});
  }
  if(card.id==='Light:1829'&&state.attackRun&&runSurvivors(side).some(c=>(c.occupants??[]).some(e=>ccPersona(e.card,'Luke')))&&runSurvivors(side).some(c=>(c.occupants??[]).some(e=>ccPersona(e.card,'Biggs'))))offer('oldTimesRun',[],'Eine Destiny auf Attack-Run-Gesamtergebnis addieren',(_p,done)=>drawDestinySeries(side,'seAttackRun',1,0,d=>{state.attackRun.seOldTimes=(state.attackRun.seOldTimes??0)+(PremiereBattle.total(d)??0);done();}),{pile:'Used'});
  if(card.id==='Dark:1969'){
   for(const e of all.filter(e=>e.side===enemy&&!e.unavailable&&e.card.type==='Character'&&e.card.subType==='Rebel'&&isSite(state.locations[e.slot])&&/^(death star|executor):/.test(seTitle(state.locations[e.slot]))))offer('alertRebel',[e.card.instanceId],e.card.name+' · Spieltext und Battle-Destiny-Ability bis Zugende aufheben',(_p,done)=>{seTargetTurn(e.card,card,'textOff',state.game.timing.turn);done();},{pile:'Used',seSenseImmune:true});
   if(own.lost.some(c=>/death star/i.test(c.name)))offer('alertRetrieve',[],'Bis zu zwei Death-Star-Karten auf die Hand zurückholen',(_p,done)=>seNamedRetrieval(side,card,c=>/death star/i.test(c.name),2,true,done),{pile:'Lost',seSenseImmune:false});
  }
  if(card.id==='Dark:1882'&&active&&state.phase===2)for(const [slot,loc]of state.locations.entries())if(isSystem(loc)){
   const rivals=seAt(enemy,slot),ours=seAt(side,slot),power=s=>battleTotals(slot)[s.toLowerCase()+'Power'];
   if(rivals.some(e=>e.card.type==='Starship')&&power(side)>2*power(enemy)&&!rivals.some(e=>e.card.type==='Character'&&cardAbility(e.card)>5||(e.card.weapons??[]).some(w=>w.subType==='Starship'&&seLive(w))))offer('overwhelmed',[slot],'Alle gegnerischen Schiffe bei '+loc.name+' in die Used Pile legen',(_p,done)=>{for(const e of rivals.filter(e=>e.card.type==='Starship'&&!e.carriers.length))seReturnWholeUnit(e.card);done();},{pile:'Lost'});
  }
  if(card.id==='Dark:1368'&&!PremiereGame.wasUsed(state.game,'game','se:Twerps:'+side)){
   const n=seAll(side).filter(e=>e.card.type==='Character'&&PremiereUnits.hasSubtype(e.card,"Alien")&&seTrait(e.card,'leader')&&seBattleground(e.slot)&&isSite(state.locations[e.slot])&&sePresent(side,e.slot).includes(e.card)&&seContributesRetrieval(e.card)).length;
   if(n)offer('twerpsRetrieve',[],'Einmal im Spiel: '+n+' Force für anwesende Alien-Anführer zurückholen',(_p,done)=>{PremiereGame.useOnce(state.game,'game','se:Twerps:'+side);PremiereGame.retrieveForce(state,side,n,()=>done());},{pile:'Lost'});
  }
 }
});
function seNamedRetrieval(side,source,predicate,count,hand,done){
 const next=()=>{const cards=seOwn(side).lost.filter(predicate);if(!count||!cards.length){done();return;}
  seChoose(side,source,'NamedRetrieval',[{args:['done'],label:'Retrieval beenden'},...cards.map(card=>({args:[card.instanceId],card,label:card.name+' zurückholen'}))],choice=>{
   if(!choice.card){done();return;}
   PremiereGame.retrieveCard(state,side,seOwn(side).lost.indexOf(choice.card),card=>{if(!card){done();return;}if(hand){const at=seOwn(side).used.indexOf(card);if(at>=0)seOwn(side).hand.push(seOwn(side).used.splice(at,1)[0]);}count--;next();});
  });
 };next();
}
function seHarvestRetrieve(side,source,count,done){
 // Harvest is a single retrieval of the selected number of specific cards.
 const selected=[],choose=()=>seChoose(side,source,'Harvest',seOwn(side).lost.filter(c=>!selected.includes(c)).map(card=>({args:[card.instanceId],card,label:card.name+' auswählen'})).concat(selected.length?[{args:['done'],label:selected.length+' Karten zurückholen'}]:[]),choice=>{
  if(choice.card){selected.push(choice.card);if(selected.length<count&&selected.length<seOwn(side).lost.length){choose();return;}}
  seRetrieve(side,selected.length,()=>{const cards=[];for(const card of selected){const result=seRetrievalBase.card(state,side,seOwn(side).lost.indexOf(card));if(result)cards.push(result);}return cards;},()=>done(),[]);
 });choose();
}
function seReturnWholeUnit(card){const e=seEntry(card);if(!e||!detachTableCard(e.side,e.slot,card))return false;ccEscortRemoved(card,card,e.slot,e.carriers[0]);PremiereUnits.remove(card,c=>seOwn(c.owner??c.side).used.push(c),c=>seOwn(c.owner??c.side).used.push(c));return true;}
finishPileInterrupt=function(frame){const result=seActionInterruptBase.finishPile(frame);if(seEnabled()&&state.seStarDestroyerPile===frame.card){delete state.seStarDestroyerPile;seChoose(frame.side,frame.card,'StarDestroyerPile',[{args:['yes'],label:'Used Pile einschließlich Interrupt auf Reserve Deck legen'},{args:['no'],label:'Used Pile liegen lassen'}],choice=>{if(choice.args[0]==='yes')seOwn(frame.side).deck.push(...seOwn(frame.side).used.splice(0));});}return result;};
PremiereUnits.textSuppressed=function(card){return seEnabled()&&seCardCondition(card,'textOff').length>0||seActionInterruptBase.live(card);};
battleAbilityAt=function(card,...args){return seEnabled()&&seCardCondition(card,'textOff').length?0:seActionInterruptBase.ability(card,...args);};
attackRunBonus=function(run){return seActionInterruptBase.bonus(run)+(seEnabled()?run.seOldTimes??0:0);};

weaponShot=function(weapon,host,target,...args){const shot=seActionInterruptBase.shot(weapon,host,target,...args);if(!shot||!seEnabled()||!state.seControlFireFree)return shot;const eligible=state.seControlFireFree==='Light:2348'?weapon.subType==='Starship':/blaster/i.test(weapon.name)&&seTrait(host,'trooper')||PremiereWeapons.projector(weapon)||PremiereWeapons.seeker(weapon);if(eligible)V3Battle.change(shot,'cost',0,combatSource(state.seControlFireFree),'Kontrollphasen-Interrupt: kostenlos feuern');return shot;};
