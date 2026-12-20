import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './support/endor-harness.mjs';

test('Dead Ewok adds only own present blasters to the total and loses every present Ewok strictly above their count',()=>{
 for(const [value,lost]of [[2,false],[3,true],[null,false]]){
  const h=harness();h.set('value',value);h.run("endorSites(['Light:852']);state.activeSide='Dark';state.phase=1;state.dark[0]=[card('Dark:242'),card('Dark:242'),card('Dark:2495')];state.dark[0][0].weapons=[card('Dark:2181')];globalThis.carried=card('Dark:242');carried.weapons=[card('Dark:2181')];state.dark[0][2].occupants=[{role:'passenger',card:carried}];state.light[0]=[card('Light:904'),card('Light:904'),card('Light:904'),card('Light:848')];state.light[0][3].weapons=[card('Light:42')];globalThis.ewoks=state.light[0].slice(0,3),rebel=state.light[0][3];state.hand=[];state.botHand=[card('Dark:647')];globalThis.source=state.botHand[0];state.botDeck=value===null?[]:[{...card('Dark:242'),destiny:value}];globalThis.offer=ccInterruptOptions('Dark').find(o=>o.mode.endsWith(':deadEwoks'));");
  assert.ok(h.run('offer'),String(value));assert.equal(h.run('offer.rule.pile'),'Lost');h.run("announceHothInterrupt('Dark',offer);");
  assert.equal(h.run('ewoks.every(c=>state.lost.includes(c))'),lost,String(value));
  assert.equal(h.run('state.light[0].includes(rebel)'),true);assert.equal(h.run('state.botLost.includes(source)'),true);
 }
});

test('Dead Ewok requires two own Imperials physically present at the chosen site',()=>{
 const h=harness();h.run("endorSites(['Light:852','Dark:861']);state.botHand=[card('Dark:647')];state.light[0]=[card('Light:904')];state.light[1]=[card('Light:904')];state.dark[0]=[card('Dark:242'),card('Dark:2495')];state.dark[1]=[card('Dark:242')];state.dark[0][1].occupants=[{role:'passenger',card:card('Dark:242')}];");
 assert.equal(h.run("ccInterruptOptions('Dark').some(o=>o.mode.endsWith(':deadEwoks'))"),false);
 h.run("state.dark[0].push(card('Dark:242'));");
 assert.deepEqual(Array.from(h.run("ccInterruptOptions('Dark').filter(o=>o.mode.endsWith(':deadEwoks')).map(o=>o.site)")),[0]);
 h.run('state.light[0]=[];');
 assert.equal(h.run("ccInterruptOptions('Dark').some(o=>o.mode.endsWith(':deadEwoks'))"),false);
});

test('Hot Pursuit cancels an actual moving react before movement, spends no extra Force and settles to Used',()=>{
 const h=harness();h.run("endorSites(['Light:852','Dark:861']);state.dark[0]=[card('Dark:2327')];state.dark[0][0].occupants=[{role:'pilot',card:card('Dark:242')}];state.light[0]=[card('Light:2328')];state.light[0][0].occupants=[{role:'pilot',card:card('Light:1593')}];globalThis.bike=state.light[0][0];state.hand=[];state.botHand=[card('Dark:1161')];globalThis.source=state.botHand[0],before=state.botForce.length;ccMoveReact('Light',seEntry(bike),1,1,'Landspeed');globalThis.frame=PremiereGame.responseWindow(state.game),offer=ccInterruptOptions('Dark',frame).find(o=>o.mode.endsWith(':hotPursuitCancel'));");
 assert.ok(h.run('offer'));assert.equal(h.run('offer.rule.pile'),'Used');h.run("announceHothInterrupt('Dark',offer,frame);for(let n=0;n<12&&PremiereGame.responseWindow(state.game);n++)resolveResponsePass(PremiereGame.responseWindow(state.game).priority);");
 assert.equal(h.run('frame.cancelled'),true);assert.equal(h.run('state.light[0].includes(bike)'),true);
 assert.equal(h.run('state.light[1].includes(bike)'),false);assert.equal(h.run('state.botUsed.includes(source)'),true);
 assert.equal(h.run('state.botForce.length'),h.run('before'));
});

test('Hot Pursuit cannot cancel a deployment react, a react elsewhere or use an unpiloted source vehicle',()=>{
 const h=harness();h.run("endorSites(['Light:852','Dark:861']);state.botHand=[card('Dark:1161')];state.dark[0]=[card('Dark:2327')];state.dark[0][0].occupants=[{role:'pilot',card:card('Dark:242')}];state.light[0]=[card('Light:2328')];globalThis.target=state.light[0][0];");
 assert.equal(h.run("ccInterruptOptions('Dark',{kind:'react',side:'Light',deploy:true,site:0,card:target}).some(o=>o.mode.endsWith(':hotPursuitCancel'))"),false);
 h.run('state.light[0]=[];state.light[1]=[target];');
 assert.equal(h.run("ccInterruptOptions('Dark',{kind:'react',side:'Light',from:1,site:0,card:target}).some(o=>o.mode.endsWith(':hotPursuitCancel'))"),false);
 h.run('state.light[1]=[];state.light[0]=[target];state.dark[0][0].occupants=[];');
 assert.equal(h.run("ccInterruptOptions('Dark',{kind:'react',side:'Light',from:0,site:1,card:target}).some(o=>o.mode.endsWith(':hotPursuitCancel'))"),false);
});

test('Hot Pursuit Lost resets actual opponent vehicle power through turn end without changing landspeed or own vehicle power',()=>{
 const h=harness();h.run("endorSites(['Light:852']);state.dark[0]=[card('Dark:2327')];state.dark[0][0].occupants=[{role:'pilot',card:card('Dark:242')}];state.light[0]=[card('Light:2328')];state.light[0][0].occupants=[{role:'pilot',card:card('Light:1593')}];globalThis.target=state.light[0][0],ownBike=state.dark[0][0],before=craftStats(target,0),ownPower=craftStats(ownBike,0).power;state.botHand=[card('Dark:1161')];globalThis.offer=ccInterruptOptions('Dark').find(o=>o.mode.endsWith(':hotPursuitPower'));");
 assert.ok(h.run('offer'));assert.equal(h.run('offer.rule.pile'),'Lost');h.run("announceHothInterrupt('Dark',offer);");
 assert.equal(h.run('craftStats(target,0).power'),0);assert.equal(h.run('craftStats(target,0).landspeed'),h.run('before.landspeed'));
 assert.equal(h.run('craftStats(ownBike,0).power'),h.run('ownPower'));
 h.run('state.game.timing.turn++;');assert.equal(h.run('craftStats(target,0).power'),h.run('before.power'));
});
