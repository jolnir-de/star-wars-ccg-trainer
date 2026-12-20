import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './support/endor-harness.mjs';
function prepare(h,light,dark){h.set('f',{light,dark});h.run("endorSites(['Light:852']);state.phase=3;state.activeSide='Light';state.light[0]=f.light.map(card);state.dark[0]=f.dark.map(card);battleSession={site:0,segmented:true,segment:'weapons',initiator:'Light',lightCard:null,darkCard:null,participants:{Light:state.light[0].slice(),Dark:state.dark[0].slice()}};");}
test('Wicket excludes an opposing present character after an actual successful draw, once per battle',()=>{
 const h=harness();prepare(h,['Light:2808'],['Dark:242']);h.run("state.deck=[card('Light:904')];state.deck[0].destiny=7;globalThis.offer=endorProviders.flatMap(p=>p('Light')).find(o=>o.mode==='cc:se:endorWicket');");assert.ok(h.run('offer'));assert.equal(h.run("offer.resolve('Light')"),true);assert.ok(h.run('battleSession.excludedUnits.has(state.dark[0][0])'));assert.equal(h.run('state.deck.length'),0);assert.equal(h.run("endorProviders.flatMap(p=>p('Light')).some(o=>o.mode==='cc:se:endorWicket')"),false);
});
test('Marquand may add a draw with Watts aboard his vehicle, with a genuine option to decline',()=>{
 const h=harness();prepare(h,['Light:848'],['Dark:2498']);h.run("state.dark[0][0].occupants=[{role:'pilot',card:card('Dark:1625')},{role:'passenger',card:card('Dark:1543')}];globalThis.before=battleDestinyDrawCount('Dark',0,4,'Light');globalThis.offer=endorProviders.flatMap(p=>p('Dark')).find(o=>o.mode==='cc:se:endorMarquand');");assert.ok(h.run('offer'));assert.equal(h.run("battleDestinyDrawCount('Dark',0,4,'Light')"),h.run('before'));h.run("offer.resolve('Dark');");assert.equal(h.run("battleDestinyDrawCount('Dark',0,4,'Light')"),h.run('before+1'));
});
test('Chewie can roar to reset weapon defense to 4, once for the current targeting action',()=>{
 const h=harness();prepare(h,['Light:396'],['Dark:242']);h.run("globalThis.w={kind:'weaponTarget',side:'Dark',site:0,shot:{target:state.light[0][0],weapon:card('Dark:2181'),host:state.dark[0][0],defense:2}};globalThis.offer=endorResponses.flatMap(p=>p('Light',w)).find(o=>o.mode==='cc:se:endorRoar');");assert.ok(h.run('offer'));h.run("offer.resolve('Light');");assert.equal(h.run('w.shot.defense'),4);assert.equal(h.run("endorResponses.flatMap(p=>p('Light',w)).some(o=>o.mode==='cc:se:endorRoar')"),false);
});
test('Igar pays two Force to cancel and redraw his battle destiny with Veers, not an opponents draw',()=>{
 const h=harness();prepare(h,['Light:848'],['Dark:496']);h.run("state.dark[0].push(card(catalog.find(c=>c.side==='Dark'&&ccPersona(c,'Veers')).id));battleSession.participants.Dark=state.dark[0].slice();state.botForce=[card('Dark:242'),card('Dark:242')];globalThis.w={kind:'destiny',purpose:'battle',side:'Dark',draw:{value:1}};globalThis.offer=endorResponses.flatMap(p=>p('Dark',w)).find(o=>o.mode==='cc:se:endorIgarRedraw');");assert.ok(h.run('offer'));h.run("offer.resolve('Dark');");assert.equal(h.run('w.draw.cancelled'),true);assert.equal(h.run('w.redraw'),true);assert.equal(h.run('state.botForce.length'),0);
});
test('Misik may add his vehicles maneuver once when with Barich in battle',()=>{
 const h=harness();prepare(h,['Light:848'],['Dark:2327','Dark:2224']);h.run("state.dark[0][0].occupants=[{role:'pilot',card:card('Dark:547')}];globalThis.before=hothBattlePower('Dark',0);globalThis.offer=endorProviders.flatMap(p=>p('Dark')).find(o=>o.mode==='cc:se:endorMisik');");assert.ok(h.run('offer'));h.run("offer.resolve('Dark');");assert.equal(h.run("hothBattlePower('Dark',0)-before"),5);
});
