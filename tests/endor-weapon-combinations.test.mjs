import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './support/endor-harness.mjs';

test('Elite Squadron firing discount applies to the first repeating shot only',()=>{
 const h=harness();h.run("endorSites(['Light:852']);globalThis.elite=card('Dark:825');globalThis.w=card('Dark:1551');globalThis.target=card('Light:848');battleSession={site:0};");assert.equal(h.run('weaponShot(w,elite,target,1).cost'),1);
 h.run('battleSession.usedWeapons=[w];battleSession.repeatingWeapon=w;');assert.equal(h.run('weaponShot(w,elite,target,1).cost'),2);
});

test('Greeve can repeat an A280 shot only at the same target, including an adjacent target, for two Force',()=>{
 const h=harness();h.run("endorSites(['Light:852','Dark:861']);state.phase=3;state.light[0]=[card('Light:1526')];state.light[0][0].weapons=[card('Light:42')];state.dark[0]=[card('Dark:2355')];state.dark[1]=[card('Dark:242')];state.force=Array.from({length:6},()=>card('Light:904'));battleSession={site:0,segmented:true,lightCard:null,darkCard:null,participants:{Light:state.light[0].slice(),Dark:state.dark[0].slice()}};globalThis.first=baseBattleWeaponOptions('Light').find(s=>s.target===state.dark[1][0]);");assert.ok(h.run('first.repeats'));h.run('markWeaponFired(first);battleSession.repeatingWeapon=first.weapon;');
 assert.deepEqual(Array.from(h.run("baseBattleWeaponOptions('Light').map(s=>[s.target.id,s.cost])"),v=>Array.from(v)),[['Dark:242',2]]);
});

test('Greeve hits reduce actual target forfeit by three while respecting Delevar protection',()=>{
 const h=harness();h.run("endorSites(['Light:852']);state.light[0]=[card('Light:1526')];state.dark[0]=[card('Dark:2355')];globalThis.target=state.dark[0][0];globalThis.before=cardForfeitValueAt(target,'Dark',0);battleSession={site:0,segmented:true,participants:{Light:state.light[0].slice(),Dark:state.dark[0].slice()},lightLoss:[],darkLoss:[]};applyWeaponResult({host:state.light[0][0],weapon:card('Light:42'),target,effect:'hit'},'Dark',0);");assert.equal(h.run("cardForfeitValueAt(target,'Dark',0)"),h.run('Math.max(0,before-3)'));
});

test('Junkins Concussion Grenade cannot lose own characters matching its destiny',()=>{
 const h=harness();h.run("endorSites(['Light:852']);state.light[0]=[card('Light:2232'),card('Light:848')];state.dark[0]=[card('Dark:242')];state.light[0][1].destiny=3;state.dark[0][0].destiny=3;globalThis.junkin=state.light[0][0];junkin.weapons=[card('Light:515')];globalThis.s={weapon:junkin.weapons[0],host:junkin,target:state.dark[0][0],from:0,targetSlot:0,effect:'concussion'};hothResolveShot('Light',s,3,[{value:3}],()=>{});");assert.ok(h.run("state.light[0].some(c=>c.id==='Light:848')"));assert.equal(h.run('state.dark[0].length'),0);
});
