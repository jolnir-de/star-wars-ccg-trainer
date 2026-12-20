import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './support/endor-harness.mjs';

test('Janse using Sorry About The Mess with an A280 against an adjacent character makes that Interrupt Used',()=>{
 for(const [to,used]of [[0,false],[1,true]]){
  const h=harness();h.set('to',to);h.run("endorSites(['Light:852','Dark:861']);state.light[0]=[card('Light:543')];state.dark[to]=[card('Dark:242')];globalThis.s={host:state.light[0][0],weapon:card('Light:42'),target:state.dark[to][0],from:0,targetSlot:to,defense:1};globalThis.interrupt=card('Light:2308');withShipWeaponResponse({kind:'weaponTarget',side:'Light',shot:s,site:to},()=>{});finishPileInterrupt({side:'Light',card:interrupt,shot:s,rule:{pile:'Lost'}});");
  assert.equal(h.run('state.used.includes(interrupt)'),used);assert.equal(h.run('state.lost.includes(interrupt)'),!used);
 }
});

test('Junkin can add or subtract one from his Concussion Grenade destiny only once per draw',()=>{
 const h=harness();h.run("endorSites(['Light:852']);state.light[0]=[card('Light:2232')];state.endorWeaponAction={host:state.light[0][0],weapon:card('Light:515')};globalThis.w={kind:'destiny',purpose:'weapon',side:'Light',draw:{value:3}};globalThis.offers=endorResponses.flatMap(p=>p('Light',w)).filter(o=>o.mode==='cc:se:endorJunkinDraw');");assert.equal(h.run('offers.length'),2);h.run("offers.find(o=>o.args.at(-1)===-1).resolve('Light');");assert.equal(h.run('w.draw.value'),2);assert.equal(h.run("endorResponses.flatMap(p=>p('Light',w)).some(o=>o.mode==='cc:se:endorJunkinDraw')"),false);
});

test('Junkins immunity also protects him from his grenade when its destiny is zero',()=>{
 const h=harness();h.run("endorSites(['Light:852']);state.light[0]=[card('Light:2232')];globalThis.junkin=state.light[0][0];junkin.weapons=[card('Light:515')];hothResolveShot('Light',{host:junkin,weapon:junkin.weapons[0],effect:'concussion',from:0,targetSlot:0},0,[{value:0}],()=>{});");assert.ok(h.run('state.light[0].includes(junkin)'));assert.equal(h.run('junkin.weapons.length'),0);
});
