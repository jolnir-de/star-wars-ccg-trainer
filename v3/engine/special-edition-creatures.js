'use strict';
const seCreatureBase={prey:creaturePrey,actions:creatureActions,habitat:creatureHabitat,deploy:boardDeployCost,ferocity:hothFerocity,resolve:hothResolveCreaturePower,clash:hothCreatureClashes,eat:hothEatCreaturePrey,travel:travelOptions,defense:PremiereWeapons.defense,deployReaction:openDeploymentReaction};
const seWampa=card=>card?.id==='Dark:2737'||card?.id==='Dark:1837'||card?.characteristics?.includes('wampa');
const seSelective=card=>!!card?.cardIcons?.includes('Selective Creature')||!!seState().wampasSelective&&seWampa(card);
const seCreatureKind=card=>seWampa(card)?'wampa':seTitle(card);
function seCreaturesIgnore(a,b){return seSelective(a)&&seSelective(b)&&seCreatureKind(a)===seCreatureKind(b);}
function seFerocityDraws(card){return card.set==='7'?card.id==='Dark:1452'?2:['Dark:2172','Dark:2821'].includes(card.id)?1:0:card.set==='6'?card.id==='Dark:2021'?1:0:card.set==='4'?DagobahRules.ferocity(card).draws:1;}
creatureHabitat=function(card,slot){
 if(!seEnabled()||card.set!=='7')return seCreatureBase.habitat(card,slot);
 const loc=state.locations[slot];if(!loc)return false;
 if(!seSelective(card)&&PremiereLocations.effectsAt(state,slot).some(e=>activeCardRules(e.card,'locationEffect').some(r=>r.darkWaters)))return true;
 if(card.id==='Dark:1837')return isSite(loc)&&sitePlanet(loc)==='hoth';
 if(card.id==='Dark:1452')return isExteriorPlanetSite(loc)&&(sitePlanet(loc)==='tatooine'||/desert/.test(seTitle(loc)));
 if(card.id==='Dark:2172')return seSetupMatch(loc,'Great Pit Of Carkoon');
 if(card.id==='Dark:2821')return isExteriorPlanetSite(loc);
 return isSite(loc)&&loc.locationTags?.includes('Planet');
};
boardDeployCost=function(card,loc,side,...args){
 if(seEnabled()&&card.set==='7'){
  const slot=state.locations.indexOf(loc);
  if(card.id==='Dark:1837'&&!seSetupMatch(loc,'Wampa Cave'))return null;
  if(card.id==='Dark:1452'&&PremiereGame.sides.some(s=>seOccupy(s,slot)))return null;
 }
 return seCreatureBase.deploy(card,loc,side,...args);
};
PremiereWeapons.defense=function(card,...args){
 if(seEnabled()&&card.set==='7'&&card.type==='Creature')return Number((card.extraText??[]).join(' ').match(/:\s*(\d+)/)?.[1]??0);
 return seCreatureBase.defense(card,...args);
};
hothFerocity=function(card,side,draws,done){
 if(!seEnabled()||card.set!=='7')return seCreatureBase.ferocity(card,side,draws,done);
 const entry=seEntry(card),slot=entry?.slot,loc=state.locations[slot],id=card.id;
 let value=(id==='Dark:1452'?6:id==='Dark:2172'?4:id==='Dark:1837'?3:id==='Dark:2821'?0:2)+(PremiereBattle.total(draws)??0)+(card.hothFerocityBonus??0);
 if(id==='Light:2189'&&(seName(loc,'Tatooine: Mos Eisley')||SpecialEditionRules.spaceport(loc)))value+=2;
 if(id==='Dark:2116'&&/bluffs|canyon/.test(seTitle(loc)))value+=2;
 if(id==='Dark:2821')value+=seUnits().filter(e=>e.slot===slot&&e.card!==card&&seName(e.card,'Womp Rat')).length;
 const disarm=card.attachments?.find(c=>c.id==='Light:736'&&seLive(c));
 if(disarm)drawDestinySeries(disarm.owner??disarm.side,'disarm',1,0,d=>done(Math.max(0,value-(PremiereBattle.total(d)??0))));else done(Math.max(0,value));
};
function seKraytDefeated(card,next){
 const owner=card.owner??card.side,enemy=PremiereGame.otherSide(owner);
 seChoose(enemy,card,'KraytReward',[{args:['draw'],label:'Destiny ziehen und entsprechend Force bergen'},{args:['pass'],label:'Nicht bergen'}],choice=>{
  if(choice.args[0]==='draw')drawDestinySeries(enemy,'seKraytReward',1,0,d=>{PremiereGame.retrieveForce(state,enemy,PremiereBattle.total(d)??0,()=>next());});else next();
 });
}
hothResolveCreaturePower=function(addDestiny){
 const attack=state.creatureAttack;if(!seEnabled()||attack.creature.set!=='7')return seCreatureBase.resolve(addDestiny);
 const resolve=extra=>drawDestinySeries(attack.entry.side,'creatureFerocity',seFerocityDraws(attack.creature),0,d=>hothFerocity(attack.creature,attack.entry.side,d,ferocity=>{
  const power=attack.fighters.reduce((n,c)=>n+creaturePower(c,attack.fighterSide,attack.entry.slot),0)+extra,defense=PremiereWeapons.defense(attack.creature,0),win=attack.attacking?ferocity>power:power>ferocity+defense;
  const finish=()=>{const defeated=!attack.attacking&&win,kill=defeated||attack.hit;if(kill&&seEntry(attack.creature))loseTableCard(attack.entry.side,attack.entry.slot,attack.creature);
   if(defeated&&attack.creature.id==='Dark:1452')seKraytDefeated(attack.creature,finishCreatureAttack);else finishCreatureAttack();};
  if(attack.attacking&&win&&seEntry(attack.prey.card))hothEatCreaturePrey(attack,attack.prey.card);
  if(state.pendingCardView?.mode?.startsWith('hothDagCloudSE')){(state.hothDeferred??=[]).push(finish);}else finish();
 }));
 if(addDestiny)drawDestinySeries(attack.fighterSide,'attack',1,0,d=>resolve(PremiereBattle.total(d)??0));else resolve(0);
};
hothEatCreaturePrey=function(attack,target){
 if(!seEnabled()||attack.creature.id!=='Dark:2172')return seCreatureBase.eat(attack,target);
 const e=seEntry(target);if(!e)return;const captive=!!target.captured,side=attack.creature.owner??attack.entry.side,amount=sePresent(side,attack.entry.slot).filter(c=>PremiereUnits.hasSubtype(c,"Alien")&&seContributesRetrieval(c)).length;
 loseTableCard(e.side,e.slot,target,true);seRecord(attack.creature,'Sarlacc frisst '+target.name+' und entfernt die Karte aus dem Spiel.');
 if(captive&&amount)seChoose(side,attack.creature,'SarlaccRetrieve',[{args:['yes'],label:amount+' Force für anwesende eigene Aliens bergen'},{args:['no'],label:'Nicht bergen'}],choice=>{if(choice.args[0]==='yes')PremiereGame.retrieveForce(state,side,amount);});
};
hothCreatureClashes=function(){
 if(!seEnabled())return seCreatureBase.clash();if(state.pendingCardView||state.creatureAttack||state.creatureClashInProgress||battleSession||PremiereGame.responseWindow(state.game))return;
 for(const e of seUnits().filter(e=>e.card.type==='Creature'&&!e.unavailable&&!e.card.attachedParasite))if(!creatureHabitat(e.card,e.slot))loseTableCard(e.side,e.slot,e.card);
 const all=seUnits().filter(e=>e.card.type==='Creature'&&!e.unavailable&&!e.card.attachedParasite&&!jpCreaturePeace(e.slot)),pairs=all.flatMap((e,i)=>all.slice(i+1).filter(b=>b.slot===e.slot&&!seCreaturesIgnore(e.card,b.card)).map(b=>[e,b]));
 if(!pairs.length)return;
 const [a,b]=pairs[Math.floor(PremiereGame.random(state.game)*pairs.length)];state.creatureClashInProgress=true;
 const eat=(winner,loser)=>{if(winner.card.id==='Dark:2172')loseTableCard(loser.side,loser.slot,loser.card,true);else loseTableCard(loser.side,loser.slot,loser.card);};
 drawDestinySeries(a.side,'creatureFerocity',seFerocityDraws(a.card),0,x=>hothFerocity(a.card,a.side,x,left=>drawDestinySeries(b.side,'creatureFerocity',seFerocityDraws(b.card),0,y=>hothFerocity(b.card,b.side,y,right=>{
  const defeated=left===right?[a,b]:[left>right?b:a];
  if(left===right){loseTableCard(a.side,a.slot,a.card);loseTableCard(b.side,b.slot,b.card);}else{const winner=left>right?a:b,loser=left>right?b:a;eat(winner,loser);if(winner.card.id==='Dark:729')winner.card.lastMealPower=left>right?right:left;}
  const finish=()=>{state.creatureClashInProgress=false;hothCreatureClashes();};
  hothRunTasks(defeated.filter(e=>e.card.id==='Dark:1452').map(e=>done=>seKraytDefeated(e.card,done)),finish);
 }))));
};
travelOptions=function(card,side,from,to,...args){
 let moves=seCreatureBase.travel(card,side,from,to,...args);if(!seEnabled()||card.type!=='Creature')return moves;
 if(card.id==='Dark:2172')return [];
 if(['Light:2189','Dark:2116'].includes(card.id)&&from!==to&&creatureHabitat(card,to)&&groundReach(card,from,to,2)&&!movementPrevented(card)&&PremiereUnits.active(card))moves=[V3CostTrace.move({kind:'Landspeed',cost:1},1,card,'Gedruckte Kreaturen-Landspeed 2',to)];
 const order=boardLocationOrder(),a=order.indexOf(from),b=order.indexOf(to),through=order.slice(Math.min(a,b)+1,Math.max(a,b));
 if(through.some(slot=>seUnits().some(e=>e.slot===slot&&e.card.type==='Creature'&&!e.unavailable&&!seCreaturesIgnore(card,e.card))))moves=moves.filter(m=>m.kind!=='Landspeed');
 return moves;
};
openDeploymentReaction=function(side,cards,...args){
 const result=seCreatureBase.deployReaction(side,cards,...args);
 if(seEnabled()&&cards.some(c=>c.id==='Dark:1837')){seState().wampasSelective=true;seRecord(cards.find(c=>c.id==='Dark:1837'),'Für den Rest der Partie sind alle Wampas selektiv.');}
 return result;
};
creaturePrey=function(entry){
 if(!seEnabled())return seCreatureBase.prey(entry);
 const sarlacc=entry.card.id==='Dark:2172';if(!sarlacc&&jpCreaturePeace(entry.slot))return [];
 if(seSelective(entry.card)&&PremiereGame.sides.flatMap(s=>sePresent(s,entry.slot)).some(c=>c.id==='Light:1339'&&seLive(c)))return [];
 const existing=sarlacc?jpCreatureBase.prey(entry):seCreatureBase.prey(entry);
 // An escort is not a vehicle: an escorted captive on foot is present at the
 // site and can be attacked. Captives inside a vehicle remain protected by it.
 const extra=seUnits().filter(e=>e.slot===entry.slot&&e.card.captured&&!e.card.imprisoned&&!e.card.frozen&&e.card.type==='Character'&&!isDroid(e.card)&&PremiereLocations.physicalPlace(e)===entry.slot&&!e.carriers.some(c=>['Starship','Vehicle'].includes(c.type)));
 return [...new Map([...existing,...extra].map(e=>[e.card.instanceId,e])).values()];
};
creatureActions=function(side){return !seEnabled()?seCreatureBase.actions(side):jpCreatureBase.actions(side).filter(a=>a.card.id==='Dark:2172'||!jpCreaturePeace(a.entry.slot));};
seProviders.push(side=>{
 if(state.activeSide!==side||state.phase!==1||battleSession||state.creatureAttack)return [];
 const out=[];for(const [site,loc]of state.locations.entries())if(loc?.id==='Dark:2449'&&seLive(loc)&&sePrintedSide(site,side)==='Dark'&&!seUsed(loc,'feedSarlacc','phase')){
  const sarlacc=seUnits().find(e=>e.slot===site&&e.card.id==='Dark:2172'&&!e.unavailable);if(!sarlacc)continue;
  for(const prey of seUnits().filter(e=>e.slot===site&&e.card.captured&&!e.card.imprisoned&&!e.card.frozen&&e.card.type==='Character'&&!isDroid(e.card)&&PremiereLocations.physicalPlace(e)===site))out.push(seOption(loc,'feedSarlacc',[site,prey.card.instanceId],prey.card.name+' durch Sarlacc angreifen lassen',()=>{seMark(loc,'feedSarlacc','phase');const used=state.creatureAttacksThisTurn?.includes(sarlacc.card);startCreatureFight(sarlacc,prey.card.owner??prey.card.side,[prey.card],prey,()=>{});if(!used)state.creatureAttacksThisTurn=state.creatureAttacksThisTurn.filter(c=>c!==sarlacc.card);return true;},{site,seValue:4}));
 }return out;
});
