'use strict';
const endorVesdenBase={top:dagoResolveTop,remove:PremiereUnits.remove};
function endorDestinyNumber(card,base){return endorEnabled()&&card.endorVesdenShield?.turn===state.game.timing.turn?base+3:base;}
function endorVesdenShield(side,source,done){
 const slots=[...new Set(endorAll(side).filter(e=>e.card.type==='Character').map(e=>e.slot))];
 const next=()=>{
  if(!slots.length){done();return;}const slot=slots.shift(),cards=endorAt(side,slot).filter(e=>e.card.type==='Character').map(e=>e.card);
  if(!cards.length){next();return;}
  seChoose(side,source,'EndorVesden',[{args:['skip'],label:'An '+state.locations[slot].name+' keinen Charakter abschirmen'},...cards.map(card=>({args:[card.instanceId],card,label:card.name+' abschirmen: Destiny-Zahl +3 bis Zugende'}))],choice=>{if(choice.card)choice.card.endorVesdenShield={turn:state.game.timing.turn,source:V3Battle.ref(source)};next();});
 };next();
}
dagoResolveTop=function(side,next){
 const card=state&&seOwn(side).deck.at(-1),source=endorEnabled()&&card?.id==='Light:1768'&&PremiereGame.isReserveInsert(card)?endorActive(side,'Dark:1759').find(e=>atScompLink(e.card))?.card:null;
 if(!source)return endorVesdenBase.top(side,next);
 if(state.endorVesdenWindow===card.instanceId)return;
 state.endorVesdenWindow=card.instanceId;endorVesdenShield(side,source,()=>{delete state.endorVesdenWindow;endorVesdenBase.top(side,next);});
};
PremiereUnits.remove=function(card,process,survive){return endorVesdenBase.remove(card,unit=>{for(const key of Object.keys(unit))if(/^endor[A-Z]/.test(key))delete unit[key];process(unit);},survive);};
