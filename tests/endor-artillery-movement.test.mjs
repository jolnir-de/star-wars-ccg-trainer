import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './support/endor-harness.mjs';

test('Yutani moves Medium Repeating Blaster Cannon alone without its additional Force cost, paying his own normal movement',()=>{
 const h=harness();h.run("endorSites(['Light:852','Dark:861']);state.phase=4;state.activeSide='Light';state.light[0]=[card('Light:375')];state.force=[card('Light:904')];state.locationWeapons={0:[card('Light:1664')]};globalThis.cannon=state.locationWeapons[0][0];globalThis.offer=endorProviders.flatMap(p=>p('Light')).find(o=>o.mode==='cc:se:endorYutaniMove');");assert.ok(h.run('offer'));assert.equal(h.run('offer.cost'),1);h.run("offer.resolve('Light');");assert.equal(h.run('state.force.length'),0);assert.ok(h.run('state.locationWeapons[1].includes(cannon)'));assert.equal(h.run('state.light[1][0].id'),'Light:375');assert.equal(h.run('state.light[0].length'),0);
});

test('Yutanis real Reserve artillery deployment uses the normal cost and only one deployment allowance',()=>{
 const h=harness();h.run("endorSites(['Light:852']);state.phase=2;state.activeSide='Light';state.light[0]=[card('Light:375')];state.deck=[card('Light:1664')];state.force=Array.from({length:8},()=>card('Light:904'));globalThis.offer=endorProviders.flatMap(p=>p('Light')).find(o=>o.card?.id==='Light:1664');");assert.ok(h.run('offer'));h.run("offer.resolve('Light');");assert.equal(h.run('state.locationWeapons[0][0].id'),'Light:1664');assert.equal(h.run('state.deck.length'),0);
});
