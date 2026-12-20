import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './support/endor-harness.mjs';

test('Drazin may take two additional actual Lost-Pile cards into hand after completing Special Delivery',()=>{
 const h=harness();h.run("globalThis.prison=catalog.find(c=>isSite(c)&&PremiereLocations.prison(c));endorSites([prison.id]);state.dark[0]=[card('Dark:540')];globalThis.drazin=state.dark[0][0];globalThis.captive=card('Light:848');state.botLost=Array.from({length:5},()=>card('Dark:242'));state.botHand=[];state.locationEffects[0]=[{card:card('Dark:2323'),site:0,target:'Dark'}];ccCaptiveReward(captive,drazin,0);state.pendingCardView.choose(state.pendingCardView.choices[0]);");
 assert.ok(h.run('state.pendingCardView'));assert.equal(h.run('state.botHand.length'),1);
 h.run("state.pendingCardView.choose(state.pendingCardView.choices.find(c=>c.card));state.pendingCardView.choose(state.pendingCardView.choices.find(c=>c.card));");assert.equal(h.run('state.botHand.length'),3);
});

test('Ewok Glider draws real destiny and hits only above defense after the printed minus one, once per turn',()=>{
 const h=harness();h.run("endorSites(['Light:852']);state.phase=3;state.light[0]=[card('Light:899')];state.light[0][0].occupants=[{role:'driver',card:card('Light:2808')}];state.dark[0]=[card('Dark:242')];battleSession={site:0,participants:{Light:state.light[0].slice(),Dark:state.dark[0].slice()},lightLoss:[],darkLoss:[]};state.deck=[card('Light:904')];state.deck[0].destiny=7;globalThis.offer=endorProviders.flatMap(p=>p('Light')).find(o=>o.mode==='cc:se:endorGlider'&&o.target===state.dark[0][0]);");assert.ok(h.run('offer'));h.run("offer.resolve('Light');");assert.ok(h.run('battleSession.hitUnits.Dark.includes(state.dark[0][0])'));assert.equal(h.run("endorProviders.flatMap(p=>p('Light')).some(o=>o.mode==='cc:se:endorGlider')"),false);
});

test('Orrimaarko causes mandatory two Force loss after winning a battle against an Imperial',()=>{
 const h=harness();h.run("endorSites(['Light:852']);state.light[0]=[card('Light:1860')];state.dark[0]=[card('Dark:242')];state.game.executing=true;state.game.playerSide='Dark';state.botDeck=Array.from({length:8},()=>card('Dark:242'));endBattleTiming(0,{lightTotal:10,darkTotal:5},{Light:state.light[0].slice(),Dark:state.dark[0].slice()});");assert.equal(h.run('state.pendingForceLoss?.payer'),'Dark');assert.equal(h.run('state.pendingForceLoss?.remaining'),2);
});
