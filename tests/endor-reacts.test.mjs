import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './support/endor-harness.mjs';

test('Endor native deploy-react permissions and Irol/Scout 6 discounts use the canonical deployment offers',()=>{
 const h=harness();h.run("endorSites(['Light:852']);state.activeSide='Light';state.phase=3;state.botForce=Array.from({length:20},()=>card('Dark:242'));state.botHand=[card('Dark:2502'),card('Dark:2499'),card('Dark:2231')];globalThis.w={kind:'battle',side:'Light',site:0};globalThis.offers=reactDeployOptions('Dark',w);");
 for(const [id,discount]of [['Dark:2502',2],['Dark:2499',0],['Dark:2231',1]]){h.set('who',id);assert.ok(h.run('offers.some(o=>o.card.id===who)'),id);assert.equal(h.run('offers.find(o=>o.card.id===who).cost'),h.run('card(who).deploy')-discount,id);}
});

test('Speeder Bikes and Tempest variants move-react with their own printed extra costs or free movement',()=>{
 const h=harness();h.run("endorSites(['Light:852','Dark:861']);state.activeSide='Light';state.phase=3;state.botForce=Array.from({length:20},()=>card('Dark:242'));globalThis.w={kind:'battle',side:'Light',site:1};");
 for(const [id,cost]of [['Dark:2327',1],['Dark:2496',2],['Dark:2497',0],['Dark:2498',1],['Dark:2499',1],['Dark:2501',1],['Dark:2502',0]]){
  h.set('who',id);h.run("state.dark[0]=[card(who)];if(who==='Dark:2327'||who==='Dark:2497'||who==='Dark:2498')state.dark[0][0].occupants=[{role:'pilot',card:card('Dark:242')}];globalThis.moves=reactOptions('Dark',w);");
  assert.ok(h.run('moves.length>0'),id);assert.equal(h.run('moves[0].cost'),cost,id);
 }
});

test('Beezer blocks opposing reacts to his site; Arnet blocks both departure and arrival',()=>{
 const h=harness();h.run("endorSites(['Light:852','Dark:861']);state.phase=3;state.botForce=Array.from({length:20},()=>card('Dark:242'));state.dark[0]=[card('Dark:2502')];state.light[1]=[card('Light:536')];globalThis.w={kind:'battle',side:'Light',site:1};");assert.equal(h.run("reactOptions('Dark',w).length"),0);
 h.run("state.light[0]=[card('Light:2328')];state.light[0][0].occupants=[{role:'pilot',card:card('Light:1025')}];state.dark[0]=[card('Dark:1518')];state.force=Array.from({length:5},()=>card('Light:904'));w={kind:'battle',side:'Dark',site:1};");assert.equal(h.run("reactOptions('Light',w).length"),0);
});

test('Dyer and Tempest Scout 2 grant move-reacts to the specified units only',()=>{
 const h=harness();h.run("endorSites(['Light:852','Dark:861']);state.phase=3;state.activeSide='Light';state.botForce=Array.from({length:20},()=>card('Dark:242'));state.dark[0]=[card('Dark:242'),card('Dark:2355')];state.dark[1]=[card('Dark:473')];globalThis.w={kind:'battle',side:'Light',site:1};");
 assert.deepEqual(Array.from(h.run("reactOptions('Dark',w).map(o=>o.card.id)")),['Dark:242']);
 h.run("state.dark[1]=[card('Dark:2498')];");assert.deepEqual(Array.from(h.run("reactOptions('Dark',w).map(o=>o.card.id)")),['Dark:242']);
});

test('Ewok Sentry moves free only to a battle with a unique Ewok and Wallen can deploy free to his own just-initiated battle',()=>{
 const h=harness();h.run("endorSites(['Light:852','Dark:861']);state.phase=3;state.activeSide='Dark';state.light[0]=[card('Light:902')];state.light[1]=[card('Light:2808')];globalThis.w={kind:'battle',side:'Dark',site:1};");
 assert.ok(h.run("reactOptions('Light',w).some(o=>o.card.id==='Light:902'&&o.cost===0)"));
 h.run("state.light[1]=[card('Light:904')];");assert.equal(h.run("reactOptions('Light',w).some(o=>o.card.id==='Light:902')"),false);
 h.run("state.botHand=[card('Dark:2240')];state.botForce=[];w={kind:'battle',side:'Dark',site:1};globalThis.offers=endorResponses.flatMap(p=>p('Dark',w));");assert.ok(h.run("offers.some(o=>o.card.id==='Dark:2240'&&o.cost===0)"));
});
