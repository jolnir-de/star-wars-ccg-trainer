'use strict';
const ds2ObjectiveIds={good:'Light:5972',bring:'Dark:6151'};
const ds2ObjBase={setup:seSetupObjective,prohibit:seObjectiveProhibits,generation:forceFromLocations,drain:forceDrainEffects,transfer:prisonerTransfers,escort:escortChoices,actions:legalActions,capture:captureCharacter};
const ds2Objective=(side,id,flipped)=>{const o=seObjective(side);return ds2Enabled()&&o&&!o.outOfPlay&&o.card.id===id&&(flipped===undefined||o.flipped===flipped)?o:null;};
const ds2Luke=()=>ds2Units().find(e=>e.card.type==='Character'&&ccPersona(e.card,'Luke'))??(()=>{const p=state.pendingCustody?.find(p=>ccPersona(p.card,'Luke'));return p?{card:p.card,side:p.side,slot:p.slot,carriers:p.ds2Carriers??[],captive:true,unavailable:true}:null;})();
const ds2Vader=()=>ds2All('Dark').find(e=>ccPersona(e.card,'Vader'));
function ds2LukeWithVader(){const luke=ds2Luke(),vader=ds2Vader();return luke&&vader&&!luke.card.frozen&&(vader.card.escortedCaptive===luke.card||ds2Same(luke,vader))?{luke,vader}:null;}
const ds2ObjImperial=c=>c?.type==='Character'&&String(c.subType??'').split('/').some(t=>t.toLowerCase()==='imperial');
const ds2BringActive=()=>ds2Objective('Dark',ds2ObjectiveIds.bring);
function ds2DepleteLifeForce(side,source){
 const own=ds2Own(side);for(const pile of ['deck','force','used'])for(const card of own[pile].splice(0)){
  // Insert cards belong to the player who inserted them, not the depleted deck.
  if(PremiereGame.isReserveInsert(card)){const owner=card.insertedIntoReserveBy;delete card.insertedIntoReserveBy;ds2Own(owner).lost.push(card);}else own.lost.push(card);
 }
 ds2Record(source,side+': gesamte Life Force durch Übertritt aufgebraucht.');state.gameWinner=PremiereGame.otherSide(side);
}
function ds2CrossOver(card,side,done=()=>{}){
 const entry=ds2Entry(card);if(!entry){done(false);return false;}const old=entry.side,frame={kind:'ds2Crossing',side,target:card,site:entry.slot};
 withShipWeaponResponse(frame,response=>{if((response??frame).loseInstead){loseTableCard(old,entry.slot,card);done(false);return;}
  const wasVader=ccPersona(card,'Vader'),attachments=[...(card.weapons??[]),...(card.attachments??[])],owners=new Map(attachments.map(c=>[c,c.owner??c.side]));
  if(card.captured){detachTableCard(entry.side,entry.slot,card);clearCaptivity(card);ds2Own(old).board[entry.slot].push(card);}
  const actual=ds2Entry(card);if(!actual||!changeCharacterAllegiance(actual,side)){done(false);return;}
  for(const [attachment,owner]of owners)attachment.owner=owner;
  card.cloudCityOriginalName??=card.name;card.cloudCityOriginalPersonas??=card.personas?.slice()??[];card.cloudCityCrossed=true;card.ds2Crossed=true;
  const vader=wasVader;card.personas=[side==='Light'&&vader?'Anakin':side==='Dark'?'Son Of Vader':card.personas?.[0]??card.name];card.name=side==='Light'&&vader?'Anakin Skywalker':side==='Dark'?'Son Of Vader':card.name;card.subType=side==='Light'?'Rebel':'Imperial';
  for(const w of [...(card.weapons??[])])if(side==='Light'?/vader/i.test(w.name):/luke|anakin/i.test(w.name)){card.weapons.splice(card.weapons.indexOf(w),1);loseOwnedCard(w,side);}
  ds2Record(card,card.name+' ist zur '+side+' Side übergetreten.');done(true);
 });return true;
}
seSetupObjective=function(side,done){const o=seObjective(side);if(!ds2Enabled()||!o||!Object.values(ds2ObjectiveIds).includes(o.card.id))return ds2ObjBase.setup(side,done);
 if(o.card.id===ds2ObjectiveIds.bring)return seSetupSequence(side,o.card,['Death Star II: Throne Room','Insignificant Rebellion','Your Destiny'],done);
 seSetupSequence(side,o.card,["Chief Chirpa's Hut",'Endor: Landing Platform','I Feel The Conflict'],()=>{
  const own=ds2Own(side),choices=own.deck.filter(c=>c.set==='9'&&c.type==='Character'&&ccPersona(c,'Luke'));
  sePick(side,o.card,'DS2Luke',choices.map(card=>({args:[card.instanceId],card,label:card.name})),choice=>{if(!choice)throw Error('There Is Good In Him benötigt Death-Star-II-Luke');const card=choice.card,slot=state.locations.findIndex(c=>c&&seSetupMatch(c,"Chief Chirpa's Hut"));own.deck.splice(own.deck.indexOf(card),1);own.board[slot].push(card);seSetupTake(side,"Luke's Lightsaber",o.card,weapon=>{(card.weapons??=[]).push(weapon);done();});});
 });
};
seObjectiveProhibits=function(side,card,loc){if(ds2Enabled()){
 const own=seObjective(side),enemy=seObjective(PremiereGame.otherSide(side));
 if(own&&!own.outOfPlay&&own.card.id===ds2ObjectiveIds.good&&['alter','strangle','captive fury'].includes(ds2Title(card)))return true;
 if([own,enemy].some(o=>o&&!o.outOfPlay&&o.card.id===ds2ObjectiveIds.bring)&&seName(card,'Scanning Crew'))return true;
 }return ds2ObjBase.prohibit(side,card,loc);};
function ds2LukeGenerationBlocked(side){const o=ds2Objective(side,ds2ObjectiveIds.good,false),luke=ds2Luke();return !!o&&luke&&state.locations.some((c,i)=>c&&sitePlanet(c)==='endor'&&seSetupMatch(c,'Landing Platform')&&ds2At('Dark',i).some(e=>ds2ObjImperial(e.card)));}
forceFromLocations=function(side,...args){const p=ds2ObjBase.generation(side,...args);if(!ds2Enabled())return p;const o=ds2Objective(side,ds2ObjectiveIds.good,false),luke=ds2Luke();if(o&&luke&&isSite(state.locations[luke.slot])){if(ds2LukeGenerationBlocked(side)){if(!(typeof origGenerationContextActive==='function'&&origGenerationContextActive()))p.count=Math.max(0,p.count-(PremiereLocations.icons(state,luke.slot,side)??0));}else p.count+=v3GenerationTerm(side,luke.slot,2,o.card);}return p;};
forceDrainEffects=function(side,slot,...args){return ds2Enabled()&&ds2LukeGenerationBlocked(side)&&ds2Luke()?.slot===slot?null:ds2ObjBase.drain(side,slot,...args);};
function ds2ImperialCanSeize(luke,escort){if(!luke||!escort||escort.unavailable||!ds2ObjImperial(escort.card)||!ds2Same(luke,escort)||ccCaptives(escort.card).length&&!ccBinders(escort.card))return false;const host=escort.carriers[0],seat=host?.occupants?.find(o=>o.card===escort.card),quoted=host&&{...host,occupants:host.occupants.filter(o=>o.card!==luke.card)};return !seat||PremiereUnits.accepts(quoted,escort.card,seat.role,seat,ccCaptives(escort.card).length+1);}
function ds2SeizeLuke(luke,escort){if(!ds2ImperialCanSeize(luke,escort)||luke.card.captured)return false;if(luke.card.undercover)breakSpyCover(luke.card);if(!detachTableCard(luke.side,luke.slot,luke.card))return false;luke.card.captured=true;luke.card.controller='Dark';ccSetCaptives(escort.card,[...ccCaptives(escort.card),luke.card]);ds2Record(luke.card,escort.card.name+' nimmt Luke gefangen und eskortiert ihn.');return true;}
ds2ContinuousProviders.push(()=>{
 if(state.seStarting)return;const luke=ds2Luke(),vader=ds2Vader();
 const good=ds2Objective('Light',ds2ObjectiveIds.good),bring=ds2Objective('Dark',ds2ObjectiveIds.bring);
 if(luke&&!luke.card.captured&&!luke.unavailable){
  if(bring&&vader&&ds2Same(luke,vader)&&!ccCaptives(vader.card).length){
   let escort=vader;
   // AR 2023, Captives/Seizure examples: Bring Him Before Me forces Vader
   // to disembark an open vehicle if its capacity cannot hold Luke as well.
   if(!ds2ImperialCanSeize(luke,vader)&&vader.carriers.length&&isSite(state.locations[vader.slot])&&detachTableCard('Dark',vader.slot,vader.card)){ds2Own('Dark').board[vader.slot].push(vader.card);escort=ds2Entry(vader.card);}
   ds2SeizeLuke(luke,escort);
  }
  else if(good&&!good.flipped&&isSite(state.locations[luke.slot])&&ds2At('Dark',luke.slot).some(e=>ds2ObjImperial(e.card))){
   const candidates=ds2At('Dark',luke.slot).filter(e=>ds2ImperialCanSeize(luke,e));
   if(candidates.length===1)ds2SeizeLuke(luke,candidates[0]);
   else if(candidates.length>1&&captureCharacter(luke.card,luke.slot)){const pending=state.pendingCustody?.find(p=>p.card===luke.card);if(pending){pending.ds2LukeCapture=true;pending.ds2Carriers=luke.carriers.slice();}}
  }
 }
 for(const [side,o]of [['Light',good],['Dark',bring]])if(o){if(!o.flipped&&luke?.card.captured)seObjectiveChange(side,true,'Luke gefangen');else if(o.flipped&&!luke?.card.captured&&!ds2LukeWithVader())seObjectiveChange(side,false,'Luke weder gefangen noch bei Vader');}
});
escortChoices=function(slot,...args){let choices=ds2ObjBase.escort(slot,...args);if(!ds2Enabled())return choices;const pending=state.pendingCustody?.[0],good=ds2Objective('Light',ds2ObjectiveIds.good);if(pending&&ccPersona(pending.card,'Luke')&&good){const luke={card:pending.card,slot,carriers:pending.ds2Carriers??[]},imperials=PremiereLocations.entries(state,'Dark').flatMap((e,index)=>e.slot===slot&&ds2ImperialCanSeize(luke,e)?[{card:e.card,index}]:[]);for(const offer of imperials)if(!choices.some(o=>o.card===offer.card))choices.push(offer);if(pending.ds2LukeCapture&&imperials.length)choices=choices.filter(o=>imperials.some(e=>e.card===o.card));}return choices;};
const ds2CustodyBase=custodyChoices;
custodyChoices=function(side){const choices=ds2CustodyBase(side),pending=state.pendingCustody?.[0];return ds2Enabled()&&pending?.ds2LukeCapture&&choices.some(o=>o.args[0]==='seize'&&ds2ObjImperial(o.escort))?choices.filter(o=>o.args[0]==='seize'&&ds2ObjImperial(o.escort)):choices;};
prisonerTransfers=function(side,...args){const choices=ds2ObjBase.transfer(side,...args);if(!ds2Enabled())return choices;return choices.filter(o=>!(ccPersona(o.card,'Luke')&&o.escort&&ccPersona(o.escort,'Vader')&&(ds2Objective('Dark',ds2ObjectiveIds.bring)||ds2Objective('Light',ds2ObjectiveIds.good,true))));};
function ds2CrossingDestiny(source,target,side,threshold,done=()=>{}){
 seShuffle(side);drawDestinySeries(side,'crossing',1,(typeof ds2CharacterCrossModifier==='function'?ds2CharacterCrossModifier(target):0)+ds2Effects(ccPersona(target,'Vader')?'Light:1207':'Dark:1315',side).reduce((n,e)=>n+3*(e.card.support?.length??0),0),draws=>{const total=draws.length?PremiereBattle.total(draws):null;ds2Record(source,'Übertritts-Destiny '+total+'; benötigt > '+threshold+'.');if(total!==null&&total>threshold)ds2CrossOver(target,side,crossed=>{if(crossed)ds2DepleteLifeForce(PremiereGame.otherSide(side),source);done();});else done();});
}
function ds2Duel(source,side,a,b,count,complete){const ea=ds2Entry(a),eb=ds2Entry(b);if(!ea||!eb||!ds2Same(ea,eb))return false;const duel={side,card:source,site:ea.slot,participants:{[side]:[a],[PremiereGame.otherSide(side)]:[b]},extra:{Light:0,Dark:0}};state.cloudCityDuel=duel;
 const draw=(actor,character,n,done)=>typeof origR3DuelDestiny==='function'?origR3DuelDestiny(actor,character,n,0,'duel',done):drawDestinySeries(actor,'duel',n,0,done);
 withShipWeaponResponse({kind:'cloudCityDuelBegin',side,card:source,site:ea.slot,duel},()=>draw(side,a,count+duel.extra[side],one=>draw(PremiereGame.otherSide(side),b,count+duel.extra[PremiereGame.otherSide(side)],two=>{const x=one.length?(PremiereBattle.total(one)??0)+cardAbility(a):null,y=two.length?(PremiereBattle.total(two)??0)+cardAbility(b):null;delete state.cloudCityDuel;queueRuleResponse({kind:'cloudCityDuelEnd',side,winner:x===null||y===null||x===y?null:x>y?side:PremiereGame.otherSide(side),site:ea.slot,participants:duel.participants,fallen:[]});ds2Record(source,a.name+' '+x+' gegen '+b.name+' '+y+' (Duell-Destiny + Ability).');complete(x===null||y===null||x===y?null:x>y?a:b,{one,two,first:x,second:y});})));return true;
}
ds2Providers.push(side=>{
 if(state.activeSide!==side||battleSession)return [];const out=[],good=ds2Objective(side,ds2ObjectiveIds.good,true),bring=ds2Objective(side,ds2ObjectiveIds.bring),pair=ds2LukeWithVader();
 if(good&&pair&&!ds2Used(good.card,'crossVader'))out.push(ds2Option(good.card,'crossVader',[],'I Can Save Him: Reserve mischen und Vaders Übertritt versuchen (>14)',()=>{ds2Mark(good.card,'crossVader');ds2CrossingDestiny(good.card,pair.vader.card,side,14);return true;}));
 if(bring&&state.phase===2)out.push(...ds2ObjectiveDeployOptions(side,bring.card,'deck',c=>ccPersona(c,'Emperor')));
 const enemyBring=ds2Objective(PremiereGame.otherSide(side),ds2ObjectiveIds.bring);if(enemyBring&&state.phase===2)for(const pile of ['deck','lost'])out.push(...ds2ObjectiveDeployOptions(side,enemyBring.card,pile,c=>ccPersona(c,'Luke')));
 if(bring?.flipped&&pair&&!ds2Used(bring.card,'duel')){const emperor=ds2All(side).find(e=>ccPersona(e.card,'Emperor')&&e.slot===pair.vader.slot&&ds2Same(e,pair.vader));if(emperor&&state.locations[emperor.slot]?.id==='Dark:663')out.push(ds2Option(bring.card,'throneDuel',[],'Take Your Father’s Place: Luke und Vader duellieren sich (je zwei Destiny)',()=>{ds2Mark(bring.card,'duel');return ds2Duel(bring.card,side,pair.vader.card,pair.luke.card,2,winner=>{if(winner===pair.vader.card)hothForceLoss('Light',3,bring.card.name,()=>{});if(winner===pair.luke.card)ds2CrossingDestiny(bring.card,pair.luke.card,side,12);});}));}
 return out;
});
function ds2ObjectiveDeployOptions(side,source,pile,predicate){
 const previous=state.ds2ObjectiveDeploy;let offers;state.ds2ObjectiveDeploy={side,pile};try{offers=jpDeployOptions(side,source,pile,predicate,{});}finally{state.ds2ObjectiveDeploy=previous;}
 return offers.map(offer=>({...offer,label:offer.label+(pile==='deck'?' · Reserve-Deploy −2':''),resolve:actor=>{const before=state.ds2ObjectiveDeploy;state.ds2ObjectiveDeploy={side:actor,pile,card:offer.card};try{return offer.resolve(actor);}finally{state.ds2ObjectiveDeploy=before;}}}));
}
const ds2ObjCost=crewDeployCost;
crewDeployCost=function(card,side,loc,...args){let n=ds2ObjCost(card,side,loc,...args);if(n===null||!ds2Enabled())return n;const context=state.ds2ObjectiveDeploy,fromReserve=ds2Own(side).deck.includes(card)||context?.side===side&&context.pile==='deck'&&context.card===card;
 if(fromReserve&&(ds2Objective(side,ds2ObjectiveIds.bring)&&ccPersona(card,'Emperor')||ds2Objective(PremiereGame.otherSide(side),ds2ObjectiveIds.bring)&&ccPersona(card,'Luke')))n=costFloor(n+costTerm(-2,ds2BringActive().card,'Bring Him Before Me: Reserve-Deploy −2'));return n;};

function ds2TransferLukeOptions(side){const good=ds2Objective('Light',ds2ObjectiveIds.good,true),pair=ds2LukeWithVader();if(side!=='Dark'||!good||!pair||!pair.luke.card.captured||ccCaptives(pair.vader.card).includes(pair.luke.card)||ccCaptives(pair.vader.card).length&&!ccBinders(pair.vader.card))return [];
 return ds2At('Dark',pair.vader.slot).filter(e=>ds2ObjImperial(e.card)&&ccCaptives(e.card).includes(pair.luke.card)&&ds2Same(e,pair.vader)).map(e=>ds2Option(good.card,'transferLuke',[e.card.instanceId],'Luke von '+e.card.name+' an Vader übergeben',()=>{ccSetCaptives(e.card,ccCaptives(e.card).filter(c=>c!==pair.luke.card));ccSetCaptives(pair.vader.card,[...ccCaptives(pair.vader.card),pair.luke.card]);return true;}));
}
ds2Providers.push(ds2TransferLukeOptions);ds2Responses.push(side=>ds2TransferLukeOptions(side));

// Protection applies to the opponent's card targets, including selections from
// piles. It does not prevent game-rule losses or the Dark player's own cards.
function ds2LukeOutTargetProtected(side,source,target){return !!ds2BringActive()&&side==='Light'&&target?.type==='Character'&&ccPersona(target,'Luke')&&/out of play/i.test(source?.gametext??'');}
function ds2ObjectiveActionAllowed(side,a){
 const source=a.source?.card??a.source??a.effect?.card??a.card,targets=[a.target,a.entry?.card,a.host,a.unit,a.character,a.fallen];
 if(targets.some(t=>ds2LukeOutTargetProtected(side,source,t?.card??t)))return false;
 if(a.targetPile?.length&&/out of play/i.test(source?.gametext??'')&&a.targetPile.every(t=>ds2LukeOutTargetProtected(side,source,t)))return false;
 if(ccPersona(a.card,'Luke')&&String(a.args?.[0]??'').includes('deliverAdditional')){const escort=ds2Units().find(e=>ccCaptives(e.card).includes(a.card));if(escort&&ccPersona(escort.card,'Vader')&&(ds2BringActive()||ds2Objective('Light',ds2ObjectiveIds.good,true)))return false;}
 return true;
}
legalActions=function(game,side,...args){const actions=ds2ObjBase.actions(game,side,...args);return !ds2Enabled()?actions:actions.filter(a=>ds2ObjectiveActionAllowed(side,a));};
const ds2ObjSettle=settlePileInterrupt;
settlePileInterrupt=function(frame){
 if(ds2Enabled()&&!frame.cancelled){
  if([frame.target,frame.entry?.card,frame.host].some(t=>ds2LukeOutTargetProtected(frame.side,frame.card,t))){frame.cancelled=true;return ds2ObjSettle(frame);}
  if(frame.rule?.mode==='outOfCommissionRemove'&&frame.targetPile?.some(c=>ds2LukeOutTargetProtected(frame.side,frame.card,c))){const eligible=frame.targetPile.filter(c=>!ds2LukeOutTargetProtected(frame.side,frame.card,c)),target=PremiereGame.shuffle(eligible,state.game)[0];if(target){frame.targetPile.splice(frame.targetPile.indexOf(target),1);(state.outOfPlay??=[]).push(target);}finishPileInterrupt(frame);return;}
 }
 return ds2ObjSettle(frame);
};
const ds2ObjTableLoss=loseTableCard;
loseTableCard=function(side,slot,c,outOfPlay=false,...args){const frames=[...(state.resolvingInterrupts??[]),state.pendingCardView,PremiereGame.responseWindow(state.game)].filter(Boolean),source=frames.findLast(f=>f.card);if(ds2Enabled()&&outOfPlay&&source&&ds2LukeOutTargetProtected(source.side,source.card,c))return false;return ds2ObjTableLoss(side,slot,c,outOfPlay,...args);};
ds2Timing.push(event=>{if(event!=='turn:end')return [];const side=state.activeSide,tasks=[],good=ds2Objective('Light',ds2ObjectiveIds.good,true),bring=ds2Objective('Dark',ds2ObjectiveIds.bring,true),vader=ds2Vader();if(side==='Dark'&&good&&(!vader||!ccCaptives(vader.card).some(c=>ccPersona(c,'Luke'))))tasks.push(done=>hothForceLoss('Dark',2,'I Can Save Him: Vader eskortiert Luke nicht',done));if(side==='Dark'&&bring)tasks.push(done=>hothForceLoss('Dark',1,'Take Your Father’s Place',done));return tasks;});
DS2SpecialsImplemented.add(ds2ObjectiveIds.good);DS2SpecialsImplemented.add(ds2ObjectiveIds.bring);
