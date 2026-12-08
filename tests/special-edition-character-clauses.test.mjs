import test from 'node:test';
import assert from 'node:assert/strict';
import {harness,modules} from './support/special-edition-harness.mjs';
import {readFileSync} from 'node:fs';
test('browser, builder and rule harness use exactly the same ordered Special Edition modules',()=>{
 const expected=modules.map(m=>'v3/engine/special-edition-'+m+'.js');
 for(const p of ['v3.html','scripts/build-web.mjs']){
  const source=readFileSync(new URL('../'+p,import.meta.url),'utf8'),found=[...source.matchAll(/"(v3\/engine\/special-edition-[a-z-]+\.js)"/g)].map(m=>m[1]);
  assert.deepEqual(found,expected,p);
 }
});
test('Niado cannot receive or use weapons or devices and Bowcaster deploys for X=1 on Wookiee',()=>{
 const h=harness();h.run("globalThis.niado=card('Dark:1772');globalThis.wookiee=card('Light:2822');globalThis.blaster=card('Dark:1264');globalThis.bow=card('Light:318');");
 assert.equal(h.run('weaponDeployCost(blaster,niado)'),null);assert.equal(h.run('PremiereUnits.canUseWeapon(state,niado,blaster)'),false);assert.equal(h.run('weaponDeployCost(bow,wookiee)'),1);
});
test('Gela and Outer Rim Scout receive their printed host discounts only aboard their own Independent starship',()=>{
 const h=harness();h.run("globalThis.ship=card(catalog.find(c=>c.type==='Starship'&&c.side==='Dark'&&c.characteristics.includes('Independent (starship)')).id);globalThis.gela=card('Dark:1015');globalThis.scout=card('Dark:1876');globalThis.imperial=card('Dark:2712');");
 assert.equal(h.run("seCrewCostForHost(gela,ship,'Dark',4)"),0);assert.equal(h.run("seCrewCostForHost(scout,ship,'Dark',4)"),3);assert.equal(h.run("seCrewCostForHost(scout,imperial,'Dark',4)"),4);
});
test('On Target prevents pilot ability but preserves the ability of a passenger aboard the target',()=>{
 const h=harness();h.run("state.locations=[card('Light:1427')];state.light=[[card('Light:1663')]];state.dark=[[]];globalThis.ship=state.light[0][0];globalThis.pilot=card('Light:2052'),passenger=card('Light:1593');PremiereUnits.add(ship,pilot,'pilot','Light');PremiereUnits.add(ship,passenger,'passenger','Light');globalThis.passengerAbilityBefore=battleAbilityAt(passenger,0);seTargetTurn(ship,card('Dark:2567'),'immobile',state.game.timing.turn+1);");
 assert.equal(h.run('battleAbilityAt(pilot,0)'),0);assert.equal(h.run('battleAbilityAt(passenger,0)'),h.run('passengerAbilityBefore'));assert.equal(h.run('cardAbility(passenger)'),4);
});
test('Trooper text changes the Interrupt destination only while a battle is at the specified site or related site',()=>{
 const h=harness();h.run("state.locations=[card('Light:2448')];state.light=[[]];state.dark=[[card('Dark:2235')]];battleSession={site:0,participants:{Light:[],Dark:state.dark[0]}};globalThis.charge=card(catalog.find(c=>seName(c,'Trooper Charge')).id);");
 assert.equal(h.run('seInterruptBecomesUsed({card:charge})'),true);h.run('battleSession=null;');assert.equal(h.run('seInterruptBecomesUsed({card:charge})'),false);
});
test('Hoth Sentry is not empowered by McQuarrie aboard a ship at the Hoth system',()=>{
 const h=harness();h.run("state.locations=[card(catalog.find(c=>c.side==='Light'&&seName(c,'Hoth')).id)];state.light=[[card('Light:1663')]];state.dark=[[]];PremiereUnits.add(state.light[0][0],card('Light:1024'),'passenger','Light');globalThis.sentry=card('Light:1164');");
 assert.equal(h.run('seSentryEmpowered(sentry)'),false);
});

test('in SE, Lando conversion costs no Force, transfers legal attachments and is blocked by Dark Lobot present with Lando',()=>{
 const h=harness();h.run("state.locations=[card('Dark:456')];state.light=[[]];state.dark=[[card('Dark:1465')]];state.phase=2;state.activeSide='Light';state.force=[];globalThis.old=state.dark[0][0];globalThis.lando=card(catalog.find(c=>c.side==='Light'&&c.type==='Character'&&ccPersona(c,'Lando')).id);state.hand=[lando];globalThis.options=seProviders.flatMap(p=>p('Light')).filter(o=>o.mode==='cc:se:convertLando');");assert.equal(h.run('options.length'),1);assert.equal(h.run('options[0].cost'),0);h.run("state.dark[0].push(card('Dark:1561'))");assert.equal(h.run("seProviders.flatMap(p=>p('Light')).some(o=>o.mode==='cc:se:convertLando')"),false);h.run("state.dark[0].pop();globalThis.responsesBefore=state.ruleResponses?.length??0;options[0].resolve('Light');");assert.equal(h.run('state.light[0].includes(lando)'),true);assert.equal(h.run('state.botLost.includes(old)'),true);assert.equal(h.run('state.ruleResponses?.length??0'),h.run('responsesBefore'));
});

test('a starship captured and stolen during battle cannot join either party in that battle',()=>{
 const h=harness();h.run("state.locations=[card('Light:2849')];state.light=[[card('Light:2838')]];state.dark=[[card('Dark:2712')]];globalThis.target=state.light[0][0];battleSession={site:0,segmented:true,participants:{Light:[target],Dark:state.dark[0]}};globalThis.result=takeStolenTableCard('Dark',card(catalog.find(c=>seName(c,'Tractor Beam')).id),seEntry(target));");assert.equal(h.run('result'),true);assert.equal(h.run('state.dark[0].includes(target)'),true);assert.equal(h.run('excludedFromCurrentBattle(target)'),true);assert.equal(h.run("activeBattleUnits('Dark').includes(target)"),false);
});
