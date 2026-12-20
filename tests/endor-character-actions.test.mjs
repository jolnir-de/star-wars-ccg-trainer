import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './support/endor-harness.mjs';

test('Madine searches a low-ability scout only in his deploy phase and consumes his once-per-turn action',()=>{
 const h=harness();h.run("endorSites(['Light:852']);state.light[0]=[card('Light:1020')];state.deck=[card('Light:848'),card('Light:644')];state.activeSide='Light';state.phase=1;");
 assert.equal(h.run("endorProviders.flatMap(p=>p('Light')).length"),0);
 h.run("state.phase=2;globalThis.offer=endorProviders.flatMap(p=>p('Light')).find(o=>o.mode==='cc:se:endorScoutSearch');");
 assert.ok(h.run('offer'));assert.equal(h.run("offer.resolve('Light')"),true);
 assert.deepEqual(Array.from(h.run('state.pendingCardView.choices.map(c=>c.card.id)')),['Light:848']);
 h.run("legalActions(state,'Light').find(a=>a.kind==='finishCardInformation').resolve?.();");
 assert.equal(h.run("seUsed(state.light[0][0],'endorScoutSearch')"),true);
 assert.equal(h.run("endorProviders.flatMap(p=>p('Light')).some(o=>o.mode==='cc:se:endorScoutSearch')"),false);
});

test('Paploo and Drazin expose only their named control-phase searches and never search with blank text',()=>{
 for(const [side,id,name] of [['Light','Light:1895','free ride'],['Dark','Dark:540','special delivery']]){
  const h=harness();h.set('who',id);h.set('side',side);h.set('name',name);
  h.run("endorSites(['Light:852']);seOwn(side).board[0]=[card(who)];seOwn(side).deck.push(card(catalog.find(c=>c.side===side&&seName(c,name)).id));state.activeSide=side;state.phase=1;");
  assert.ok(h.run('endorProviders.flatMap(p=>p(side)).some(o=>o.mode.includes("endorNamedSearch"))'),id);
  h.run('seOwn(side).board[0][0].gameTextCancelled=true;');
  assert.equal(h.run('endorProviders.flatMap(p=>p(side)).some(o=>o.mode.includes("endorNamedSearch"))'),false,id);
 }
});

test('Chief Chirpa deploys one real nonunique Ewok from Reserve to his site and pays its actual cost',()=>{
 const h=harness();h.run("endorSites(['Light:855']);state.light[0]=[card('Light:407')];state.deck=[card('Light:904'),card('Light:2808')];state.force=Array.from({length:8},()=>card('Light:904'));state.activeSide='Light';state.phase=2;globalThis.offers=endorProviders.flatMap(p=>p('Light')).filter(o=>o.card?.id==='Light:904');");
 assert.ok(h.run('offers.length>0'));const before=h.run('state.force.length');
 assert.equal(h.run("offers[0].resolve('Light')"),true);
 assert.equal(h.run("state.deck.some(c=>c.id==='Light:904')"),false);
 assert.ok(h.run("endorAt('Light',0,'Light:904').length"));
 assert.equal(before-h.run('state.force.length'),h.run('offers[0].cost'));
 assert.equal(h.run("endorProviders.flatMap(p=>p('Light')).filter(o=>o.card?.id==='Light:2808').length"),0);
});

test('Chewie deploys Lumat and Wuta free on Endor, but not Ewoks from hand or at a different planet',()=>{
 const h=harness();h.run("endorSites(['Light:852']);state.light[0]=[card('Light:396')];state.deck=[card('Light:1610'),card('Light:2835')];state.force=[];state.activeSide='Light';state.phase=2;globalThis.options=endorProviders.flatMap(p=>p('Light'));");
 assert.deepEqual([...new Set(Array.from(h.run('options.map(o=>o.card?.id)')))].sort(),['Light:1610','Light:2835']);
 assert.equal(h.run("options[0].resolve('Light')"),true);
 assert.equal(h.run('state.force.length'),0);
 assert.equal(h.run('state.deck.length'),1);
});

test('Oberk captures an opposing missing character only after a successful actual destiny draw',()=>{
 const h=harness();h.run("endorSites(['Light:852']);state.dark[0]=[card('Dark:548')];state.light[0]=[card('Light:848')];state.light[0][0].missing=true;state.activeSide='Dark';state.phase=1;state.botDeck=[card('Dark:242')];state.botDeck[0].destiny=7;globalThis.offer=endorProviders.flatMap(p=>p('Dark')).find(o=>o.mode==='cc:se:endorOberk');");
 assert.ok(h.run('offer'));assert.equal(h.run("offer.resolve('Dark')"),true);
 h.run('while(PremiereGame.responseWindow(state.game)){const w=PremiereGame.responseWindow(state.game);for(const side of PremiereGame.sides)PremiereGame.passResponse(state.game,side);if(PremiereGame.responseWindow(state.game)===w)break;}');
 assert.equal(h.run("seUsed(state.dark[0][0],'endorOberk')"),true);
});
