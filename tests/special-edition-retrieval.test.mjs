import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './support/special-edition-harness.mjs';
function fixture(){const h=harness();h.run("state.locations=[card('Light:2447')];state.light=[[]];state.dark=[[]];state.tableEffects=[{card:card('Dark:2196'),target:'Dark'}];state.lost=pile('Light',3);state.force=pile('Light',7);state.used=[];globalThis.done=false;globalThis.retrieved=null;");return h;}
test('Secret Plans requires the full requested amount before retrieving, even with fewer cards in Lost',()=>{
 const h=fixture();h.run("PremiereGame.retrieveForce(state,'Light',5,cards=>{done=true;retrieved=cards;});");
 assert.equal(h.run('done'),false);assert.equal(h.run('state.lost.length'),3);assert.equal(h.run('state.used.length'),0);
 h.run('seFlushRetrieval();');assert.equal(h.run("state.pendingCardView.choices.find(c=>c.args[0]==='pay').label.includes('5 Force')"),true);
 h.run("state.pendingCardView.choose(state.pendingCardView.choices.find(c=>c.args[0]==='pay'));");
 assert.equal(h.run('done'),true);assert.equal(h.run('retrieved.length'),3);assert.equal(h.run('state.force.length'),2);assert.equal(h.run('state.used.length'),8);
});
test('declining Secret Plans leaves Lost Pile and Force Pile unchanged and resumes with no retrieved cards',()=>{
 const h=fixture();h.run("globalThis.before=state.lost.slice();PremiereGame.retrieveForce(state,'Light',2,c=>{done=true;retrieved=c;});seFlushRetrieval();state.pendingCardView.choose(state.pendingCardView.choices.find(c=>c.args[0]==='cancel'));");
 assert.equal(h.run('done'),true);assert.equal(h.run('retrieved.length'),0);assert.equal(h.run('state.force.length'),7);assert.equal(h.run('state.lost.every((c,i)=>c===before[i])'),true);
});
test('a specific-card retrieval preserves its target and resumes only after paying Secret Plans',()=>{
 const h=fixture();h.run("globalThis.target=state.lost[1];PremiereGame.retrieveCard(state,'Light',1,c=>{done=true;retrieved=c;});seFlushRetrieval();state.pendingCardView.choose(state.pendingCardView.choices.find(c=>c.args[0]==='pay'));");
 assert.equal(h.run('retrieved===target'),true);assert.equal(h.run('state.used.at(-1)===target'),true);assert.equal(h.run('state.lost.includes(target)'),false);
});
test('Come Here You Big Coward cancels retrieval until the opponent occupies two battlegrounds',()=>{
 const h=fixture();h.run("state.tableEffects=[{card:card('Dark:6178'),target:'Dark'}];PremiereGame.retrieveForce(state,'Light',2,c=>{done=true;retrieved=c;});");assert.equal(h.run('done'),true);assert.equal(h.run('retrieved.length'),0);assert.equal(h.run('state.lost.length'),3);
});
test('formats before Special Edition preserve synchronous retrieval and do not load its rules',()=>{
 const h=fixture();h.run("state.game.playFormat='premiere';globalThis.result=PremiereGame.retrieveForce(state,'Light',2,c=>{done=true;retrieved=c;});");assert.equal(h.run('done'),true);assert.equal(h.run('result.length'),2);assert.equal(h.run('state.hothDeferred?.length??0'),0);
});
test('Secret Plans suspends a nested response without letting its parent resolve first',()=>{
 const h=fixture();h.run("globalThis.parent={kind:'drain',side:'Dark',site:0};PremiereGame.openResponse(state.game,parent);PremiereGame.retrieveForce(state,'Light',2,c=>{done=true;retrieved=c;});seFlushRetrieval();");
 assert.equal(h.run('!!state.pendingCardView'),true);assert.equal(h.run('done'),false);assert.equal(h.run('PremiereGame.responseWindow(state.game).kind'),'drain');
 h.run("state.pendingCardView.choose(state.pendingCardView.choices.find(c=>c.args[0]==='pay'));");assert.equal(h.run('done'),true);assert.equal(h.run('PremiereGame.responseWindow(state.game).kind'),'drain');
});

test('Nar Shaddaa Wind Chimes does not count matching characters at Dagobah under MWHL',()=>{
 const h=harness();h.run("state.locations=[card(catalog.find(c=>c.side==='Light'&&isSite(c)&&sitePlanet(c)==='dagobah').id),card('Light:2447')];state.light=[[card('Light:2052'),card('Light:2052')],[card('Light:2052')]];state.dark=[[],[]];seState().objectives.Light={card:card('Light:5740'),flipped:false};state.hand=[card('Light:1753')];state.phase=2;state.activeSide='Light';state.deck=[card('Light:1593')];state.lost=pile('Light',5);state.used=[];globalThis.offer=ccInterruptOptions('Light').find(o=>o.mode==='cc:jp:nonuniqueRetrieve');globalThis.done=false;offer.jpResolve(null,()=>{done=true;});");assert.equal(h.run('done'),true);assert.equal(h.run('state.lost.length'),5);assert.equal(h.run('state.used.length'),1);
});
