import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './support/endor-harness.mjs';

test('Accelerate may change a vehicle-duel result after destiny without modifying that destiny',()=>{
 const h=harness();h.run("endorSites(['Light:852']);state.dark[0]=[card('Dark:2327')];state.light[0]=[card('Light:2328')];globalThis.ours=state.dark[0][0],theirs=state.light[0][0];ours.occupants=[{role:'pilot',card:card('Dark:242')}];state.hand=[];state.botHand=[card('Dark:52')];state.botDeck=[{...card('Dark:242'),destiny:0}];state.deck=[{...card('Light:904'),destiny:6}];globalThis.finished=0;endorVehicleDuel('Dark',card('Dark:1144'),ours,theirs,()=>finished++);globalThis.frame=PremiereGame.responseWindow(state.game),offer=ccInterruptOptions('Dark',frame).find(o=>o.mode.endsWith(':accelerateResponse'));");
 assert.ok(h.run('offer'));assert.equal(h.run('frame.draw.value'),0);
 h.run("if(frame.priority!=='Dark')resolveResponsePass(frame.priority);announceHothInterrupt('Dark',offer,frame);for(let n=0;n<12&&PremiereGame.responseWindow(state.game);n++)resolveResponsePass(PremiereGame.responseWindow(state.game).priority);");
 assert.equal(h.run('frame.draw.value'),0);assert.equal(h.run('finished'),1);
 assert.equal(h.run('state.dark[0].includes(ours)'),true);assert.equal(h.run('state.light[0].includes(theirs)'),false);
});
test('Accelerate remains a valid late response to real remote artillery outside a battle and clears its draw context',()=>{
 for(const accelerate of [false,true]){
  const h=harness();h.set('accelerate',accelerate);h.run("endorSites(['Light:852']);state.phase=1;state.activeSide='Light';state.light[0]=[card('Light:848'),card(catalog.find(c=>c.side==='Light'&&isPowerDroid(c)).id)];state.light[0][0].attachments=[card('Light:135')];state.locationWeapons={0:[card('Light:161')]};state.dark[0]=[card('Dark:2327')];globalThis.bike=state.dark[0][0];bike.occupants=[{role:'pilot',card:card('Dark:242')}];state.hand=[];state.botHand=accelerate?[card('Dark:52')]:[];state.deck=[{...card('Light:904'),destiny:5}];globalThis.artillery=hothActionOptions('Light').find(o=>o.mode==='artilleryFire'&&o.shot.target===bike);");
  assert.ok(h.run('artillery'));
  h.run("playHothAction('Light',...artillery.args);for(let n=0;n<4&&PremiereGame.responseWindow(state.game)?.kind==='weaponTarget';n++)resolveResponsePass(PremiereGame.responseWindow(state.game).priority);");
  if(accelerate){h.run("globalThis.frame=PremiereGame.responseWindow(state.game),offer=ccInterruptOptions('Dark',frame).find(o=>o.mode.endsWith(':accelerateResponse'));");assert.ok(h.run('offer'));h.run("if(frame.priority!=='Dark')resolveResponsePass(frame.priority);announceHothInterrupt('Dark',offer,frame);for(let n=0;n<12&&PremiereGame.responseWindow(state.game);n++)resolveResponsePass(PremiereGame.responseWindow(state.game).priority);");}
  h.run("for(const w of(state.ruleResponses??[]).slice())if(w.ship===bike)finishQueuedRuleResponse(w);");
  assert.equal(h.run('state.dark[0].includes(bike)'),accelerate);
  assert.equal(h.run('state.endorWeaponAction==null'),true);
 }
});

test('Accelerate after an opposing weapon destiny updates the real maneuver defense and prevents the hit',()=>{
 for(const accelerate of [false,true]){
  const h=harness();h.set('accelerate',accelerate);h.run("endorSites(['Light:852']);state.phase=3;state.activeSide='Light';state.light[0]=[card('Light:848')];state.light[0][0].weapons=[card('Light:42')];state.dark[0]=[card('Dark:2327')];globalThis.bike=state.dark[0][0];bike.occupants=[{role:'pilot',card:card('Dark:242')}];state.hand=[];state.botHand=accelerate?[card('Dark:52')]:[];state.deck=[{...card('Light:904'),destiny:6}];battleSession={site:0,lightCard:null,darkCard:null,segmented:true,segment:'weapons',weaponTurn:'Light',participants:{Light:state.light[0].slice(),Dark:state.dark[0].slice()},lightLoss:[],darkLoss:[],hitUnits:{Light:[],Dark:[]}};globalThis.shot=baseBattleWeaponOptions('Light').find(s=>s.target===bike),finished=0;shootWeapon('Light',shot,()=>finished++);for(let n=0;n<4&&PremiereGame.responseWindow(state.game)?.kind==='weaponTarget';n++)resolveResponsePass(PremiereGame.responseWindow(state.game).priority);");
  if(accelerate){h.run("globalThis.frame=PremiereGame.responseWindow(state.game),offer=ccInterruptOptions('Dark',frame).find(o=>o.mode.endsWith(':accelerateResponse'));");assert.ok(h.run('offer'));assert.equal(h.run('frame.draw.value'),6);h.run("if(frame.priority!=='Dark')resolveResponsePass(frame.priority);announceHothInterrupt('Dark',offer,frame);for(let n=0;n<12&&PremiereGame.responseWindow(state.game);n++)resolveResponsePass(PremiereGame.responseWindow(state.game).priority);");assert.equal(h.run('frame.draw.value'),6);}
  assert.equal(h.run('finished'),1);assert.equal(h.run('battleSession.hitUnits.Dark.includes(bike)'),!accelerate);
  assert.equal(h.run('battleSession.weaponResults.at(-1).defense'),accelerate?7:5);
 }
});

test('Accelerate may update a firing vehicles maneuver in the actual Power Harpoon comparison',()=>{
 const h=harness();h.run("endorSites(['Light:852']);state.phase=3;state.activeSide='Dark';state.dark[0]=[card('Dark:2327')];state.light[0]=[card('Light:404')];globalThis.bike=state.dark[0][0],target=state.light[0][0],weapon=card('Light:1929');weapon.owner='Dark';weapon.controller='Dark';bike.occupants=[{role:'pilot',card:card('Dark:242')}];bike.weapons=[weapon];state.hand=[];state.botHand=[card('Dark:52')];state.botDeck=[{...card('Dark:242'),destiny:2}];battleSession={site:0,lightCard:null,darkCard:null,segmented:true,segment:'weapons',weaponTurn:'Dark',participants:{Light:state.light[0].slice(),Dark:state.dark[0].slice()},lightLoss:[],darkLoss:[],hitUnits:{Light:[],Dark:[]}};globalThis.shot=baseBattleWeaponOptions('Dark').find(s=>s.weapon===weapon&&s.target===target),finished=0;shootWeapon('Dark',shot,()=>finished++);for(let n=0;n<4&&PremiereGame.responseWindow(state.game)?.kind==='weaponTarget';n++)resolveResponsePass(PremiereGame.responseWindow(state.game).priority);globalThis.frame=PremiereGame.responseWindow(state.game),offer=ccInterruptOptions('Dark',frame).find(o=>o.mode.endsWith(':accelerateResponse'));");
 assert.ok(h.run('offer'));h.run("if(frame.priority!=='Dark')resolveResponsePass(frame.priority);announceHothInterrupt('Dark',offer,frame);for(let n=0;n<12&&PremiereGame.responseWindow(state.game);n++)resolveResponsePass(PremiereGame.responseWindow(state.game).priority);");
 assert.equal(h.run('finished'),1);assert.equal(h.run('!!target.crashed'),true);assert.equal(h.run('frame.draw.value'),2);
});
