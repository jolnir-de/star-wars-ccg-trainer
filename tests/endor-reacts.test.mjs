import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './support/endor-harness.mjs';
function board(){const h=harness();h.run("state.locations=['Light:852','Dark:861','Light:2447'].map(card);state.light=[[],[],[]];state.dark=[[],[],[]];state.phase=3;state.activeSide='Light';state.hand=[];state.botHand=[];");return h;}
test('Endor native deploy Reacts preserve forest restrictions and weapon targeting',()=>{
 const h=board();
 assert.equal(h.run("ccNativeReact(card('Light:902'),'Light',1)"),true);
 assert.equal(h.run("ccNativeReact(card('Dark:2231'),'Dark',1)"),true);
 assert.equal(h.run("ccNativeReact(card('Dark:2231'),'Dark',2)"),false);
 assert.equal(h.run("ccNativeReact(card('Dark:2181'),'Dark',1)"),true);
});
test('Tempest Scout movement Reacts have distinct free and additional costs',()=>{
 const h=board();h.run("globalThis.free=card('Dark:2497');free.occupants=[{card:card('Dark:166'),role:'pilot'}];globalThis.paid=card('Dark:2496');state.dark[0].push(free,paid);globalThis.w={kind:'battle',side:'Light',site:1};");
 assert.equal(h.run("reactOptions('Dark',w).find(o=>o.card===free)?.cost"),0);
 assert.equal(h.run("reactOptions('Dark',w).find(o=>o.card===paid)?.cost"),2);
});
test('Beezer blocks enemy Reacts to his site and Arnet blocks both origin and destination',()=>{
 const h=board();h.run("state.light[1].push(card('Light:536'));state.dark[0].push(card('Dark:2496'));globalThis.w={kind:'battle',side:'Light',site:1};");
 assert.equal(h.run("reactOptions('Dark',w).length"),0);
 h.run("state.light[1]=[];state.dark[0].push(card('Dark:1518'));globalThis.bike=card('Light:2328');bike.occupants=[{card:card('Light:848'),role:'pilot'}];state.light[0].push(bike);w.side='Dark';");
 assert.equal(h.run("reactOptions('Light',w).length"),0);
});
test('Reserve deployment creates a real cancelable React and preserves the physical card',()=>{
 const h=board();h.run("state.locations[1]=card('Dark:842');globalThis.ship=card('Dark:2600');state.botDeck=[ship,...pile('Dark',5)];state.botForce=[];globalThis.source=card('Dark:803');globalThis.w=PremiereGame.openResponse(state.game,{kind:'battle',side:'Light',site:1});");
 assert.equal(h.run("enInitiateReserveReact('Dark',source,ship,w,{free:true})"),true);
 assert.equal(h.run('PremiereGame.responseWindow(state.game).kind'),'react');
 assert.equal(h.run('state.botDeck.includes(ship)||state.botHand.includes(ship)'),false);
 h.run("PremiereGame.cancelResponse(state.game,PremiereGame.responseWindow(state.game));settleCancelledResponse(state.game);");
 assert.equal(h.run('state.botLost.filter(c=>c===ship).length'),1);
 assert.equal(h.run('!!state.enReserveReact'),false);
});
test('Reserve React rejects an unaffordable ship without moving it into hand',()=>{
 const h=board();h.run("state.locations[1]=card('Dark:842');globalThis.ship=card('Dark:653');state.botDeck=[ship];state.botForce=[];globalThis.source=card('Dark:803');globalThis.w=PremiereGame.openResponse(state.game,{kind:'battle',side:'Light',site:1});");
 assert.equal(h.run("enInitiateReserveReact('Dark',source,ship,w,{free:false})"),false);
 assert.equal(h.run('state.botDeck[0]===ship&&state.botHand.length===0'),true);
});
test('Wallen deploys for free only into his own newly initiated battleground battle',()=>{
 const h=board();h.run("globalThis.wallen=card('Dark:2240');state.botHand=[wallen];globalThis.w={kind:'battle',side:'Dark',site:1};");
 assert.equal(h.run("enResponses.flatMap(p=>p('Dark',w)).some(o=>o.card===wallen)"),true);
 h.run("w.side='Light';");assert.equal(h.run("enResponses.flatMap(p=>p('Dark',w)).some(o=>o.card===wallen)"),false);
});
