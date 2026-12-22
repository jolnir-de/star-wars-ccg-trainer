import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './support/original-harness.mjs';
test('Every remaining original hand card enumerates in all six phases with sparse location slots',{timeout:360000},()=>{
 const h=harness();
 const count=h.run(`(()=>{
  state.locations=[card('Dark:861'),null,card('Light:843'),null,card('Dark:853')];state.light=[[],[],[],[],[]];state.dark=[[],[],[],[],[]];
  state.light[0].push(card('Light:848'));state.dark[0].push(card('Dark:242'));state.hand=[];state.botHand=[];let checks=0;
  for(const source of catalog.filter(c=>PremiereData.ORIGINAL_SETS.includes(c.set)))for(let phase=0;phase<6;phase++){
   state.activeSide=source.side;state.game.playerSide=source.side;state.botTurn=null;PremiereGame.setPhase(state,phase);
   state.hand=source.side==='Light'?[card(source.id)]:[];state.botHand=source.side==='Dark'?[card(source.id)]:[];
   try{const offers=legalActions(state,source.side);if(!Array.isArray(offers))throw Error('No action list');}catch(e){throw Error(source.id+' phase '+phase+': '+e.stack);}checks++;
  }
  return checks;
 })()`,330000);
 assert.equal(count,3678);
});
