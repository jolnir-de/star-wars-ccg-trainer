import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './support/endor-harness.mjs';

test('Graak requires actual Force-drain loss from Reserve when possible and allows other piles when Reserve is empty',()=>{
 const h=harness();h.run("endorSites(['Light:852','Dark:861']);state.light[0]=[card('Light:1057')];state.botDeck=[card('Dark:242')];state.botHand=[card('Dark:242')];state.pendingForceLoss={payer:'Dark',reason:'drain',locationIndex:1,remaining:2};");
 assert.deepEqual(Array.from(h.run("PremiereGame.lossChoices(state,'Dark').map(o=>o.args[0])")),['deck']);assert.equal(h.run("PremiereGame.loseForce(state,'Dark','hand',0)"),null);
 assert.ok(h.run("PremiereGame.loseForce(state,'Dark','deck')"));assert.ok(h.run("PremiereGame.lossChoices(state,'Dark').some(o=>o.args[0]==='hand')"));
});

test('Beezer protects low-ability and Endor Rebels from Scanning Crew in hand while other Rebels remain legal targets',()=>{
 const h=harness();h.run("endorSites(['Light:852']);state.light[0]=[card('Light:536')];state.hand=[card('Light:848'),card('Light:644'),card('Light:1593')];globalThis.frame={mode:'scanning',opponent:'Light',side:'Dark',shown:state.hand.slice()};");
 assert.deepEqual(Array.from(h.run('cardInformationChoices(frame).filter(o=>o.args[0]==="move").map(o=>frame.shown[o.args[1]].id)')),['Light:1593']);
 h.run('state.light[0][0].gameTextCancelled=true;');assert.equal(h.run('cardInformationChoices(frame).filter(o=>o.args[0]==="move").length'),3);
});

test('Threepio prevents Bad Feeling Have Is deploy tax on named edition characters at his site and related sites',()=>{
 const h=harness();h.run("endorSites(['Light:852','Dark:861']);globalThis.hero=card('Light:396');globalThis.older=card('Light:1593');globalThis.base=crewDeployCost(hero,'Light',state.locations[1]);globalThis.oldBase=crewDeployCost(older,'Light',state.locations[1]);state.tableEffects=[{card:card('Dark:185'),target:'Light'}];");
 assert.equal(h.run("crewDeployCost(hero,'Light',state.locations[1])-base"),2);
 h.run("state.light[0]=[card('Light:2582')];");assert.equal(h.run("crewDeployCost(hero,'Light',state.locations[1])"),h.run('base'));
 assert.equal(h.run("crewDeployCost(older,'Light',state.locations[1])"),h.run('oldBase+2'));
});

test('Bad Feeling Have I identifies Daughter and General Solo by persona before checking Threepios immunity',()=>{
 const h=harness();h.run("endorSites(['Light:852']);globalThis.heroes=[card('Light:644'),card('Light:1025')];globalThis.costs=heroes.map(c=>crewDeployCost(c,'Light',state.locations[0]));state.tableEffects=[{card:card('Dark:185'),target:'Light'}];");
 assert.deepEqual(Array.from(h.run("heroes.map((c,i)=>crewDeployCost(c,'Light',state.locations[0])-costs[i])")),[2,2]);
 h.run("state.light[0]=[card('Light:2582')];");assert.deepEqual(Array.from(h.run("heroes.map((c,i)=>crewDeployCost(c,'Light',state.locations[0])-costs[i])")),[0,0]);
});

test('Tempest Scout 5 adds total battle power per other present piloted combat vehicle',()=>{
 const h=harness();h.run("endorSites(['Light:852']);state.dark[0]=[card('Dark:2501'),card('Dark:2496'),card('Dark:2495')];globalThis.before=hothBattlePower('Dark',0);state.dark[0][0].gameTextCancelled=true;");assert.equal(h.run("before-hothBattlePower('Dark',0)"),2);
});

test('Tempest 1 cannot gain landspeed from a Sensor Panel while its own text remains active',()=>{
 const h=harness();h.run("endorSites(['Light:852']);globalThis.c=card('Dark:2495');c.attachments=[card(catalog.find(c=>activeCardRules(c,'sensorPanel').length).id)];state.dark[0]=[c];");assert.equal(h.run('craftStats(c,0).landspeed'),1);
});

test('Lambda-Class Shuttle takes off and lands free and its Sienar Fleet Systems discount applies to actual deployment',()=>{
 const h=harness();h.run("endorSites(['Dark:842','Light:852']);state.dark[0]=[card('Dark:1462')];state.activeSide='Dark';state.phase=4;globalThis.c=state.dark[0][0];");assert.equal(h.run("travelOptions(c,'Dark',0,1).find(o=>o.kind==='Landen').cost"),0);
 h.run("globalThis.base=craftDeployCost(card('Dark:1462'),state.locations[0],'Dark');state.tableEffects=[{card:card(catalog.find(c=>seName(c,'Sienar Fleet Systems')).id),target:'Dark'}];");assert.equal(h.run("craftDeployCost(card('Dark:1462'),state.locations[0],'Dark')"),h.run('base-1'));
});
