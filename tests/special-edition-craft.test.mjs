import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './support/special-edition-harness.mjs';
test('The Hound’s Tooth permanent Bossk supplies ability 2, power +2 and one additional battle destiny',()=>{
 const h=harness();h.run("state.locations=[card('Dark:225')];state.light=[[]];state.dark=[[card('Dark:310')]];");
 assert.equal(h.run('permanentPilotAbility(state.dark[0][0])'),2);
 assert.equal(h.run('craftStats(state.dark[0][0],0).power'),7);
 assert.equal(h.run("battleDestinyDrawCount('Dark',0,2,'Dark')"),1);
});
test('Death Star Assault Squadron has its three permanent pilots, power 12 and prevents duplicate Vader',()=>{
 const h=harness();h.run("state.locations=[card('Dark:2429')];state.light=[[]];state.dark=[[card('Dark:656')]];");
 assert.equal(h.run('permanentPilotAbility(state.dark[0][0])'),10);
 assert.equal(h.run('craftStats(state.dark[0][0],0).power'),12);
 assert.equal(h.run("withinDeploymentLimit(card('Dark:634'),'Dark')"),false);
});
test('X-wing Assault Squadron replaces exactly three X-wings and retains its printed navigation',()=>{
 const h=harness();h.run("state.locations=[card('Light:2849')];state.light=[[card('Light:2838'),card('Light:2838'),card('Light:2838'),card('Light:2907')]];state.dark=[[]];state.hand=[card('Light:2839')];PremiereGame.setPhase(state,2);");
 assert.equal(h.run("formationActions('Light').filter(a=>a.card.id==='Light:2839').length"),1);
 assert.equal(h.run("formationActions('Light').find(a=>a.card.id==='Light:2839').members.every(c=>/X-wing/i.test(c.subType))"),true);
 assert.equal(h.run("craftStats(state.hand[0],0,true).navComputer"),true);
 assert.equal(h.run('permanentPilotAbility(state.hand[0])'),3);
});
test('Printed capital freighters deploy like starfighters while keeping their capital type and actual crew capacity',()=>{
 const h=harness();h.run("state.locations=[card('Light:676')];state.light=[[]];state.dark=[[]];globalThis.ship=card('Light:1663');globalThis.p=card('Light:2052');");
 assert.ok(h.run("craftDeployCost(ship,state.locations[0],'Light')")>=0);
 assert.equal(h.run('PremiereUnits.capital(ship)'),true);
 assert.equal(h.run("PremiereUnits.accepts(ship,p,'passenger')"),true);
 h.run("ship.occupants=Array.from({length:6},()=>({card:card('Light:2052'),role:'passenger'}));");
 assert.equal(h.run("PremiereUnits.accepts(ship,p,'passenger')"),false);
});
test('Ronto has ability ¼, carries two riders, and moves free with a Jawa rider',()=>{
 const h=harness();h.run("state.locations=[card('Light:2457')];state.light=[[]];state.dark=[[]];globalThis.ronto=card('Light:2132');ronto.occupants=[{card:card('Light:1373'),role:'passenger'}];");
 assert.equal(h.run('cardAbility(ronto)'),.25);
 assert.equal(h.run('PremiereUnits.landspeedCost(ronto)'),0);
 assert.equal(h.run("PremiereUnits.accepts(ronto,card('Light:2052'),'passenger')"),true);
 h.run("ronto.occupants.push({card:card('Light:2052'),role:'passenger'})");
 assert.equal(h.run("PremiereUnits.accepts(ronto,card('Light:2052'),'passenger')"),false);
});
test('Gold 3 deploys and fires Proton Torpedoes for free with its actual host source',()=>{
 const h=harness();h.run("globalThis.host=card('Light:1048');globalThis.weapon=card('Light:1962');globalThis.target=card('Dark:2712');");
 assert.equal(h.run('weaponDeployCost(weapon,host)'),0);
 assert.equal(h.run('weaponShot(weapon,host,target,6).cost'),0);
});
