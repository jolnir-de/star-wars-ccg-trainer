'use strict';
const seEnabled=()=>!!state&&(currentGame()?.cardRulesVersion??0)>=36&&[SpecialEditionRules.FORMAT,'premiere-a-new-hope-hoth-dagobah-cloud-city-jabbas-palace-special-edition-endor','premiere-a-new-hope-hoth-dagobah-cloud-city-jabbas-palace-special-edition-endor-death-star-ii',PremiereData.ENHANCED_FORMAT,PremiereData.ORIGINAL_FORMAT].includes(currentGame()?.playFormat);
const seGameEnabled=()=>!!currentGame()&&(currentGame().cardRulesVersion??0)>=36&&[SpecialEditionRules.FORMAT,'premiere-a-new-hope-hoth-dagobah-cloud-city-jabbas-palace-special-edition-endor','premiere-a-new-hope-hoth-dagobah-cloud-city-jabbas-palace-special-edition-endor-death-star-ii',PremiereData.ENHANCED_FORMAT,PremiereData.ORIGINAL_FORMAT].includes(currentGame().playFormat);
const seTitle=SpecialEditionRules.title,seOwn=ccOwn,seUnits=ccUnits,seLive=ccText;
let seCatalog=[],seUpdating=false;
const seProviders=[],seResponses=[],seTiming=[],seContinuousProviders=[];
const seState=()=>state.se??=( {objectives:{},turnEffects:[],history:[]} );
const seObjective=side=>seEnabled()?state.se?.objectives?.[side]??null:null;
const seBack=(side,id)=>{const o=seObjective(side);return !!o&&!o.outOfPlay&&o.flipped&&(!id||o.card.id===id);};
const seFront=(side,id)=>{const o=seObjective(side);return !!o&&!o.outOfPlay&&!o.flipped&&(!id||o.card.id===id);};
const seEntry=ccEntry,seOwner=ccOwner,sePresent=ccPresent;
const seAll=(side,id)=>seUnits().filter(e=>!e.unavailable&&(!side||e.side===side)&&(!id||e.card.id===id)&&seLive(e.card));
const seAt=(side,slot,id)=>seAll(side,id).filter(e=>e.slot===slot);
const seHas=(side,id)=>seAll(side,id).length>0;
const seUsed=(card,key,scope='turn')=>ccUsed(scope==='game'?{...card,instanceId:seOwner(card)+':'+card.id}:card,'se:'+key,scope);
const seMark=(card,key,scope='turn')=>ccMark(scope==='game'?{...card,instanceId:seOwner(card)+':'+card.id}:card,'se:'+key,scope);
const seOption=(card,key,args,label,resolve,extra={})=>({...ccOption(card,'se:'+key,args,label,(side,...rest)=>{const window=PremiereGame.responseWindow(state.game),result=resolve(side,...rest);if(result!==false&&window)ccAnswer(side,window);return result;},extra),seValue:extra.seValue??1.5});
const seChoose=(side,source,key,choices,done,extra={})=>ccChoose(side,source,'SE'+key,choices,done,extra);
const seName=(card,name)=>seTitle(card)===String(name).toLowerCase();
const seFind=(name,side,pile)=>{const list=pile??seCatalog;return list.find(c=>(!side||c.side===side)&&seName(c,name));};
const seSame=(a,b)=>a.slot===b.slot&&PremiereLocations.physicalPlace(a)===PremiereLocations.physicalPlace(b);
const seTable=()=>[...(state.tableEffects??[]),...Object.entries(state.locationEffects??{}).flatMap(([site,list])=>list.map(e=>({...e,site:Number(site)})))];
const seEffects=(id,side)=>seTable().filter(e=>(!id||e.card.id===id)&&(!side||seOwner(e.card)===side)&&seLive(e.card)&&(!e.host||seEntry(e.host)&&!seEntry(e.host).unavailable));
const sePlanet=(card,planet)=>sitePlanet(card)===planet||isSystem(card)&&locationTitle(card)===planet||Number.isInteger(card?.dagobahSystemSlot)&&locationTitle(state.locations[card.dagobahSystemSlot])===planet||!!card&&(CloudCityRules.city(card)||CloudCityRules.cloud(card))&&ccPlanet(card)===planet;
const seOnPlanet=(slot,planet)=>(isSite(state.locations[slot])||CloudCityRules.cloud(state.locations[slot]))&&sePlanet(state.locations[slot],planet);
const seSystem=slot=>isSystem(state.locations[slot])?slot:state.locations.findIndex(c=>isSystem(c)&&sePlanet(state.locations[slot],locationTitle(c)));
const seBattleground=slot=>{if(typeof origRaceArenaClosed==='function'&&origRaceArenaClosed(slot))return false;const c=state.locations[slot];return !!c&&!c.blownAway&&!c.collapsed&&((PremiereLocations.icons(state,slot,'Light')??0)>0)&&((PremiereLocations.icons(state,slot,'Dark')??0)>0)&&!HothRules.shielded(state,slot);};
const seControl=(side,slot)=>PremiereLocations.control(state,side,slot,cardAbility)===true;
const seOccupy=(side,slot)=>PremiereLocations.occupy(state,side,slot,cardAbility)===true;
const sePrintedSide=(slot,side)=>PremiereLocations.printedSide(state,slot,side);
function seLocationText(slot,side){const card=state.locations[slot];if(!card||card.collapsed||card.blownAway||!seLive(card))return '';const printed=sePrintedSide(slot,side);return (card.gametext??'').match(new RegExp(printed+':\\s*([\\s\\S]*?)(?=Light:|Dark:|$)','i'))?.[1]?.trim()??'';}
function seRecord(source,message,extra={}){seState().history.push({turn:state.game.timing.turn,sourceId:source?.id,message,...extra});seState().history=seState().history.slice(-80);log(message);}
function seLoseFromTable(card,pile='lost'){
 const e=seEntry(card);if(!e)return false;const owner=seOwner(card),host=e.carriers[0];
 if(!detachTableCard(e.side,e.slot,card))return false;
 ccEscortRemoved(card,card,e.slot,host);
 PremiereUnits.remove(card,c=>{(seOwn(seOwner(c))[c===card?pile:'used']).push(c);},c=>seOwn(seOwner(c)).lost.push(c));
 return true;
}
function seReturnCharacter(side,card){const e=seEntry(card);if(!e||!seControl(side,e.slot))return false;return seLoseFromTable(card,'hand');}
function seShuffle(side){const own=seOwn(side);own.deck.splice(0,own.deck.length,...PremiereGame.shuffleReserve(own.deck,state.game));}
function seSearch(side,source,pile,predicate,done=()=>{}){
 const list=seOwn(side)[pile],cards=list.filter(c=>!PremiereGame.isReserveInsert(c)&&predicate(c));
 if(!cards.length){if(pile==='deck')seShuffle(side);done(null);return;}
 seChoose(side,source,'Search',cards.map(c=>({args:[c.instanceId],card:c,label:c.name})),choice=>{const at=list.indexOf(choice.card);if(at>=0)seOwn(side).hand.push(list.splice(at,1)[0]);if(pile==='deck')seShuffle(side);done(choice.card);});
}
function sePayAction(source,key,args,label,cost,resolve,extra={}){return seOption(source,key,args,label,side=>{if(cost>forceBudget(side))return false;spendForce(side,cost);seMark(source,key,extra.scope??'turn');return resolve(side);},{cost,...extra});}
ccProviders.push(side=>seEnabled()?seProviders.flatMap(p=>p(side)):[]);
ccResponseProviders.push((side,window)=>seEnabled()?seResponses.flatMap(p=>p(side,window)):[]);
ccTiming.push(event=>seEnabled()?seTiming.flatMap(p=>p(event)):[]);
ccContinuousProviders.push(()=>{if(!seEnabled()||seUpdating)return;seUpdating=true;try{for(const update of seContinuousProviders)update();}finally{seUpdating=false;}});
const seBotValue=hothBotValue;
hothBotValue=function(offer,view){return seEnabled()&&Number.isFinite(offer.seValue)?offer.seValue-(offer.cost??0)*.25:seBotValue(offer,view);};

// Operatives still occupy and provide presence, but cannot independently
// control their matching planet or contribute ability to battle destiny there.
function seOperativeControl(game,side,slot,ability){
 if(!seEnabled()||game!==state)return true;
 return seUnits().some(e=>e.side===side&&e.slot===slot&&!e.unavailable&&!e.card.undercover&&
  !(SpecialEditionRules.operative(e.card)&&SpecialEditionRules.matchingPlanet(e.card)===sitePlanet(state.locations[slot]))&&
  (e.card.presence===true||typeof origIntrinsicPresence==='function'&&origIntrinsicPresence(e.card)||Number(ability(e.card))>0));
}
const seUnitBase={ability:battleAbilityAt,deploy:characterLocationAllowed,travel:travelOptions};
battleAbilityAt=function(card,slot,...args){if(seEnabled()&&SpecialEditionRules.matchingPlanet(card)===sitePlanet(state.locations[slot]))return V3CombatTrace.fixed('ability',card.ability??0,0,card,'Operative: keine Ability zur Battle Destiny auf dem passenden Planeten');return seUnitBase.ability(card,slot,...args);};
function seOperativeDestination(card,side,to){return !SpecialEditionRules.operative(card)||SpecialEditionRules.matchingPlanet(card)!==sitePlanet(state.locations[to])||!seUnits().some(e=>e.side===side&&e.slot===to&&e.card!==card&&e.card.id===card.id);}
characterLocationAllowed=function(card,loc,...args){return (!seEnabled()||seOperativeDestination(card,seOwner(card),state.locations.indexOf(loc)))&&seUnitBase.deploy(card,loc,...args);};
travelOptions=function(card,side,from,to,...args){return seEnabled()&&!seOperativeDestination(card,side,to)?[]:seUnitBase.travel(card,side,from,to,...args);};
seContinuousProviders.push(()=>{
 for(const side of PremiereGame.sides)for(const slot of state.locations.keys()){
  const grouped=new Map();for(const e of seUnits().filter(e=>e.side===side&&e.slot===slot&&SpecialEditionRules.matchingPlanet(e.card)===sitePlanet(state.locations[slot]))){const group=grouped.get(e.card.id)??[];group.push(e.card);grouped.set(e.card.id,group);}
  const duplicate=[...grouped.values()].find(c=>c.length>1);if(duplicate&&!state.pendingCardView){seChoose(side,duplicate[0],'OperativeDuplicate',duplicate.map(card=>({args:[card.instanceId],card,label:card.name+' verlieren'})),choice=>{loseTableCard(side,slot,choice.card);});return;}
 }
});
