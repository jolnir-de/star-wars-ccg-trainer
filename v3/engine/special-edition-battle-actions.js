'use strict';
const seExtraBattleBase={finishWeapon:finishWeaponAction,presence:hasDeployPresence,stats:craftStats,drain:forceDrainEffects};
hasDeployPresence=function(side,loc){return seEnabled()&&state.seSpecificDeploy?.side===side&&state.locations.indexOf(loc)===state.seSpecificDeploy.site||seExtraBattleBase.presence(side,loc);};
function seSpecificDeployOptions(side,source,predicate,site,free){
 const before=state.seSpecificDeploy;state.seSpecificDeploy={side,site};let options;
 try{options=jpDeployOptions(side,source,'deck',predicate,{site,free});}finally{state.seSpecificDeploy=before;}
 return options.map(option=>({...option,resolve:()=>{const old=state.seSpecificDeploy;state.seSpecificDeploy={side,site};try{return option.resolve(side);}finally{state.seSpecificDeploy=old;}}}));
}
function seAfterDeployment(done){const window=PremiereGame.responseWindow(state.game);if(window?.kind==='deployment'){const prior=window.afterDeployment;window.afterDeployment=()=>{prior?.();done();};}else done();}
function seRepeatedDeployment(side,source,site,predicate,count,free,done){
 const next=()=>{
  if(!count){done();return;}const options=seSpecificDeployOptions(side,source,predicate,site,free);
  if(!options.length){done();return;}
  seChoose(side,source,'RepeatedDeployment',[{args:['done'],label:'Deployment beenden'},...options.map((offer,i)=>({args:[i],card:offer.card,label:offer.label,offer}))],choice=>{
   if(!choice.offer){done();return;}if(choice.offer.resolve()!==false){count--;seAfterDeployment(next);}else next();
  });
 };next();
}
function seEscapeToUsed(side,source,slot,done){
 const next=()=>{const cards=seAt(side,slot).filter(e=>['Character','Starship','Vehicle'].includes(e.card.type));
  if(!cards.length){done();return;}
  seChoose(side,source,'EscapeToUsed',[{args:['done'],label:'Keine weitere Karte entkommen lassen'},...cards.map(e=>({args:[e.card.instanceId],card:e.card,label:e.card.name+' in die Used Pile entkommen lassen'}))],choice=>{if(!choice.card){done();return;}seReturnWholeUnit(choice.card);next();});
 };next();
}
function seSearchForOpponent(side,source,slot,done){
 const party=[],choose=()=>{
  const candidates=hothSearchCandidates(side,slot).filter(e=>PremiereLocations.present(state,e.card,slot));
  if(!candidates.length){done();return;}
  seChoose(side,source,'HuntingParty',candidates.map(e=>({args:[e.card.instanceId],card:e.card,label:(party.includes(e.card)?'✓ ':'')+e.card.name})).concat(party.length?[{args:['search'],label:'Mit '+party.length+' Charakteren suchen'}]:[]),choice=>{
   if(choice.card){const at=party.indexOf(choice.card);if(at>=0)party.splice(at,1);else party.push(choice.card);choose();return;}
   const bonus=HothRules.searchBonus(state,side,slot,party)+party.filter(PremiereUnits.bountyHunter).length;
   for(const c of party)c.searchPartyTurn=state.game.timing.turn;
   const sensor=hothSensorSource(side,slot,true);if(sensor)PremiereUnits.recordDeviceUse(state,sensor.host,sensor.device);
   drawDestinySeries(side,'search',1,bonus,draws=>{
    const total=PremiereBattle.total(draws),missing=seUnits().filter(e=>e.side!==side&&e.slot===slot&&e.card.missing);
    if(total!==null&&total>5&&missing.length){const target=missing[Math.floor(PremiereGame.random(state.game)*missing.length)].card;delete target.missing;target.searchPartyTurn=state.game.timing.turn;seRecord(source,'Hunting Party findet '+target.name+' mit Search-Destiny '+total+' und nimmt den Charakter gefangen.');captureCharacter(target,slot);}
    else seRecord(source,'Hunting Party findet niemanden (Search-Destiny '+(total??'kein Ergebnis')+').');done();
   });
  },{botChoice:offers=>party.length>=Math.min(4,candidates.length)?offers.find(o=>o.args[0]==='search'):offers.find(o=>o.card&&!party.includes(o.card))??offers.find(o=>o.args[0]==='search')});
 };choose();
}
function seHitAndRun(side,source,site,done){
 const moved=new Set(),next=()=>{
  const options=seAt(side,site).filter(e=>e.card.type==='Starship'&&!e.carriers.length&&!moved.has(e.card)&&!regularMovementUsed(e.card)&&!movementPrevented(e.card)).flatMap(e=>state.locations.flatMap((loc,to)=>travelOptions(e.card,side,site,to).filter(o=>['Hyperspeed','Sector','Death-Star-Transit'].includes(o.kind)&&o.cost<=forceBudget(side)).map(o=>({entry:e,to,travel:o}))));
  if(!options.length){done();return;}
  seChoose(side,source,'HitAndRun',[{args:['done'],label:'Rückzug beenden'},...options.map((o,i)=>({args:[i],card:o.entry.card,label:o.entry.card.name+' → '+state.locations[o.to].name+' ('+o.travel.cost+' Force)',option:o}))],choice=>{
   const o=choice.option;if(!o){done();return;}const card=o.entry.card;if(detachTableCard(side,site,card)){spendForce(side,o.travel.cost);seOwn(side).board[o.to].push(card);moved.add(card);(state.movedThisTurn??=[]).push(card);hothMoved(side,card,site,o.to,o.travel.kind);noteMineTraversal(side,site,o.to,card);if(battleSession?.hitUnits?.[side]?.includes(card))(state.scopeHits??=[]).push(card);seRecord(source,card.name+' zieht sich nach '+state.locations[o.to].name+' zurück. Bereits getroffene Karten bleiben zum Verlust verpflichtet.');refreshBattleParticipants();}next();
  });
 };next();
}
finishWeaponAction=function(side,passed){
 const x=battleSession,previous=x?.weaponTurn,result=seExtraBattleBase.finishWeapon(side,passed);
 if(seEnabled()&&x&&previous&&x.weaponTurn===null&&x.segment==='power')withShipWeaponResponse({kind:'cloudCitySEAfterWeapons',side:x.initiator,site:x.site},()=>{});
 return result;
};
ccInterruptProviders.push(ctx=>{
 const {card,index,side,enemy,own,all,window,add}=ctx;if(!seEnabled()||card.set!=='7')return;
 const offer=(key,args,label,resolve,extra={})=>add(card,index,'jp:se:'+key,args,label,{jpResolve:resolve,...extra});
 const site=window?.site??battleSession?.site;
 if(card.id==='Light:1147'&&window?.kind==='cloudCitySEAfterWeapons'&&seAt(side,site).some(e=>e.card.type==='Starship'))offer('hitAndRun',[],'Schiffe nach dem Waffensegment wegbewegen',(_p,done)=>seHitAndRun(side,card,site,done),{pile:'Lost'});
 if(card.id==='Dark:1368'&&window?.kind==='battle'&&window.side===enemy&&sePresent(side,site).some(c=>c.type==='Character'&&PremiereUnits.hasSubtype(c,"Alien")&&seTrait(c,'leader')))offer('twerpsDeploy',[],'Bis zu drei nicht einzigartige Aliens aus Reserve deployen',(_p,done)=>seRepeatedDeployment(side,card,site,c=>c.type==='Character'&&PremiereUnits.hasSubtype(c,"Alien")&&c.uniquenessLimit!==1,3,false,done),{pile:'Lost'});
 if(card.id==='Dark:576'&&window?.kind==='drain'&&window.side===enemy&&state.locations[site]?.locationTags?.includes('Mobile'))offer('counterDrain',[],'Drain aufheben; beliebig viele nicht einzigartige Trooper kostenlos deployen',(parent,done)=>{PremiereGame.cancelResponse(state.game,parent);seRepeatedDeployment(side,card,site,c=>c.type==='Character'&&c.uniquenessLimit!==1&&seTrait(c,'trooper'),Infinity,true,()=>seEscapeToUsed(enemy,card,site,done));},{cost:4,pile:'Lost'});
 if(card.id==='Light:2396'&&window?.kind==='drain'&&window.side===enemy&&isSite(state.locations[site])&&state.locations.some((loc,i)=>adjacentSites(i,site)&&sePresent(side,i).some(c=>/\bT-47\b/i.test(c.subType??''))))offer('t47CancelDrain',[],'Drain mit benachbartem T-47 aufheben',(parent,done)=>{PremiereGame.cancelResponse(state.game,parent);done();},{pile:'Lost'});
 if(window)return;
 if(card.id==='Dark:1191'&&state.activeSide===side&&state.phase===1&&!battleSession)for(const slot of state.locations.keys())if(seUnits().some(e=>e.side===enemy&&e.slot===slot&&e.card.missing)&&hothSearchCandidates(side,slot).some(e=>PremiereLocations.present(state,e.card,slot)))offer('huntingParty',[slot],'Gegnerischen Vermissten bei '+state.locations[slot].name+' suchen',(_p,done)=>seSearchForOpponent(side,card,slot,done),{pile:'Used'});
 if(card.id==='Light:2396'){
  const planets=new Map();for(const [slot,loc]of state.locations.entries())if(isSite(loc)&&seBattleground(slot)&&sePresent(side,slot).some(c=>/\bT-47\b/i.test(c.subType??''))){const planet=sitePlanet(loc);if(planet)planets.set(planet,(planets.get(planet)??0)+1);}
  for(const [planet,n]of planets)if(n>=3)offer('t47Drain',[planet],'T-47-Formation: Force Drains bei Battlegrounds von '+planet+' +'+(planet==='hoth'?2:1),(_p,done)=>{(state.seT47Drain??=[]).push({side,planet,turn:state.game.timing.turn,source:V3Battle.ref(card)});done();},{pile:'Lost'});
 }
});
forceDrainEffects=function(side,slot,...args){const plan=seExtraBattleBase.drain(side,slot,...args);if(!plan||!seEnabled()||!seBattleground(slot))return plan;const rows=(state.seT47Drain??[]).filter(e=>e.side===side&&e.turn===state.game.timing.turn&&sePlanet(state.locations[slot],e.planet)).map(e=>V3DrainTrace.term('modifier',e.planet==='hoth'?2:1,e.source,'T-47 Battle Formation: drei Battleground-Sites besetzt',slot));return V3DrainTrace.modify(plan,rows);};
