'use strict';
const enEnabled=()=>!!state&&(currentGame()?.cardRulesVersion??0)>=37&&[EndorRules.FORMAT,'premiere-a-new-hope-hoth-dagobah-cloud-city-jabbas-palace-special-edition-endor-death-star-ii',PremiereData.ENHANCED_FORMAT,PremiereData.ORIGINAL_FORMAT].includes(currentGame()?.playFormat);
const enGameEnabled=()=>!!currentGame()&&(currentGame().cardRulesVersion??0)>=37&&[EndorRules.FORMAT,'premiere-a-new-hope-hoth-dagobah-cloud-city-jabbas-palace-special-edition-endor-death-star-ii',PremiereData.ENHANCED_FORMAT,PremiereData.ORIGINAL_FORMAT].includes(currentGame()?.playFormat);
const enOwn=seOwn,enUnits=ccUnits,enOwner=seOwner,enEntry=ccEntry,enLive=ccText,enTitle=EndorRules.title;
let enCatalog=[],enUpdating=false;
const enProviders=[],enResponses=[],enTiming=[],enContinuousProviders=[];
const enAll=(side,id)=>enUnits().filter(e=>!e.unavailable&&(!side||e.side===side)&&(!id||e.card.id===id)&&enLive(e.card));
const enAt=(side,slot,id)=>enAll(side,id).filter(e=>e.slot===slot);
const enHas=(side,id)=>enAll(side,id).length>0;
const enSame=seSame,enOnPlanet=seOnPlanet,enBattleground=seBattleground,enControl=seControl,enOccupy=seOccupy,enEffects=seEffects;
const enFind=(name,side,pile)=>seFind(name,side,pile??enCatalog);
const enUsed=(card,key,scope='turn')=>ccUsed(scope==='game'?{...card,instanceId:enOwner(card)+':'+card.id}:card,'en:'+key,scope);
const enMark=(card,key,scope='turn')=>ccMark(scope==='game'?{...card,instanceId:enOwner(card)+':'+card.id}:card,'en:'+key,scope);
const enOption=(card,key,args,label,resolve,extra={})=>({...ccOption(card,'en:'+key,args,label,(side,...rest)=>{const window=PremiereGame.responseWindow(state.game),result=resolve(side,...rest);if(result!==false&&window)ccAnswer(side,window);return result;},extra),seValue:extra.seValue??1.5});
const enChoose=(side,source,key,choices,done,extra={})=>ccChoose(side,source,'EN'+key,choices,done,extra);
const enRecord=(source,message,extra={})=>seRecord(source,message,{edition:'8',...extra});
function enSearch(side,source,pile,predicate,done=()=>{}){
 const list=enOwn(side)[pile],cards=list.filter(c=>!PremiereGame.isReserveInsert(c)&&predicate(c));
 if(!cards.length){if(pile==='deck')seShuffle(side);done(null);return;}
 enChoose(side,source,'Search',cards.map(c=>({args:[c.instanceId],card:c,label:c.name})),choice=>{const at=list.indexOf(choice.card);if(at>=0)enOwn(side).hand.push(list.splice(at,1)[0]);if(pile==='deck')seShuffle(side);done(choice.card);});
}
ccProviders.push(side=>enEnabled()?enProviders.flatMap(p=>p(side)):[]);
ccResponseProviders.push((side,window)=>enEnabled()?enResponses.flatMap(p=>p(side,window)):[]);
ccTiming.push(event=>enEnabled()?enTiming.flatMap(p=>p(event)):[]);
ccContinuousProviders.push(()=>{if(!enEnabled()||enUpdating)return;enUpdating=true;try{for(const update of enContinuousProviders)update();}finally{enUpdating=false;}});
