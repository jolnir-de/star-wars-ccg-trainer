import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './support/endor-harness.mjs';
function fixture(){const h=harness();h.run("state.locations=[card(catalog.find(c=>c.side==='Light'&&isSite(c)&&sitePlanet(c)==='dagobah').id)];state.locationOrder=[0];state.light=[[]];state.dark=[[]];state.tableEffects=[];state.locationEffects={};state.activeSide='Light';state.phase=2;seState().objectives.Light={card:card('Light:5740'),flipped:false};globalThis.daughter=card('Light:644');globalThis.luke=card('Light:1593');");return h;}
test('Daughter is an optional Objective target and the persistent Leia definition survives her departure',()=>{
 const h=fixture();h.run('state.light[0].push(daughter,luke);');
 assert.equal(h.run("seTrainingPersona('Light')"),'Luke');
 assert.equal(h.run('seTrainingTarget(daughter)'),false);
 h.run("enProviders.flatMap(p=>p('Light')).find(o=>o.mode==='cc:en:trainingLeia').resolve('Light');");
 assert.equal(h.run("seTrainingPersona('Light')"),'Leia');
 assert.equal(h.run('seTrainingTarget(daughter)'),true);assert.equal(h.run('seTrainingTarget(luke)'),false);
 h.run("state.light[0]=[];globalThis.otherLeia=card(catalog.find(c=>c.type==='Character'&&ccPersona(c,'Leia')&&c.id!=='Light:644').id);state.light[0].push(otherLeia);");
 assert.equal(h.run('seTrainingTarget(otherLeia)'),true);
 assert.equal(h.run("JSON.parse(JSON.stringify(seObjective('Light'))).enTrainingPersona"),'Leia');
});
test('The Objective can deploy Daughter from Reserve instead of Luke and then remains a Leia Objective',()=>{
 const h=fixture();h.run('state.deck.push(daughter);');
 assert.ok(h.run("enProviders.flatMap(p=>p('Light')).some(o=>o.card===daughter)"));
 h.run("globalThis.offer=enProviders.flatMap(p=>p('Light')).find(o=>o.card===daughter);offer.resolve('Light');");
 assert.equal(h.run("seObjective('Light').enTrainingPersona"),'Leia');
 assert.ok(h.run("seAll('Light').some(e=>e.card===daughter)"));
});
test('Leia completes Test 5 for MWHL, flips it, retrieves ten, and retains separately stored tests',()=>{
 const h=fixture();h.run("state.light[0].push(daughter);enChooseTrainingLeia('Light');globalThis.testCard=card(catalog.find(c=>c.side==='Light'&&DagobahRules.testNumber(c)===5).id);globalThis.effect={card:testCard,apprentice:daughter,mentor:card(catalog.find(c=>c.side==='Light'&&c.type==='Character'&&ccPersona(c,'Yoda')).id),site:0};state.tableEffects=[effect];state.deck=pile('Light',20);state.lost=pile('Light',15);state.used=[];dagoCompleteJedi(effect);globalThis.choice=state.pendingCardView.choices[0];for(const p of seContinuousProviders)p();state.pendingCardView.choose(choice);");
 assert.equal(h.run("seObjective('Light').flipped"),true);
 assert.equal(h.run('state.used.length'),10);
 assert.equal(h.run('daughter.attachments.includes(testCard)'),false);
 assert.equal(h.run('dagoTests(daughter).includes(testCard)'),true);
 h.run('state.light[0]=[];for(const p of seContinuousProviders)p();');
 assert.equal(h.run('state.tableEffects.some(e=>e.card===testCard)'),true);
 assert.equal(h.run('seCompletedTests(daughter).length'),0);
});
test('Flipped training Objective returns Leia for three Force and reacts to Leia being removed from the game',()=>{
 const h=fixture();h.run("state.light[0].push(daughter,luke);enChooseTrainingLeia('Light');seObjective('Light').flipped=true;state.phase=4;");
 assert.ok(h.run("seProviders.flatMap(p=>p('Light')).some(o=>o.mode==='cc:se:returnCharacter'&&o.args.includes(daughter.instanceId)&&o.cost===3)"));
 assert.equal(h.run("seProviders.flatMap(p=>p('Light')).some(o=>o.mode==='cc:se:returnCharacter'&&o.args.includes(luke.instanceId))"),false);
 h.run('state.outOfPlay=[luke];for(const p of seContinuousProviders)p();');
 assert.equal(h.run("!!seObjective('Light').outOfPlay"),false);
 h.run('state.outOfPlay.push(daughter);state.light[0]=[];for(const p of seContinuousProviders)p();');
 assert.equal(h.run("seObjective('Light').outOfPlay"),true);
});
test('Older saved formats keep the original Luke Objective even when the new module is loaded',()=>{
 const h=fixture();h.run("seObjective('Light').enTrainingPersona='Leia';state.game.playFormat=SpecialEditionRules.FORMAT;");
 assert.equal(h.run("seTrainingPersona('Light')"),'Luke');
 assert.equal(h.run('seTrainingTarget(luke)'),true);assert.equal(h.run('seTrainingTarget(daughter)'),false);
});
