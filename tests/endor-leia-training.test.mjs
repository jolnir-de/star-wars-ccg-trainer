import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './support/endor-harness.mjs';
function training(h){h.run("globalThis.dagobah=card(catalog.find(c=>c.side==='Light'&&isSite(c)&&sitePlanet(c)==='dagobah').id);state.locations=[dagobah];state.locationOrder=[0];state.light=[[]];state.dark=[[]];seState().objectives.Light={card:card('Light:5740'),flipped:false};state.activeSide='Light';state.phase=2;state.force=pile('Light',30);state.hand=[];state.deck=[];");}
test('Daughter can be deployed from Reserve by MWHL and permanently changes both faces to Leia',()=>{
 const h=harness();training(h);h.run("state.deck=[card('Light:644')];globalThis.offers=seProviders.flatMap(p=>p('Light')).filter(o=>o.card?.id==='Light:644');");assert.ok(h.run('offers.length'));
 assert.equal(h.run("offers[0].resolve('Light')"),true);assert.equal(h.run("seObjective('Light').endorLeia"),true);assert.ok(h.run("state.light[0].some(c=>c.id==='Light:644')"));
 h.run("state.light[0]=[];seObjective('Light').flipped=true;");assert.equal(h.run("seTrainingPersona('Light')"),'Leia');
});
test('Daughter on the table may rewrite MWHL once and existing Luke tests do not become Leia tests',()=>{
 const h=harness();training(h);h.run("state.light[0]=[card('Light:644'),card('Light:1593')];globalThis.leia=state.light[0][0];globalThis.luke=state.light[0][1];globalThis.oldTest=card(catalog.find(c=>DagobahRules.testNumber(c)===1).id);oldTest.dagobahJediTest=1;state.tableEffects=[{card:oldTest,target:'Light',seCompletedTest:true,apprenticePersona:'Luke',apprenticeId:luke.instanceId}];globalThis.offer=endorProviders.flatMap(p=>p('Light')).find(o=>o.mode==='cc:se:endorLeiaTraining');");assert.ok(h.run('offer'));h.run("offer.resolve('Light');");assert.equal(h.run('dagoTests(leia).includes(oldTest)'),false);assert.equal(h.run('dagoTests(luke).includes(oldTest)'),true);assert.equal(h.run("endorProviders.flatMap(p=>p('Light')).some(o=>o.mode==='cc:se:endorLeiaTraining')"),false);
});
test('Completed Leia Test 5 stays on the table, flips the Objective and suspends while Leia is absent',()=>{
 const h=harness();training(h);h.run("seObjective('Light').endorLeia=true;state.light[0]=[card('Light:644')];globalThis.leia=state.light[0][0];globalThis.testCard=card(catalog.find(c=>DagobahRules.testNumber(c)===5).id);globalThis.effect={card:testCard,apprentice:leia,mentor:card('Light:2865'),site:0};state.tableEffects=[effect];state.deck=pile('Light',20);state.lost=pile('Light',15);dagoCompleteJedi(effect);for(const update of seContinuousProviders)update();");assert.equal(h.run("seObjective('Light').flipped"),true);assert.equal(h.run('leia.attachments.includes(testCard)'),false);assert.equal(h.run('dagoTests(leia).includes(testCard)'),true);
 h.run('state.light[0]=[];for(const update of seContinuousProviders)update();');assert.equal(h.run('state.tableEffects.some(e=>e.card===testCard)'),true);assert.equal(h.run('dagoTests(leia).includes(testCard)'),false);
});
test('MWHL Yoda discount applies only to its Reserve deployment in Endor and preserves the historical rule version',()=>{
 const h=harness();training(h);h.run("globalThis.yoda=card('Light:2865');globalThis.cost=crewDeployCost(yoda,'Light',dagobah);seObjective('Light').outOfPlay=true;globalThis.base=crewDeployCost(yoda,'Light',dagobah);seObjective('Light').outOfPlay=false;");assert.equal(h.run('cost'),h.run('base'));
 h.run("state.deck=[yoda];globalThis.offer=seProviders.flatMap(p=>p('Light')).find(o=>o.card===yoda);");assert.ok(h.run('offer'));assert.equal(h.run('offer.cost'),h.run('base')-2);assert.equal(h.run('state.endorTrainingReserve'),undefined);
 h.run("state.game.cardRulesVersion=36;state.game.playFormat=SpecialEditionRules.FORMAT;");assert.equal(h.run("crewDeployCost(yoda,'Light',dagobah)"),h.run('base')-2);
});
