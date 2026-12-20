import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './support/endor-harness.mjs';

test('A lost Speeder Bike offers each character an optional jump and loses only those left aboard',()=>{
 const h=harness();h.run("endorSites(['Light:852']);state.dark[0]=[card('Dark:2327')];globalThis.bike=state.dark[0][0];bike.occupants=[{role:'pilot',card:card('Dark:242')},{role:'passenger',card:card('Dark:535')}];globalThis.pilot=bike.occupants[0].card;globalThis.passenger=bike.occupants[1].card;loseTableCard('Dark',0,bike);globalThis.w=state.ruleResponses.find(w=>w.ship===bike);globalThis.offer=w&&endorResponses.flatMap(p=>p('Dark',w)).find(o=>o.target===pilot);");
 assert.ok(h.run('offer'));h.run("offer.resolve('Dark');finishQueuedRuleResponse(w);");assert.ok(h.run('state.dark[0].includes(pilot)'));assert.ok(h.run('state.botLost.includes(bike)&&state.botLost.includes(passenger)'));assert.equal(h.run('state.botLost.includes(pilot)'),false);
});
test('Passing all jump options loses the complete bike and crew; simultaneous site destruction has no surviving jump',()=>{
 const h=harness();h.run("endorSites(['Light:852']);state.dark[0]=[card('Dark:2327')];globalThis.bike=state.dark[0][0];bike.occupants=[{role:'pilot',card:card('Dark:242')}];loseTableCard('Dark',0,bike);globalThis.w=state.ruleResponses.find(w=>w.ship===bike);");assert.ok(h.run('w'));h.run('finishQueuedRuleResponse(w);');assert.equal(h.run('state.botLost.length'),2);
 h.run("state.dark[0]=[card('Dark:2327')];bike=state.dark[0][0];bike.occupants=[{role:'pilot',card:card('Dark:242')}];loseTableCard('Dark',0,bike,false,false,true,true);");assert.equal(h.run('state.botLost.length'),4);
});
test('Threepio just lost from table during battle may move from Lost to Used',()=>{
 const h=harness();h.run("endorSites(['Light:852']);globalThis.threepio=card('Light:2582');state.lost=[threepio];globalThis.w={kind:'characterLost',side:'Light',fallen:threepio,site:0,duringBattle:true};globalThis.offer=endorResponses.flatMap(p=>p('Light',w)).find(o=>o.mode==='cc:se:endorThreepioUsed');");assert.ok(h.run('offer'));h.run("offer.resolve('Light');");assert.equal(h.run('state.lost.length'),0);assert.ok(h.run('state.used.includes(threepio)'));
});
test('Delevar with an FX droid may put one own just-forfeited character into Used, once per turn',()=>{
 const h=harness();h.run("endorSites(['Light:852']);state.light[0]=[card('Light:537'),card(catalog.find(c=>/^fx-/i.test(seTitle(c))).id)];globalThis.fallen=card('Light:848');state.lost=[fallen];globalThis.w={kind:'characterLost',side:'Light',fallen,site:0,forfeited:true};globalThis.offer=endorResponses.flatMap(p=>p('Light',w)).find(o=>o.mode==='cc:se:endorDelevarUsed');");assert.ok(h.run('offer'));h.run("offer.resolve('Light');");assert.ok(h.run('state.used.includes(fallen)'));
});
test('Actual automated Explosive Charges contribute to the Epic total, including canceled-text charges',()=>{
 const h=harness();h.run("endorSites(['Dark:853']);state.light[0]=[card('Light:915'),card('Light:915')];state.light[0][1].gameTextCancelled=true;");assert.equal(h.run('endorEpicCharges(0)'),2);
});
