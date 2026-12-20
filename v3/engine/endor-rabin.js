'use strict';
const endorRabinBase={power:creaturePower,resolve:hothResolveCreaturePower};
creaturePower=function(card,side,site,...args){
 let power=endorRabinBase.power(card,side,site,...args);const attack=state.creatureAttack;
 if(!endorEnabled()||!attack||!attack.fighters.includes(card))return power;
 if(card.id==='Light:2007'&&seLive(card))power+=combatTerm(2,card,'Rabin greift an / wird angegriffen');
 if(attack.fighters[0]===card)power+=attack.endorRabinPower??0;
 return power;
};
endorResponses.push((side,window)=>{
 if(window.kind!=='dagobahCreatureSelected'||window.target?.type!=='Character'||window.endorRabinEntry)return [];
 return endorActive(side,'Light:2007').filter(e=>e.slot===window.site&&e.card!==window.target&&endorPresent(side,window.site).includes(e.card)).map(e=>seOption(e.card,'endorRabinReplace',[],'Rabin anstelle von '+window.target.name+' angreifen lassen',()=>{window.target=e.card;window.endorRabinEntry=e;return true;},{seValue:1}));
});
hothResolveCreaturePower=function(draw){
 const attack=state.creatureAttack,rabin=endorEnabled()&&attack?.fighters.find(c=>c.id==='Light:2007'&&seLive(c));
 if(!rabin||attack.endorRabinDecided)return endorRabinBase.resolve(draw);
 attack.endorRabinDecided=true;
 seChoose(attack.fighterSide,rabin,'EndorRabinDestiny',[{args:['draw'],label:'Rabin: eine zusätzliche Attack Destiny ziehen'},{args:['skip'],label:'Keine zusätzliche Destiny ziehen'}],choice=>{
  if(choice.args[0]==='skip'){endorRabinBase.resolve(draw);return;}
  drawDestinySeries(attack.fighterSide,'attack',1,0,draws=>{attack.endorRabinPower=draws.length?PremiereBattle.total(draws):0;endorRabinBase.resolve(draw);});
 });
};
