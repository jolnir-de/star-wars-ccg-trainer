import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './support/endor-harness.mjs';

test('Brooks Carlson has actual landspeed 2 without increasing another scouts independent range',()=>{
 const h=harness();h.run("endorSites(['Light:852','Dark:861','Light:863']);state.phase=4;state.activeSide='Light';state.light[0]=[card('Light:2225'),card('Light:848')];state.force=[card('Light:904')];");
 assert.ok(h.run("travelOptions(state.light[0][0],'Light',0,2).some(o=>o.kind==='Landspeed')"));assert.equal(h.run("travelOptions(state.light[0][1],'Light',0,2).some(o=>o.kind==='Landspeed')"),false);
});

test('Brooks moves selected other scouts simultaneously at landspeed 2 for free, paying only for himself',()=>{
 const h=harness();h.run("endorSites(['Light:852','Dark:861','Light:863']);state.phase=4;state.activeSide='Light';state.light[0]=[card('Light:2225'),card('Light:848'),card('Light:1593')];state.force=[card('Light:904')];globalThis.scout=state.light[0][1];globalThis.offer=endorProviders.flatMap(p=>p('Light')).find(o=>o.mode==='cc:se:endorBrooksMove'&&o.to===2);");assert.ok(h.run('offer'));h.run("offer.resolve('Light');");
 assert.equal(h.run("state.pendingCardView.choices.some(c=>c.card?.id==='Light:1593')"),false);
 h.run("state.pendingCardView.choose(state.pendingCardView.choices.find(c=>c.card===scout));state.pendingCardView.choose(state.pendingCardView.choices.find(c=>c.args[0]==='go'));");
 assert.deepEqual(Array.from(h.run('state.light[2].map(c=>c.id)')).sort(),['Light:2225','Light:848']);assert.deepEqual(Array.from(h.run('state.light[0].map(c=>c.id)')),['Light:1593']);assert.equal(h.run('state.force.length'),0);assert.ok(h.run('state.movedThisTurn.includes(scout)'));
});

test('A scout that has used regular movement cannot join Brooks, and the group can be canceled without costs',()=>{
 const h=harness();h.run("endorSites(['Light:852','Dark:861']);state.phase=4;state.activeSide='Light';state.light[0]=[card('Light:2225'),card('Light:848')];state.force=[card('Light:904')];state.movedThisTurn=[state.light[0][1]];globalThis.offer=endorProviders.flatMap(p=>p('Light')).find(o=>o.mode==='cc:se:endorBrooksMove');");assert.ok(h.run('offer'));h.run("offer.resolve('Light');");assert.equal(h.run('state.pendingCardView.choices.filter(c=>c.card).length'),0);h.run("state.pendingCardView.choose(state.pendingCardView.choices.find(c=>c.args[0]==='cancel'));");assert.equal(h.run('state.force.length'),1);assert.equal(h.run('state.light[0].length'),2);
});
