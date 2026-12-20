import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './support/endor-harness.mjs';
function prepare(h,light=['Light:776'],dark=['Dark:2224','Dark:242']){h.set('f',{light,dark});h.run("endorSites(['Light:852']);state.light[0]=f.light.map(card);state.dark[0]=f.dark.map(card);battleSession={site:0,segmented:true,initiator:'Light',lightCard:state.light[0][0],darkCard:state.dark[0][0],lightDestiny:5,darkDestiny:5,powerDestiny:{Light:0,Dark:0},attritionDestiny:{Light:0,Dark:0},battleDrawSucceeded:{Light:true,Dark:true},participants:{Light:state.light[0].slice(),Dark:state.dark[0].slice()}};");}
test('Marquands optional draw obeys the final Dresselian cap after all additions',()=>{
 const h=harness();prepare(h);h.run("state.dark[0]=[card('Dark:2497'),card(catalog.find(c=>c.side==='Dark'&&c.type==='Character'&&c.subType==='Alien'&&c.uniquenessLimit!==1).id)];state.dark[0][0].occupants=[{role:'pilot',card:card('Dark:1625')},{role:'pilot',card:card('Dark:1543')}];battleSession.participants.Dark=state.dark[0].slice();battleSession.endorAdditionalDraws={Dark:1};");assert.equal(h.run("battleDestinyDrawCount('Dark',0,8)"),1);
});
test('Barich is offered after initial attrition, uses generic destiny and changes the fixed damage result',()=>{
 const h=harness();prepare(h,['Light:848']);h.run("globalThis.w={kind:'battleOutcome',site:0,side:'Light',result:battleDamagePreview()};battleSession.powerResult=w.result;globalThis.before=w.result.lightTotal;state.botDeck=[card('Dark:242')];state.botDeck[0].destiny=6;globalThis.kinds=[];globalThis.original=drawDestinySeries;drawDestinySeries=(side,kind,...args)=>{kinds.push(kind);return original(side,kind,...args);};globalThis.offer=endorResponses.flatMap(p=>p('Dark',w)).find(o=>o.mode==='cc:se:endorBarich');");assert.ok(h.run('offer'));h.run("offer.resolve('Dark');");assert.deepEqual(Array.from(h.run('kinds')),['endorBarich']);assert.equal(h.run('battleDamagePreview().lightTotal'),h.run('Math.max(0,before-6)'));assert.equal(h.run('battleDamagePreview().darkAttrition'),0);
});
test('Existing SE attrition modifiers affect actual Endor damage and damage multipliers are preserved',()=>{
 const h=harness();prepare(h,['Light:848'],['Dark:242']);h.run("globalThis.base=battleDamagePreview();battleSession.seModifiers=[{kind:'attrition',side:'Dark',value:3,source:card('Dark:242')}];battleSession.damageMultipliers=[{multiplier:2,source:card('Dark:242')}];globalThis.changed=battleDamagePreview();");assert.equal(h.run('changed.lightAttrition-base.lightAttrition'),3);assert.equal(h.run('changed.lightDamage'),h.run('base.lightDamage*2'));assert.equal(h.run('changed.darkDamage'),h.run('base.darkDamage*2'));
});
test('Wallen cannot deploy free to a battle at a system battleground',()=>{
 const h=harness();h.run("endorSites(['Light:843']);state.botHand=[card('Dark:2240')];state.botForce=pile('Dark',10);globalThis.w={kind:'battle',site:0,side:'Dark'};");assert.equal(h.run("endorResponses.flatMap(p=>p('Dark',w)).some(o=>o.card?.id==='Dark:2240')"),false);
});
