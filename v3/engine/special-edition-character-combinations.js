'use strict';
const seCharacterCombinationBase={attrition:battleAttritionAgainst,total:hothBattleDestinyResult,undercover:spyActions,breakCover:breakSpyCover,deploy:openDeploymentReaction,
 cost:crewDeployCost,deployAllowed:characterLocationAllowed,forfeit:cardForfeitValueAt,craft:craftStats,allowed:legalActions,draw:hothDrawModifier};
function seOwnTroopers(side,site,trait){return sePresent(side,site).filter(c=>seTrait(c,trait));}
function seTotalBattleDestiny(side){return battleSession?.[side.toLowerCase()+'Destiny']??0;}
battleAttritionAgainst=function(side,...args){
 let value=seCharacterCombinationBase.attrition(side,...args);if(!seEnabled()||!battleSession||value===null)return value;
 const site=battleSession.site,enemy=PremiereGame.otherSide(side),ours=activeBattleUnits(side),rival=activeBattleUnits(enemy);
 for(const c of ours)if(seLive(c)){
  if(c.id==='Dark:77')value-=1;
  if(['Light:2548','Dark:1762'].includes(c.id)&&seTotalBattleDestiny(side)>seTotalBattleDestiny(enemy))value-=3;
 }
 for(const c of rival)if(c.id==='Dark:2233'&&seLive(c)&&sePlanet(state.locations[site],'hoth'))value+=2;
 if(!isSite(state.locations[site]))for(const c of rival.filter(c=>PremiereUnits.capital(c)))for(const o of seCrew(c))if(seLive(o.card)&&['Light:1996','Dark:1991'].includes(o.card.id))value+=rival.filter(ship=>PremiereUnits.fighter(ship)&&(o.card.id==='Light:1996'||PremiereUnits.tie(ship))&&craftStats(ship,site).powered&&PremiereLocations.present(state,ship,site)).length;
 return Math.max(0,value);
};
hothBattleDestinyResult=function(side,draws,totals){
 const result=seCharacterCombinationBase.total(side,draws,totals);if(!seEnabled()||!battleSession||!draws.some(d=>!d.cancelled))return result;
 const site=battleSession.site,members=activeBattleUnits(side),rows=[];
 for(const c of members.filter(seLive)){
  if(['Light:2228','Dark:2236'].includes(c.id)&&seCity(site))rows.push({source:V3Battle.ref(c),value:members.filter(other=>other!==c&&seTrait(other,'cloud city trooper')).length,label:'Sergeant: weitere Cloud City Trooper in diesem Battle'});
  if(c.id==='Dark:2239')rows.push({source:V3Battle.ref(c),value:seOwnTroopers(side,site,'death star trooper').length,label:'Sergeant Torent: anwesende Death Star Trooper'});
 }
 for(const e of seAll(side,'Light:1297').filter(e=>seIncomRelated(e,site)).slice(0,1))if(sePresent(side,site).some(seIncomCraft))rows.push({source:V3Battle.ref(e.card),value:2,label:'Incom Engineer: passendes Fahrzeug oder Schiff anwesend'});
 const key=side.toLowerCase()+'Destiny';if(Number.isFinite(battleSession[key]))battleSession[key]+=rows.reduce((n,r)=>n+r.value,0);
 (battleSession.seBattleDestinyRows??={})[side]=rows;return result;
};
characterLocationAllowed=function(card,loc,...args){if(seEnabled()&&card.id==='Light:2612'&&!(isSite(loc)&&sePresent(PremiereGame.otherSide(seOwner(card)),state.locations.indexOf(loc)).some(c=>PremiereUnits.hasSubtype(c,"Imperial"))))return false;return seCharacterCombinationBase.deployAllowed(card,loc,...args);};
openDeploymentReaction=function(side,cards,...args){if(seEnabled())for(const c of cards)if(c.id==='Light:2612'){c.undercover=true;c.tableSide=PremiereGame.otherSide(side);}return seCharacterCombinationBase.deploy(side,cards,...args);};
spyActions=function(side){return seCharacterCombinationBase.undercover(side).filter(o=>!seEnabled()||o.card?.id!=='Light:2612'||o.args[0]!=='break');};
breakSpyCover=function(card){const capture=seEnabled()&&card.id==='Light:2612'&&card.undercover&&!state.seVoluntaryCoverBreak&&(state.game.rootAction??state.activeSide)!==(card.owner??card.side),entry=seEntry(card),result=seCharacterCombinationBase.breakCover(card);if(result&&capture&&entry)captureCharacter(card,entry.slot);return result;};
crewDeployCost=function(card,side,loc,...args){let value=seCharacterCombinationBase.cost(card,side,loc,...args);if(value===null||!seEnabled())return value;
 if(PremiereUnits.hasSubtype(card,"Imperial"))for(const e of seUnits().filter(e=>e.side!==side&&e.card.id==='Light:2612'&&e.card.undercover&&!e.card.inactive&&!e.card.captured&&!e.card.missing&&e.slot!==state.locations.indexOf(loc)&&sePlanet(loc,sitePlanet(state.locations[e.slot]))))value+=costTerm(1,e.card,'TK-422 Undercover: Imperials an verwandten Sites deploy +1',state.locations.indexOf(loc));
 return value;
};
cardForfeitValueAt=function(card,side,slot,...args){let value=seCharacterCombinationBase.forfeit(card,side,slot,...args);if(value===null||!seEnabled())return value;
 const rr=card.type==='Vehicle'&&PremiereUnits.bantha(card)&&sePresent(side,slot).find(c=>c.id==='Dark:2136'&&seLive(c));
 if(rr&&!seAll().some(e=>e.slot!==slot&&sePlanet(state.locations[e.slot],sitePlanet(state.locations[slot]))&&seTrait(e.card,'weequay')))value+=V3Forfeit.add(2,rr,'RR’uruurrr: Bantha Forfeit +2 ohne Weequay an verwandter Site');return value;
};
craftStats=function(card,slot,...args){const result=seCharacterCombinationBase.craft(card,slot,...args);if(!seEnabled())return result;
 const rr=PremiereUnits.bantha(card)&&sePresent(seOwner(card),slot).find(c=>c.id==='Dark:2136'&&seLive(c));if(rr&&!seAll().some(e=>e.slot!==slot&&sePlanet(state.locations[e.slot],sitePlanet(state.locations[slot]))&&seTrait(e.card,'weequay')))result.power+=combatTerm(2,rr,'RR’uruurrr: Bantha Power +2','craftPower');return result;
};
seProviders.push(side=>{
 const out=[],control=state.activeSide===side&&state.phase===1&&!battleSession;
 for(const e of seAll(side)){
  const c=e.card;
  if(c.id==='Dark:750'&&control&&!seUsed(c,'reorder')){const count=PremiereGame.sides.flatMap(s=>seMusicians(s,e.slot)).filter(m=>m!==c).length;if(count&&seOwn(side).force.length)out.push(sePayAction(c,'reorder',[],'Oberste '+Math.min(count,seOwn(side).force.length)+' Force-Karten verdeckt ansehen und ordnen',0,()=>{seReorderForce(side,c,count);return true;}));}
  if(c.id==='Dark:201'&&control&&!seUsed(c,'wager')&&forceBudget(side)>=1&&PremiereGame.sides.every(s=>seOwn(s).deck.length>=2))out.push(sePayAction(c,'wager',[],'Wette: je zwei Destiny ziehen; höchster Wert darf 1 Force bergen',1,()=>{seWager(side,c,e.slot);return true;}));
 }
 if(state.activeSide===side&&state.phase===4&&forceBudget(side)>=3)for(const e of seUnits().filter(e=>e.side===side&&e.card.id==='Light:2612'&&e.card.undercover&&!e.card.captured&&!e.card.missing&&!e.card.inactive))out.push(sePayAction(e.card,'breakCover',[],'TK-422: Tarnung freiwillig aufgeben (3 Force)',3,()=>{state.seVoluntaryCoverBreak=true;try{return breakSpyCover(e.card);}finally{delete state.seVoluntaryCoverBreak;}}));
 return out;
});
function seReorderForce(side,source,count){
 const pile=seOwn(side).force,cards=pile.slice(-count),ordered=[];
 const next=()=>{if(!cards.length){const actual=pile.splice(-ordered.length);pile.push(...ordered.reverse());return;}
  seChoose(side,source,'ReorderForce',cards.map(card=>({args:[card.instanceId],card,label:card.name+' als '+(ordered.length+1)+'. Karte von oben'})),choice=>{cards.splice(cards.indexOf(choice.card),1);ordered.push(choice.card);next();},{publicView:false});
 };next();
}
function seWager(side,source,slot){
 const enemy=PremiereGame.otherSide(side),bonus=sePresent(side,slot).filter(c=>seTrait(c,'gambler')).length,totals={};
 drawDestinySeries(side,'seWager',2,0,d=>{totals[side]=(PremiereBattle.total(d)??0)+bonus;drawDestinySeries(enemy,'seWager',2,0,r=>{
  totals[enemy]=PremiereBattle.total(r)??0;const winner=totals[side]===totals[enemy]?null:totals[side]>totals[enemy]?side:enemy;seRecord(source,'Barquin D’an: '+side+' '+totals[side]+' / '+enemy+' '+totals[enemy]+(winner?' · '+winner+' gewinnt.':' · Gleichstand.'));
  if(winner&&seOwn(winner).lost.length)seChoose(winner,source,'WagerRetrieval',[{args:['yes'],label:'1 Force zurückholen'},{args:['no'],label:'Nicht zurückholen'}],choice=>{if(choice.args[0]==='yes')PremiereGame.retrieveForce(state,winner,1);});
 });});
}
seResponses.push((side,window)=>{
 if(window.kind!=='drain'||window.side===side)return [];
 const musicians=seAll(side).filter(e=>seTrait(e.card,'musician'));if(musicians.length<3)return [];
 const out=[];for(const e of seAll(side,'Dark:2395').filter(e=>e.slot!==window.site&&sitePlanet(state.locations[e.slot])&&sePlanet(state.locations[window.site],sitePlanet(state.locations[e.slot]))&&!seUsed(e.card,'ommni')))for(const card of seOwn(side).hand.filter(c=>seName(c,'Ommni Box')))out.push(seOption(e.card,'ommni',[card.instanceId],'Ommni Box spielen und verwandten Force Drain aufheben',()=>{seMark(e.card,'ommni');return announceHothInterrupt(side,{card,index:seOwn(side).hand.indexOf(card),mode:'cc:jp:se:ommni',label:card.name+' durch Sy Snootles',choice:[],cost:0,rule:{pile:'Used'},jpResolve:(parent,done)=>{PremiereGame.cancelResponse(state.game,parent);done();}},window);},{seValue:4}));return out;
});
legalActions=function(position,side,request){const out=seCharacterCombinationBase.allowed(position,side,request);if(!seEnabled()||position!==state||!seHasEffect(PremiereGame.otherSide(side),'Light:1056'))return out;return out.filter(o=>!seName(o.card,'Surprise')&&!seName(o.card,"M'iiyoom Onith"));};
function seDuelBonus(card){return seEnabled()&&card.id==='Light:219'&&seLive(card)?2:0;}
function seBeforeForceLoss(side,amount,terms,finish){
 if(!seEnabled()||terms.reason!=='drain'||!amount||forceBudget(side)<1)return finish();
 const harc=seAll(side,'Light:1109').find(e=>seBattleground(e.slot)&&isSite(state.locations[e.slot])&&adjacentSites(e.slot,terms.locationIndex)&&sePresent(side,e.slot).includes(e.card));
 if(!harc)return finish();
 const max=Math.min(amount,forceBudget(side));
 seChoose(side,harc.card,'HarcSeff',Array.from({length:max+1},(_,x)=>({args:[x],label:x?'Mit '+x+' Force den Drain-Verlust um '+x+' verringern':'Keine Force verwenden'})),choice=>{
  const x=choice.args[0];if(x)spendForce(side,x);
  seRecord(harc.card,'Harc Seff: '+x+' Force verwendet; Force-Drain-Verlust '+amount+' − '+x+' = '+(amount-x)+'.');
  finish(amount-x,x?[V3DrainTrace.term('loss',-x,harc.card,'Harc Seff: bezahlte Reduktion aus benachbartem Battleground')]:[]);
 });
 return amount;
}
