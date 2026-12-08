import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './support/special-edition-harness.mjs';
test('S-foils raises power and weapon destiny, stops hyperspeed, and expires at the start of the next own turn',()=>{
 const h=harness();h.run("state.locations=[card('Light:2849')];state.light=[[card('Light:340')]];state.dark=[[]];globalThis.ship=state.light[0][0];globalThis.source=card('Light:2244');globalThis.before=craftStats(ship,0);seStartTimedEffect('Light',source,'sfoils');");
 assert.equal(h.run('craftStats(ship,0).power'),h.run('before.power')+2);
 assert.equal(h.run('craftStats(ship,0).hyperspeed'),0);
 h.run('state.game.timing.turn+=2');
 assert.equal(h.run('craftStats(ship,0).power'),h.run('before.power'));
});
test('Corellian Engineering makes legal Quad Laser Cannons free without allowing an invalid character mount',()=>{
 const h=harness();h.run("state.locations=[card(catalog.find(c=>c.side==='Light'&&seName(c,'Corellia')).id)];state.light=[[]];state.dark=[[]];state.locationEffects={0:[{card:card('Light:531'),site:0,target:'Light'}]};globalThis.quad=card(catalog.find(c=>seName(c,'Quad Laser Cannon')&&c.side==='Light').id);globalThis.ship=card('Light:1663');");
 assert.equal(h.run('weaponDeployCost(quad,ship)'),0);
 assert.equal(h.run("weaponDeployCost(quad,card('Light:2052'))"),null);
});
test('Entrenchment cancels a real drain once per turn by moving an actual non-unique Rebel from hand onto the Effect',()=>{
 const h=harness();h.run("state.locations=[card('Light:2447')];state.light=[[]];state.dark=[[]];globalThis.effect={card:card('Light:875'),target:'Light'};state.tableEffects=[effect];state.hand=[card('Light:2052')];globalThis.rebel=state.hand[0];globalThis.window={kind:'drain',side:'Dark',priority:'Light',site:0};PremiereGame.openResponse(state.game,window);globalThis.w=PremiereGame.responseWindow(state.game);globalThis.offer=seResponses.flatMap(p=>p('Light',w)).find(o=>o.mode==='cc:se:storeDrain');");
 assert.equal(h.run("offer.resolve('Light')"),true);
 assert.equal(h.run('state.hand.length'),0);
 assert.equal(h.run('effect.support[0]===rebel'),true);
 assert.equal(h.run('w.cancelled'),true);
 assert.equal(h.run("seUsed(effect.card,'cancelDrain')"),true);
});
test('Conditional Alter immunity depends on the named support, rather than a substring in the printed text',()=>{
 const h=harness();h.run("globalThis.source=card('Light:2244');state.tableEffects=[{card:source,target:'Light'}];state.locations=[card('Light:2447')];state.light=[[]];state.dark=[[]];");
 assert.equal(h.run('alterTarget(source)'),true);
 h.run("state.light[0].push(card(catalog.find(c=>c.side==='Light'&&seName(c,'Red Leader')).id))");
 assert.equal(h.run('alterTarget(source)'),false);
});
