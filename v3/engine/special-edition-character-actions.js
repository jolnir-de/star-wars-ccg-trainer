'use strict';
const seSearchCharacters={
 'Light:506':{cost:2,phase:null,once:false,names:['one more pass']},
 'Light:947':{cost:0,names:['advanced preparation','rebel planners'],bay:true},
 'Light:1628':{cost:1,names:['double agent','sabotage']},
 'Light:1687':{cost:0,names:['hydroponics station','vaporator']},
 'Light:2230':{cost:0,names:['rebel ambush']},
 'Dark:77':{cost:1,trait:'musician'},
 'Dark:1072':{cost:1,trait:'rodian'}
};
function seCharacterSearchFilter(spec,card){return (spec.names??[]).includes(seTitle(card))||spec.bay&&isSite(card)&&card.locationTags?.includes('Docking Bay')||spec.trait&&seTrait(card,spec.trait);}
function seDeployAtSource(side,source,slot,predicate,once=true){
 if(once&&seUsed(source,'specialDeploy'))return [];
 return jpDeployOptions(side,source,'deck',predicate,{site:slot}).map(o=>({...o,seValue:3,resolve:actor=>{const r=o.resolve(actor);if(r&&once)seMark(source,'specialDeploy');return r;}}));
}
seProviders.push(side=>{
 const out=[],own=seOwn(side),enemy=PremiereGame.otherSide(side),active=state.activeSide===side,control=active&&state.phase===1&&!battleSession,deploy=active&&state.phase===2&&!battleSession;
 for(const e of seAll(side)){const source=e.card,key=source.id,slot=e.slot,spec=seSearchCharacters[key];
  if(spec&&(spec.phase===null||control)&&(!seUsed(source,'search')||spec.once===false)&&forceBudget(side)>=spec.cost&&own.deck.some(c=>seCharacterSearchFilter(spec,c)))out.push(sePayAction(source,'search',[],'Passende Karte aus Reserve auf die Hand ('+spec.cost+' Force)',spec.cost,()=>{seSearch(side,source,'deck',c=>seCharacterSearchFilter(spec,c));return true;}));
  if(key==='Light:2310'&&control&&sePalace(slot)&&seControl(side,slot)&&!seUsed(source,'search')&&forceBudget(side)>=1&&own.deck.some(c=>PremiereUnits.hasSubtype(c,"Alien")&&['smuggler','scout','thief','spy'].some(t=>seTrait(c,t))))out.push(sePayAction(source,'search',[],'Alien-Fachkraft aus Reserve auf die Hand (1 Force)',1,()=>{seSearch(side,source,'deck',c=>PremiereUnits.hasSubtype(c,"Alien")&&['smuggler','scout','thief','spy'].some(t=>seTrait(c,t)));return true;}));
  if(deploy&&key==='Light:349'&&sitePlanet(state.locations[slot])==='tatooine')out.push(...seDeployAtSource(side,source,slot,c=>c.type==='Character'&&(ccPersona(c,'Luke')&&c.power<4||ccPersona(c,'Biggs')||ccPersona(c,'Fixer'))));
  if(deploy&&key==='Light:1947')out.push(...seDeployAtSource(side,source,slot,c=>seName(c,'Leia Of Alderaan')||seName(c,'Reflection')||c.type==='Character'&&seTrait(c,'leader')&&cardAbility(c)<3));
  if(deploy&&key==='Dark:2395')out.push(...seDeployAtSource(side,source,slot,c=>ccPersona(c,"J'Quille")||ccPersona(c,'Bib Fortuna'),false));
  if(key==='Light:145'&&control&&!seUsed(source,'stack'))for(const t of seUnits().filter(t=>t.side===side&&!t.unavailable&&seSame(e,t)&&(t.card.type==='Weapon'||t.card.type==='Device'||t.card.type==='Vehicle'&&t.card.subType!=='Creature')))out.push(sePayAction(source,'stack',[t.card.instanceId],t.card.name+' oben auf Reserve legen',0,()=>seLoseFromTable(t.card,'deck')));
  if(['Light:1432','Dark:320'].includes(key)&&!seUsed(source,'exchange')&&own.lost.length)for(const card of own.hand.filter(c=>isSite(c)&&c.locationTags?.includes('Docking Bay')))out.push(sePayAction(source,'exchange',[card.instanceId],'Docking Bay aus Hand gegen oberste Lost-Karte tauschen',0,()=>{const at=own.hand.indexOf(card),lost=own.lost.pop();own.hand[at]=lost;own.lost.push(card);return true;}));
  if(key==='Dark:1772'&&!seUsed(source,'boost'))for(const amount of [1,2,3])if(forceBudget(side)>=amount)out.push(sePayAction(source,'boost',[amount],'Power +'+(2*amount)+' bis Zugende ('+amount+' Force)',amount,()=>{source.seNiadoPower={turn:state.game.timing.turn,amount:2*amount};return true;}));
  if(key==='Dark:2145'&&active&&!seUsed(source,'charm')&&forceBudget(side)>=1)for(const t of seUnits().filter(t=>!t.unavailable&&seSame(e,t)&&t.card.type==='Character'&&!isDroid(t.card)&&!seTrait(t.card,'female')&&!seTrait(t.card,'genderless')&&!JabbasPalaceRules.female(t.card)&&cardAbility(t.card)<3))out.push(sePayAction(source,'charm',[t.card.instanceId],t.card.name+' bezaubern · Forfeit 0 (1 Force)',1,()=>{t.card.seCharmed={turn:state.game.timing.turn,source:V3Battle.ref(source)};if(typeof seOnForfeitReduced==='function')seOnForfeitReduced(t.card);return true;}));
  if(key==='Light:2692'&&control&&!seUsed(source,'steal')&&lifeForceRemaining(side)>=1&&!PremiereGame.lostPileFaceDown(state,enemy))for(const card of seOwn(enemy).lost.filter(c=>c.type==='Device'||c.type==='Weapon'&&c.subType==='Character'||c.type==='Vehicle'&&c.subType==='Transport'))out.push(seOption(source,'steal',[card.instanceId],card.name+' aus gegnerischer Lost Pile stehlen (1 Force verlieren)',()=>{seMark(source,'steal');dagoLoss(side,1,source.name,()=>{const at=seOwn(enemy).lost.indexOf(card);if(at>=0){seOwn(enemy).lost.splice(at,1);card.owner=side;card.controller=side;own.hand.push(card);}});return true;}));
  if(key==='Dark:549'&&control&&PremiereLocations.prison(state.locations[slot])&&!seUsed(source,'prisonRetrieve')&&!state.drainedSitesThisTurn?.includes(slot)){
   const amount=seUnits().filter(t=>t.slot===slot&&t.card.imprisoned&&t.card.subType==='Rebel').length;
   if(amount&&amount<=forceBudget(side))out.push(sePayAction(source,'prisonRetrieve',[amount],amount+' Force statt Drain zurückholen ('+amount+' Force)',amount,()=>{(state.drainedSitesThisTurn??=[]).push(slot);PremiereGame.retrieveForce(state,side,amount);return true;}));
  }
  if(battleSession&&!battleSession.damage&&activeBattleUnits(side).includes(source)&&['Dark:637','Dark:2025'].includes(key)&&!seUsed(source,'battleTarget','battle'))for(const target of activeBattleUnits(enemy).filter(c=>c.type==='Character'&&(key!=='Dark:2025'||!isDroid(c))&&PremiereLocations.present(state,c,slot)))out.push(sePayAction(source,'battleTarget',[target.instanceId],target.name+(key==='Dark:637'?' würgen':' durch Rappertunie schwächen'),0,()=>{drawDestinySeries(side,'seCharacter',1,0,draws=>{const value=draws.length?PremiereBattle.total(draws):null,defense=key==='Dark:637'?cardAbility(target):PremiereWeapons.defense(target,cardAbility(target));if(value!==null&&value>defense){if(key==='Dark:637')loseTableCard(enemy,slot,target);else target.seRappertunieZero={battle:ccBattleKey(),source:V3Battle.ref(source)};}seRecord(source,source.name+': Destiny '+value+' gegen '+defense+(value!==null&&value>defense?' · erfolgreich.':' · kein Erfolg.'));});return true;},{scope:'battle',site:slot,seValue:4}));
 }
 return out;
});
seResponses.push((side,window)=>{
 const out=[],enemy=PremiereGame.otherSide(side);
 if(window.kind==='deployment'&&window.side===side)for(const e of seAll(side,'Light:778'))if(!seUsed(e.card,'merchant','game')){
  if(window.targets?.some(isDroid)&&seOwn(side).deck.length)out.push(sePayAction(e.card,'merchant',['activate'],'Droid Merchant: 1 Force aktivieren (einmal im Spiel)',0,()=>{activateReserve(side,1);return true;},{scope:'game',seValue:2}));
  if(seContributesRetrieval(e.card)&&window.targets?.some(c=>seTrait(c,'astromech')&&seEntry(c)?.carriers.some(PremiereUnits.fighter)))out.push(sePayAction(e.card,'merchant',['retrieve'],'Droid Merchant: 1 Force zurückholen (einmal im Spiel)',0,()=>{PremiereGame.retrieveForce(state,side,1);return true;},{scope:'game',seValue:3}));
 }
 if(window.kind==='destiny'&&window.side===enemy&&!window.draw.cancelled&&window.purpose==='battle'&&battleSession)for(const e of seAll(side,'Dark:295'))if(activeBattleUnits(side).includes(e.card)&&e.slot===battleSession.site&&(seSetupMatch(state.locations[e.slot],'Audience Chamber')||activeBattleUnits(side).some(c=>PremiereUnits.hasSubtype(c,"Alien")&&seTrait(c,'leader')))&&!seUsed(e.card,'cancelDestiny','battle'))out.push(sePayAction(e.card,'cancelDestiny',[],'Boelo: gegnerische Battle Destiny aufheben',0,()=>{window.draw.cancelled=true;return true;},{scope:'battle',seValue:5}));
 return out;
});
const seCharacterActionBase={deploy:openDeploymentReaction,power:cardPowerModifier};
openDeploymentReaction=function(side,cards,...args){
 const result=seCharacterActionBase.deploy(side,cards,...args);
 if(seEnabled())for(const c of cards)if(seTrait(c,'musician')){const e=seEntry(c);if(e)for(const r of seAll(side,'Dark:2145'))if(r.slot===e.slot&&r.card!==c&&seContributesRetrieval(r.card))PremiereGame.retrieveForce(state,side,1);}
 return result;
};
cardPowerModifier=function(card,...args){
 const power=seCharacterActionBase.power(card,...args);
 if(seEnabled()&&battleSession&&card.seRappertunieZero?.battle===ccBattleKey())return V3CombatTrace.fixed('modifierPower',power,-(card.power??0),card.seRappertunieZero.source,'Rappertunie: Power 0 für diesen Kampf');
 return power;
};
