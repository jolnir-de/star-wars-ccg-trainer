import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './support/endor-harness.mjs';

test('Catapult deploys only on an exterior Endor site and needs an Ewok operator, without a power source',()=>{
 const h=harness();h.run("endorSites(['Light:852','Dark:853']);state.locations.push(card(catalog.find(c=>isSite(c)&&sitePlanet(c)==='tatooine').id));state.light.push([]);state.dark.push([]);state.phase=2;state.activeSide='Light';state.hand=[card('Light:897')];globalThis.places=hothActionOptions('Light').filter(o=>o.mode==='artilleryDeploy').map(o=>o.site);");
 assert.deepEqual(Array.from(h.run('places')),[0]);
 h.run("state.locationWeapons={0:[state.hand.pop()]};state.light[0]=[card('Light:904')];state.dark[0]=[card('Dark:2495')];state.dark[1]=[card('Dark:242')];state.phase=3;battleSession={site:0,lightCard:null,darkCard:null};globalThis.shots=hothArtilleryShots('Light');");
 assert.equal(h.run('shots.length'),1);assert.equal(h.run('shots[0].cost'),0);assert.equal(h.run('shots[0].effect'),'endorCatapult');assert.equal(h.run('shots[0].bonus'),1);
 h.run('state.light[0]=[];');assert.equal(h.run("hothArtilleryShots('Light').length"),0);
});

test('Catapult crashes only above armor and does not mark its target as hit',()=>{
 const h=harness();h.run("endorSites(['Light:852']);globalThis.target=card('Dark:2495');state.dark[0]=[target];battleSession={site:0,participants:{Light:[],Dark:[target]}};globalThis.s={weapon:card('Light:897'),host:card('Light:904'),target,from:0,targetSlot:0,defense:7,effect:'endorCatapult'};globalThis.done=false;");
 assert.equal(h.run("hothResolveShot('Light',s,7,[{value:7}],()=>{done=true;})"),true);assert.equal(h.run('!!target.crashed'),false);
 h.run("hothResolveShot('Light',s,8,[{value:8}],()=>{});");assert.equal(h.run('target.crashed'),true);assert.equal(h.run('!!battleSession.hitUnits'),false);
});

test('Spear compares own weapon destiny plus actual Ewok power against an actual opposing destiny and resets power through turn end',()=>{
 const h=harness();h.run("endorSites(['Light:852']);state.light[0]=[card('Light:904')];state.dark[0]=[card('Dark:242')];globalThis.target=state.dark[0][0];state.botDeck=[card('Dark:2355')];state.botDeck[0].destiny=1;battleSession={site:0,participants:{Light:state.light[0].slice(),Dark:state.dark[0].slice()}};globalThis.s={weapon:card('Light:903'),host:state.light[0][0],target,from:0,targetSlot:0,effect:'endorSpear',bonus:0};globalThis.finished=false;");
 assert.equal(h.run("hothResolveShot('Light',s,3,[{value:3}],()=>{finished=true;})"),true);
 assert.equal(h.run('finished'),true);assert.equal(h.run('state.botDeck.length'),0);
 assert.equal(h.run("target.power+cardPowerModifier(target,'Dark',0)"),0);
 h.run('state.game.timing.turn++;');assert.equal(h.run("target.power+cardPowerModifier(target,'Dark',0)"),1);
});

test('Explosive Charge uses canonical automated deployment only to an occupied interior site and resists Overload',()=>{
 const h=harness();h.run("endorSites(['Dark:853','Light:852']);state.activeSide='Light';state.phase=2;state.light[0]=[card('Light:848')];state.hand=[card('Light:915')];globalThis.options=automatedDeployOptions('Light');");
 assert.deepEqual(Array.from(h.run('options.map(o=>o.slot)')),[0]);
 assert.equal(h.run("deployAutomated('Light',0,0)"),true);assert.equal(h.run("endorAt('Light',0,'Light:915').length"),1);
 h.run("state.botHand=[card('Dark:1880')];");assert.equal(h.run("weaponEffectOptions('Dark').some(o=>o.args[0]==='overload'&&o.entry?.card.id==='Light:915')"),false);
});

test('Explosive Charge returns to its owners Used Pile when opponent controls the site',()=>{
 const h=harness();h.run("endorSites(['Dark:853']);state.light[0]=[card('Light:915')];state.dark[0]=[card('Dark:242')];endorContinuousProviders.forEach(p=>p());");
 assert.equal(h.run("state.used.filter(c=>c.id==='Light:915').length"),1);assert.equal(h.run('state.light[0].length'),0);
});
