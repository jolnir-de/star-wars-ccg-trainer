import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './support/endor-harness.mjs';

test('Endor sites keep Bunker and Hut at opposite ends with Back Door anywhere in the exterior group',()=>{
 const h=harness();h.run("endorSites(['Light:855','Light:863','Light:866','Light:852','Light:854','Light:860']);");
 const names=Array.from(h.run('initialLocationOrder(state.locations).map(i=>state.locations[i].id)'));
 assert.deepEqual(names,['Light:854','Light:866','Light:863','Light:852','Light:860','Light:855']);
 h.run("endorSites(['Light:854','Light:863','Light:860','Light:855']);");
 assert.deepEqual(Array.from(h.run("locationPositionsForCard('Light',card('Light:866'))")),[1]);
 assert.deepEqual(Array.from(h.run("locationPositionsForCard('Light',card('Light:852'))")),[1,2]);
});

test('Great Forest permits three physical sites and spends extra landspeed for characters except scouts and their printed species exception',()=>{
 const h=harness();h.run("endorSites(['Light:863','Light:863','Dark:862']);");
 assert.deepEqual(Array.from(h.run("locationPositionsForCard('Light',card('Light:863'))")),[]);
 h.run("endorSites(['Light:863','Light:852']);state.light[0]=[card('Light:644'),card('Light:1593')];");
 assert.equal(h.run('groundReach(state.light[0][0],0,1,1)'),true);
 assert.equal(h.run('groundReach(state.light[0][1],0,1,1)'),false);
 assert.equal(h.run('groundReach(state.light[0][1],0,1,2)'),true);
 h.run("endorSites(['Light:863']);");assert.equal(h.run("locationPositionsForCard('Dark',card('Dark:862')).length"),2);
});

test('Dense Forest and Ewok Village reject prohibited craft for deployment and travel',()=>{
 const h=harness();h.run("endorSites(['Light:858','Light:860','Light:852']);globalThis.atst=card('Light:404');globalThis.speeder=card('Light:2328');globalThis.crawler=card(catalog.find(c=>c.type==='Vehicle'&&/sandcrawler/i.test(c.name)).id);");
 assert.equal(h.run("hothDeploymentAllowed(atst,state.locations[0],'Light')"),true);
 assert.equal(h.run("hothDeploymentAllowed(speeder,state.locations[0],'Light')"),true);
 assert.equal(h.run("hothDeploymentAllowed(crawler,state.locations[0],'Light')"),false);
 assert.equal(h.run("hothDeploymentAllowed(atst,state.locations[1],'Light')"),false);
 assert.equal(h.run("groundReach(atst,2,0,4)"),false);
});

test('Landing Platform transit uses the actual printed side and charges the destination surcharge',()=>{
 const h=harness();h.run("endorSites(['Dark:865']);state.locations.push(card(catalog.find(c=>c.set==='1'&&c.type==='Location'&&/docking bay/i.test(c.name)).id));state.light.push([]);state.dark.push([]);state.locationOrder=[0,1];state.phase=4;globalThis.unit=card('Light:1593');state.light[1]=[unit];");
 // Use a real previously supported docking bay, independently of Endor traits.
 assert.equal(h.run("PremiereLocations.conditions(state,0,'Light').transitCost"),7);
 assert.equal(h.run("PremiereLocations.conditions(state,0,'Dark').transitCost"),1);
 h.run("state.dark[0]=[card('Dark:242')];");
 assert.equal(h.run("PremiereLocations.conditions(state,0,'Dark').transitCost"),0);
 assert.equal(h.run("travelOptions(unit,'Light',1,0).find(m=>m.kind==='Docking-Bay-Transit').cost"),h.run("PremiereLocations.conditions(state,1,'Light').transitCost+9"));
});

test('Hidden Forest Trail scout movement and Back Door access retain costs, side conditions and active phase',()=>{
 const h=harness();h.run("endorSites(['Light:864','Light:863','Light:852','Dark:853']);state.phase=4;globalThis.scout=card('Light:644');state.light[0]=[scout];");
 assert.equal(h.run("travelOptions(scout,'Light',0,2).some(m=>m.kind==='Hidden Forest Trail'&&m.cost===1)"),true);
 assert.equal(h.run("travelOptions(scout,'Light',0,3).length"),0);
 assert.equal(h.run("travelOptions(scout,'Light',2,3).some(m=>m.kind==='Back Door'&&m.cost===1)"),true);
 h.run('state.phase=2;');assert.equal(h.run("travelOptions(scout,'Light',0,2).some(m=>m.kind==='Hidden Forest Trail')"),false);
});

test('Location modifiers use controlled/occupied conditions and active printed text for costs, drain, generation and battle destiny',()=>{
 const h=harness();assert.equal(h.run('typeof endorLocationText'),'function');
 h.run("endorSites(['Light:389','Light:855','Dark:856','Light:867']);globalThis.mon=card(catalog.find(c=>c.set==='8'&&c.name.includes('Mon Mothma')).id);globalThis.chief=card('Light:407');");
 assert.equal(h.run("crewDeployCost(chief,'Light',state.locations[1])"),0);
 assert.equal(h.run("crewDeployCost(mon,'Light',state.locations[0])"),h.run('mon.deploy-2'));
 assert.equal(h.run("crewDeployCost(chief,'Light',state.locations[2])"),h.run('chief.deploy+1'));
 const raw=h.run("crewDeployCost(card('Light:644'),'Light',state.locations[1])");
 assert.equal(h.run("crewDeployCost(card('Light:644'),'Light',state.locations[3])"),raw-1);
});

test('Dark Endor orbital support adds one total battle power per own starship only while controlling the system',()=>{
 const h=harness();h.run("endorSites(['Dark:842','Dark:861']);globalThis.ship=card(catalog.find(c=>c.side==='Dark'&&c.type==='Starship'&&PremiereUnits.capital(c)&&/star destroyer/i.test(c.subType)).id);state.dark[0]=[ship];state.dark[1]=[card('Dark:242')];globalThis.supported=hothBattlePower('Dark',1);state.light[0]=[card('Light:340')];globalThis.contested=hothBattlePower('Dark',1);");
 assert.equal(h.run('supported-contested'),1);
});

test('Chandrila generation and Dark-side drain clauses preserve the control conditions',()=>{
 const h=harness();h.run("endorSites(['Light:389']);globalThis.before=forceFromLocations('Light').count;state.light[0]=[card(catalog.find(c=>c.side==='Light'&&c.type==='Starship'&&PremiereUnits.capital(c)).id)];globalThis.after=forceFromLocations('Light').count;");
 assert.equal(h.run('after-before'),2);
 h.run("state.light[0]=[];state.dark[0]=catalog.filter(c=>c.side==='Dark'&&c.type==='Starship'&&PremiereUnits.capital(c)&&/star destroyer/i.test(c.subType)).slice(0,2).map(c=>card(c.id));globalThis.two=V3DrainTrace.snapshot(forceDrainEffects('Dark',0),0).total;state.dark[0]=[card(catalog.find(c=>c.side==='Dark'&&c.type==='Starship'&&PremiereUnits.fighter(c)&&permanentPilotAbility(c)>0).id)];globalThis.small=V3DrainTrace.snapshot(forceDrainEffects('Dark',0),0).total;");
 assert.equal(h.run('two-small'),2);
});

test('Carida retrieval loses one Force before selecting the real trooper and Endor Shield is unavailable in the set-1-to-8 pool',()=>{
 const h=harness();h.run("endorSites(['Dark:383']);state.activeSide='Dark';state.phase=1;state.dark[0]=[card(catalog.find(c=>c.side==='Dark'&&c.type==='Starship'&&PremiereUnits.capital(c)).id)];globalThis.trooper=card('Dark:242');state.botLost=[trooper];globalThis.before=PremiereGame.lifeForce(state,'Dark');");
 assert.equal(h.run("endorProviders.flatMap(p=>p('Dark')).some(o=>o.mode==='cc:se:endorCarida')"),true);
 h.run("endorProviders.flatMap(p=>p('Dark')).find(o=>o.mode==='cc:se:endorCarida').resolve('Dark');");
 assert.equal(h.run("PremiereGame.lifeForce(state,'Dark')"),h.run('before-1'));assert.equal(h.run('state.botHand.includes(trooper)'),false);
 h.run("performAction(legalActions(state,'Dark').find(a=>a.kind==='finishCardInformation'));");
 assert.equal(h.run('state.botHand.includes(trooper)'),true);
 assert.equal(h.run("endorProviders.flatMap(p=>p('Dark')).some(o=>o.mode==='cc:se:endorCarida')"),false);
 assert.equal(h.run("catalog.some(c=>locationTitle(c)==='endor shield')"),false);
});

test('Light Bunker grants an extra battle destiny only to its initiating printed Light actor',()=>{
 const h=harness();h.run("endorSites(['Light:854']);state.light[0]=[card('Light:1593')];");
 const attack=h.run("battleDestinyDrawCount('Light',0,4,'Light')"),defend=h.run("battleDestinyDrawCount('Light',0,4,'Dark')");
 assert.equal(attack,defend+1);
});
