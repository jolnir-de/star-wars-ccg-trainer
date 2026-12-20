import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './support/endor-harness.mjs';

test('Junkin adds one to the real Epic total per charge and Hewex on Endor subtracts one',()=>{
 for(const [junkin,hewex,success]of [[false,false,false],[true,false,true],[true,true,false]]){
  const h=harness();h.set('f',{junkin,hewex});h.run("endorSites(['Dark:853','Light:852','Dark:851']);state.activeSide='Light';state.phase=1;state.light[0]=[card(f.junkin?'Light:2232':'Light:848'),card('Light:915')];if(f.hewex)state.dark[1]=[card('Dark:1623')];state.locationEffects[0]=[{card:card('Light:646'),target:'Light',site:0,endorEpic:true}];state.deck=[card('Light:904'),card('Light:904')];state.deck[0].destiny=4;state.deck[1].destiny=5;endorProviders.flatMap(p=>p('Light')).find(o=>o.mode==='cc:se:endorEpicAttempt').resolve('Light');");
  assert.equal(h.run("state.endorEpic?.step==='evacuate'"),success,JSON.stringify({junkin,hewex}));
 }
});

test('Bruckman reveals the actual top Reserve card, permits only that scout, and can decline without moving it',()=>{
 const h=harness();h.run("endorSites(['Light:852']);state.light[0]=[card('Light:2226'),card('Light:848')];state.deck=[card('Light:904'),card('Light:848')];globalThis.top=state.deck.at(-1);state.activeSide='Dark';state.phase=3;battleSession={site:0,participants:{Light:state.light[0].slice(),Dark:[]}};globalThis.w={kind:'battle',side:'Dark',site:0};globalThis.offer=endorResponses.flatMap(p=>p('Light',w)).find(o=>o.mode==='cc:se:endorBruckman');");assert.ok(h.run('offer'));h.run("offer.resolve('Light');");assert.deepEqual(Array.from(h.run('state.pendingCardView.shown.map(c=>c.instanceId)')),[h.run('top.instanceId')]);
 h.run("state.pendingCardView.choose(state.pendingCardView.choices.find(c=>c.args[0]==='pass'));");assert.equal(h.run('state.deck.at(-1)===top'),true);
});

test('Dresselian schedules an additional power-only destiny at battle start against a nonunique Alien',()=>{
 const h=harness();h.run("endorSites(['Light:852']);state.light[0]=[card('Light:776')];state.dark[0]=[card(catalog.find(c=>c.side==='Dark'&&c.type==='Character'&&c.subType==='Alien'&&c.uniquenessLimit!==1).id)];battleSession={site:0,participants:{Light:state.light[0].slice(),Dark:state.dark[0].slice()}};endorTiming.flatMap(p=>p('battle:start'));");assert.ok(h.run("battleSession.additionalDestinies?.some(d=>d.side==='Light'&&d.purpose==='power'&&d.count===1)"));
});

test('Explosive Charge can be triggered after losing an enemy-initiated battle and success loses cards on both sides',()=>{
 const h=harness();h.run("endorSites(['Dark:853']);state.light[0]=[card('Light:915'),card('Light:848')];state.dark[0]=[card('Dark:242')];globalThis.charge=state.light[0][0];state.deck=[card('Light:904')];state.deck[0].destiny=5;state.endorBattleMeta={site:0,initiator:'Dark'};globalThis.w={kind:'finishedBattle',side:'Light',winner:'Dark',site:0};globalThis.offer=endorResponses.flatMap(p=>p('Light',w)).find(o=>o.mode==='cc:se:endorCharge');");assert.ok(h.run('offer'));h.run("offer.resolve('Light');");assert.equal(h.run('state.light[0].length'),0);assert.equal(h.run('state.dark[0].length'),0);assert.ok(h.run('state.lost.includes(charge)'));
});

test('Barichs optional battle destiny subtracts from actual opposing total power and incoming attrition',()=>{
 const h=harness();h.run("endorSites(['Light:852']);state.light[0]=[card('Light:1025')];state.dark[0]=[card('Dark:2224'),card('Dark:242')];state.phase=3;battleSession={site:0,segmented:true,initiator:'Light',lightCard:state.light[0][0],darkCard:state.dark[0][0],lightDestiny:5,darkDestiny:5,powerDestiny:{Light:0,Dark:0},attritionDestiny:{Light:0,Dark:0},battleDrawSucceeded:{Light:true,Dark:true},participants:{Light:state.light[0].slice(),Dark:state.dark[0].slice()}};globalThis.before=battleDamagePreview().lightTotal;state.botDeck=[card('Dark:242')];state.botDeck[0].destiny=6;globalThis.w={kind:'battleOutcome',site:0,side:'Light',result:battleDamagePreview()};battleSession.powerResult=w.result;globalThis.offer=endorResponses.flatMap(p=>p('Dark',w)).find(o=>o.mode==='cc:se:endorBarich');");assert.ok(h.run('offer'));h.run("offer.resolve('Dark');");assert.equal(h.run('battleDamagePreview().lightTotal'),h.run('Math.max(0,before-6)'));assert.equal(h.run('battleDamagePreview().darkAttrition'),0);
});
