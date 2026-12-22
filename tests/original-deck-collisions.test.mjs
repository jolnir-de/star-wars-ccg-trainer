import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {harness} from './support/original-harness.mjs';

const payload=JSON.parse(readFileSync(new URL('../v3/data/original-decks.json',import.meta.url)));

for(const player of ['Light','Dark'])test('both production Podrace decks recover from Mos Espa collision and keep140 physical cards with '+player+' as player',{timeout:60000},()=>{
 const h=harness();h.set('qaPodracePayload',payload);h.set('qaPodracePlayer',player);
 h.run(`
  const qaPodraceFormat=PremiereData.ORIGINAL_FORMAT;
  const qaPodraceDefinitions=qaPodracePayload.formats[qaPodraceFormat];
  const qaPodracePair={schema:1,decks:{
   Light:qaPodraceDefinitions.Light.find(d=>d.theme.id==='original-podrace-anakin'),
   Dark:qaPodraceDefinitions.Dark.find(d=>d.theme.id==='original-podrace-sebulba')
  }};
  const qaPodraceDecks=PremiereData.readStarterDecks(qaPodracePair,catalog,{format:qaPodraceFormat,cardRulesVersion:40});
  if(!start(913,true,false,qaPodraceDecks,40,4,qaPodracePlayer,'balanced',qaPodraceFormat))throw Error('Production start rejected');
  const qaInitialCards=[...setupDecks.light.cards,...setupDecks.dark.cards];
  const qaInitialIds=qaInitialCards.map(c=>c.instanceId);
  const qaMosEspa=qaInitialCards.filter(c=>['Light:2468','Dark:2467'].includes(c.id));
  const qaAnakin=qaInitialCards.find(c=>c.id==='Light:110');
  const qaSebulba=qaInitialCards.find(c=>c.id==='Dark:2195');
  const qaArenaCards=qaInitialCards.filter(c=>['Light:2473','Dark:2472'].includes(c.id));
  const qaStartingInterrupts=qaInitialCards.filter(c=>['Light:1917','Dark:2346'].includes(c.id));
  globalThis.qaPodraceChecks=[];
  function qaPodraceInventory(label){
   const inventory=OriginalPhysicalInventory.collect(state);
   if(inventory.total!==140||inventory.duplicates.length||inventory.missingInstanceIds.length)throw Error(label+': '+JSON.stringify({total:inventory.total,duplicates:inventory.duplicates,missing:inventory.missingInstanceIds}));
   if(qaInitialIds.some(id=>!inventory.ids.includes(id)))throw Error(label+': original deck card missing');
   for(const c of qaMosEspa)if(inventory.entries.filter(e=>e.card===c).length!==1)throw Error(label+': set-aside Mos Espa missing or copied');
   qaPodraceChecks.push(label);return inventory;
  }
  function qaPodraceAct(side,predicate,label){
   const offers=legalActions(state,side),action=offers.find(predicate);
   if(!action)throw Error(label+': missing offer '+JSON.stringify(offers.map(a=>({kind:a.kind,args:a.args,card:a.card?.id}))));
   if(!performAction(action))throw Error(label+': action rejected');
   if(state)qaPodraceInventory(label);
   return action;
  }
  qaPodraceAct(playerSide(),a=>a.kind==='chooseStart'&&a.card?.id===(playerSide()==='Light'?'Light:2468':'Dark:2467'),'Mos Espa reveal');
  globalThis.qaCollisionSnapshot=JSON.stringify({collision:setupDecks.revealed.collision,aside:PremiereGame.sides.map(s=>setupDecks[s.toLowerCase()].setAside.size),stillInDeck:qaMosEspa.every(c=>setupDecks[c.side.toLowerCase()].cards.includes(c)),actions:legalActions(null,playerSide()).map(a=>a.kind)});
  qaPodraceAct(playerSide(),a=>a.kind==='retrySetup','Retry starting locations');
  globalThis.qaRetrySnapshot=JSON.stringify({botNull:setupDecks[botSide().toLowerCase()+'Choice']===null,choices:legalActions(null,playerSide()).map(a=>({kind:a.kind,args:a.args,card:a.card?.id??null}))});
  qaPodraceAct(playerSide(),a=>a.kind==='chooseStart'&&a.args.length===1&&a.args[0]===null,'Choose no remaining start');
  globalThis.qaNoStartSnapshot=JSON.stringify({collision:setupDecks.revealed.collision,picks:PremiereGame.sides.map(s=>setupDecks[s.toLowerCase()+'Choice']),setAside:PremiereGame.sides.map(s=>setupDecks[s.toLowerCase()].setAside.size)});
  qaPodraceAct(playerSide(),a=>a.kind==='beginGame','Begin after collision');
  const qaPreferred=['Light:1917','Dark:2346','Light:110','Dark:2195','Light:335','Dark:2747'];
  globalThis.qaChosenSetupCards=[];
  for(let steps=0;state.jpStarting||state.pendingCardView||PremiereGame.responseWindow(state.game)||state.game.timing.pending;steps++){
   if(steps>=100)throw Error('Podrace setup stalled at '+state.pendingCardView?.mode);
   const offers=PremiereGame.sides.flatMap(side=>legalActions(state,side)),prompt=state.pendingCardView;
   let action;
   if(prompt){
    const choices=prompt.choices??[],choice=choices.find(c=>qaPreferred.includes(c.card?.id))??choices.find(c=>c.args[0]==='pass')??choices[0];
    if(choice){action=offers.find(a=>a.kind==='finishCardInformation'&&JSON.stringify(a.args)===JSON.stringify(choice.args));if(choice.card)qaChosenSetupCards.push(choice.card.id);}
   }
   action??=offers.find(a=>a.kind==='passResponse')??offers.find(a=>a.kind==='finishCardInformation'&&a.args[0]==='pass');
   if(!action)throw Error('Podrace setup has no real decision: '+JSON.stringify({mode:prompt?.mode,window:PremiereGame.responseWindow(state.game)?.kind,offers:offers.map(a=>({kind:a.kind,args:a.args}))}));
   if(!performAction(action))throw Error('Podrace setup decision rejected: '+action.kind);
   qaPodraceInventory('Setup decision '+steps+' '+(prompt?.mode??action.kind));
  }
  const qaFinalInventory=qaPodraceInventory('Completed setup');
  globalThis.qaPodraceFinal=JSON.stringify({
   total:qaFinalInventory.total,bySide:qaFinalInventory.bySide,
   duplicates:qaFinalInventory.duplicates,missingIds:qaInitialIds.filter(id=>!qaFinalInventory.ids.includes(id)),
   mosEspa:qaMosEspa.map(c=>({id:c.id,zone:qaFinalInventory.entries.find(e=>e.card===c)?.zone,instanceId:c.instanceId})),
   arenas:qaArenaCards.map(c=>({id:c.id,zone:qaFinalInventory.entries.find(e=>e.card===c)?.zone})),
   pods:origRaceAll().map(p=>({id:p.card.id,original:p.card===qaAnakin||p.card===qaSebulba})),
   epics:state.tableEffects.filter(e=>['Light:302','Dark:301'].includes(e.card.id)).map(e=>e.card.id),
   startingInterrupts:qaStartingInterrupts.map(c=>({id:c.id,zone:qaFinalInventory.entries.find(e=>e.card===c)?.zone})),
   shieldCounts:PremiereGame.sides.map(side=>origR3Stack(side).length),
   pending:!!(setupDecks||state.jpStarting||state.pendingCardView||PremiereGame.responseWindow(state.game)||state.game.timing.pending),
   nullChoices:state.game.actions.filter(a=>a.kind==='chooseStart'&&a.args[0]===null).map(a=>a.side),
   inventoryChecks:qaPodraceChecks.length
  });
 `,45000);
 const collision=JSON.parse(h.run('qaCollisionSnapshot'));
 assert.equal(collision.collision,true);
 assert.deepEqual(collision.aside,[1,1]);
 assert.equal(collision.stillInDeck,true);
 assert.deepEqual(collision.actions,['retrySetup']);
 const retry=JSON.parse(h.run('qaRetrySnapshot'));
 assert.equal(retry.botNull,true);
 assert.deepEqual(retry.choices,[{kind:'chooseStart',args:[null],card:null}]);
 const noStart=JSON.parse(h.run('qaNoStartSnapshot'));
 assert.equal(noStart.collision,false);
 assert.deepEqual(noStart.picks,[null,null]);
 assert.deepEqual(noStart.setAside,[1,1]);
 const result=JSON.parse(h.run('qaPodraceFinal'));
 assert.equal(result.total,140);
 assert.deepEqual(result.bySide,{Light:70,Dark:70});
 assert.deepEqual(result.duplicates,[]);
 assert.deepEqual(result.missingIds,[]);
 assert.deepEqual(result.mosEspa.map(c=>c.id).sort(),['Dark:2467','Light:2468']);
 assert.ok(result.mosEspa.every(c=>['deck','hand'].includes(c.zone)),'set-aside Mos Espa returns to shuffled deck or opening hand');
 assert.deepEqual(result.arenas.map(c=>c.zone).sort(),['convertedLocations','locations']);
 assert.deepEqual(result.pods.map(c=>c.id).sort(),['Dark:2195','Light:110']);
 assert.ok(result.pods.every(c=>c.original),'the actual original Podracer objects were deployed');
 assert.deepEqual(result.epics.sort(),['Dark:301','Light:302']);
 assert.ok(result.startingInterrupts.every(c=>['deck','hand'].includes(c.zone)),'both actual Starting Interrupts return to Reserve/opening hand');
 assert.deepEqual(result.shieldCounts,[10,10]);
 assert.equal(result.pending,false);
 assert.deepEqual(result.nullChoices.sort(),['Dark','Light']);
 assert.ok(result.inventoryChecks>=6,'physical conservation checked after each real setup action');
});
