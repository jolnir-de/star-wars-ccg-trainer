'use strict';
const endorForfeitBase={card:cardForfeitValueAt,battle:battleForfeitValue,add:V3Forfeit.add,set:V3Forfeit.set};
// Calculation stack only: never stores a turn, choice, or game history.
let endorForfeitCalculation=null;
function endorForfeitProtector(card,side,slot){return endorEnabled()&&card.type==='Character'?endorActive(side,'Light:537').find(e=>e.slot===slot||isSite(state.locations[slot])&&sitePlanet(state.locations[slot])==='hoth'&&seName(state.locations[e.slot],'Hoth: Echo Med Lab'))?.card:null;}
V3Forfeit.add=function(value,source,label,...args){
 const q=endorForfeitCalculation;if(!q||!Number.isFinite(value))return endorForfeitBase.add(value,source,label,...args);
 if(value<0){
  if(q.protector){V3CombatTrace.term('forfeit',0,q.protector,'Delevar verhindert Forfeit-Reduktion: '+label);return 0;}
  q.negative+=value;endorForfeitBase.add(value,source,label,...args);return 0;
 }
 q.total+=value;return endorForfeitBase.add(value,source,label,...args);
};
V3Forfeit.set=function(value,source,label,card){
 const q=endorForfeitCalculation;
 if(q?.protector&&value<Math.max(q.total,card?.forfeit??0)){
  const kept=Math.max(q.total,card?.forfeit??0);if(!q.total)endorForfeitBase.add(kept,card,'Gedruckter Forfeit');q.total=kept;V3CombatTrace.term('forfeit',0,q.protector,'Delevar verhindert Forfeit-Reduktion: '+label);return kept;
 }
 if(q){q.total=value;q.negative=0;}return endorForfeitBase.set(value,source,label,card);
};
cardForfeitValueAt=function(card,side,slot,...args){
 if(!endorEnabled())return endorForfeitBase.card(card,side,slot,...args);
 const previous=endorForfeitCalculation,q={protector:endorForfeitProtector(card,side,slot),negative:0,total:0};endorForfeitCalculation=q;
 try{const value=endorForfeitBase.card(card,side,slot,...args);return Number.isFinite(value)?V3Forfeit.floor(value+q.negative):value;}finally{endorForfeitCalculation=previous;}
};
battleForfeitValue=function(card,side,ignoreWeaponHit=false){
 const protector=endorForfeitProtector(card,side,battleSession?.site);if(!protector)return endorForfeitBase.battle(card,side,ignoreWeaponHit);
 const normal=cardForfeitValueAt(card,side,battleSession.site),replacement=battleSession.droidHitForfeits?.get(card);
 if(Number.isFinite(replacement)&&replacement>normal)return V3Forfeit.set(replacement,card.v3ForfeitReplacementSource??card,'Höherer ersetzter Forfeit bleibt erlaubt',card);
 if(!ignoreWeaponHit&&battleSession.zeroForfeit?.includes(card)||lateralDamage(card)||Number.isFinite(replacement))V3CombatTrace.term('forfeit',0,protector,'Delevar verhindert Waffen-/Ersatz-Reduktion');return normal;
};
