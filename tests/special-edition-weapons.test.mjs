import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './support/special-edition-harness.mjs';
test('Disruptor Pistol discounts non-unique warriors both when deploying and firing, and destroys instead of marking hit',()=>{
 const h=harness();h.run("globalThis.w=card('Light:739');globalThis.host=card('Light:2052');globalThis.target=card('Dark:2355');");
 assert.equal(h.run('weaponDeployCost(w,host)'),1);
 assert.equal(h.run('weaponShot(w,host,target,2).cost'),0);
 assert.equal(h.run('weaponShot(w,host,target,2).effect'),'destroy');
});
test('Leia’s rifle destroys her target; Lando’s rifle retains a normal hit result',()=>{
 const h=harness();h.run("globalThis.leia=card(catalog.find(c=>c.side==='Light'&&ccPersona(c,'Leia')&&PremiereUnits.hasSkill(c,'warrior')).id);globalThis.lando=card(catalog.find(c=>c.side==='Light'&&ccPersona(c,'Lando')&&PremiereUnits.hasSkill(c,'warrior')).id);globalThis.target=card('Dark:2355');");
 assert.equal(h.run("weaponDeployCost(card('Light:1502'),leia)"),0);
 assert.equal(h.run("weaponShot(card('Light:1502'),leia,target,2).effect"),'destroy');
 assert.equal(h.run("weaponShot(card('Light:1474'),lando,target,2).effect"),'hit');
});
test('Intruder Missile restricts its host and target, and gains +3 only after a different weapon targeted that card this turn',()=>{
 const h=harness();h.run("globalThis.missile=card('Light:1325');globalThis.host=card('Light:340');globalThis.target=card('Dark:2712');");
 assert.equal(h.run('weaponDeployCost(missile,host)'),0);
 assert.equal(h.run("weaponDeployCost(missile,card('Light:2838'))"),null);
 assert.equal(h.run("weaponShot(missile,host,card('Dark:2599'),3)"),null);
 assert.equal(h.run('weaponShot(missile,host,target,3).bonus'),0);
 h.run("state.seWeaponTargets=[{turn:state.game.timing.turn,target:target.instanceId,weapon:'other'}]");
 assert.equal(h.run('weaponShot(missile,host,target,3).bonus'),3);
 h.run('state.seWeaponTargets[0].turn--');
 assert.equal(h.run('weaponShot(missile,host,target,3).bonus'),0);
});
test('All twelve Special Edition weapons have concrete deployment and firing definitions',()=>{
 const h=harness();
 assert.equal(h.run("catalog.filter(c=>c.set==='7'&&c.type==='Weapon').length"),12);
 assert.equal(h.run("catalog.filter(c=>c.set==='7'&&c.type==='Weapon').every(c=>PremiereWeapons.definition(c)&&typeof PremiereWeapons.definition(c).deploy==='function')"),true);
});
