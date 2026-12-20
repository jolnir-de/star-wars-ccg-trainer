import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import data from '../v3/engine/premiere-data.js';
import {validateEndor} from '../scripts/check-endor.mjs';
import {harness} from './support/endor-harness.mjs';
const payload=()=>JSON.parse(readFileSync(new URL('../v3/data/endor.json',import.meta.url),'utf8'));
test('Endor keeps its pinned 180 public records, complete rules, German explanations and sixteen sixty-card decks',async()=>{
 assert.deepEqual(await validateEndor(),{physicalCards:180,cardsPerSide:90,pool:1692,decks:16,cardsPerDeck:60,implemented:180});
});
test('Endor release IDs, rule version, errata and Objective back faces are checked independently',()=>{
 const cards=data.readCatalog(payload(),'8');
 assert.ok(cards.every(c=>data.isReleasedExpansionCard(c,37)&&!data.isReleasedExpansionCard(c,36)));
 assert.equal(data.isReleasedExpansionCard({...cards[0],gempId:'8_9999'},37),false);
 assert.equal(cards.filter(c=>c.objectiveFaces&&c.images.back).length,2);
 const bad=payload();bad.cards.find(c=>c.rawFront.errataSymbol==='E1'&&c.rawFront.printableSlipUrl).rawFront.printableSlipUrl=null;
 assert.throws(()=>data.readCatalog(bad,'8'),/Korrekturslip/);
 const wrong=payload();wrong.cards[0].set='7';assert.throws(()=>data.readCatalog(wrong,'8'),/Ungültige Edition/);
});
test('Every Endor hand card can be enumerated in all six phases with sparse location slots',{timeout:180000},()=>{
 const h=harness();
 const count=h.run(`(()=>{
  state.locations=[card('Dark:861'),null,card('Light:843'),null,card('Dark:853')];state.light=[[],[],[],[],[]];state.dark=[[],[],[],[],[]];
  state.light[0].push(card('Light:848'));state.dark[0].push(card('Dark:242'));state.hand=[];state.botHand=[];let checks=0;
  for(const source of catalog.filter(c=>c.set==='8'))for(let phase=0;phase<6;phase++){
   state.activeSide=source.side;state.game.playerSide=source.side;state.botTurn=null;PremiereGame.setPhase(state,phase);
   state.hand=source.side==='Light'?[card(source.id)]:[];state.botHand=source.side==='Dark'?[card(source.id)]:[];
   const offers=legalActions(state,source.side);if(!Array.isArray(offers))throw Error(source.id+' phase '+phase);checks++;
  }
  return checks;
 })()`,160000);
 assert.equal(count,1080);
});
