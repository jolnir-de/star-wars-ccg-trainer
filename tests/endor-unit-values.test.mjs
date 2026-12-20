import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './support/endor-harness.mjs';

test('Multiple Elite Squadron copies do not cumulatively increase the same troopers forfeit',()=>{
 const h=harness();h.run("endorSites(['Light:852']);state.dark[0]=[card('Dark:242'),card('Dark:825'),card('Dark:825')];");assert.equal(h.run("cardForfeitValueAt(state.dark[0][0],'Dark',0)"),4);
});

test('Two AT-ST Pilots do not stack the same vehicle-power bonus, but their explicitly cumulative attrition does stack',()=>{
 const h=harness();h.run("endorSites(['Light:852']);state.dark[0]=[card('Dark:2497')];state.dark[0][0].occupants=[{role:'pilot',card:card('Dark:166')},{role:'pilot',card:card('Dark:166')}];state.light[0]=[card('Light:848')];battleSession={site:0,lightCard:state.light[0][0],darkCard:state.dark[0][0],lightDestiny:5,darkDestiny:5,participants:{Light:state.light[0].slice(),Dark:state.dark[0].slice()}};");assert.equal(h.run('craftStats(state.dark[0][0],0).power'),5);assert.equal(h.run("battleAttritionAgainst('Light')"),7);
});

test('A Speeder Bike pilots own power stays zero even with an Ewok Spear bonus',()=>{
 const h=harness();h.run("endorSites(['Light:852']);state.light[0]=[card('Light:2328')];globalThis.p=card('Light:1895');p.weapons=[card('Light:903')];state.light[0][0].occupants=[{role:'pilot',card:p}];");assert.equal(h.run("p.power+cardPowerModifier(p,'Light',0)"),0);
});
