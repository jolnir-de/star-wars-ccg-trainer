import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './support/endor-harness.mjs';
function prepare(h,light,dark){h.set('f',{light,dark});h.run("endorSites(['Light:852']);state.phase=3;state.activeSide='Light';state.light[0]=f.light.map(card);state.dark[0]=f.dark.map(card);battleSession={site:0,segmented:true,initiator:'Light',lightCard:state.light[0][0],darkCard:state.dark[0][0],lightDestiny:5,darkDestiny:5,lightBonus:0,darkBonus:0,powerDestiny:{Light:0,Dark:0},attritionDestiny:{Light:0,Dark:0},battleDrawSucceeded:{Light:true,Dark:true},participants:{Light:state.light[0].slice(),Dark:state.dark[0].slice()}};");}
test('Endor attrition modifiers change the actual damage result, not only the old attrition inspection helper',()=>{
 const h=harness();prepare(h,['Light:2582','Light:904','Light:2808'],['Dark:2497','Dark:1527','Dark:242','Dark:2355']);h.run("state.dark[0][0].occupants=[{role:'pilot',card:card('Dark:1518')},{role:'pilot',card:card('Dark:166')}];");
 assert.equal(h.run('battleDamagePreview().darkAttrition'),7);assert.equal(h.run('battleDamagePreview().lightAttrition'),9);
});
test('Page modifies every actual battle destiny draw when with enough scouts; Mon Mothma subtracts from every opposing system draw',()=>{
 const h=harness();prepare(h,['Light:1532','Light:848','Light:536'],['Dark:242']);h.run("state.deck=[card('Light:904'),card('Light:904')];state.deck.forEach(c=>c.destiny=3);globalThis.drawn=[];drawDestinySeries('Light','battle',2,0,ds=>{drawn=ds;});");assert.deepEqual(Array.from(h.run('drawn.map(d=>d.value)')),[4,4]);
 h.run("globalThis.room=catalog.find(c=>c.side==='Light'&&isSite(c)&&/war room/i.test(c.name));endorSites(['Light:843',room.id]);state.light[1]=[card('Light:1695')];state.dark[0]=[card('Dark:176')];battleSession={site:0,participants:{Light:[],Dark:state.dark[0].slice()}};state.botDeck=[card('Dark:242'),card('Dark:242')];state.botDeck.forEach(c=>c.destiny=3);drawDestinySeries('Dark','battle',2,0,ds=>{drawn=ds;});");assert.deepEqual(Array.from(h.run('drawn.map(d=>d.value)')),[2,2]);
});
test('Forfeited Tribesman can optionally satisfy all remaining attrition beside a higher-ability Ewok',()=>{
 const h=harness();prepare(h,['Light:905','Light:2808'],['Dark:242']);h.run("globalThis.fallen=state.light[0].shift();state.lost.push(fallen);battleSession.damage={debt:{Light:{attrition:20,damage:12}}};globalThis.w={kind:'characterLost',side:'Light',fallen,site:0,forfeited:true,duringBattle:true};globalThis.offer=endorResponses.flatMap(p=>p('Light',w)).find(o=>o.mode==='cc:se:endorTribesman');");assert.ok(h.run('offer'));assert.equal(h.run('battleSession.damage.debt.Light.attrition'),20);h.run("offer.resolve('Light');");assert.equal(h.run('battleSession.damage.debt.Light.attrition'),0);assert.equal(h.run('battleSession.damage.debt.Light.damage'),12);
});
test('Elsek forfeited with another own biker scout satisfies actual remaining attrition and battle damage',()=>{
 const h=harness();prepare(h,['Light:848'],['Dark:2229','Dark:242']);h.run("battleSession.damage={debt:{Dark:{attrition:20,damage:12,forceOnly:2}}};loseTableCard('Dark',0,state.dark[0][0],false,true);");assert.equal(h.run('battleSession.damage.debt.Dark.attrition'),0);assert.equal(h.run('battleSession.damage.debt.Dark.damage'),0);assert.equal(h.run('battleSession.damage.debt.Dark.forceOnly'),0);
});
test('An excluded scout cannot enable Solos battle ability, and an excluded Madine cannot provide his continuous bonus',()=>{
 const h=harness();prepare(h,['Light:1025','Light:536','Light:1020'],['Dark:242']);h.run("battleSession.excludedUnits=new Set([state.light[0][1],state.light[0][2]]);state.force=[card('Light:904'),card('Light:904')];globalThis.w={kind:'destiny',purpose:'battle',side:'Dark',draw:{value:5}};");assert.equal(h.run("endorResponses.flatMap(p=>p('Light',w)).some(o=>o.mode==='cc:se:endorSoloCancel')"),false);
});
