import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './support/endor-harness.mjs';

test('Endor attached weapons enforce their printed deploy hosts and exact costs',()=>{
 const h=harness();
 for(const [weapon,host,cost]of [['Light:42','Light:543',2],['Light:42','Light:1593',null],['Light:256','Light:1526',2],['Light:399','Light:396',0],['Light:399','Light:2822',4],['Light:399','Light:543',null],['Light:896','Light:904',1],['Light:903','Light:904',0],['Light:903','Light:2808',2],['Dark:164','Dark:2497',1],['Dark:164','Dark:2495',null],['Dark:2181','Dark:242',0],['Dark:2181','Dark:2355',2],['Dark:2329','Dark:2327',1],['Dark:2329','Dark:956',2]]){
  h.set('f',{weapon,host});assert.equal(h.run('weaponDeployCost(card(f.weapon),card(f.host))'),cost,weapon+' on '+host);
 }
});

test('Bowcaster, blasters and bike cannon calculate actual shots with printed targets, costs, draws and bonuses',()=>{
 const h=harness();h.run("endorSites(['Light:852']);globalThis.target=card('Dark:242');");
 for(const [weapon,host,cost,draws,bonus,effect]of [['Light:399','Light:396',0,2,0,'zero'],['Light:399','Light:2822',3,2,0,'hit'],['Light:256','Light:543',1,1,0,'hit'],['Dark:164','Dark:2497',1,1,1,'hit'],['Dark:2181','Dark:242',0,1,0,'hit'],['Dark:2181','Dark:2355',1,1,0,'hit'],['Dark:2329','Dark:2327',0,1,1,'hit']]){
  h.set('f',{weapon,host});h.run('globalThis.shot=weaponShot(card(f.weapon),card(f.host),target,2);');assert.ok(h.run('shot'),weapon);
  for(const [k,v]of Object.entries({cost,draws,bonus,effect}))assert.equal(h.run('shot.'+k),v,weapon+' '+k);
 }
 h.run("globalThis.bow=card('Light:896');");assert.equal(h.run("weaponShot(bow,card('Light:904'),card('Dark:2495'),7)"),null);
});

test('Ewok Bow counts other armed Ewoks present and Lumat adds to total weapon destiny only once',()=>{
 const h=harness();h.run("endorSites(['Light:852']);state.light[0]=[card('Light:904'),card('Light:2808'),card('Light:1610')];state.light[0][0].weapons=[card('Light:896')];state.light[0][1].weapons=[card('Light:896')];globalThis.s=weaponShot(state.light[0][0].weapons[0],state.light[0][0],card('Dark:242'),1);Object.assign(s,{from:0,host:state.light[0][0],weapon:state.light[0][0].weapons[0]});");
 assert.equal(h.run('s.bonus'),1);assert.equal(h.run("seWeaponTotalRows('Light',s).reduce((n,r)=>n+r.value,0)"),1);
 h.run('state.light[0][1].gameTextCancelled=true;');assert.equal(h.run("weaponShot(state.light[0][0].weapons[0],state.light[0][0],card('Dark:242'),1).bonus"),1);
});

test('A280 reaches a target at the adjacent site and adds 2 only if its warrior is alone',()=>{
 const h=harness();h.run("endorSites(['Light:852','Dark:861']);state.phase=3;state.activeSide='Light';state.light[0]=[card('Light:543')];state.light[0][0].weapons=[card('Light:42')];state.dark[0]=[card('Dark:2355')];state.dark[1]=[card('Dark:242')];battleSession={site:0,segmented:true,participants:{Light:state.light[0].slice(),Dark:state.dark[0].slice()},lightCard:null,darkCard:null};globalThis.shots=baseBattleWeaponOptions('Light');");
 assert.ok(h.run('shots.some(s=>s.target===state.dark[1][0]&&s.bonus===2&&s.targetSlot===1)'));
 h.run("state.light[0].push(card('Light:848'));battleSession.participants.Light=state.light[0].slice();");assert.ok(h.run("baseBattleWeaponOptions('Light').some(s=>s.target===state.dark[1][0]&&s.bonus===0)"));
});

test('Repeated E-11B and Dual Cannon shots cost 2 after the first shot and Elite Squadron reduces blaster firing cost',()=>{
 const h=harness();h.run("endorSites(['Light:852']);state.phase=3;state.light[0]=[card('Light:543')];state.light[0][0].weapons=[card('Light:256')];state.dark[0]=[card('Dark:2355')];state.force=Array.from({length:6},()=>card('Light:904'));battleSession={site:0,segmented:true,participants:{Light:state.light[0].slice(),Dark:state.dark[0].slice()},lightCard:null,darkCard:null};globalThis.first=baseBattleWeaponOptions('Light')[0];battleSession.usedWeapons=[first.weapon];battleSession.repeatingWeapon=first.weapon;");
 assert.ok(h.run('first.repeats'));assert.equal(h.run("baseBattleWeaponOptions('Light')[0].cost"),2);
 h.run("globalThis.elite=card('Dark:825');");assert.equal(h.run("weaponShot(card('Dark:2181'),elite,card('Light:904'),1).cost"),0);
});

test('Ewok Spear adds one power to its bearer and bike cannon adds two craft power, only with live weapon text',()=>{
 const h=harness();h.run("endorSites(['Light:852']);state.light[0]=[card('Light:904')];globalThis.c=state.light[0][0];globalThis.before=cardPowerModifier(c,'Light',0);c.weapons=[card('Light:903')];");assert.equal(h.run("cardPowerModifier(c,'Light',0)-before"),1);
 h.run("state.dark[0]=[card('Dark:2327')];globalThis.bike=state.dark[0][0];bike.occupants=[{role:'pilot',card:card('Dark:242')}];globalThis.bp=craftStats(bike,0).power;bike.weapons=[card('Dark:2329')];");assert.equal(h.run('craftStats(bike,0).power-bp'),2);
 h.run('bike.weapons[0].gameTextCancelled=true;');assert.equal(h.run('craftStats(bike,0).power-bp'),0);
});
