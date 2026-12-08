'use strict';
const seOperativeSupport=Object.freeze({
 'Light:81':['general'],'Light:115':['smuggler','ugnaught'],'Light:315':['bothan'],"Light:417":['musician'],'Light:528':['corellian'],'Light:1415':['wookiee'],'Light:1437':['spy','vul tazaene'],'Light:1443':['kitonak'],'Light:2020':['trooper'],'Light:2594':['ishi tib'],
 'Dark:114':['ugnaught'],'Dark:557':['trooper'],'Dark:610':['thief'],'Dark:881':['commander','general','moff'],'Dark:1414':['trandoshan'],'Dark:1428':['smuggler'],'Dark:1436':['spy'],'Dark:1751':['gangster','rodian'],'Dark:1855':['bounty hunter'],'Dark:2015':['gambler','tax collector']
});
function seTrait(card,trait){
 if(!card)return false;
 if(trait==='spy')return isSpyCharacter(card);
 if(trait==='bounty hunter')return PremiereUnits.bountyHunter(card);
 return (seTraits[card.id]?.species===trait||seTraits[card.id]?.keywords?.includes(trait))||characterTraits(card).includes(trait)||jpSpecies(card,trait)||seTitle(card)===trait||['general','commander','moff'].includes(trait)&&new RegExp('\\b'+trait+'\\b','i').test(card.name);
}
function seOperativeSupported(card,side){
 const planet=SpecialEditionRules.matchingPlanet(card);
 return (seOperativeSupport[card.id]??[]).some(trait=>seAll(side).some(e=>seOnPlanet(e.slot,planet)&&seTrait(e.card,trait)));
}
const seOperativeBase={drain:forceDrainEffects,power:cardPowerModifier,forfeit:cardForfeitValueAt,travel:travelOptions};
forceDrainEffects=function(side,slot,...args){
 let plan=seOperativeBase.drain(side,slot,...args);if(!plan||!seEnabled())return plan;
 const planet=sitePlanet(state.locations[slot]);
 const rows=seAll(side).filter(e=>e.slot===slot&&SpecialEditionRules.matchingPlanet(e.card)===planet&&seOperativeSupport[e.card.id]).filter((e,i,list)=>list.findIndex(first=>first.card.id===e.card.id)===i).map(e=>V3DrainTrace.term('modifier',1,e.card,'Operative am passenden Planeten: Force Drain +1',slot));
 return V3DrainTrace.modify(plan,rows);
};
cardPowerModifier=function(card,side,slot,...args){
 let power=seOperativeBase.power(card,side,slot,...args);
 if(seEnabled()&&seLive(card)&&seOperativeSupport[card.id]&&SpecialEditionRules.matchingPlanet(card)===sitePlanet(state.locations[slot])){
  const support=seOperativeSupported(card,side),amount=side==='Light'?Number(support):support?2:1;
  power+=combatTerm(amount,card,'Operative am passenden Planeten'+(support?' mit Unterstützung':''));
 }return power;
};
cardForfeitValueAt=function(card,side,slot,...args){
 let value=seOperativeBase.forfeit(card,side,slot,...args);
 if(seEnabled()&&side==='Light'&&seLive(card)&&seOperativeSupport[card.id]&&SpecialEditionRules.matchingPlanet(card)===sitePlanet(state.locations[slot]))value+=V3Forfeit.add(1,card,'Operative am passenden Planeten: Forfeit +1');
 return value;
};
seProviders.push(side=>{
 if(state.activeSide!==side||state.phase!==2||battleSession)return [];
 const out=[];
 for(const e of seAll(side)){const source=e.card,planet=SpecialEditionRules.matchingPlanet(source);if(!seOperativeSupport[source.id]||sitePlanet(state.locations[e.slot])!==planet||seUsed(source,'siteDeploy'))continue;
  const offers=jpDeployOptions(side,source,'deck',c=>isSite(c)&&sitePlanet(c)===planet);
  for(const [index,c]of seOwn(side).deck.entries())if(SpecialEditionRules.generic(c))offers.push(...seGenericDeployOptions(side,c,index,'deck').filter(o=>o.planet===planet));
  out.push(...offers.map(offer=>({...offer,resolve:actor=>{const result=offer.resolve(actor);if(result)seMark(source,'siteDeploy');return result;},seValue:2.5})));
 }return out;
});
travelOptions=function(card,side,from,to,...args){
 let options=seOperativeBase.travel(card,side,from,to,...args);
 if(!seEnabled()||!SpecialEditionRules.operative(card)||SpecialEditionRules.matchingPlanet(card)!==sitePlanet(state.locations[from]))return options;
 const order=boardLocationOrder(),a=order.indexOf(from),b=order.indexOf(to),through=order.slice(Math.min(a,b)+1,Math.max(a,b));
 const blocked=through.some(slot=>sitePlanet(state.locations[slot])===SpecialEditionRules.matchingPlanet(card)&&!seOperativeDestination(card,side,slot));
 return blocked?options.filter(o=>!['landspeed','Landspeed'].includes(o.kind??o.mode)):options;
};
