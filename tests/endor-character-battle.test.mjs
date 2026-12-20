import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './support/endor-harness.mjs';
function battle(h,light,dark,site='Light:852'){
 h.set('fixture',{light,dark,site});h.run("endorSites([fixture.site]);state.light[0]=fixture.light.map(card);state.dark[0]=fixture.dark.map(card);battleSession={site:0,initiator:'Light',participants:{Light:state.light[0].slice(),Dark:state.dark[0].slice()},lightCard:state.light[0][0],darkCard:state.dark[0][0],lightDestiny:5,darkDestiny:5,lightBonus:0,darkBonus:0,extraDraws:{Light:0,Dark:0}};");
}
test('Ewok Spearman and an AT-ST Pilot supply fallback battle destiny; Igar and Drelosyn add actual draws',()=>{
 const h=harness();battle(h,['Light:904','Light:2808'],['Dark:2496']);
 assert.equal(h.run("battleDestinyDrawCount('Light',0,2,'Light')"),1);
 h.run("state.light[0].pop();battleSession.participants.Light=state.light[0].slice();");assert.equal(h.run("battleDestinyDrawCount('Light',0,2,'Light')"),0);
 for(const [vehicle,pilot,count]of [['Dark:2496','Dark:166',1],['Dark:2497','Dark:1518',1],['Dark:2495','Dark:496',1]]){
  h.set('f',{vehicle,pilot});h.run("state.dark[0]=[card(f.vehicle)];state.dark[0][0].occupants=[{role:'pilot',card:card(f.pilot)}];battleSession.participants.Dark=state.dark[0].slice();");
  assert.equal(h.run("battleDestinyDrawCount('Dark',0,0,'Light')"),count,pilot);
 }
 battle(h,['Light:848'],['Dark:541','Dark:2231']);assert.equal(h.run("battleDestinyDrawCount('Dark',0,4,'Light')"),2);
});

test('Dresselian and Navy Trooper enforce the opposing battle-destiny limit only against their specified adversaries',()=>{
 const h=harness();battle(h,['Light:776'],['Dark:2355']);
 h.run("state.dark[0][0].subType='Alien';state.dark[0][0].uniquenessLimit=3;battleSession.extraDraws.Dark=1;");
 assert.equal(h.run("battleDestinyDrawCount('Dark',0,4,'Light')"),1);
 assert.equal(h.run("battleImmunity('Light',state.light[0][0],0)"),4);
 h.run('state.dark[0][0].uniquenessLimit=1;');assert.equal(h.run("battleDestinyDrawCount('Dark',0,4,'Light')"),2);
 battle(h,['Light:848'],['Dark:1756']);h.run("state.light[0]=[card(catalog.find(c=>c.side==='Light'&&SpecialEditionRules.operative(c)).id)];battleSession.participants.Light=state.light[0].slice();battleSession.extraDraws.Light=1;");assert.equal(h.run("battleDestinyDrawCount('Light',0,4,'Light')"),1);
});

test('Logray, Avarik and Elsek modify total battle destiny, including a scout aboard a bike',()=>{
 const h=harness();battle(h,['Light:1574','Light:904'],['Dark:2327','Dark:2229']);
 h.run("state.dark[0][0].occupants=[{role:'pilot',card:card('Dark:535')}];hothBattleDestinyResult('Light',[{value:5}],{});hothBattleDestinyResult('Dark',[{value:5}],{});");
 assert.equal(h.run('battleSession.lightDestiny'),6);assert.equal(h.run('battleSession.darkDestiny'),8);
});

test('Hewex adds power per present trooper; Threepio, AT-ST Pilots, Grond and Tempest Scout 1 add specified attrition',()=>{
 const h=harness();battle(h,['Light:2582','Light:904','Light:2808'],['Dark:1623','Dark:242','Dark:2355']);
 const withHewex=h.run("hothBattlePower('Dark',0)");h.run('state.dark[0][0].gameTextCancelled=true;');assert.equal(withHewex-h.run("hothBattlePower('Dark',0)"),2);
 assert.equal(h.run("battleAttritionAgainst('Dark')"),7);
 battle(h,['Light:848'],['Dark:2497','Dark:1527','Dark:242','Dark:2355']);
 h.run("state.dark[0][0].occupants=[{role:'pilot',card:card('Dark:1518')},{role:'pilot',card:card('Dark:166')}];");
 assert.equal(h.run("battleAttritionAgainst('Light')"),9);
});

test('Janse, Greeve, Watts and Tempest 1 modify each weapon destiny; Lumat and Misik modify the total',()=>{
 const h=harness();battle(h,['Light:543','Light:1610','Light:904'],['Dark:2495']);
 h.run("globalThis.shot={host:state.light[0][0],weapon:card('Light:42'),target:state.dark[0][0],from:0,to:0};");
 assert.equal(h.run("hothWeaponDestiny('Light',shot)"),1);
 h.run("shot.host=card('Light:1526');");assert.equal(h.run("hothWeaponDestiny('Light',shot)"),1);
 h.run("shot.host=state.dark[0][0];shot.weapon=card('Dark:164');shot.host.occupants=[{role:'pilot',card:card('Dark:1543')}];");
 assert.equal(h.run("hothWeaponDestiny('Dark',shot)"),2);
});

test('Solo can cancel one opponents just-drawn battle destiny for two Force, with Chewie or a scout at an exterior site',()=>{
 const h=harness();battle(h,['Light:1025','Light:396'],['Dark:242']);h.run("state.force=[card('Light:904'),card('Light:904')];globalThis.w={kind:'destiny',purpose:'battle',side:'Dark',site:0,draw:{value:5}};globalThis.offers=endorResponses.flatMap(p=>p('Light',w));");
 assert.ok(h.run('offers.length'));assert.equal(h.run("offers[0].resolve('Light')"),true);assert.equal(h.run('w.draw.cancelled'),true);assert.equal(h.run('state.force.length'),0);
 assert.equal(h.run("endorResponses.flatMap(p=>p('Light',{...w,draw:{value:6}})).length"),0);
});

test('Kazak modifies drains at another Ewok site, but not his own site without another Ewok',()=>{
 const h=harness();h.run("endorSites(['Light:852','Light:863']);state.light[0]=[card('Light:1416')];state.light[1]=[card('Light:904')];globalThis.before=V3DrainTrace.snapshot(forceDrainEffects('Light',1),0).total;state.light[0][0].gameTextCancelled=true;");
 assert.equal(h.run("before-V3DrainTrace.snapshot(forceDrainEffects('Light',1),0).total"),1);
});
