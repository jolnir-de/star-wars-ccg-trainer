import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './support/endor-harness.mjs';
test('Rabin may substitute only for another character selected by a creature where Rabin is present',()=>{
 const h=harness();h.run("endorSites(['Light:852','Dark:861']);state.light[0]=[card('Light:2007'),card('Light:848')];globalThis.rabin=state.light[0][0];globalThis.w={kind:'dagobahCreatureSelected',side:'Dark',site:0,target:state.light[0][1]};globalThis.offer=endorResponses.flatMap(p=>p('Light',w)).find(o=>o.mode==='cc:se:endorRabinReplace');");assert.ok(h.run('offer'));h.run("offer.resolve('Light');");assert.equal(h.run('w.target===rabin'),true);
 h.run('w.target=rabin;');assert.equal(h.run("endorResponses.flatMap(p=>p('Light',w)).some(o=>o.mode==='cc:se:endorRabinReplace')"),false);
 h.run('state.light[1].push(state.light[0].shift());w.target=state.light[0][0];');assert.equal(h.run("endorResponses.flatMap(p=>p('Light',w)).some(o=>o.mode==='cc:se:endorRabinReplace')"),false);
});
test('Rabin gains two power only while participating in a creature attack and may voluntarily decline his extra destiny',()=>{
 const h=harness();h.run("endorSites(['Light:852']);state.light[0]=[card('Light:2007')];globalThis.rabin=state.light[0][0];globalThis.base=creaturePower(rabin,'Light',0);globalThis.creature=card(catalog.find(c=>c.type==='Creature'&&c.set==='3').id);state.dark[0]=[creature];state.creatureAttack={entry:seEntry(creature),creature,fighterSide:'Light',fighters:[rabin],prey:seEntry(rabin),attacking:true};");assert.equal(h.run("creaturePower(rabin,'Light',0)-base"),2);
 h.run("globalThis.resolved=false;endorRabinBase.resolve=()=>{resolved=true;};hothResolveCreaturePower(false);");assert.equal(h.run('resolved'),false);assert.equal(h.run('state.pendingCardView.choices.length'),2);h.run("state.pendingCardView.choose(state.pendingCardView.choices.find(c=>c.args[0]==='skip'));");assert.equal(h.run('resolved'),true);assert.equal(h.run('state.creatureAttack.endorRabinPower??0'),0);
});
test('Rabins extra attack destiny adds to the attack total and uses a real Reserve draw',()=>{
 const h=harness();h.run("endorSites(['Light:852']);state.light[0]=[card('Light:2007')];globalThis.rabin=state.light[0][0];globalThis.creature=card(catalog.find(c=>c.type==='Creature'&&c.set==='3').id);state.dark[0]=[creature];state.creatureAttack={entry:seEntry(creature),creature,fighterSide:'Light',fighters:[rabin],prey:seEntry(rabin),attacking:true};state.deck=[card('Light:904')];state.deck[0].destiny=6;state.used=[];endorRabinBase.resolve=()=>{};hothResolveCreaturePower(false);state.pendingCardView.choose(state.pendingCardView.choices.find(c=>c.args[0]==='draw'));");assert.equal(h.run('state.creatureAttack.endorRabinPower'),6);assert.equal(h.run('state.deck.length'),0);assert.equal(h.run('state.used.length'),1);
});
