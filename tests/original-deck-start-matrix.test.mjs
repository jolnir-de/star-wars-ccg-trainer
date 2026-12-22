import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {harness} from './support/original-harness.mjs';

const payload=JSON.parse(readFileSync(new URL('../v3/data/original-decks.json',import.meta.url)));
test('all64 production Original deck pairs finish real setup with140 or141 cards and alternating player roles',{timeout:180000},()=>{
 const h=harness();h.set('qaMatrixPayload',payload);
 const results=JSON.parse(h.run(`(()=>{
  const format=PremiereData.ORIGINAL_FORMAT,choices=PremiereData.readThemedDecks({schema:1,decks:qaMatrixPayload.formats[format]},catalog,{format,cardRulesVersion:40}),results=[];
  for(let light=0;light<8;light++)for(let dark=0;dark<8;dark++){
   const decks={light:choices.light[light].deck,dark:choices.dark[dark].deck},player=(light+dark)%2?'Dark':'Light',name=decks.light.theme.id+' / '+decks.dark.theme.id,expected=120+decks.light.externalCards.length+decks.dark.externalCards.length,actions=[];
   const describe=()=>({pair:name,player,mode:state?.pendingCardView?.mode,response:state?.game&&PremiereGame.responseWindow(state.game)?.kind,recent:actions.slice(-5)});
   try{
    if(!start(9300+light*8+dark,true,false,decks,40,4,player,'balanced',format))throw Error('Start rejected');
    const initial=PremiereGame.sides.flatMap(side=>setupDecks[side.toLowerCase()].cards.map(c=>c.instanceId));
    const inventory=()=>{const inv=OriginalPhysicalInventory.collect(state);if(inv.total!==expected||inv.duplicates.length||inv.missingInstanceIds.length||initial.some(id=>!inv.ids.includes(id)))throw Error('Physical inventory '+JSON.stringify({total:inv.total,expected,duplicates:inv.duplicates,missing:initial.filter(id=>!inv.ids.includes(id))}));return inv;};
    const perform=a=>{if(!a)throw Error('No setup action');actions.push({kind:a.kind,side:a.side,args:a.args});if(!performAction(a,false))throw Error('Setup action rejected');if(state)inventory();};
    for(let steps=0;setupDecks&&!state;steps++){
     if(steps>12)throw Error('Starting-location loop');
     const offers=legalActions(null,playerSide()),preferred=decks[playerSide().toLowerCase()].botPlan.start;
     const action=offers.find(a=>a.kind==='retrySetup')??offers.find(a=>a.kind==='chooseStart'&&a.card?.id===preferred)??offers.find(a=>a.kind==='chooseStart')??offers.find(a=>a.kind==='beginGame');
     perform(action);
     if(action.kind==='retrySetup'){const botOffers=legalActions(null,botSide());perform(botOffers.find(a=>a.kind==='chooseStart'));}
    }
    for(let steps=0;state&&(state.jpStarting||state.seStarting||state.pendingCardView||PremiereGame.responseWindow(state.game)||state.game.timing.pending);steps++){
     if(steps>250)throw Error('Setup response loop');
     const offers=PremiereGame.sides.flatMap(side=>legalActions(state,side));let action;
     if(offers.length){const actor=offers[0].side,own=offers.filter(a=>a.side===actor),prior=state.game.playerSide;try{state.game.playerSide=PremiereGame.otherSide(actor);action=botPromptAction(own);}finally{state.game.playerSide=prior;}}
     action??=offers.find(a=>a.kind==='passResponse')??offers.find(a=>a.kind==='finishCardInformation'&&a.args[0]==='pass')??offers[0];perform(action);
    }
    if(!state||setupDecks||state.jpStarting||state.seStarting||state.pendingCardView||PremiereGame.responseWindow(state.game)||state.game.timing.pending||state.pendingForceLoss||state.pendingCustody?.length)throw Error('Open setup decision');
    const inv=inventory();if(state.phase!==0||state.turn!==1||state.gameWinner)throw Error('Did not finish at normal first turn');
    if(PremiereGame.sides.some(side=>origR3Stack(side).length!==10))throw Error('Starting Effect stack incomplete');
    results.push({light:decks.light.theme.id,dark:decks.dark.theme.id,player,total:inv.total,bySide:inv.bySide,phase:state.phase,turn:state.turn});
   }catch(error){throw Error(error.message+' '+JSON.stringify(describe()),{cause:error});}
  }
  return JSON.stringify(results);
 })()`,165000));
 assert.equal(results.length,64);
 assert.equal(results.filter(r=>r.player==='Light').length,32);
 assert.equal(results.filter(r=>r.player==='Dark').length,32);
 assert.ok(results.every(r=>r.total===(r.dark==='original-carbon-testing'?141:140)));
 assert.ok(results.some(r=>r.light==='original-senat-frieden'&&r.dark==='original-senat-blockade'));
 assert.ok(results.some(r=>r.light==='original-jedi-combat'&&r.dark==='original-sith-combat'));
 assert.ok(results.every(r=>r.phase===0&&r.turn===1));
});
