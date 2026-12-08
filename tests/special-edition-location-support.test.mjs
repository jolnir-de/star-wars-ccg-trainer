import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './support/special-edition-harness.mjs';
test('Kuat raises all Star Destroyer deployment costs while Light occupies and increases the surcharge when controlled',()=>{
 const h=harness();h.run("state.locations=[card('Dark:1457'),card('Dark:2731')];state.light=[[card('Light:1593')],[]];state.dark=[[card('Dark:2355')],[]];globalThis.ship=card(catalog.find(c=>c.side==='Dark'&&c.type==='Starship'&&/Imperial-Class Star Destroyer/.test(c.subType??'')&&c.set==='1').id);globalThis.contested=craftDeployCost(ship,state.locations[1],'Dark');state.light[0]=[];globalThis.base=craftDeployCost(ship,state.locations[1],'Dark');state.light[0]=[card('Light:1593')];state.dark[0]=[];globalThis.controlled=craftDeployCost(ship,state.locations[1],'Dark');");
 assert.equal(h.run('contested-base'),1);assert.equal(h.run('controlled-base'),3);
});
test('Rendezvous Point gives hyperspeed in either direction and never permits a drain',()=>{
 const h=harness();h.run("state.locations=[card('Light:2083'),card('Light:1427')];state.light=[[card('Light:340')],[]];state.dark=[[],[]];globalThis.ship=state.light[0][0];ship.hyperspeed=3;state.phase=4;");
 assert.equal(h.run("travelOptions(ship,'Light',0,1).some(m=>m.kind==='Hyperspeed')"),true);assert.equal(h.run("forceDrainEffects('Light',0)"),null);
});
test('West Gallery chooses every tied nearest exterior site and does not reach farther exteriors',()=>{
 const h=harness();h.run("state.locations=[card('Light:462'),card('Dark:456'),card('Light:446'),card('Dark:460')];state.locationOrder=[1,0,2,3];state.light=[[],[],[],[]];state.dark=[[],[],[],[]];");
 assert.deepEqual(Array.from(h.run('seNearestExterior(0)')),[1,2]);
});
test('Docking and Repair Facilities move the actual lost ship into storage and back to hand for its deployment cost',()=>{
 const h=harness();h.run("state.locations=[card('Light:1427')];state.light=[[]];state.dark=[[]];globalThis.ship=card('Light:340');globalThis.source=card('Light:748');state.tableEffects=[{card:source,target:'Light'}];state.lost=[ship];state.force=pile('Light',12);state.hand=[];globalThis.window={kind:'cloudCitySELostShip',side:'Light',site:0,fallen:ship};globalThis.offer=seResponses.flatMap(p=>p('Light',window)).find(o=>o.mode==='cc:se:storeRepair');offer.resolve('Light');state.phase=2;globalThis.repair=seProviders.flatMap(p=>p('Light')).find(o=>o.mode==='cc:se:repairShip');globalThis.budget=forceBudget('Light');repair.resolve('Light');");
 assert.equal(h.run('state.hand.includes(ship)'),true);assert.equal(h.run('state.lost.length'),0);assert.equal(h.run("budget-forceBudget('Light')"),h.run('ship.deploy'));assert.equal(h.run('!!state.tableEffects[0].seRepairShip'),false);
});
