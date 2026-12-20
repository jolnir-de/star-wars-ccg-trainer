'use strict';
const enExtraBase={moved:hothMoved,canBattle:canInitiateBattleFor,begin:beginBattleResponses,queue:queueRuleResponse,damage:battleDamagePreview,allowed:hothDeploymentAllowed,presence:hasDeployPresence,cost:crewDeployCost,craft:craftDeployCost,react:reactOptions,legal:legalActions,battleCost:battleInitiationCost};
function enBattleCost(side,slot){const prior=state.activeSide;state.activeSide=side;try{return enExtraBase.battleCost(slot);}finally{state.activeSide=prior;}}
battleInitiationCost=function(slot){return enEnabled()&&state.enRematchStarting?enBattleCost(state.enRematchStarting.side,slot):enExtraBase.battleCost(slot);};
function enDeployScope(side,site,source,discount,fn){const previous=state.enDeployScope;state.enDeployScope={side,site,source,discount};try{return fn();}finally{state.enDeployScope=previous;}}
hasDeployPresence=function(side,loc){return enEnabled()&&state.enDeployScope?.side===side&&state.enDeployScope.site===state.locations.indexOf(loc)||enExtraBase.presence(side,loc);};
crewDeployCost=function(card,side,loc,...args){let n=enExtraBase.cost(card,side,loc,...args);const scope=state.enDeployScope;if(n!==null&&enEnabled()&&scope?.side===side&&scope.site===state.locations.indexOf(loc)&&scope.discount&&scope.source.id!=='Light:963'&&card.type==='Character')n=costFloor(n+costTerm(-scope.discount,scope.source,'Interrupt: Charakter-Deploy reduziert'));return n;};
craftDeployCost=function(card,loc,side,...args){let n=enExtraBase.craft(card,loc,side,...args);const scope=state.enDeployScope;if(n!==null&&enEnabled()&&scope?.side===side&&scope.site===state.locations.indexOf(loc)&&scope.discount&&card.type==='Starship')n=costFloor(n+costTerm(-scope.discount,scope.source,'Fly Casual: Sternenschiff deployt für −1 Force'));return n;};
hothDeploymentAllowed=function(card,loc,side,...args){
 if(enEnabled()&&state.enRapidDeployment?.turn===state.game.timing.turn&&state.enRapidDeployment.side===side&&['Character','Starship'].includes(card.type)&&!state.enRapidChoosing)return false;
 return enExtraBase.allowed(card,loc,side,...args);
};
let enEnumeratingHandDeploy=false;
function enHandDeployOptions(side,source,site,predicate,discount=0){
 if(enEnumeratingHandDeploy)return [];
 enEnumeratingHandDeploy=true;
 try{return enDeployScope(side,site,source,discount,()=>ccAsDeployment(side,()=>legalActions(state,side).filter(a=>enOwn(side).hand.includes(a.card??a.ship)&&predicate(a.card??a.ship)&&ccNabrunDeployment(a,site)&&['deploy','deployWithPilot','transport'].includes(a.kind)).map(action=>({action,card:action.card??action.ship,deploysPilot:action.kind==='deployWithPilot'||action.card?.type==='Character'&&PremiereUnits.hasSkill(action.card,'pilot'),label:(action.card??action.ship).name+' · '+(action.label??'ausspielen')+' ('+(action.cost??0)+' Force)',resolve:()=>enDeployScope(side,site,source,discount,()=>ccAsDeployment(side,()=>executeAction(action)))}))));}finally{enEnumeratingHandDeploy=false;}
}
function enDeployPick(side,source,key,options,done){
 if(!options.length){done();return;}
 enChoose(side,source,key,[{args:['pass'],label:'Nicht weiter deployen'},...options.map((offer,n)=>({args:[n],card:offer.card,label:offer.label,offer}))],choice=>{
  if(!choice.offer){done();return;}
  const result=choice.offer.resolve(side);if(result===false){done();return;}seAfterDeployment(()=>done(choice.offer));
 });
}
function enFlyCasual(side,source,site,done){
 enDeployPick(side,source,'FlyShip',enHandDeployOptions(side,source,site,c=>c.type==='Starship',1),chosen=>chosen?.deploysPilot?done():
  enDeployPick(side,source,'FlyPilot',enHandDeployOptions(side,source,site,c=>c.type==='Character'&&PremiereUnits.hasSkill(c,'pilot')),done));
}
function enRapidTroopers(side,source,site,done){
 state.enRapidDeployment={side,turn:state.game.timing.turn,source:V3Battle.ref(source)};
 let count=0;
 const next=()=>{
  if(count===5){seShuffle(side);done();return;}
  let choices;state.enRapidChoosing=true;
  try{choices=enDeployScope(side,site,source,1,()=>jpDeployOptions(side,source,'deck',c=>c.type==='Character'&&enTrait(c,'trooper'),{site}));}finally{delete state.enRapidChoosing;}
  const options=choices.map(o=>({...o,resolve:()=>{state.enRapidChoosing=true;try{return enDeployScope(side,site,source,1,()=>o.resolve(side));}finally{delete state.enRapidChoosing;}}}));
  if(!options.length){seShuffle(side);done();return;}
  enChoose(side,source,'RapidTrooper',[{args:['done'],label:'Deployment beenden und Reserve mischen'},...options.map((offer,n)=>({args:[n],card:offer.card,label:offer.label,offer}))],choice=>{
   if(!choice.offer){seShuffle(side);done();return;}
   const result=choice.offer.resolve(side);if(result===false){next();return;}count++;seAfterDeployment(next);
  });
 };
 // A separate stop branch ensures choosing no further trooper ends the chain.
 next();
}
function enCovertScouts(side,source,ship,site,done){
 const next=()=>{
  if(enEntry(ship)?.slot!==site){seShuffle(side);done();return;}
  const scouts=enUnits().filter(e=>e.side===side&&!e.unavailable&&e.carriers.includes(ship)&&enScout(e.card));
  const options=[...jpDeployOptions(side,source,'deck',c=>c.type==='Character'&&enScout(c),{site,host:ship}),...scouts.flatMap(e=>jpDeployOptions(side,source,'deck',c=>c.type==='Weapon',{site,host:e.card}))];
  if(!options.length){seShuffle(side);done();return;}
  enChoose(side,source,'CovertScouts',[{args:['done'],label:'Landung abschließen und Reserve mischen'},...options.map((offer,n)=>({args:[n],card:offer.card,label:offer.label,offer}))],choice=>{if(!choice.offer){seShuffle(side);done();return;}if(choice.offer.resolve(side)===false){next();return;}seAfterDeployment(next);});
 };next();
}
function enLeiaWeapon(card){return card.type==='Weapon'&&/\bleia(?:'s)?\b/i.test(card.name);}
function enIKnowDeploy(side,source,site,window,done){
 const chooseWeapon=()=>{
  const leia=enAt(side,site).find(e=>ccPersona(e.card,'Leia'))?.card;
  if(!leia){seShuffle(side);done();return;}
  const options=['hand','deck'].flatMap(pile=>enOwn(side)[pile].filter(c=>enLeiaWeapon(c)&&enReserveReactQuotes(side,source,c,window,{free:true,pile,host:leia}).length).map(card=>({card,pile})));
  if(!options.length){seShuffle(side);done();return;}
  enChoose(side,source,'IKnowWeapon',[{args:['pass'],label:'Keine Waffe deployen'},...options.map((o,n)=>({args:[n],card:o.card,label:o.card.name+' kostenlos als React deployen',option:o}))],choice=>{
   if(!choice.option){seShuffle(side);done();return;}
   const o=choice.option;if(!enInitiateReserveReact(side,source,o.card,window,{free:true,pile:o.pile,host:leia,after:()=>{seShuffle(side);done();}})){seShuffle(side);done();}
  });
 };
 const choices=['hand','deck'].flatMap(pile=>enOwn(side)[pile].filter(c=>c.type==='Character'&&ccPersona(c,'Leia')&&enReserveReactQuotes(side,source,c,window,{free:true,pile}).length).map(card=>({card,pile})));
 if(!choices.length){chooseWeapon();return;}
 enChoose(side,source,'IKnowLeia',[{args:['pass'],label:'Leia nicht deployen; vorhandene Leia ausrüsten'},...choices.map((o,n)=>({args:[n],card:o.card,label:o.card.name+' kostenlos als React deployen',option:o}))],choice=>{
  if(!choice.option){chooseWeapon();return;}const o=choice.option;
  if(!enInitiateReserveReact(side,source,o.card,window,{free:true,pile:o.pile,after:chooseWeapon})){seShuffle(side);done();}
 });
}
hothMoved=function(side,card,from,to,kind,...args){const result=enExtraBase.moved(side,card,from,to,kind,...args);if(enEnabled()&&kind==='Landen'&&PremiereUnits.fighter(card)&&!PremiereLocations.presence(state,PremiereGame.otherSide(side),to,cardAbility))queueRuleResponse({kind:'cloudCityENLanding',side,card,from,site:to});return result;};
enTiming.push(event=>event==='phase:start'&&state.phase===2&&enOwn(state.activeSide).hand.some(c=>c.id==='Light:2022')?[done=>withShipWeaponResponse({kind:'cloudCityENDeployStart',side:state.activeSide},()=>done())]:[]);
queueRuleResponse=function(frame){if(enEnabled()&&frame.kind==='finishedBattle')frame.enInitiator=state.enLastBattleInitiator;return enExtraBase.queue(frame);};
beginBattleResponses=function(...args){if(enEnabled()&&battleSession){state.enLastBattleInitiator=battleSession.initiator;if(state.enRematchStarting){battleSession.enRematch=state.enRematchStarting;const {side,source}=state.enRematchStarting,units=activeBattleUnits(side).filter(c=>PremiereLocations.present(state,c,battleSession.site));battleSession.extraDraws[side]+=side==='Light'?units.some(c=>isDroid(c)&&ccPersona(c,'C-3PO'))?2:units.some(isDroid)?1:0:units.some(c=>enTrait(c,'trooper'))?1:0;enRecord(source,'Erneuter Kampf: nur der Gegner darf reagieren; keine Reacts weg vom Kampf, kein Verstecken und kein Battle Damage.');}}return enExtraBase.begin(...args);};
canInitiateBattleFor=function(side,site){if(enEnabled()&&state.enRematchStarting?.side===side&&state.enRematchStarting.site===site)return !battleSession&&!state.gameWinner&&battlePresence(side,site)&&battlePresence(PremiereGame.otherSide(side),site)&&forceBudget(side)>=enBattleCost(side,site);return enExtraBase.canBattle(side,site);};
reactOptions=function(side,window){const options=enExtraBase.react(side,window);return enEnabled()&&battleSession?.enRematch?options.filter(o=>side!==battleSession.initiator&&!o.away&&(o.to??window.site)===battleSession.site):options;};
battleDamagePreview=function(...args){const result=enExtraBase.damage(...args);if(enEnabled()&&battleSession?.enRematch&&result){for(const side of PremiereGame.sides){const key=side.toLowerCase()+'Damage',before=result[key];if(before){result[key]=0;v3ResultChange(result,side,'damage',before,0,'Rematch: Battle Damage ignorieren',[{source:V3Battle.ref(battleSession.enRematch.source),value:-before}]);}}}return result;};
ccInterruptProviders.push(({card,index,side,enemy,own,window,add})=>{
 if(!enEnabled()||card.set!=='8')return;
 const offer=(key,args,label,resolve,extra={})=>add(card,index,'jp:en:'+key,args,label,{jpResolve:resolve,...extra});
 if(card.id==='Light:963'&&!window&&state.activeSide===side&&state.phase===2&&!battleSession)for(const [site,loc]of state.locations.entries())if(isSystem(loc)&&!loc.blownAway&&(enHandDeployOptions(side,card,site,c=>c.type==='Starship',1).length||enHandDeployOptions(side,card,site,c=>c.type==='Character'&&PremiereUnits.hasSkill(c,'pilot')).length))offer('flyDeploy',[site],'Sternenschiff und/oder Pilot bei '+loc.name+' deployen',(_p,done)=>enFlyCasual(side,card,site,done),{pile:'Used'});
 if(card.id==='Light:2022'&&window?.kind==='cloudCityENDeployStart'&&window.side===side)for(const [site,loc]of state.locations.entries())if(isSite(loc)&&(enOnPlanet(site,'endor')||loc.locationTags?.includes('Rebel Base'))&&enOccupy(side,site)&&own.deck.some(c=>c.type==='Character'&&enTrait(c,'trooper')))offer('rapidDeploy',[site],'Bis zu 5 Trooper bei '+loc.name+' deployen (je −1 Force)',(_p,done)=>enRapidTroopers(side,card,site,done),{pile:'Lost'});
 if(card.id==='Light:581'&&window?.kind==='cloudCityENLanding'&&window.side===side&&enEntry(window.card)?.slot===window.site&&!PremiereLocations.presence(state,enemy,window.site,cardAbility))offer('covertScouts',[window.card.instanceId],'Scouts und ihre Waffen aus Reserve an Bord deployen',(_p,done)=>enCovertScouts(side,card,window.card,window.site,done),{pile:'Lost'});
 if(card.id==='Light:1217'&&window?.kind==='battle'&&window.side===enemy&&enPresent(side,window.site).some(c=>ccPersona(c,'Han'))&&(['hand','deck'].some(p=>own[p].some(c=>c.type==='Character'&&ccPersona(c,'Leia')))||enPresent(side,window.site).some(c=>ccPersona(c,'Leia'))&&['hand','deck'].some(p=>own[p].some(enLeiaWeapon))))offer('iKnowReact',[],'Leia und/oder ihre passende Waffe kostenlos als React deployen',(parent,done)=>enIKnowDeploy(side,card,parent.site,parent,done),{pile:enEffects('Light:573',side).length?'Used':'Lost'});
 if(['Light:1129','Dark:577'].includes(card.id)&&window?.kind==='finishedBattle'&&window.enInitiator===enemy&&battlePresence(side,window.site)&&battlePresence(enemy,window.site)&&forceBudget(side)>=enBattleCost(side,window.site))offer('rematch',[],'Neuen Kampf bei '+state.locations[window.site].name+' beginnen',(parent,done)=>{state.enRematchStarting={side,site:parent.site,source:card};try{initiateBattleFor(side,parent.site);}finally{delete state.enRematchStarting;}done();},{pile:'Lost'});
});
// These markers complement the other modes in endor-effect-interrupts.js.
for(const id of ['Light:581','Light:963','Light:1129','Light:1217','Light:2022','Dark:577'])EndorEffectsImplemented.add(id);

legalActions=function(position,side,request){const actions=enExtraBase.legal(position,side,request);if(!enEnabled()||position!==state||!battleSession?.enRematch)return actions;return actions.filter(a=>![a.mode,a.rule?.mode,...(a.args??[]).filter(v=>typeof v==='string')].some(m=>/(?:^|:)(?:retwinHide|hide|hideaway)$/i.test(m??'')));};
