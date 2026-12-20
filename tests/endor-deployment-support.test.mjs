import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './support/endor-harness.mjs';

test('Shield Technician also taxes deployments to an own mobile site orbiting Endor, but not another owners site',()=>{
 const h=harness();h.run("endorSites(['Light:843','Dark:853','Dark:2343']);state.dark[0]=[card('Dark:176')];state.locations[2].hostInstanceId=state.dark[0][0].instanceId;globalThis.vehicle=card('Light:2904');globalThis.base=craftDeployCost(vehicle,state.locations[2],'Light');state.dark[1]=[card('Dark:1758')];");assert.equal(h.run("craftDeployCost(vehicle,state.locations[2],'Light')-base"),1);
 h.run("state.locations[2].owner='Light';state.locations[2].side='Light';");assert.equal(h.run("craftDeployCost(vehicle,state.locations[2],'Light')-base"),0);
});

test('Tydirium and characters aboard ignore presence/icons without granting that permission to another ship or the site',()=>{
 const h=harness();h.run("endorSites(['Light:843']);state.locations[0].lightSideIcons=0;state.locations[0].darkSideIcons=0;state.locations[0].icons={light:0,dark:0};state.activeSide='Light';state.phase=2;state.hand=[card('Light:2655'),card('Light:1025')];state.force=Array.from({length:20},()=>card('Light:904'));state.light[0]=[];");
 assert.equal(h.run("hasDeployPresence('Light',state.locations[0])"),false);
 assert.ok(h.run("deployPilotOptions('Light',0,0).some(o=>o.pilot===state.hand[1])"));
 h.run("state.light[0]=[state.hand.shift(),card('Light:2904')];state.light[0][1].pilotsEjected=1;state.hand=[card('Light:848')];globalThis.options=transportOptions('Light').filter(o=>o.args[0]==='deployAboard');");
 assert.ok(h.run('options.length'));assert.ok(h.run("options.every(o=>o.carrier.id==='Light:2655')"));
 assert.equal(h.run("hasDeployPresence('Light',state.locations[0])"),false);
});

test('Tydirium scout discount and named hero/Arnet crew discounts apply through actual deploy-aboard costs',()=>{
 const h=harness();h.run("endorSites(['Light:843']);");
 for(const [who,host,discount]of [['Light:848','Light:2655',1],['Light:644','Light:2655',4],['Light:1025','Light:2655',3],['Light:1025','Light:1677',2]]){
  h.set('f',{who,host});h.run('state.light[0]=[card(f.host)];');assert.equal(h.run("seCrewCostForHost(card(f.who),state.light[0][0],'Light',card(f.who).deploy)"),h.run('card(f.who).deploy')-discount,who+' aboard '+host);
 }
 h.run("globalThis.blizzard=card(catalog.find(c=>seName(c,'Blizzard Scout 1')).id);");assert.equal(h.run("seCrewCostForHost(card('Dark:1518'),blizzard,'Dark',4)"),0);
});

test('Kensaric taxes opposing units at his battleground only with another scout and Goo Nee Tay changes the amount',()=>{
 const h=harness();h.run("endorSites(['Light:852']);state.light[0]=[card('Light:544')];globalThis.foe=card('Dark:2355');globalThis.base=crewDeployCost(foe,'Dark',state.locations[0]);state.light[0].push(card('Light:848'));");
 assert.equal(h.run("crewDeployCost(foe,'Dark',state.locations[0])-base"),2);
 h.run("state.tableEffects=[{card:card(catalog.find(c=>seName(c,'Goo Nee Tay')).id),target:'Dark'}];globalThis.withK=crewDeployCost(foe,'Dark',state.locations[0]);state.light[0][0].gameTextCancelled=true;");
 assert.equal(h.run("withK-crewDeployCost(foe,'Dark',state.locations[0])"),1);
});

test('Shield Technicians tax opposing non-Ewok vehicles and ships cumulatively; a blank source has no tax',()=>{
 const h=harness();h.run("endorSites(['Dark:853','Light:852']);globalThis.ship=card('Light:2904');globalThis.base=craftDeployCost(card('Light:404'),state.locations[1],'Light');state.dark[0]=[card('Dark:1758'),card('Dark:1758')];");
 assert.equal(h.run("craftDeployCost(card('Light:404'),state.locations[1],'Light')-base"),2);
 h.run('state.dark[0][0].gameTextCancelled=true;');assert.equal(h.run("craftDeployCost(card('Light:404'),state.locations[1],'Light')-base"),1);
 h.run("globalThis.glider=craftDeployCost(card('Light:899'),state.locations[1],'Light');state.dark[0]=[];");assert.equal(h.run("glider-craftDeployCost(card('Light:899'),state.locations[1],'Light')"),0);
});

test('Wuta pays two Force only with a legal actual Endor-site deployment and uses the Reserve card',()=>{
 const h=harness();h.run("endorSites(['Light:852']);state.light[0]=[card('Light:2835')];state.activeSide='Light';state.phase=2;state.deck=[card('Light:863')];state.force=[card('Light:904'),card('Light:904')];globalThis.offer=endorProviders.flatMap(p=>p('Light')).find(o=>o.card?.id==='Light:863');");
 assert.ok(h.run('offer'));assert.equal(h.run("offer.resolve('Light')"),true);assert.equal(h.run('state.force.length'),0);assert.equal(h.run("state.deck.some(c=>c.id==='Light:863')"),false);assert.equal(h.run("state.locations.some(c=>c?.id==='Light:863')"),true);
});

test('Tempest Scout lowers Elite deploy costs and Tempest Scout 2 has its own Endor discount',()=>{
 const h=harness();h.run("endorSites(['Light:852']);globalThis.base=crewDeployCost(card('Dark:825'),'Dark',state.locations[0]);state.dark[0]=[card('Dark:2496')];");assert.equal(h.run("crewDeployCost(card('Dark:825'),'Dark',state.locations[0])-base"),-1);
 assert.equal(h.run("craftDeployCost(card('Dark:2498'),state.locations[0],'Dark')"),h.run("card('Dark:2498').deploy-1"));
});

test('YT-1300 permits its two named cannons with normal deploy costs and free fire; Tempest Scout 4 deploys Dual Cannon free',()=>{
 const h=harness();h.run("endorSites(['Light:843']);globalThis.yt=card('Light:2904');");
 assert.equal(h.run("weaponDeployCost(card('Light:1971'),yt)"),2);assert.equal(h.run("weaponDeployCost(card('Light:2383'),yt)"),1);
 assert.equal(h.run("weaponShot(card('Light:1971'),yt,card('Dark:247'),3).cost"),0);
 assert.equal(h.run("weaponDeployCost(card('Dark:164'),card('Dark:2500'))"),0);
});
