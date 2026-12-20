'use strict';
const endorStartingIds=['Light:381','Dark:480'];
const endorStartingBase={finish:finishSetup,select:jpStartingInterrupts,eligible:seStartingInterrupt,effects:seStartingEffects,jpEffects:jpStartingEffects};
finishSetup=function(){
 const setup=setupDecks,game=setup?.game;
 if(game?.cardRulesVersion>=EndorRules.VERSION&&game.playFormat===EndorRules.FORMAT&&setup.revealed)game.endorStartingLocations=Object.fromEntries(PremiereGame.sides.map(side=>{
  const c=setup.revealed[side.toLowerCase()+'Choice']?.card;
  // Metadata has no instanceId/type pair: this is a remembered identity,
  // never another physical card in the game's inventory.
  return [side,c?{kind:c.type,id:c.id,name:c.name,subType:c.subType,locationTags:[...c.locationTags??[]],...(c.sePlanet?{sePlanet:c.sePlanet}:{}),...(c.hostInstanceId?{hostInstanceId:c.hostInstanceId}:{})}:null];
 }));
 return endorStartingBase.finish();
};
jpStartingInterrupts=function(...args){
 if(endorEnabled()&&state.game.endorStartingLocations){state.endorStartingLocations=state.game.endorStartingLocations;delete state.game.endorStartingLocations;}
 return endorStartingBase.select(...args);
};
function endorStartingOriginal(side){const record=state.endorStartingLocations?.[side];return record?.kind==='Location'?{...record,type:'Location'}:null;}
function endorStartingRelated(original,card){
 if(!original||!isSite(card)||locationTitle(original)===locationTitle(card))return false;
 if(original.hostInstanceId)return card.hostInstanceId===original.hostInstanceId;
 const planet=isSystem(original)?locationTitle(original):sitePlanet(original)??(CloudCityRules.cloud(original)?ccPlanet(original):null);
 return !!planet&&sePlanet(card,planet);
}
function endorStartingBattleground(card,conversionSlot){
 const originalState=state,slot=Number.isInteger(conversionSlot)&&locationTitle(state.locations[conversionSlot])===locationTitle(card)?conversionSlot:state.locations.length;
 const locations=state.locations.slice();locations[slot]=card;
 state={...state,locations,light:state.light.concat([[]]),dark:state.dark.concat([[]]),locationOrder:[...boardLocationOrder(),...(slot===state.locations.length?[slot]:[])]};
 try{return seBattleground(slot);}finally{state=originalState;}
}
function endorStartingOptions(side,source,genericOnly=false){
 const original=endorStartingOriginal(side);if(!original||seObjective(side))return [];
 const normal=genericOnly?[]:jpDeployOptions(side,source,'deck',c=>isSite(c)&&!SpecialEditionRules.generic(c)&&endorStartingRelated(original,c),{free:true}).filter(o=>endorStartingBattleground(o.card,o.site));
 const generic=seOwn(side).deck.flatMap(card=>SpecialEditionRules.generic(card)?seGenericDeployOptions(side,card,0,'deck').filter(o=>{
  const preview=seNamedGeneric(card,o.planet);return endorStartingRelated(original,preview)&&endorStartingBattleground(preview);
 }).map(o=>({...o,endorGeneric:true})):[]);
 return [...normal,...generic];
}
seStartingInterrupt=function(card,side){return endorEnabled()&&endorStartingIds.includes(card?.id)?endorStartingOptions(side,card).length>0:endorStartingBase.eligible(card,side);};
jpStartingEffects=function(side,source,done){return endorEnabled()&&endorStartingIds.includes(source.id)?seStartingEffects(side,source,done):endorStartingBase.jpEffects(side,source,done);};
seStartingEffects=function(side,source,done){
 if(!endorEnabled()||!endorStartingIds.includes(source.id))return endorStartingBase.effects(side,source,done);
 let deployed=0,finished=false;
 const finish=()=>{if(finished)return;finished=true;const own=seOwn(side),at=own.lost.indexOf(source);if(at>=0){own.lost.splice(at,1);own.deck.push(source);}done();};
 const next=()=>{
  const options=deployed<2?endorStartingOptions(side,source,deployed===1):[];
  if(!options.length){finish();return;}
  const choices=options.map((option,i)=>({args:[i],card:option.card,label:option.label,option}));
  if(deployed)choices.unshift({args:['done'],label:'Bei einer Battleground-Site bleiben'});
  seChoose(side,source,'EndorStartingSites',choices,choice=>{
   if(!choice.option){finish();return;}
   const record=state.dagobahLocationsDeployed?.[side],prior=record?{...record}:null,hadRecords=!!state.dagobahLocationsDeployed;
   let result;try{result=choice.option.resolve(side);}finally{
    if(prior)(state.dagobahLocationsDeployed??={})[side]=prior;
    else if(state.dagobahLocationsDeployed)delete state.dagobahLocationsDeployed[side];
    if(!hadRecords&&state.dagobahLocationsDeployed&&!Object.keys(state.dagobahLocationsDeployed).length)delete state.dagobahLocationsDeployed;
   }
   if(result===false){next();return;}
   deployed++;if(!choice.option.endorGeneric||deployed===2)finish();else next();
  },{botChoice:offers=>offers.find(o=>o.option)??offers[0]});
 };next();
};
