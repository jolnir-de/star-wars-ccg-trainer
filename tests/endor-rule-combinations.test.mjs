import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './support/endor-harness.mjs';

test('A280 alone checks characters and ability anywhere at the location, including enclosed crew',()=>{
 const h=harness();h.run("endorSites(['Light:852','Dark:861']);state.light[0]=[card('Light:543'),card('Light:404')];state.light[0][1].occupants=[{role:'pilot',card:card('Light:1025')}];state.dark[1]=[card('Dark:242')];globalThis.w=card('Light:42');");assert.equal(h.run('weaponShot(w,state.light[0][0],state.dark[1][0],1).bonus'),0);
 h.run('state.light[0][1].occupants=[];');assert.equal(h.run('weaponShot(w,state.light[0][0],state.dark[1][0],1).bonus'),2);
});

test('Kensarics other scout may be aboard an enclosed vehicle while Kensaric himself must be present',()=>{
 const h=harness();h.run("endorSites(['Light:852']);state.light[0]=[card('Light:544'),card('Light:404')];state.light[0][1].occupants=[{role:'pilot',card:card('Light:848')}];globalThis.withK=crewDeployCost(card('Dark:2355'),'Dark',state.locations[0]);state.light[0][0].gameTextCancelled=true;");assert.equal(h.run("withK-crewDeployCost(card('Dark:2355'),'Dark',state.locations[0])"),2);
});

test('Imperials and Ewoks in orbit do not satisfy on-Endor drain conditions',()=>{
 const h=harness();h.run("endorSites(['Light:843','Light:852']);state.dark[0]=[card('Dark:176')];globalThis.before=V3DrainTrace.snapshot(forceDrainEffects('Dark',0),0).total;state.dark[0][0].occupants=[{role:'passenger',card:card('Dark:2355')}];");assert.equal(h.run("V3DrainTrace.snapshot(forceDrainEffects('Dark',0),0).total"),h.run('before'));
 h.run("endorSites(['Dark:842','Light:852']);state.light[0]=[card('Light:2904')];globalThis.before=V3DrainTrace.snapshot(forceDrainEffects('Light',0),0).total;state.light[0][0].occupants=[{role:'passenger',card:card('Light:904')}];");assert.equal(h.run("V3DrainTrace.snapshot(forceDrainEffects('Light',0),0).total"),h.run('before'));
});
