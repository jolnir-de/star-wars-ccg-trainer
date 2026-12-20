'use strict';
const seObjectiveIds=Object.freeze({dbo:'Light:5468',hidden:'Light:5576',uprising:'Light:5691',training:'Light:5740',rescue:'Light:5866',carbon:'Dark:6161',hunt:'Dark:6361',occupation:'Dark:6399',isb:'Dark:6426',ralltiir:'Dark:6589'});
const seSetupBase=finishSetup;
finishSetup=function(){if(!seGameEnabled()||!['Light','Dark'].some(side=>SpecialEditionRules.objective(setupDecks.revealed[side.toLowerCase()+'Choice']?.card)))return seSetupBase();return seFinishObjectiveSetup();};
function sePick(side,source,key,choices,done,extra={}){if(!choices.length){done(null);return;}if(choices.length===1){done(choices[0]);return;}seChoose(side,source,key,choices,done,extra);}
function seSetupMatch(card,name){const t=card?.type==='Location'?seTitle(card).replace(/\s*\((?:\d+(?:st|nd|rd|th)? marker|docking bay)\)$/i,''):seTitle(card),n=name.toLowerCase();return t===n||t.endsWith(': '+n)||n==='yavin 4: war room'&&t==='yavin 4: massassi war room';}
function seSetupTake(side,name,source,done,optional=false){
 const cards=seOwn(side).deck.filter(c=>seSetupMatch(c,name)),unique=[...new Map(cards.map(c=>[c.id,c])).values()];
 if(!unique.length){if(!optional)throw Error('Objective-Aufbaukarte fehlt: '+name);done(null);return;}
 const choices=unique.map(card=>({args:[card.instanceId],card,label:card.name}));if(optional)choices.unshift({args:['pass'],label:'Nicht auslegen'});
 sePick(side,source,'SetupCard',choices,choice=>{const c=choice?.card??null;if(c)seOwn(side).deck.splice(seOwn(side).deck.indexOf(c),1);done(c);},{botChoice:offers=>offers.find(o=>o.card)??offers[0]});
}
function seSetupLocation(side,card,planet){
 if(planet&&SpecialEditionRules.generic(card))Object.assign(card,seNamedGeneric(card,planet));
 const existing=state.locations.findIndex(old=>old&&old.subType===card.subType&&locationTitle(old)===locationTitle(card));
 if(existing>=0){(state.convertedLocations??={})[existing]??=[];state.convertedLocations[existing].push(state.locations[existing]);state.locations[existing]=card;return existing;}
 const positions=locationPositionsForCard(side,card);if(!positions.length)throw Error('Kein regelgerechter Objective-Standort: '+card.name);
 placeLocationCard(side,card,positions[0]);return state.locations.indexOf(card);
}
function seSetupNamed(side,name,source,done,optional=false){seSetupTake(side,name,source,card=>{
 if(!card){done(null);return;}
 if(card.type==='Location')seSetupLocation(side,card);
 else if(card.id==='Dark:2721'){const site=state.locations.findIndex(c=>seSetupMatch(c,'Executor: Holotheatre'));if(site<0)throw Error('Visage ohne Holotheatre');(state.locationEffects[site]??=[]).push({card,target:side,site});}
 else if(card.type==='Device'){
  const site=state.locations.findIndex(c=>c&&seSetupMatch(c,'carbonite chamber'));if(site<0)throw Error('Console ohne Carbonite Chamber');(state.locationEffects[site]??=[]).push({card,target:side,site});
 }else{(state.tableEffects??=[]).push({card,target:side});}
 done(card);
},optional);}
function seSetupSequence(side,source,names,done){const next=i=>i>=names.length?done():seSetupNamed(side,names[i],source,()=>next(i+1));next(0);}
function seImprison(card,site,prisonerSide){card.captured=true;card.imprisoned=true;card.controller=PremiereGame.otherSide(prisonerSide);card.captor=card.controller;seOwn(card.controller).board[site].push(card);}
function seSetupObjective(side,done){
 const o=seObjective(side),source=o.card,own=seOwn(side),id=source.id;
 if(id===seObjectiveIds.dbo||id===seObjectiveIds.ralltiir){const planet=id===seObjectiveIds.dbo?'Dantooine':'Ralltiir';o.planet=planet.toLowerCase();seSetupNamed(side,planet,source,done);return;}
 if(id===seObjectiveIds.hidden){
  seSetupNamed(side,'Rendezvous Point',source,()=>{const systems=seCatalog.filter(c=>c.side===side&&isPlanetSystem(c)&&c.parsec>=1&&c.parsec<=8&&!c.locationTags.includes('Mobile'));
   sePick(side,source,'HiddenBase',systems.map(card=>({args:[card.id],card,label:card.name+' als verdeckte Basis'})),choice=>{o.secretSystemId=choice.card.id;o.secretPlanet=locationTitle(choice.card);done();},{publicView:false,botChoice:offers=>offers.find(c=>own.deck.some(d=>d.id===c.card?.id))??offers[0]});
  });return;
 }
 if(id===seObjectiveIds.uprising||id===seObjectiveIds.occupation){
  const generics=own.deck.filter(SpecialEditionRules.generic),systems=own.deck.filter(c=>isPlanetSystem(c)&&!c.locationTags.includes('Mobile')&&generics.some(g=>{
   const original=state.locations.length;state.locations.push(c);try{return seGenericPlanets(g).includes(locationTitle(c));}finally{state.locations.splice(original);}
  }));
  sePick(side,source,'ObjectivePlanet',systems.map(card=>({args:[card.instanceId],card,label:card.name})),choice=>{if(!choice)throw Error('Objective ohne passenden Planeten und generische Site');const system=choice.card;o.planet=locationTitle(system);own.deck.splice(own.deck.indexOf(system),1);seSetupLocation(side,system);
   const sites=own.deck.filter(c=>SpecialEditionRules.generic(c)&&seGenericPlanets(c).includes(o.planet));sePick(side,source,'ObjectiveGeneric',sites.map(card=>({args:[card.instanceId],card,label:card.name})),choice=>{if(!choice)throw Error('Objective ohne passende generische Site');own.deck.splice(own.deck.indexOf(choice.card),1);seSetupLocation(side,choice.card,o.planet);done();});
  },{botChoice:offers=>offers.find(x=>x.card?.id===v3BotDeckPlan(side).keyCards.find(id=>isPlanetSystem(seCatalog.find(c=>c.id===id))))??offers[0]});return;
 }
 if(id===seObjectiveIds.training){seSetupNamed(side,'Dagobah',source,card=>{card.cannotConvert=true;done();});return;}
 if(id===seObjectiveIds.rescue){
  seSetupSequence(side,source,['Death Star: Detention Block Corridor','Death Star: Docking Bay 327','Yavin 4: Docking Bay','Yavin 4: War Room'],()=>{
   const choices=own.deck.filter(c=>c.type==='Character'&&ccPersona(c,'Leia')&&c.ability<4);sePick(side,source,'LeiaStart',choices.map(card=>({args:[card.instanceId],card,label:card.name+' als Gefangene'})),choice=>{if(!choice)throw Error('Rescue The Princess benötigt Leia mit Ability < 4');own.deck.splice(own.deck.indexOf(choice.card),1);const slot=state.locations.findIndex(c=>c&&seSetupMatch(c,'Death Star: Detention Block Corridor'));seImprison(choice.card,slot,side);o.leiaInstanceId=choice.card.instanceId;done();});
  });return;
 }
 if(id===seObjectiveIds.carbon){
  seSetupSequence(side,source,['Cloud City: Carbonite Chamber','Carbonite Chamber Console','Cloud City: Security Tower'],()=>{
   const rival=PremiereGame.otherSide(side),rivalObjective=seObjective(rival),protectedLeia=rivalObjective?.card.id===seObjectiveIds.rescue;
   const eligible=seOwn(rival).deck.filter(c=>c.type==='Character'&&c.subType==='Rebel'&&!['Light:1945','Light:2612'].includes(c.id)&&!(protectedLeia&&ccPersona(c,'Leia')));
   if(!eligible.length){o.noRebel=true;done();return;}
   sePick(rival,source,'InitialRebel',eligible.map(card=>({args:[card.instanceId],card,label:card.name+' im Security Tower inhaftieren'})),choice=>{seOwn(rival).deck.splice(seOwn(rival).deck.indexOf(choice.card),1);seImprison(choice.card,state.locations.findIndex(c=>c&&seSetupMatch(c,'Cloud City: Security Tower')),rival);done();});
  });return;
 }
 if(id===seObjectiveIds.hunt){
  seSetupSequence(side,source,['Executor: Holotheatre','Visage Of The Emperor'],()=>seSetupNamed(side,'Executor: Meditation Chamber',source,()=>seSetupNamed(side,'Epic Duel',source,done,true),true));return;
 }
 if(id===seObjectiveIds.isb){
  const cards=own.deck.filter(c=>c.type==='Location'&&(seTitle(c)==='coruscant'||sitePlanet(c)==='coruscant'));
  sePick(side,source,'ISBStart',cards.map(card=>({args:[card.instanceId],card,label:card.name})),choice=>{if(!choice)throw Error('ISB Operations benötigt eine Coruscant-Location');own.deck.splice(own.deck.indexOf(choice.card),1);seSetupLocation(side,choice.card);o.isbDefined=true;done();});return;
 }
 throw Error('Unbekanntes Objective '+id);
}
function seFinishObjectiveSetup(){
 const setup=setupDecks,picks={Light:setup.revealed.lightChoice,Dark:setup.revealed.darkChoice},locations=PremiereGame.sides.map(s=>picks[s]?.card).filter(c=>c?.type==='Location').concat(null);
 const decks=Object.fromEntries(PremiereGame.sides.map(side=>[side,PremiereGame.shuffle(setup[side.toLowerCase()].cards.filter((_,i)=>i!==picks[side]?.index),setup.game)]));
 if(hothEnabled())hothStartingGenerator(locations,decks.Light,decks.Dark,setup.game);
 const firstSide=PremiereGame.sides.some(side=>activeCardRules(picks[side]?.card,'firstTurn').length)?'Light':'Dark';
 state=PremiereGame.createState(setup.game,decks.Light,decks.Dark,locations,initialLocationOrder(locations),firstSide);state.trainingBattle=setup.trainingBattle;state.seStarting=true;seState();
 for(const side of PremiereGame.sides){const c=picks[side]?.card;if(c?.type==='Objective')state.se.objectives[side]={card:c,flipped:false,outOfPlay:false};const own=seOwn(side);own.deck.push(...own.hand.splice(0));}
 const order=['Dark','Light'].filter(side=>!!seObjective(side));
 const complete=()=>{delete state.seStarting;setupDecks=null;registerDuelTiming();seRecord(null,'Objective-Aufbau abgeschlossen. Je 8 Karten Starthand. '+firstSide+' Side beginnt.');if(firstSide===botSide())botBegin();checkpoint('turn:start',()=>checkpoint('phase:start',()=>{}));};
 const next=i=>i>=order.length?(setupDecks=null,jpStartingInterrupts(complete)):seSetupObjective(order[i],()=>next(i+1));
 next(0);return true;
}

function seObjectiveChange(side,flipped,reason){
 const o=seObjective(side);if(!o||o.outOfPlay||o.flipped===flipped)return;
 o.flipped=flipped;o.card.seFlipped=flipped;
 seRecord(o.card,side+' · '+o.card.name+' → Seite '+(flipped?'7':'0')+': '+reason,{flipped});
 if(flipped&&o.card.id===seObjectiveIds.training){PremiereGame.retrieveForce(state,side,10);o.retrieved=true;}
}
function seObjectiveOut(side,reason){const o=seObjective(side);if(!o||o.outOfPlay)return;o.outOfPlay=true;seRecord(o.card,o.card.name+' verlässt das Spiel: '+reason);}
function seObjectiveSites(side,o,predicate=()=>true){return state.locations.flatMap((loc,slot)=>loc&&isSite(loc)&&sePlanet(loc,o.planet)&&predicate(slot)?[slot]:[]);}
function seIsbAgent(card,side){const o=seObjective(side);return !!o?.isbDefined&&card.type==='Character'&&/\bISB\b|\bRebel|\bRebellion/i.test(card.lore??'');}
function seJediAtBattleground(side){return seAll(side).some(e=>e.card.type==='Character'&&(cardAbility(e.card)>5||ccPersona(e.card,'Luke'))&&isSite(state.locations[e.slot])&&seBattleground(e.slot));}
seContinuousProviders.push(()=>{
 if(state.seStarting)return;
 for(const side of PremiereGame.sides){const o=seObjective(side);if(!o||o.outOfPlay)continue;const enemy=PremiereGame.otherSide(side),id=o.card.id;
  if([seObjectiveIds.dbo,seObjectiveIds.ralltiir].includes(id)){
   if(state.locations.some(c=>c?.blownAway&&sePlanet(c,o.planet))){seObjectiveOut(side,'System zerstört');continue;}
   const category=side==='Light'?'Rebel':'Imperial',controlled=seObjectiveSites(side,o,i=>seControl(side,i)&&sePresent(side,i).some(c=>c.subType===category)).length,enemyControls=state.locations.filter((c,i)=>c&&sePlanet(c,o.planet)&&seControl(enemy,i)).length;
   if(!o.flipped&&controlled>=3&&!enemyControls)seObjectiveChange(side,true,'drei passende kontrollierte Sites und kein gegnerisch kontrollierter Ort');
   else if(o.flipped&&enemyControls>=2)seObjectiveChange(side,false,'Gegner kontrolliert zwei Orte');
  }
  if([seObjectiveIds.uprising,seObjectiveIds.occupation].includes(id)){
   const controlled=seObjectiveSites(side,o,i=>seBattleground(i)&&seControl(side,i)&&sePresent(side,i).some(c=>SpecialEditionRules.matchingPlanet(c)===o.planet)).length;
   const occupied=seObjectiveSites(side,o,i=>seBattleground(i)&&seOccupy(side,i)).length;
   if(!o.flipped&&controlled>=3)seObjectiveChange(side,true,'drei Battleground-Sites durch passende Operatives und reguläre Kontrolle');else if(o.flipped&&occupied<2)seObjectiveChange(side,false,'weniger als zwei besetzte Battleground-Sites');
  }
  if(id===seObjectiveIds.carbon){const frozen=seUnits().filter(e=>e.card.captured&&e.card.frozen),audience=frozen.some(e=>seSetupMatch(state.locations[e.slot],'Audience Chamber'));
   if(!o.flipped&&(o.noRebel||audience))seObjectiveChange(side,true,o.noRebel?'kein geeigneter Rebel beim Aufbau':'gefrorener Gefangener in Audience Chamber');
   else if(o.flipped&&!o.noRebel&&!frozen.length)seObjectiveOut(side,'keine gefrorenen Gefangenen mehr');
  }
  if(id===seObjectiveIds.isb){const agents=seAll(side).filter(e=>seIsbAgent(e.card,side));if(!o.flipped&&(agents.length>=4||state.locations.filter((c,i)=>c?.locationTags?.includes('Rebel Base')&&seControl(side,i)&&agents.some(e=>e.slot===i)).length>=2))seObjectiveChange(side,true,'ISB-Aufbau erfüllt');else if(o.flipped&&!agents.length)seObjectiveChange(side,false,'kein ISB-Agent auf dem Tisch');}
  if(id===seObjectiveIds.hunt){const vader=seAll(side).find(e=>ccPersona(e.card,'Vader'));if(!o.flipped&&vader&&seBattleground(vader.slot)&&isSite(state.locations[vader.slot])&&!seJediAtBattleground(enemy))seObjectiveChange(side,true,'Vader an Battleground-Site, kein gegnerischer Jedi / Luke an einem Battleground');else if(o.flipped&&(!vader||seJediAtBattleground(enemy)))seObjectiveChange(side,false,'Vader fehlt oder gegnerischer Jedi / Luke an einem Battleground');}
  if(id===seObjectiveIds.rescue){const leia=seUnits().find(e=>e.card.instanceId===o.leiaInstanceId);if(leia&&o.flipped&&leia.card.captured)seObjectiveChange(side,false,'Leia gefangen');}
  if(id===seObjectiveIds.training&&!o.flipped&&seAll(side).some(e=>seTrainingTarget(e.card,side)&&dagoTests(e.card).some(t=>t.dagobahJediTest===5)))seObjectiveChange(side,true,seTrainingPersona(side)+' hat Jedi-Test 5 abgeschlossen');
 }
});
seProviders.push(side=>{
 const o=seObjective(side);if(!o||o.outOfPlay||state.seStarting)return [];
 if(o.card.id===seObjectiveIds.hidden&&!o.flipped){const deployed=Object.entries(o.deployedSystems??{});if(deployed.filter(([,battleground])=>battleground).length>=5&&Object.hasOwn(o.deployedSystems??{},o.secretPlanet))return [seOption(o.card,'flipHidden',[],'Basis auf die 7-Seite drehen',()=>{seObjectiveChange(side,true,'fünf ausgelegte Battleground-Systeme und Basissystem');return true;},{seValue:3})];}
 return [];
});
const seObjectivePublicBase=PremiereGame.playerView;
PremiereGame.playerView=function(game,side){const view=seObjectivePublicBase(game,side);if(!seEnabled()||game!==state)return view;view.objectives=PremiereGame.sides.flatMap(owner=>{const o=seObjective(owner);return o?[{side:owner,card:structuredClone(o.card),flipped:o.flipped,outOfPlay:o.outOfPlay,...(owner===side&&o.secretPlanet?{secretPlanet:o.secretPlanet}:{}),planet:o.planet??null}]:[];});return view;};
