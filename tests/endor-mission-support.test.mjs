import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './support/endor-harness.mjs';

test('Fenson and Tarl reduce actual optional retrieval from their named Interrupts, without affecting ordinary retrieval',()=>{
 for(const [source,interrupt,amount,expected]of [['Dark:1757','Light:1834',6,3],['Dark:2238','Light:1794',7,4]]){
  const h=harness();h.set('f',{source,interrupt,amount});h.run("endorSites(['Light:852']);state.dark[0]=[card(f.source)];state.lost=Array.from({length:12},()=>card('Light:904'));state.used=[];state.pendingCardView={mode:'optionalRetrieval',side:'Light',card:card(f.interrupt),amount:f.amount,shown:[]};finishCardInformation('Light','retrieve');");assert.equal(h.run('state.used.length'),expected,interrupt);
  h.run("PremiereGame.retrieveForce(state,'Light',2);");assert.equal(h.run('state.used.length'),expected+2,'ordinary retrieval');
 }
});

test('Fenson reduces Off The Edges actual destiny-difference retrieval',()=>{
 const h=harness();h.run("globalThis.cc=catalog.find(c=>isSite(c)&&CloudCityRules.city(c));endorSites(['Dark:853',cc.id]);state.dark[0]=[card('Dark:1757')];state.light[1]=[card('Light:1593')];state.deck=[card('Light:904')];state.deck[0].destiny=7;state.lost=Array.from({length:10},()=>card('Light:904'));state.used=[];ccSettleInterrupt({side:'Light',mode:'cc:offEdge',card:card('Light:1821'),entry:{card:state.light[1][0],slot:1},rule:{pile:'Lost'}},null);");assert.equal(h.run('state.used.length'),4);assert.equal(h.run('state.lost.length'),8);
});

test('Tarl adds four to the actual Spice Mines retrieval when he is the targeted escort',()=>{
 const h=harness();h.run("globalThis.kessel=catalog.find(c=>isSystem(c)&&seName(c,'Kessel'));endorSites([kessel.id]);state.dark[0]=[card('Dark:176')];globalThis.tarl=card('Dark:2238');globalThis.captive=card('Light:1593');captive.captured=true;captive.controller='Dark';tarl.escortedCaptive=captive;state.dark[0][0].occupants=[{role:'passenger',card:tarl}];state.botLost=Array.from({length:12},()=>card('Dark:242'));state.botUsed=[];globalThis.e={card:card('Dark:2330'),target:captive,escort:tarl,site:0};state.locationEffects[0]=[e];progressSpiceMines(0,e);");assert.equal(h.run('state.botUsed.length'),11);
});

test('Drazin protects Special Delivery from Alter and Tarl protects only the Spice Mines Effect targeting him',()=>{
 const h=harness();h.run("endorSites(['Light:852']);state.dark[0]=[card('Dark:540'),card('Dark:2238')];globalThis.delivery=card('Dark:2323');globalThis.spice=card('Dark:2330');state.locationEffects[0]=[{card:spice,escort:state.dark[0][1]}];");assert.equal(h.run('alterTarget(delivery)'),false);assert.equal(h.run('alterTarget(spice)'),false);
 h.run('state.dark[0][0].gameTextCancelled=true;state.dark[0][1].gameTextCancelled=true;');assert.equal(h.run('alterTarget(delivery)'),true);assert.equal(h.run('alterTarget(spice)'),true);
});

test('Dyer at Bunker prevents actual cancellation of Ominous Rumors, while a blank Dyer does not',()=>{
 const h=harness();h.run("endorSites(['Dark:842','Dark:853']);state.dark[1]=[card('Dark:473')];globalThis.e={card:card('Dark:1830'),target:'Dark',site:0};state.locationEffects[0]=[e];cancelLocationEffect(0,e);");assert.ok(h.run('state.locationEffects[0].includes(e)'));
 h.run('state.dark[1][0].gameTextCancelled=true;cancelLocationEffect(0,e);');assert.equal(h.run('state.locationEffects[0].includes(e)'),false);
});
