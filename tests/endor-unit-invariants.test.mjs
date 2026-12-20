import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './support/endor-harness.mjs';
test('Renz uses physically present stormtroopers for power and immunity, including a blank troopers printed traits',()=>{
 const h=harness();h.run("endorSites(['Light:852']);state.dark[0]=[card('Dark:1533')];globalThis.renz=state.dark[0][0];globalThis.base=cardPowerModifier(renz,'Dark',0);state.dark[0].push(card('Dark:242'));state.dark[0][1].gameTextCancelled=true;");assert.equal(h.run("cardPowerModifier(renz,'Dark',0)-base"),2);assert.equal(h.run("battleImmunity('Dark',renz,0,[])"),1);
 h.run("globalThis.carrier=card('Dark:2495');carrier.occupants=[{role:'passenger',card:state.dark[0].pop()}];state.dark[0].push(carrier);");assert.equal(h.run("cardPowerModifier(renz,'Dark',0)-base"),0);assert.equal(h.run("battleImmunity('Dark',renz,0,[])"),0);
});
test('Enumerating Endor Reserve actions leaves piles, Force, random sequence and temporary deployment context unchanged',()=>{
 const h=harness();h.run("endorSites(['Light:852']);state.light[0]=[card('Light:407'),card('Light:396'),card('Light:375'),card('Light:2835')];state.deck=[card('Light:904'),card('Light:1610'),card('Light:2835'),card('Light:863')];state.hand=[];state.force=pile('Light',20);state.activeSide='Light';state.phase=2;endorProviders.flatMap(p=>p('Light'));globalThis.before=JSON.stringify(state);globalThis.offers=endorProviders.flatMap(p=>p('Light'));");assert.ok(h.run('offers.length'));assert.equal(h.run('JSON.stringify(state)===before'),true);
});
test('New Endor weapon responses remain inactive in historical SE games',()=>{
 const h=harness();h.run("endorSites(['Light:852']);state.light[0]=[card('Light:2232')];state.endorWeaponAction={host:state.light[0][0],weapon:card('Light:515')};state.game.cardRulesVersion=36;state.game.playFormat=SpecialEditionRules.FORMAT;globalThis.w={kind:'destiny',purpose:'weapon',side:'Light',draw:{value:3}};");assert.equal(h.run("seResponses.flatMap(p=>p('Light',w)).some(o=>o.mode==='cc:se:endorJunkinDraw')"),false);
});
