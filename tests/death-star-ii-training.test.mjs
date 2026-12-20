import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './support/death-star-ii-harness.mjs';
function board(){const h=harness();h.run("battleSession=null;state.pendingCardView=null;state.pendingForceLoss=null;state.botTurn=null;state.game.responses=[];state.tableEffects=[];state.locationEffects={};state.locationWeapons={};state.locations=[card('Light:598'),card('Light:2447'),card('Light:1693')];state.light=[[],[],[]];state.dark=[[],[],[]];state.locationOrder=[0,1,2];state.activeSide='Light';state.phase=2;state.force=Array.from({length:12},()=>card('Light:2052'));state.botDeck=Array.from({length:12},()=>card('Dark:242'));globalThis.luke=card('Light:2304');luke.dagobahApprentice=true;luke.attachments=[{...card('Light:1332'),dagobahJediTest:5}];state.light[1].push(luke);globalThis.vader=card('Dark:1581');state.dark[1].push(vader);state.hand=[card('Light:2883')];");return h;}
const deploy=h=>h.run("ds2Providers.flatMap(p=>p('Light')).find(o=>o.mode==='cc:ds2:testSixDeploy').resolve('Light');globalThis.effect=ds2TestSix('Light')[0];state.game.responses=[];");
const attempts=h=>h.run("ds2Providers.flatMap(p=>p('Light')).filter(o=>o.mode==='cc:ds2:testSixAttempt').length");
test('Test 6 targets trained Luke or Leia outside Dagobah, never an untrained Skywalker, Jedi, or second pending test',()=>{
 const h=board();assert.equal(h.run("ds2Providers.flatMap(p=>p('Light')).filter(o=>o.mode==='cc:ds2:testSixDeploy').length"),1);
 h.run("luke.attachments=[]");assert.equal(h.run("ds2Providers.flatMap(p=>p('Light')).filter(o=>o.mode==='cc:ds2:testSixDeploy').length"),0);
 h.run("luke.attachments=[{...card('Light:1332'),dagobahJediTest:5}];luke.ability=6");assert.equal(h.run("ds2Providers.flatMap(p=>p('Light')).filter(o=>o.mode==='cc:ds2:testSixDeploy').length"),0);
 h.run("globalThis.leia=card('Light:644');leia.attachments=[{...card('Light:1332'),dagobahJediTest:5}];state.light[1]=[leia]");deploy(h);assert.equal(h.run('effect.target===leia'),true);assert.equal(h.run('effect.mentor'),undefined);
 h.run("state.hand.push(card('Light:2883'))");assert.equal(h.run("ds2Providers.flatMap(p=>p('Light')).filter(o=>o.mode==='cc:ds2:testSixDeploy').length"),0);
});
test('Test 6 keeps the exact target and permits a non-frozen captive but excludes frozen or missing targets',()=>{
 const h=board();deploy(h);h.run("state.phase=4;state.light[1]=[];luke.captured=true;luke.controller='Dark';vader.escortedCaptive=luke");assert.equal(attempts(h),1);
 h.run('luke.frozen=true');assert.equal(attempts(h),0);h.run("delete luke.frozen;delete vader.escortedCaptive;delete luke.captured;delete luke.controller;luke.missing=true;state.light[1]=[luke]");assert.equal(attempts(h),0);
 h.run("delete luke.missing;state.light[1]=[];state.light[0]=[luke]");assert.equal(attempts(h),0);
});
test('Test 6 adds Deploy timing to Save You It Can only on Dagobah and keeps the optional Move timing',()=>{
 const h=board();deploy(h);h.run("state.se={objectives:{Light:{card:card('Light:5740'),flipped:true}},history:[],turnEffects:[]};state.light[1]=[];state.light[0]=[luke];state.dark[1]=[];state.phase=2");
 assert.equal(h.run("ds2Providers.flatMap(p=>p('Light')).some(o=>o.mode==='cc:se:returnCharacter')"),true);
 h.run('state.phase=4');assert.equal(h.run("seProviders.flatMap(p=>p('Light')).some(o=>o.mode==='cc:se:returnCharacter')"),true);
 h.run('state.light[0]=[];state.light[1]=[luke];state.phase=2');assert.equal(h.run("ds2Providers.flatMap(p=>p('Light')).some(o=>o.mode==='cc:se:returnCharacter')"),false);
});
test('Test 6 cancels a legally initiated battle at Vader’s site after paying its cost',()=>{
 const h=board();deploy(h);h.run("state.phase=3;state.battledSitesThisTurn=[];globalThis.before=state.force.length;globalThis.price=battleInitiationCost(1)");assert.equal(h.run("canInitiateBattleFor('Light',1)"),true);assert.equal(h.run("initiateBattleFor('Light',1)"),true);assert.equal(h.run('state.force.length'),h.run('before-price'));assert.equal(h.run('battleSession'),null);assert.equal(h.run('state.battledSitesThisTurn.includes(1)'),true);assert.equal(h.run('state.battledCardsThisTurn.includes(luke)&&state.battledCardsThisTurn.includes(vader)'),true);
});
test('Test 6 start-turn loss is mandatory until completion and requires Vader at a battleground SITE',()=>{
 const h=board();deploy(h);h.run("state.dark[1]=[];globalThis.beforeLost=state.botLost.length;globalThis.tasks=ds2Timing.flatMap(p=>p('turn:start'))");assert.equal(h.run('tasks.length'),1);h.run('tasks[0](()=>{})');assert.equal(h.run('state.botLost.length-beforeLost'),2);
 h.run("state.pendingForceLoss=null;state.dark[1]=[vader]");assert.equal(h.run("ds2Timing.flatMap(p=>p('turn:start')).length"),0);
 h.run('state.dark[1]=[];state.dark[2]=[vader]');assert.equal(h.run("ds2Timing.flatMap(p=>p('turn:start')).length"),1);
 h.run('ds2CompleteTestSix(effect)');assert.equal(h.run("ds2Timing.flatMap(p=>p('turn:start')).length"),0);
});
test('Real Test 6 duel draws one duel destiny per player, adds ability and completes with ability 6',()=>{
 const h=board();deploy(h);h.run("state.phase=4;state.hand=[];state.botHand=[];state.deck=[{...card('Light:2052'),destiny:7}];state.botDeck=[{...card('Dark:242'),destiny:0}];globalThis.kinds=[];globalThis.original=drawDestinySeries;drawDestinySeries=(side,kind,count,...args)=>{kinds.push([side,kind,count]);return original(side,kind,count,...args)};ds2Providers.flatMap(p=>p('Light')).find(o=>o.mode==='cc:ds2:testSixAttempt').resolve('Light')");
 assert.equal(h.run('effect.complete'),true);assert.deepEqual(JSON.parse(h.run('JSON.stringify(kinds)')),[['Light','duel',1],['Dark','duel',1]]);assert.equal(h.run('effect.card.dagobahJediTest'),6);assert.equal(h.run('cardAbility(luke)'),6);assert.equal(h.run('luke.ds2JediComplete'),true);assert.equal(h.run('state.tableEffects.includes(effect)'),true);assert.equal(attempts(h),0);
});
test('Test 6 failure and ties do not lose duelists or complete the test',()=>{
 const h=board();deploy(h);h.run("state.phase=4;state.hand=[];state.botHand=[];state.deck=[{...card('Light:2052'),destiny:0}];state.botDeck=[{...card('Dark:242'),destiny:7}];ds2Providers.flatMap(p=>p('Light')).find(o=>o.mode==='cc:ds2:testSixAttempt').resolve('Light')");assert.equal(h.run('effect.complete'),false);assert.equal(h.run('!!ds2Entry(luke)&&!!ds2Entry(vader)'),true);
 assert.equal(attempts(h),0);h.run("PremiereGame.expire(state.game,'turn');state.game.timing.turn++;state.deck=[{...card('Light:2052'),destiny:cardAbility(vader)-cardAbility(luke)}];state.botDeck=[{...card('Dark:242'),destiny:0}];ds2Providers.flatMap(p=>p('Light')).find(o=>o.mode==='cc:ds2:testSixAttempt').resolve('Light')");assert.equal(h.run('effect.complete'),false);
});
test('Completed Test 6 suspends for an inactive target, follows crossing and is lost when its target leaves without Save You It Can',()=>{
 const h=board();deploy(h);h.run("ds2CompleteTestSix(effect);luke.captured=true");assert.equal(h.run("ds2TestSix('Light').length"),0);assert.equal(h.run('cardAbility(luke)'),6);
 h.run("delete luke.captured;state.light[1]=[];state.dark[1].push(luke);luke.controller='Dark'");assert.equal(h.run("ds2TestSix('Dark').length"),1);assert.equal(h.run('cardAbility(luke)'),6);
 h.run("state.dark[1]=[vader];ds2ContinuousProviders.forEach(p=>p())");assert.equal(h.run('state.tableEffects.includes(effect)'),false);assert.equal(h.run('state.lost.includes(effect.card)'),true);assert.equal(h.run('!!luke.ds2JediComplete'),false);
});
test('Save You It Can suspends the bound Test 6 while target is off table, then resumes without changing target persona',()=>{
 const h=board();deploy(h);h.run("state.se={objectives:{Light:{card:card('Light:5740'),flipped:true}},history:[],turnEffects:[]};ds2CompleteTestSix(effect);state.light[1]=[];state.hand=[luke];ds2ContinuousProviders.forEach(p=>p())");assert.equal(h.run('state.tableEffects.includes(effect)'),true);assert.equal(h.run("ds2TestSix('Light').length"),0);
 h.run("state.hand=[];state.light[1]=[luke];ds2ContinuousProviders.forEach(p=>p())");assert.equal(h.run("ds2TestSix('Light')[0].target===luke"),true);assert.equal(h.run('cardAbility(luke)'),6);
});
test('Completed Test 6 adds a destiny away from its target and grants immunity only to its bound character',()=>{
 const h=board();deploy(h);h.run("ds2CompleteTestSix(effect);globalThis.other=card('Light:2052');state.light[0]=[other];globalThis.withTest=battleDestinyDrawCount('Light',0,4);globalThis.protected=battleImmunity('Light',luke,1,[luke]);globalThis.unprotected=battleImmunity('Light',other,0,[other]);state.tableEffects=[];globalThis.without=battleDestinyDrawCount('Light',0,4)");assert.equal(h.run('withTest'),h.run('without')+1);assert.equal(h.run('protected'),5);assert.ok(h.run('unprotected')<5);
});
