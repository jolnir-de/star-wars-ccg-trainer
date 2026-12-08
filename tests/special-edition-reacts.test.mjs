import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './support/special-edition-harness.mjs';
test('Patrol Craft with a real driver can move between cloud sectors as a react and remains the original weapon target',()=>{
 const h=harness();h.run("globalThis.cloud=catalog.find(c=>CloudCityRules.cloud(c));state.locations=[card('Dark:225'),card(cloud.id),card(cloud.id)];state.locationOrder=[1,2,0];state.light=[[],[],[]];state.dark=[[],[card('Dark:1899')],[]];globalThis.vehicle=state.dark[1][0];vehicle.occupants=[{card:card('Dark:2355'),role:'driver'}];globalThis.window={kind:'battle',side:'Light',site:2};");
 assert.ok(h.run("travelOptions(vehicle,'Dark',1,2,true).length>0"));
 assert.ok(h.run("reactOptions('Dark',window).some(o=>o.card===vehicle&&o.from===1&&o.to===2)"));
 h.run("globalThis.host=card('Light:2838');globalThis.cannon=card('Light:2840');globalThis.shot=weaponShot(cannon,host,vehicle,3)");
 assert.ok(h.run('!!shot'));assert.equal(h.run('shot.target===vehicle'),true);
 assert.equal(h.run("vehicle.type"),'Vehicle');
});
test('IM4 permits up to four trooper deploy-reacts to a drain at the same or adjacent site',()=>{
 const h=harness();h.run("state.locations=[card('Light:2447'),card('Dark:2456')];state.locationOrder=[0,1];state.light=[[],[]];state.dark=[[card('Dark:1252')],[]];state.botHand=[card('Dark:2355')];globalThis.window={kind:'drain',side:'Light',site:1,seIm4ReactCount:3};");
 assert.ok(h.run("reactDeployOptions('Dark',window).some(o=>o.seIm4)"));
 h.run('window.seIm4ReactCount=4');
 assert.equal(h.run("reactDeployOptions('Dark',window).some(o=>o.seIm4)"),false);
});
test('IM4 present with a trooper blocks every opposing react to and from that site',()=>{
 const h=harness();h.run("state.locations=[card('Light:2447'),card('Dark:2456')];state.locationOrder=[0,1];state.light=[[],[]];state.dark=[[card('Dark:1252'),card('Dark:2355')],[]];");
 assert.equal(h.run("seReactBlocked('Light',1,0)"),true);
 assert.equal(h.run("seReactBlocked('Light',0,1)"),true);
 h.run('state.dark[0].pop()');
 assert.equal(h.run("seReactBlocked('Light',1,0)"),false);
});
