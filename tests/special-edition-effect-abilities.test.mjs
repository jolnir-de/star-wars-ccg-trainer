import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './support/special-edition-harness.mjs';
test('Meditation adds a battle destiny and three to total weapon destiny only on a later turn at a site',()=>{
 const h=harness();h.run("state.locations=[card('Light:2447')];state.light=[[card('Light:1593')]];state.dark=[[]];globalThis.luke=state.light[0][0];battleSession={site:0,initiator:'Light',participants:{Light:[luke],Dark:[]}};globalThis.before=battleDestinyDrawCount('Light',0,6);globalThis.effect={card:card('Light:1662'),host:luke,target:'Light',meditationTurn:state.game.timing.turn-1};state.tableEffects=[effect];luke.attachments=[effect.card];");
 assert.equal(h.run("battleDestinyDrawCount('Light',0,6)"),h.run('before')+1);assert.equal(h.run("seWeaponTotalRows('Light',{host:luke}).reduce((n,r)=>n+r.value,0)"),3);
 h.run('effect.meditationTurn=state.game.timing.turn;');assert.equal(h.run("battleDestinyDrawCount('Light',0,6)"),h.run('before'));assert.equal(h.run("seWeaponTotalRows('Light',{host:luke}).length"),0);
});
test('Slayn & Korpil retrieves two Force for a real enemy craft hit and respects Secret Plans before retrieval',()=>{
 const h=harness();h.run("state.locations=[card('Light:2849')];state.light=[[card('Light:340')]];state.dark=[[card('Dark:1865')]];state.tableEffects=[{card:card('Light:2280'),target:'Light'},{card:card('Dark:2196'),target:'Dark'}];state.lost=pile('Light',3);state.force=pile('Light',4);state.used=[];globalThis.shot={host:state.light[0][0],target:state.dark[0][0],effect:'hit'};globalThis.done=false;seOnWeaponHit('Light',shot);seHitRetrievals(shot,()=>{done=true;});");
 assert.equal(h.run('done'),false);assert.equal(h.run('state.lost.length'),3);
 h.run("seFlushRetrieval();state.pendingCardView.choose(state.pendingCardView.choices.find(c=>c.args[0]==='pay'));");assert.equal(h.run('done'),true);assert.equal(h.run('state.lost.length'),1);assert.equal(h.run('state.force.length'),2);
});
test('Nick Of Time places the actual hand copy out of play and reduces only attrition during damage',()=>{
 const h=harness();h.run("state.locations=[card('Light:2447')];state.light=[[card('Light:1593')]];state.dark=[[]];state.tableEffects=[{card:card('Light:1775'),target:'Light'}];state.hand=[card('Light:1593')];globalThis.copy=state.hand[0];battleSession={site:0,participants:{Light:state.light[0],Dark:[]},damage:{debt:{Light:{attrition:10,damage:6}}}};globalThis.offer=seProviders.flatMap(p=>p('Light')).find(o=>o.mode==='cc:se:nickOfTime');");
 assert.ok(h.run('!!offer'));h.run("offer.resolve('Light');");assert.equal(h.run('state.hand.length'),0);assert.equal(h.run('state.outOfPlay.includes(copy)'),true);assert.equal(h.run('battleSession.damage.debt.Light.attrition'),10-h.run('copy.forfeit'));assert.equal(h.run('battleSession.damage.debt.Light.damage'),6);
});
test('Bantha Herd reverses at an interior site rather than entering it or becoming lost',()=>{
 const h=harness();h.run("state.locations=[card(catalog.find(c=>c.side==='Light'&&seName(c,'Tatooine: Mos Eisley')).id),card(catalog.find(c=>c.side==='Light'&&seName(c,'Tatooine: Dune Sea')).id),card(catalog.find(c=>c.side==='Light'&&seName(c,'Tatooine: Cantina')).id)];state.locationOrder=[0,1,2];state.light=[[],[],[]];state.dark=[[],[],[]];globalThis.effect={card:card('Dark:194'),site:1,direction:1};state.locationEffects={1:[effect]};seMoveHerd(effect);");
 assert.equal(h.run('effect.site'),0);assert.equal(h.run('effect.direction'),-1);assert.equal(h.run('state.locationEffects[0].includes(effect)'),true);
});
test('Mechanical Failure draws from the vehicle owner’s Reserve when reached and is cancelled above two',()=>{
 const h=harness();h.run("state.locations=[card('Light:2447')];state.light=[[]];state.dark=[[card(catalog.find(c=>c.side==='Dark'&&c.type==='Vehicle'&&/^Combat/.test(c.subType??'')).id)]];globalThis.effect={card:card('Light:1661'),target:state.dark[0][0],site:0};state.locationEffects={0:[effect]};state.botDeck=[card(catalog.find(c=>c.side==='Dark'&&c.destiny===4).id)];globalThis.done=false;seTryMechanical(effect,()=>{done=true;});");
 assert.equal(h.run('done'),true);assert.equal(h.run('state.locationEffects[0].includes(effect)'),false);assert.equal(h.run('state.lost.includes(effect.card)'),true);
});
