import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './support/special-edition-harness.mjs';
test('Imperial Atrocity responds to actual drain loss above two, only once, and counts all copies',()=>{
 const h=harness();h.run("state.locations=[card('Light:2440'),card('Light:2448')];state.light=[[card('Light:1593')],[card(catalog.find(c=>c.type==='Character'&&c.side==='Light'&&c.ability>0&&c.id!=='Light:1593').id)]];state.dark=[[],[]];state.hand=[card('Light:1261'),card('Light:1261')];globalThis.frame={kind:'cloudCitySEDrainLost',side:'Light',site:0,amount:3};");
 assert.equal(h.run("seEffectDeployOptions('Light',frame).length"),2);
 h.run("frame.seImmediateUsed=true;");assert.equal(h.run("seEffectDeployOptions('Light',frame).length"),0);
 h.run("delete frame.seImmediateUsed;frame.amount=2;");assert.equal(h.run("seEffectDeployOptions('Light',frame).length"),0);
 h.run("frame.amount=3;state.light[1]=[];");assert.equal(h.run("seEffectDeployOptions('Light',frame).length"),0);
});
test('Legendary Starfighter can attach only to a surviving participant after an enemy ship is lost in a won battle',()=>{
 const h=harness();h.run("state.locations=[card('Light:2849')];state.light=[[card('Light:340')]];state.dark=[[]];state.hand=[card('Light:1490')];globalThis.ship=state.light[0][0];globalThis.frame={kind:'cloudCitySEStarshipLost',side:'Light',site:0,participants:[ship]};globalThis.option=seEffectDeployOptions('Light',frame)[0];globalThis.before=craftStats(ship,0).power;settleHothEffect({...option,side:'Light'});");
 assert.equal(h.run('craftStats(ship,0).power'),h.run('before')+2);assert.equal(h.run("seImmuneToControl(option.card)"),true);
 h.run('state.light[0]=[];');assert.equal(h.run("seEffectDeployOptions('Light',frame).length"),0);
});
test('Alert My Star Destroyer loses its immunity as soon as the shuttled dignitary leaves',()=>{
 const h=harness();h.run("state.locations=[card(catalog.find(c=>c.side==='Dark'&&isSystem(c)&&seName(c,'Kuat')).id)];state.light=[[]];state.dark=[[card('Dark:656')]];globalThis.ship=state.dark[0][0];globalThis.admiral=card(catalog.find(c=>c.side==='Dark'&&seTrait(c,'admiral')).id);PremiereUnits.add(ship,admiral,'passenger','Dark');state.tableEffects=[{card:card('Dark:82'),host:admiral,seAlertShip:ship,target:'Dark'}];admiral.attachments=[state.tableEffects[0].card];battleSession={site:0,participants:{Light:[],Dark:[ship,admiral]}};");
 assert.equal(h.run("battleImmunity('Dark',ship,0)"),Infinity);
 h.run("ship.occupants=[];state.dark[0].push(admiral);for(const update of seContinuousProviders)update();");assert.equal(h.run("seActiveEffects('Dark:82').length"),0);assert.notEqual(h.run("battleImmunity('Dark',ship,0)"),Infinity);
});
