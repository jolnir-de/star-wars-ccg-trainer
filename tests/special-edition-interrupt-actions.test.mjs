import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './support/special-edition-harness.mjs';
test('Starting Interrupt deploys selected named Effects and returns itself to Reserve without using a hand card',()=>{
 const h=harness();h.run("state.locations=[null,card('Light:2447')];state.light=[[],[]];state.dark=[[],[]];globalThis.source=card('Light:760');state.lost=[source];state.deck=[card('Light:2185'),card('Light:745')];state.tableEffects=[];seStartingEffects('Light',source,()=>{globalThis.done=true;});");
 assert.equal(h.run('seStartingInterrupt(source,"Light")'),true);
 h.run('state.pendingCardView.choose(state.pendingCardView.choices.find(c=>c.card));state.pendingCardView.choose(state.pendingCardView.choices.find(c=>c.card));');
 assert.equal(h.run('done'),true);assert.equal(h.run('state.tableEffects.length'),2);assert.equal(h.run('state.deck.includes(source)'),true);assert.equal(h.run('state.lost.includes(source)'),false);
});
test('Trooper Sabacc uses leaders as wild cards and permits weapons as wild cards only for a trooper participant',()=>{
 const h=harness();h.run("state.locations=[card('Light:2447')];state.light=[[card('Light:2052')]];state.dark=[[]];state.cloudCitySabacc={jpVariant:'trooper',players:{Light:state.light[0][0],Dark:null}};globalThis.weapon=card('Light:739');");
 assert.equal(h.run('jpSabaccWild(weapon)'),true);assert.equal(h.run('jpSabaccClone(card("Light:2447"))'),true);
 h.run('state.cloudCitySabacc.players.Light=null;');assert.equal(h.run('jpSabaccWild(weapon)'),false);
 assert.equal(h.run('jpSabaccWild(card(catalog.find(c=>c.side==="Light"&&seName(c,"General Dodonna")).id))'),true);
});
test('Harvest retrieves the selected cards together and Secret Plans charges their total before moving either card',()=>{
 const h=harness();h.run("state.tableEffects=[{card:card('Dark:2196'),target:'Dark'}];state.lost=pile('Light',4);state.force=pile('Light',4);state.used=[];globalThis.selected=state.lost.slice(0,2);globalThis.done=false;seHarvestRetrieve('Light',card('Light:1111'),2,()=>{done=true;});state.pendingCardView.choose(state.pendingCardView.choices.find(c=>c.card===selected[0]));state.pendingCardView.choose(state.pendingCardView.choices.find(c=>c.card===selected[1]));");
 assert.equal(h.run('done'),false);assert.equal(h.run('state.lost.length'),4);
 h.run("seFlushRetrieval();state.pendingCardView.choose(state.pendingCardView.choices.find(c=>c.args[0]==='pay'));");
 assert.equal(h.run('done'),true);assert.equal(h.run('state.force.length'),2);assert.equal(h.run('state.used.includes(selected[0])&&state.used.includes(selected[1])'),true);
});
test('Star Destroyer trigger offers the optional Used Pile placement only after the Interrupt reaches Used',()=>{
 const h=harness();h.run("state.hand=[card('Light:2342')];globalThis.source=state.hand[0];globalThis.ship=card(catalog.find(c=>c.side==='Dark'&&seStarDestroyer(c)).id);globalThis.offer=ccInterruptOptions('Light',{kind:'deployment',side:'Dark',targets:[ship]}).find(o=>o.mode==='cc:jp:se:starDestroyer');");
 assert.ok(h.run('!!offer'));h.run("offer.jpResolve(null,()=>{});state.hand=[];state.used=[];state.deck=[];finishPileInterrupt({side:'Light',card:source,rule:{pile:'Used'}});");
 assert.equal(h.run('state.used.includes(source)'),true);h.run("state.pendingCardView.choose(state.pendingCardView.choices.find(c=>c.args[0]==='yes'));");assert.equal(h.run('state.deck.at(-1)===source'),true);assert.equal(h.run('state.used.length'),0);
});
