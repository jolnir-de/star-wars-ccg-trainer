'use strict';
const enhPalaceIds=Object.freeze({profit:'Light:6044',court:'Dark:6206'});
function enhPalaceObjective(side,id,back=null){const o=seObjective(side);return enhEnabled()&&o&&!o.outOfPlay&&o.card.id===id&&(back===null||o.flipped===back)?o:null;}
const enhProfit=(back=null)=>enhPalaceObjective('Light',enhPalaceIds.profit,back);
const enhCourt=(back=null)=>enhPalaceObjective('Dark',enhPalaceIds.court,back);
const enhPalaceFrozen=c=>enhEnabled()&&c?.enhProfitHan&&c.frozen;
const enhPalaceBase={setup:seSetupObjective,restriction:movementRestriction,relocate:jpRelocate,transfer:transferPrisoner,drain:forceDrainEffects,cost:crewDeployCost,craft:craftDeployCost,forfeit:cardForfeitValueAt,prohibits:seObjectiveProhibits,counters:counterResponses,cancel:PremiereGame.cancelResponse,suppressed:PremiereUnits.textSuppressed,eat:hothEatCreaturePrey,actions:legalActions};
seSetupObjective=function(side,done){
 const o=seObjective(side);if(!enhEnabled()||!o||![enhPalaceIds.profit,enhPalaceIds.court].includes(o.card.id))return enhPalaceBase.setup(side,done);
 if(o.card.id===enhPalaceIds.court)return seSetupSequence(side,o.card,['Audience Chamber','Great Pit Of Carkoon','Dungeon'],done);
 seSetupSequence(side,o.card,["Tatooine: Jabba's Palace",'Audience Chamber'],()=>{
  enhPick(side,o.card,'ProfitHan',enhOwn(side).deck.filter(c=>c.type==='Character'&&ccPersona(c,'Han')).map(card=>({args:[card.instanceId],card,label:card.name+' eingefroren auslegen'})),choice=>{
   if(!choice)throw Error('Profit benötigt Han im 60-Karten-Deck');const han=choice.card,slot=state.locations.findIndex(c=>seSetupMatch(c,'Audience Chamber'));
   enhOwn(side).deck.splice(enhOwn(side).deck.indexOf(han),1);Object.assign(han,{captured:true,frozen:true,controller:'Dark',captor:'Dark',enhProfitHan:true});enhOwn('Dark').board[slot].push(han);o.hanInstanceId=han.instanceId;
   const aliens=count=>{if(count===2){seShuffle('Dark');done();return;}const choices=[{args:['pass'],label:'Keine weiteren Aliens auslegen'},...enhOwn('Dark').deck.filter(c=>c.type==='Character'&&/Alien/.test(c.subType??'')&&withinDeploymentLimit(c,'Dark')).map(card=>({args:[card.instanceId],card,label:card.name+' kostenlos in Audience Chamber'}))];
    enhChoose('Dark',o.card,'ProfitAliens',choices,choice=>{if(!choice.card){seShuffle('Dark');done();return;}const c=choice.card;enhOwn('Dark').deck.splice(enhOwn('Dark').deck.indexOf(c),1);enhOwn('Dark').board[slot].push(c);aliens(count+1);},{publicView:false});};aliens(0);
  });
 });
};
movementRestriction=function(card,...args){return enhPalaceFrozen(card)?'Profit: Eingefrorener Han darf nicht bewegt werden.':enhPalaceBase.restriction(card,...args);};
jpRelocate=function(card,to){return enhPalaceFrozen(card)?false:enhPalaceBase.relocate(card,to);};
transferPrisoner=function(option){return enhPalaceFrozen(option.card)?false:enhPalaceBase.transfer(option);};
forceDrainEffects=function(side,slot,...args){if(enhProfit(false)&&(side==='Light'&&sePlanet(state.locations[slot],'tatooine')||side==='Dark'&&seSetupMatch(state.locations[slot],'Audience Chamber')))return null;return enhPalaceBase.drain(side,slot,...args);};
seObjectiveProhibits=function(side,c,loc){return !!(enhProfit()&&side==='Light'&&enhTitle(c)==='frozen assets'||enhCourt()&&side==='Dark'&&enhTitle(c)==='scanning crew')||enhPalaceBase.prohibits(side,c,loc);};
crewDeployCost=function(c,side,loc,...args){
 // Remove only Goo Nee Tay while pricing a protected bounty hunter. Other
 // increases, discounts and trace rows continue through the established engine.
 const hidden=[];if(enhCourt(false)&&PremiereUnits.bountyHunter(c))for(const e of seActiveEffects('Light:1056','Light')){hidden.push([e.card,e.card.enhCourtGoo]);e.card.enhCourtGoo=true;}
 let cost;try{cost=enhPalaceBase.cost(c,side,loc,...args);}finally{for(const [card,old]of hidden){if(old===undefined)delete card.enhCourtGoo;else card.enhCourtGoo=old;}}
 const o=enhProfit(false);if(o&&side==='Light'&&jpPalace(loc)&&['Luke','C-3PO','R2-D2'].some(p=>ccPersona(c,p))){if(enhTitle(c)==='master luke')return costSet(0,o.card,'Profit: Master Luke deployt kostenlos');cost+=costTerm(-2,o.card,'Profit: Luke, C-3PO und R2-D2 deploy −2');}return costFloor(cost);
};
PremiereUnits.textSuppressed=function(c,...args){return !!(enhEnabled()&&(c?.enhCourtGoo||enhProfit(true)&&enhTitle(c)==='bad feeling have i'))||enhPalaceBase.suppressed(c,...args);};
craftDeployCost=function(c,loc,side,pilot=null,...args){const result=enhPalaceBase.craft(c,loc,side,pilot,...args);if(result!==null||!enhProfit(true)||side!=='Light'||!PremiereUnits.fighter(c)||permanentPilotAbility(c)!==null||pilot||!isExteriorPlanetSite(loc)||!sePlanet(loc,'tatooine'))return result;
 // Treat the destination as a docking bay for the existing cost calculation;
 // retain all normal ship discounts, surcharges and deployment restrictions.
 const slot=state.locations.indexOf(loc),original=PremiereLocations.conditions;PremiereLocations.conditions=function(s,i,p,...rest){const conditions=original(s,i,p,...rest);return s===state&&i===slot&&p===side?{...conditions,dockingBay:true}:conditions;};try{return enhPalaceBase.craft(c,loc,side,pilot,...args);}finally{PremiereLocations.conditions=original;}
};
cardForfeitValueAt=function(c,side,slot,...args){const n=enhPalaceBase.forfeit(c,side,slot,...args),o=enhCourt(false);return n!==null&&o&&PremiereUnits.bountyHunter(c)?n+V3Forfeit.add(2,o.card,'Court: Bounty Hunter Forfeit +2'):n;};
legalActions=function(position,side,request){return enhPalaceBase.actions(position,side,request).filter(a=>!enhEnabled()||!((a.mode==='cc:takeFrozen'||a.mode==='cc:transferPrisoner')&&enhPalaceFrozen(a.card)));};
enhContinuousProviders.push(()=>{
 if(state.seStarting)return;const profit=enhProfit();if(profit){if(state.locations.some(c=>c?.blownAway&&sePlanet(c,'tatooine')))seObjectiveOut('Light','Tatooine zerstört');else{const han=enhUnits().find(e=>e.card.type==='Character'&&ccPersona(e.card,'Han')&&(e.card.owner??e.card.side)==='Light');if(!profit.flipped&&han&&!han.card.captured&&sePlanet(state.locations[han.slot],'tatooine')){seObjectiveChange('Light',true,'Han auf Tatooine befreit');if(!profit.enhRetrieved){profit.enhRetrieved=true;PremiereGame.retrieveForce(state,'Light',(han.card.power??0)+cardPowerModifier(han.card,'Light',han.slot)<4?10:5);}}else if(profit.flipped&&(!han||han.card.captured))seObjectiveChange('Light',false,'Han gefangen oder nicht auf dem Tisch');}}
 const court=enhCourt();if(court){const captives=enhUnits().filter(e=>e.side==='Dark'&&e.card.captured),palace=captives.filter(e=>jpPalace(state.locations[e.slot]));if(!court.flipped&&(palace.length>=2||palace.some(e=>cardAbility(e.card)>2)))seObjectiveChange('Dark',true,'Gefangene in Jabbas Palast');else if(court.flipped&&!captives.some(e=>isSite(state.locations[e.slot])&&sePlanet(state.locations[e.slot],'tatooine'))&&!enhAll().filter(e=>enhTitle(e.card)==='rancor').some(r=>enhAll('Light').some(e=>e.card.type==='Character'&&enhSame(e,r))))seObjectiveChange('Dark',false,'Keine Gefangenen auf Tatooine und kein Gegner bei Rancor');}
});
enhTiming.push(event=>{
 const tasks=[],profit=enhProfit(true),court=enhCourt(false);if(event==='phase:start'&&state.phase===1&&state.activeSide==='Light'&&profit){const slots=new Set(enhAll('Light').filter(e=>!e.card.undercover&&e.card.type==='Character'&&enhBattleground(e.slot)&&['Han','Luke','Leia','Chewie','Lando'].some(p=>ccPersona(e.card,p))).map(e=>e.slot));if(slots.size)tasks.push(done=>dagoLoss('Dark',slots.size,profit.card.name,done));}
 if(event==='phase:end'&&state.phase===2&&court){const side=state.activeSide;if(!enhAll(side).some(e=>e.card.type==='Character'&&!isDroid(e.card)&&isSite(state.locations[e.slot])&&sePlanet(state.locations[e.slot],'tatooine')&&enhBattleground(e.slot)))tasks.push(done=>dagoLoss(side,1,court.card.name,done));}return tasks;
});
function enhCourtDeployOptions(o){
 const side='Dark',own=enhOwn(side),predicate=o.flipped?c=>['sarlacc','rancor'].includes(enhTitle(c))||seSetupMatch(c,'Rancor Pit'):c=>isSite(c)&&/docking bay/i.test(enhTitle(c))||c.type==='Starship'&&c.cardIcons?.includes('Independent'),out=jpDeployOptions(side,{...o.card,set:'9'},'deck',predicate);
 // deployWithPilot actions carry `ship`, rather than `card`. The generic
 // Reserve helper deliberately handles card actions only, so enumerate these
 // combined deployments explicitly using the normal legality/cost engine.
 if(!o.flipped)for(const ship of own.deck.filter(c=>predicate(c)&&c.type==='Starship'&&permanentPilotAbility(c)===null)){
  const index=own.hand.length;own.hand.push(ship);try{for(const slot of state.locations.keys())for(const option of deployPilotOptions(side,index,slot))out.push(enhOption(o.card,'courtPilotDeploy',[ship.instanceId,option.pilot.instanceId,slot],ship.name+' mit '+option.pilot.name+' deployen ('+option.cost+' Force)',()=>{
   const at=own.deck.indexOf(ship),pilot=own.hand.indexOf(option.pilot);if(at<0||pilot<0)return false;own.hand.push(ship);const shipIndex=own.hand.length-1;
   if(!deployPilotOptions(side,shipIndex,slot).some(a=>a.pilot===option.pilot)){own.hand.pop();return false;}own.deck.splice(at,1);const result=deployWithPilot(side,shipIndex,slot,pilot);if(result)seShuffle(side);return !!result;
  },{card:ship,pilot:option.pilot,site:slot,cost:option.cost}));}finally{own.hand.splice(index,1);}
 }return out;
}
enhProviders.push(side=>{const o=enhCourt();if(!o||side!=='Dark'||state.activeSide!==side||state.phase!==2||battleSession||enhUsed(o.card,'courtDeploy','phase'))return [];return [enhOption(o.card,'courtDeploy',[],'Reserve durchsuchen und '+(o.flipped?'Sarlacc, Rancor oder Rancor Pit':'Docking Bay oder unabhängiges Schiff')+' deployen',()=>{enhMark(o.card,'courtDeploy','phase');const options=enhCourtDeployOptions(o);if(!options.length){enhRecord(o.card,'Keine regelgerecht deploybare Karte im Reserve Deck. Gegner prüft nur Reserve, niemals die Hand.');enhChoose('Light',o.card,'CourtVerify',[{args:['done'],label:'Reserve geprüft'}],()=>seShuffle(side),{shown:enhOwn(side).deck.slice(),publicView:false});return true;}enhChoose(side,o.card,'CourtDeploy',options.map((option,i)=>({args:[i],label:option.label,card:option.card,option})),choice=>choice.option.resolve(side),{publicView:false});return true;})];});
// Reuse Trap Door's real interrupt/response frame, replacing only its resolution
// for captives on the 7 side. Other targets retain the ordinary destiny test.
for(let i=0;i<jpInterruptProviders.length;i++){const provider=jpInterruptProviders[i];jpInterruptProviders[i]=ctx=>provider({...ctx,offer:(mode,args,label,resolve,extra={})=>{const target=ctx.all?.[args[0]];if(mode==='trapDoor'&&enhPalaceFrozen(target?.card))return;if(mode==='trapDoor'&&enhCourt(true)&&target?.card.captured){ctx.offer(mode,args,label,(_parent,done)=>{const entry=enhEntry(target.card);if(entry&&detachTableCard(entry.side,entry.slot,target.card))rallyCaptive(target.card,ctx.window.pit);done();},{...extra,target:target.card});}else ctx.offer(mode,args,label,resolve,extra);}});}
counterResponses=function(side,w){if(enhCourt(true)&&w?.card?.id==='Dark:2630')return [];const offers=enhPalaceBase.counters(side,w);return offers?.filter(a=>!seObjectiveProhibits(side,a.card,null))??offers;};
PremiereGame.cancelResponse=function(game,w,...args){if(enhCourt(true)&&game===state.game&&w?.card?.id==='Dark:2630')return false;return enhPalaceBase.cancel(game,w,...args);};
hothEatCreaturePrey=function(attack,target){const o=enhCourt(true),entry=enhEntry(target),owner=target.owner??target.side;if(!o||owner!=='Light'||target.type!=='Character'||!['rancor','sarlacc'].includes(enhTitle(attack.creature))||!entry)return enhPalaceBase.eat(attack,target);
 const amount=cardForfeitValueAt(target,owner,entry.slot)??0,remove=loseTableCard;
 // Keep the creature's own last-meal and captive-retrieval text. Only the
 // eaten character's destination is replaced by the Objective.
 loseTableCard=function(side,slot,c,out,...args){return remove(side,slot,c,c===target||out,...args);};try{enhPalaceBase.eat(attack,target);}finally{loseTableCard=remove;}
 if(!enhEntry(target)){enhRecord(o.card,target.name+' gefressen und aus dem Spiel entfernt.');dagoLoss(owner,amount,o.card.name,()=>{});}
};
const EnhancedPalaceObjectivesImplemented=new Set(Object.values(enhPalaceIds));
