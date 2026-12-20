import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './support/endor-harness.mjs';

test('An open speeder bike counts its present pilot and passenger ability once while retaining raw craft pilot statistics',()=>{
 const h=harness();h.run("endorSites(['Light:852']);globalThis.bike=card('Light:2328'),pilot=card('Light:1593'),passenger=card('Light:848');bike.occupants=[{role:'pilot',card:pilot},{role:'passenger',card:passenger}];state.light[0]=[bike];state.dark[0]=[card('Dark:242')];state.hand=[];state.botHand=[];state.phase=3;state.activeSide='Dark';initiateBattleFor('Dark',0);");
 assert.equal(h.run('craftStats(bike,0).ability'),4);
 assert.equal(h.run('battleTotals(0).lightAbility'),5);
});

test('An enclosed Tempest 1 keeps both permanent and character pilot ability, with no passenger contribution',()=>{
 const h=harness();h.run("endorSites(['Light:852']);globalThis.vehicle=card('Dark:2495'),pilot=card('Dark:242');vehicle.occupants=[{role:'pilot',card:pilot},{role:'passenger',card:card('Dark:2355')}];state.dark[0]=[vehicle];state.light[0]=[card('Light:848')];state.hand=[];state.botHand=[];state.phase=3;state.activeSide='Light';initiateBattleFor('Light',0);");
 assert.equal(h.run('battleTotals(0).darkAbility'),h.run('craftStats(vehicle,0).ability'));
 assert.equal(h.run('battleTotals(0).darkAbility'),h.run('(permanentPilotAbility(vehicle)??0)+pilot.ability'));
});
