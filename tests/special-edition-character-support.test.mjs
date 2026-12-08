import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './support/special-edition-harness.mjs';
test('Grondorn doubles every Yavin Sentry mode, removes uniqueness and makes deployment free',()=>{
 const h=harness();h.run("state.locations=[card(catalog.find(c=>isSite(c)&&sitePlanet(c)==='yavin 4'&&c.side==='Light').id)];state.light=[[card('Light:1082')]];state.dark=[[]];globalThis.source=card('Light:2860');state.locationEffects={0:[{card:source,site:0,sentryMode:'power'}]};");
 assert.equal(h.run('seSentryEmpowered(source)'),true);assert.equal(h.run('cardUniquenessLimit(source)'),Infinity);assert.equal(h.run('locationEffectRule(source).cost'),0);
 assert.equal(h.run("sentryModifier('Light',0,'power')"),2);assert.equal(h.run("sentryModifier('Dark',0,'deploy')"),2);assert.equal(h.run("sentryModifier('Dark',0,'destiny')"),2);assert.equal(h.run('alterTarget(source)'),false);
 h.run('state.light[0]=[]');assert.equal(h.run("sentryModifier('Light',0,'power')"),1);assert.equal(h.run("sentryModifier('Dark',0,'deploy')"),0);
});
test('Joh jams the physical destiny card without cancelling its value, then releases it to the owner when leaving table',()=>{
 const h=harness();h.run("state.locations=[card('Light:2447')];state.light=[[card('Light:1396')]];state.dark=[[]];state.botUsed=[];globalThis.joh=state.light[0][0];globalThis.draw={card:card('Dark:1264'),value:4,cancelled:false};globalThis.window={kind:'destiny',purpose:'battle',side:'Dark',draw};globalThis.offer=seResponses.flatMap(p=>p('Light',window)).find(o=>o.mode==='cc:se:jam');offer.resolve('Light');PremiereBattle.settle(seOwn('Dark'),draw);");
 assert.equal(h.run('draw.value'),4);assert.equal(h.run('draw.cancelled'),false);assert.equal(h.run('joh.cloudCityStored[0]===draw.card'),true);assert.equal(h.run('state.botUsed.length'),0);
 h.run("PremiereUnits.remove(joh,c=>seOwn('Light').lost.push(c),c=>seOwn('Light').lost.push(c));");assert.equal(h.run('state.botUsed[0]===draw.card'),true);assert.equal(h.run('joh.cloudCityStored'),undefined);
});
test('Ben revives a character forfeited at that site this turn without treating it as retrieval',()=>{
 const h=harness();h.run("state.locations=[card('Light:2447')];state.light=[[card('Light:219')]];state.dark=[[]];globalThis.target=card('Light:2052');state.lost=[];loseOwnedCard(target,'Light','table',0,true);state.seLastBattle=state.game.timing.battle;globalThis.window={kind:'finishedBattle',side:'Light',site:0};globalThis.offer=seResponses.flatMap(p=>p('Light',window)).find(o=>o.mode==='cc:se:revive');");
 assert.ok(h.run('!!offer'));h.run("offer.resolve('Light');");assert.equal(h.run('state.light[0].includes(target)'),true);assert.equal(h.run('state.lost.includes(target)'),false);
 assert.equal(h.run("seResponses.flatMap(p=>p('Light',window)).some(o=>o.mode==='cc:se:revive')"),false);
});
test('Bothan Spy can carry Death Star Plans and cannot be selected by Nabrun Leids',()=>{
 const h=harness();h.run("state.locations=[card('Light:2447'),card(catalog.find(c=>isSite(c)&&sitePlanet(c)==='yavin 4'&&c.side==='Light').id)];state.light=[[card('Light:313'),card('Light:2052')],[]];state.dark=[[],[]];state.hand=[card(catalog.find(c=>seName(c,'Nabrun Leids')).id)];");
 assert.equal(h.run("missionTargets('death-star-plans','Light').some(o=>o.target.id==='Light:313')"),true);
 assert.equal(h.run("groupRelocationOptions('Light').some(o=>o.targets.some(e=>e.card.id==='Light:313'))"),false);
});
test('leaving table clears temporary SE modifiers without clearing the printed edition or affecting surviving passengers',()=>{
 const h=harness();h.run("globalThis.source=card('Light:1396');source.seTurnConditions=[{key:'immobile',until:99}];globalThis.original=source.set;PremiereUnits.remove(source,()=>{},()=>{});");
 assert.equal(h.run('source.seTurnConditions'),undefined);assert.equal(h.run('source.set'),h.run('original'));
});
