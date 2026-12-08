import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './support/special-edition-harness.mjs';
function fixture(code=''){
 const h=harness();h.run("state.locations=[card('Light:2849')];state.light=[[card('Light:340')]];state.dark=[[card('Dark:1865')]];state.hand=[];state.force=pile('Light',10);state.botForce=pile('Dark',10);state.activeSide='Light';state.phase=3;globalThis.ship=state.light[0][0];globalThis.enemy=state.dark[0][0];battleSession={site:0,initiator:'Light',participants:{Light:[ship],Dark:[enemy]},weaponTurn:'Light',segmented:true};"+code);return h;
}
test('Darklighter Spin replaces a single battle destiny with current maneuver without drawing a Reserve card',()=>{
 const h=fixture("state.hand=[card('Light:627')];globalThis.window={kind:'cloudCityBeforeBattleCard',side:'Light',site:0};globalThis.option=ccInterruptOptions('Light',window).find(o=>o.mode==='cc:jp:se:maneuverDestiny');");
 assert.ok(h.run('!!option'));h.run('option.jpResolve(window,()=>{});');
 assert.equal(h.run('window.seManeuverDraw.value'),h.run('craftStats(ship,0).maneuver'));
 assert.equal(h.run('window.seManeuverDraw.substituted'),true);
 assert.equal(h.run("ccInterruptOptions('Light',{...window,side:'Dark'}).some(o=>o.mode==='cc:jp:se:maneuverDestiny')"),false);
});
test('weapon follow-up Interrupts require the printed weapon and host type',()=>{
 const h=fixture("state.hand=[card('Light:718'),card('Light:2282'),card('Light:2348')];globalThis.window={kind:'justFired',side:'Light',site:0,shot:{host:ship,weapon:card('Light:2840'),target:enemy}};");
 assert.equal(h.run("ccInterruptOptions('Light',window).filter(o=>o.mode==='cc:jp:se:firedDestiny').length"),1);
 h.run("window.shot.weapon.subType='Vehicle'");
 assert.equal(h.run("ccInterruptOptions('Light',window).filter(o=>o.mode==='cc:jp:se:firedDestiny').length"),2);
 assert.equal(h.run("ccInterruptOptions('Light',{...window,side:'Dark'}).filter(o=>o.mode==='cc:jp:se:firedDestiny').length"),0);
});
test('Steady Aim offers distinct Used and Lost strengths before drawing weapon destiny',()=>{
 const h=fixture("state.hand=[card('Light:2349')];globalThis.shot={host:ship,weapon:card('Light:2840'),target:enemy,from:0};globalThis.window={kind:'cloudCitySEBeforeDraw',purpose:'weapon',side:'Light',site:0,shot};globalThis.offers=ccInterruptOptions('Light',window).filter(o=>o.mode==='cc:jp:se:aim');");
 assert.equal(h.run('offers.length'),2);assert.equal(h.run('offers[0].rule.pile'),'Used');assert.equal(h.run('offers[1].rule.pile'),'Lost');
 h.run('offers[1].jpResolve(window,()=>{});');assert.equal(h.run('window.seBeforeRows[0].value'),4);assert.equal(h.run('!!shot.seAim'),false);
});
test('Precise Hit can cancel a just-drawn space battle destiny but cannot cancel a draw at a site',()=>{
 const h=fixture("state.hand=[card('Light:1933')];globalThis.window={kind:'destiny',purpose:'battle',side:'Dark',site:0,draw:{value:5,cancelled:false}};globalThis.option=ccInterruptOptions('Light',window).find(o=>o.mode==='cc:jp:se:cancelSpaceDestiny');");
 assert.equal(h.run('option.cost'),3);h.run('option.jpResolve(window,()=>{});');assert.equal(h.run('window.draw.cancelled'),true);
 h.run("state.locations[0]=card('Light:2447');window.draw.cancelled=false");assert.equal(h.run("ccInterruptOptions('Light',window).some(o=>o.mode==='cc:jp:se:cancelSpaceDestiny')"),false);
});
test('Power Pivot sends only a just-hit enemy starship to Lost, including its attached cards',()=>{
 const h=fixture("state.hand=[card('Light:1931')];battleSession.hitUnits={Light:[],Dark:[enemy]};globalThis.window={kind:'justFired',side:'Light',site:0,shot:{host:ship,weapon:card('Light:2840'),target:enemy}};globalThis.option=ccInterruptOptions('Light',window).find(o=>o.mode==='cc:jp:se:hitShipLost');");
 assert.ok(h.run('!!option'));h.run('option.jpResolve(window,()=>{});');assert.equal(h.run('state.botLost.includes(enemy)'),true);assert.equal(h.run('state.dark[0].includes(enemy)'),false);
});
test('On Target keeps the ship immobile through the next own turn and then expires',()=>{
 const h=fixture("seTargetTurn(enemy,card('Light:1833'),'immobile',state.game.timing.turn+2);");
 assert.equal(h.run('seCardCondition(enemy,"immobile").length'),1);assert.equal(h.run('battleAbilityAt(enemy,0)'),0);
 h.run('state.game.timing.turn+=2');assert.equal(h.run('seCardCondition(enemy,"immobile").length'),1);
 h.run('state.game.timing.turn++');assert.equal(h.run('seCardCondition(enemy,"immobile").length'),0);
});
test('First Aid loses the chosen hand card and reduces damage without reducing attrition',()=>{
 const h=fixture("state.hand=[card('Light:948'),card('Light:2052')];globalThis.target=state.hand[1];battleSession.damage={debt:{Light:{damage:7,attrition:4}}};globalThis.option=ccInterruptOptions('Light').find(o=>o.mode==='cc:jp:se:reduceDamage');");
 assert.ok(h.run('!!option'));assert.equal(h.run("sePayInterruptCardCost('Light',option)"),true);assert.equal(h.run('state.lost.includes(target)'),true);h.run('option.jpResolve(null,()=>{});');assert.equal(h.run('battleSession.damage.debt.Light.damage'),2);assert.equal(h.run('battleSession.damage.debt.Light.attrition'),4);assert.equal(h.run('state.lost.includes(target)'),true);
});

test('lost fighter-search modes declare their one Force loss as an initiation cost',()=>{
 const h=fixture("state.hand=[card('Light:1858')];state.deck=[card('Light:2838')];globalThis.offer=ccInterruptOptions('Light').find(o=>o.mode==='cc:jp:se:searchThree');");assert.ok(h.run('!!offer'));assert.equal(h.run('offer.lossCost'),1);assert.equal(h.run('offer.rule.pile'),'Lost');
});
