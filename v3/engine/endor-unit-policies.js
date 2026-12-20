'use strict';
const endorPolicyBase={choices:PremiereGame.lossChoices,loss:PremiereGame.loseForce,information:cardInformationChoices,power:hothBattlePower,stats:craftStats,travel:travelOptions,cost:craftDeployCost};
function endorReserveLoss(position,side){
 if(position!==state||!endorEnabled()||state.pendingForceLoss?.payer!==side||state.pendingForceLoss.reason!=='drain')return false;
 const slot=state.pendingForceLoss.locationIndex,top=seOwn(side).deck.at(-1);return !!top&&!PremiereGame.isReserveInsert(top)&&endorSurface(slot)&&endorActive(PremiereGame.otherSide(side),'Light:1057').some(e=>e.slot===slot||adjacentSites(e.slot,slot));
}
PremiereGame.lossChoices=function(position,side,...args){const choices=endorPolicyBase.choices(position,side,...args);return endorReserveLoss(position,side)?choices.filter(o=>o.args[0]==='deck'):choices;};
PremiereGame.loseForce=function(position,side,zone,...args){return endorReserveLoss(position,side)&&zone!=='deck'?null:endorPolicyBase.loss(position,side,zone,...args);};
cardInformationChoices=function(frame){const out=endorPolicyBase.information(frame);if(!endorEnabled()||frame.mode!=='scanning'||!endorActive(frame.opponent,'Light:536').length)return out;return out.filter(o=>o.args[0]!=='move'||!((c)=>c.subType==='Rebel'&&(cardAbility(c)<3||c.cardIcons.includes('Endor')))(frame.shown[o.args[1]]));};
function endorThreepioProtectsAt(card,side,slot){
 if(card?.type!=='Character'||!['Cloud City',"Jabba's Palace",'Endor'].some(icon=>card.cardIcons.includes(icon)))return false;
 if(!isSite(state.locations[slot]))return false;
 return endorActive(side,'Light:2582').some(e=>{const loc=state.locations[e.slot],planet=sitePlanet(loc)??(isSystem(loc)?locationTitle(loc):null);return e.slot===slot||planet&&sitePlanet(state.locations[slot])===planet;});
}
function endorBadFeelingTax(card,side,loc,fallback){return !endorEnabled()?fallback:['Luke','Leia','Han','Chewie','Chewbacca','Lando','Yoda','Obi-Wan'].some(name=>ccPersona(card,name))&&!endorThreepioProtectsAt(card,side,state.locations.indexOf(loc));}

hothBattlePower=function(side,slot,...args){let value=endorPolicyBase.power(side,slot,...args);if(endorEnabled())for(const e of endorActive(side,'Dark:2501').filter(e=>e.slot===slot)){const count=endorPresent(side,slot).filter(c=>c!==e.card&&endorCombat(c)&&craftStats(c,slot).powered).length;value+=combatTerm(count,e.card,'Tempest Scout 5: andere anwesende gesteuerte Combat Vehicles','teamPower');}return value;};
craftStats=function(card,slot,...args){const stats=endorPolicyBase.stats(card,slot,...args);if(endorEnabled()&&card.id==='Dark:2495'&&seLive(card)&&Number.isFinite(stats.landspeed))stats.landspeed=Math.min(stats.landspeed,card.landspeed);return stats;};
travelOptions=function(card,side,from,to,...args){const out=endorPolicyBase.travel(card,side,from,to,...args);return endorEnabled()&&card.id==='Dark:1462'&&seLive(card)?out.map(m=>['Landen','Starten'].includes(m.kind)?V3CostTrace.change(m,0,card,'Lambda-Class Shuttle: kostenlos landen / starten'):m):out;};
craftDeployCost=function(card,loc,side,...args){let value=endorPolicyBase.cost(card,loc,side,...args);if(value!==null&&endorEnabled()&&card.id==='Dark:1462'&&seLive(card)&&seTable().some(e=>seName(e.card,'Sienar Fleet Systems')&&seLive(e.card)))value=costFloor(value+costTerm(-1,card,'Lambda-Class Shuttle mit Sienar Fleet Systems deploy −1'));return value;};
