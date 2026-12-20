import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './support/endor-harness.mjs';

test('Special deployment from hand preserves unique instances and the original hand position',()=>{
 const h=harness();h.run("endorSites(['Light:852']);state.light[0]=[card('Light:848')];globalThis.source=card('Light:1217'),target=card('Light:543'),other=card('Light:904');state.hand=[other,target];globalThis.before=JSON.stringify(state),offers=jpDeployOptions('Light',source,'hand',c=>c===target,{site:0,free:true});");
 assert.ok(h.run('offers.length'));
 assert.equal(h.run('JSON.stringify(state)===before'),true);
 assert.equal(h.run("offers[0].resolve('Light')"),true);
 assert.equal(h.run('state.hand.filter(c=>c===target).length'),0);
 assert.equal(h.run('seUnits().filter(e=>e.card===target).length'),1);
 assert.equal(h.run('state.hand[0]===other'),true);
});
test('A deferred Reserve shuffle preserves remaining order until the deployment sequence finishes',()=>{
 const h=harness();h.run("endorSites(['Light:852']);state.light[0]=[card('Light:848')];globalThis.source=card('Light:2022'),target=card('Light:543');state.deck=[...pile('Light',12),target];globalThis.order=state.deck.slice(0,-1).map(c=>c.instanceId).join(','),offer=jpDeployOptions('Light',source,'deck',c=>c===target,{site:0,free:true,shuffle:false})[0];");
 assert.ok(h.run('offer'));assert.equal(h.run("offer.resolve('Light')"),true);
 assert.equal(h.run("state.deck.map(c=>c.instanceId).join(',')===order"),true);
});
