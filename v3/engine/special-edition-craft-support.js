'use strict';
const seCraftSupportBase={deployed:openDeploymentReaction,moved:hothMoved,stats:craftStats,power:cardPowerModifier};
const seGoldRetrieval={'Light:1048':'dantooine','Light:1049':'anoat','Light:1051':'kashyyyk'};
openDeploymentReaction=function(side,cards,...args){
 const result=seCraftSupportBase.deployed(side,cards,...args);
 if(seEnabled())for(const card of cards){const e=seEntry(card);if(seGoldRetrieval[card.id]&&e&&isSystem(state.locations[e.slot])&&locationTitle(state.locations[e.slot])===seGoldRetrieval[card.id])(state.hothDeferred??=[]).push(()=>seChoose(side,card,'GoldRetrieval',[{args:['yes'],label:'1 Force bergen'},{args:['no'],label:'Nicht bergen'}],choice=>{if(choice.args[0]==='yes')PremiereGame.retrieveForce(state,side,1);}));}
 return result;
};
hothMoved=function(side,card,from,to,...args){
 const result=seCraftSupportBase.moved(side,card,from,to,...args);
 if(seEnabled()&&['Character','Vehicle'].includes(card.type)&&from!==to&&isSite(state.locations[from]))queueRuleResponse({kind:'cloudCitySEFollow',side,card,from,site:to,movement:args[0]});
 return result;
};
function seSwoopFollowMoves(card,side,from,to){
 if(regularMovementUsed(card)||movementPrevented(card))return [];
 const phase=state.phase;try{if(state.phase===1)state.phase=4;return travelOptions(card,side,from,to).filter(m=>m.kind==='Landspeed'&&m.cost<=forceBudget(side));}finally{state.phase=phase;}
}
seResponses.push((side,window)=>{
 if(window.kind!=='cloudCitySEFollow'||window.side===side)return [];
 const order=boardLocationOrder(),a=order.indexOf(window.from),b=order.indexOf(window.site),passed=window.from===window.site?[]:window.movement==='Landspeed'?order.slice(Math.min(a,b),Math.max(a,b)+1):[window.from];
 return seAll(side).filter(e=>['Light:76','Dark:956'].includes(e.card.id)&&passed.includes(e.slot)&&e.slot!==window.site&&!e.carriers.length&&(e.card.id!=='Light:76'||!seUsed(e.card,'follow'))).flatMap(e=>seSwoopFollowMoves(e.card,side,e.slot,window.site).map(move=>seOption(e.card,'follow',[e.slot,window.site,move.kind],'Nachsetzen nach '+state.locations[window.site].name+' ('+move.cost+' Force)',()=>{
  if(!seSwoopFollowMoves(e.card,side,e.slot,window.site).length||!detachTableCard(side,e.slot,e.card))return false;
  spendForce(side,move.cost);seOwn(side).board[window.site].push(e.card);(state.movedThisTurn??=[]).push(e.card);seMark(e.card,'follow');hothMoved(side,e.card,e.slot,window.site);noteMineTraversal(side,e.slot,window.site,e.card);return true;
 },{cost:move.cost,site:window.site,from:e.slot,to:window.site})));
});
function seBanthaSupport(card,side,slot){return seAll(side,'Dark:2685').find(e=>e.card!==card&&e.slot===slot&&PremiereLocations.present(state,card,PremiereLocations.physicalPlace(e))&&(seTrait(card,'tusken raider')||PremiereUnits.bantha(card)));}
cardPowerModifier=function(card,side,slot,...args){let power=seCraftSupportBase.power(card,side,slot,...args);if(!seEnabled()||card.type!=='Character')return power;const source=seBanthaSupport(card,side,slot);if(source)power+=combatTerm(1,source.card,'URoRRuR’R’R’s Bantha: anwesender Tusken Raider Power +1');return power;};
craftStats=function(card,slot,...args){
 const stats=seCraftSupportBase.stats(card,slot,...args);if(!seEnabled()||!stats.powered)return stats;const side=seOwner(card),support=seBanthaSupport(card,side,slot);
 if(support)stats.power+=combatTerm(1,support.card,'URoRRuR’R’R’s Bantha: andere anwesende Bantha Power +1','craftPower');
 if(card.id==='Dark:2599'&&seLive(card)&&sePresent(PremiereGame.otherSide(side),slot).some(c=>PremiereUnits.fighter(c)&&seCraftSupportBase.stats(c,slot).maneuver>stats.maneuver))stats.power+=combatTerm(-2,card,'TIE Defender: gegnerischer Jäger mit höherem Maneuver anwesend','craftPower');
 return stats;
};

function seSquadronDefinedCost(card,side){const slot=state.locations.findIndex(c=>isSystem(c)&&seName(c,'Dantooine'));return Math.max(0,(slot>=0?craftStats(card,slot,true).power:card.power??0)-3);}
function seRepairCost(card,side){if(/^Squadron/i.test(card.subType??'')&&seBack(side,seObjectiveIds.dbo))return seSquadronDefinedCost(card,side);let cost=card.deploy??0;if(/freighter/i.test(card.subType??'')&&seHasEffect(side,'Light:531'))cost--;if(jpScum(side))cost--;for(const e of state.tableEffects??[])if(e.target===side)for(const rule of activeCardRules(e.card,'shipDeployTax'))if(rule.target==='tie'?PremiereUnits.tie(card):card.navComputer===true)cost+=rule.amount;for(const e of seBlownAffiliation(card,side))cost+=8;if(seLocationStarDestroyer(card))for(const e of seGlobalLocation('Dark:1457','Light',i=>!sePrintedOwn(i,'Light')&&seOccupy('Light',i)))cost+=seControl('Light',e.slot)?3:1;if(PremiereUnits.tie(card))for(const e of seGlobalLocation('Dark:2731','Light',i=>!sePrintedOwn(i,'Light')&&seOccupy('Light',i)))cost+=seControl('Light',e.slot)?2:1;const enemy=PremiereGame.otherSide(side);if(/Corellian Corvette/i.test(card.subType??''))for(const e of seGlobalLocation('Dark:965',enemy,i=>sePrintedOwn(i,enemy)&&seOccupy(enemy,i)))cost++;if(card.characteristics?.includes('Imperial (starship)'))for(const e of seGlobalLocation('Light:559',enemy,i=>sePrintedOwn(i,enemy)&&seControl(enemy,i)&&sePresent(enemy,i).some(c=>c.subType==='Rebel'||c.characteristics?.includes('Rebel (starship)'))))cost+=2;return Math.max(0,cost);}
