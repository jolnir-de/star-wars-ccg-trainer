import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './support/endor-harness.mjs';
function prepare(h){h.run("endorSites(['Light:852','Dark:861','Dark:383']);state.dark[0]=[card('Dark:2327')];globalThis.bike=state.dark[0][0];bike.occupants=[{role:'pilot',card:card('Dark:242')}];globalThis.effect=card('Dark:124');globalThis.base=craftStats(bike,0).power,baseForfeit=cardForfeitValueAt(bike,'Dark',0);state.locationEffects={2:[{card:effect,site:2,target:'Dark'}]};");}
test('Aratech improves biker-piloted bikes and its Alter immunity requires occupation of Carida',()=>{
 const h=harness();prepare(h);assert.equal(h.run('craftStats(bike,0).power-base'),1);assert.equal(h.run("cardForfeitValueAt(bike,'Dark',0)-baseForfeit"),1);assert.equal(h.run('alterTarget(effect)'),true);h.run("state.dark[2]=[card('Dark:176')];");assert.equal(h.run('alterTarget(effect)'),false);h.run('bike.occupants=[];');assert.equal(h.run('craftStats(bike,0).powered'),false);
});
test('Aratech follows an opposing character for free as a regular move, preserving crew and recording normal movement hooks',()=>{
 const h=harness();prepare(h);h.run("state.light[1]=[card('Light:848')];state.botForce=[];globalThis.w={kind:'hothMoved',side:'Light',card:state.light[1][0],from:0,site:1,movement:'Landspeed'};globalThis.offer=endorResponses.flatMap(p=>p('Dark',w)).find(o=>o.mode==='cc:se:endorAratechFollow');");assert.ok(h.run('offer'));h.run("offer.resolve('Dark');");assert.equal(h.run('state.dark[1].includes(bike)'),true);assert.equal(h.run('bike.occupants.length'),1);assert.equal(h.run('regularMovementUsed(bike)'),true);assert.equal(h.run('state.botForce.length'),0);
});
test('Aratech permits following through a site but cannot follow out of range or after its own regular move',()=>{
 const h=harness();h.run("endorSites(['Light:852','Dark:861','Light:858','Dark:856','Dark:383']);state.dark[1]=[card('Dark:2327')];globalThis.bike=state.dark[1][0];bike.occupants=[{role:'pilot',card:card('Dark:242')}];state.locationEffects={4:[{card:card('Dark:124'),site:4,target:'Dark'}]};globalThis.w={kind:'hothMoved',side:'Light',card:card('Light:848'),from:0,site:3,movement:'Landspeed'};");assert.ok(h.run("endorResponses.flatMap(p=>p('Dark',w)).some(o=>o.mode==='cc:se:endorAratechFollow')"));h.run('state.movedThisTurn=[bike];');assert.equal(h.run("endorResponses.flatMap(p=>p('Dark',w)).some(o=>o.mode==='cc:se:endorAratechFollow')"),false);
});
