import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './support/endor-harness.mjs';
function prepare(h){h.run("endorSites(['Light:852']);state.light[0]=[card('Light:644'),card('Light:1025'),card('Light:396')];globalThis.leia=state.light[0][0];globalThis.effect=card('Light:573');state.tableEffects=[{card:effect,host:leia,target:'Light'}];battleSession={site:0,participants:{Light:state.light[0].slice(),Dark:[]}};state.deck=[card('Light:904'),card('Light:904')];state.deck.forEach(c=>c.destiny=6);state.used=[];globalThis.drawn=[];");}
test('Count Me In substitutes Leias ability for one weapon draw without moving a card, once per battle',()=>{
 const h=harness();prepare(h);h.run("drawDestinySeries('Light','weapon',2,3,ds=>{drawn=ds;});");assert.ok(h.run('state.pendingCardView'));assert.equal(h.run('state.deck.length'),2);h.run("state.pendingCardView.choose(state.pendingCardView.choices.find(o=>o.args[0]==='ability'));");assert.deepEqual(Array.from(h.run('drawn.map(d=>d.value)')),[5,9]);assert.equal(h.run('drawn[0].substituted'),true);assert.equal(h.run('state.deck.length'),1);assert.equal(h.run('state.used.length'),1);assert.equal(h.run("seUsed(effect,'endorCountMeIn','battle')"),true);
});
test('Count Me In may be declined without spending its once-per-battle use and can substitute the next battle draw',()=>{
 const h=harness();prepare(h);h.run("drawDestinySeries('Light','battle',1,0,ds=>{drawn=ds;});");assert.ok(h.run('state.pendingCardView'));h.run("state.pendingCardView.choose(state.pendingCardView.choices.find(o=>o.args[0]==='draw'));");assert.equal(h.run('drawn[0].value'),6);assert.equal(h.run("seUsed(effect,'endorCountMeIn','battle')"),false);h.run("drawDestinySeries('Light','battle',1,0,ds=>{drawn=ds;});state.pendingCardView.choose(state.pendingCardView.choices.find(o=>o.args[0]==='ability'));");assert.equal(h.run('drawn[0].value'),5);assert.equal(h.run('state.deck.length'),1);
});
test('An excluded Han or a removed Count Me In cannot grant the substitution',()=>{
 for(const remove of [false,true]){const h=harness();prepare(h);h.set('remove',remove);h.run("if(remove)state.tableEffects=[];else battleSession.excludedUnits=new Set([state.light[0][1]]);drawDestinySeries('Light','weapon',1,0,ds=>{drawn=ds;});");assert.equal(h.run('!!state.pendingCardView'),false);assert.equal(h.run('drawn[0].value'),6);}
});
