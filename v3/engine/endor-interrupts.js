'use strict';
const endorInterruptSearches={
 'Light:2586':{pile:'Used',filter:c=>c.type==='Weapon'&&/^Automated/i.test(c.subType)},
 'Light:2311':{pile:'Used',cost:1,filter:c=>['Vehicle','Weapon','Interrupt'].includes(c.type)&&/ewok/i.test(c.name)},
 'Light:963':{pile:'Lost',filter:c=>seName(c,'Tydirium')||seName(c,'Tantive IV')}
};
function endorBattleAction(side){return !!battleSession&&!battleSession.damage&&battleSession.segment==='weapons'&&battleSession.weaponTurn===side;}
function endorTopLevelInterrupt(side){return !battleSession||endorBattleAction(side);}
function endorDroidClass(card,type){return isDroid(card)&&[card.subType,...card.extraText??[]].some(text=>String(text).toLowerCase().includes(type));}
ccInterruptProviders.push(({card,index,side,own,window,add})=>{
 if(!endorEnabled()||card.set!=='8'||window||!endorTopLevelInterrupt(side))return;
 const search=endorInterruptSearches[card.id];if(search&&own.deck.some(c=>!PremiereGame.isReserveInsert(c)&&search.filter(c)))add(card,index,'jp:endor:search',[],'Benannte Karte aus Reserve auf die Hand nehmen',{pile:search.pile,cost:search.cost??0,jpResolve:(_p,done)=>seSearch(side,card,'deck',search.filter,done)});
});
function endorFreeRideVehicle(card){return card?.type==='Vehicle'&&(endorBike(card)||endorAtst(card)||/\bskiff\b/i.test((card.subType??'')+' '+card.name));}
ccInterruptProviders.push(({card,index,side,window,add})=>{
 if(!endorEnabled()||card.id!=='Light:2586'||window?.kind!=='destiny'||window.purpose!=='endorEpic'||window.side!==side||state.endorEpic?.side!==side||state.endorEpic.step!=='destiny'||(state.endorEpic.modifiers??[]).some(row=>row.source.id===card.id))return;
 add(card,index,'jp:endor:epicTotal',[],'Deactivate The Shield Generator: Gesamtsumme +1',{pile:'Used',jpResolve:(_p,done)=>{
  if(state.endorEpic?.side===side&&state.endorEpic.step==='destiny'&&!(state.endorEpic.modifiers??[]).some(row=>row.source.id===card.id))(state.endorEpic.modifiers??=[]).push(V3Battle.row(1,card,'Throw Me Another Charge: Epic-Gesamtsumme +1'));
  done();
 }});
});
ccInterruptProviders.push(({card,index,side,enemy,own,window,add})=>{
 if(!endorEnabled()||card.set!=='8'||window||!endorTopLevelInterrupt(side))return;
 if(card.id==='Light:2795'){
  const filter=c=>!PremiereGame.isReserveInsert(c)&&(endorDroidClass(c,'protocol')||endorDroidClass(c,'communications'));
  if(own.deck.some(filter))add(card,index,'jp:endor:droidSearch',[],'Ein oder zwei Communications- oder Protocol-Droiden aus Reserve auf die Hand nehmen',{pile:'Used',jpResolve:(_p,done)=>dagoSearch(side,card,'deck',filter,done,2,1)});
 }
 if(['Light:844','Dark:846'].includes(card.id)&&!battleSession&&state.activeSide===side&&state.phase===0&&!activationLocked(side)&&own.deck.length){
  const amount=()=>state.locations.filter((loc,slot)=>sePlanet(loc,'endor')&&seBattleground(slot)&&seOccupy(side,slot)).length;
  if(amount()>0)add(card,index,'jp:endor:endorActivate',[],'1 Force je besetztem Endor-Battleground aktivieren',{pile:'Used',jpResolve:(_p,done)=>{activateReserve(side,amount());done();}});
 }
 if(card.id!=='Light:980')return;
 for(const entry of endorAll(enemy).filter(e=>endorFreeRideVehicle(e.card)&&seControl(side,e.slot)))add(card,index,'jp:endor:freeRideTable',[entry.card.instanceId],entry.card.name+' am kontrollierten Ort stehlen',{pile:'Used',target:entry.card,jpResolve:(_p,done)=>{
  const current=seEntry(entry.card);
  if(current?.side===enemy&&seControl(side,current.slot)&&takeStolenTableCard(side,card,current)){
   // Stealing changes the vehicle and its equipment, never its characters.
   // Resolve their losses through the ordinary loss path, retaining responses.
   const crew=seUnits().filter(e=>e.card.type==='Character'&&e.carriers.includes(entry.card));
   for(const e of crew){const actual=seEntry(e.card);if(actual)loseTableCard(actual.side,actual.slot,e.card);}
  }
  done();
 }});
 const hand=seOwn(enemy).hand;
 if(hand.length)add(card,index,'jp:endor:freeRideHand',[],'Eine zufällige gegnerische Handkarte verdeckt ansehen',{pile:'Used',jpResolve:(_p,done)=>{
  if(!hand.length){done();return;}
  const target=hand[Math.floor(PremiereGame.random(state.game)*hand.length)];
  seChoose(side,card,'FreeRideHand',[{args:['done'],label:endorFreeRideVehicle(target)?'Fahrzeug stehlen':'Ansicht schließen'}],()=>{
   if(endorFreeRideVehicle(target)&&hand.includes(target)){hand.splice(hand.indexOf(target),1);target.owner=side;target.controller=side;own.hand.push(target);}
   done();
  },{shown:[target],publicView:false});
 }});
});
