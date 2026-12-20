import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './support/endor-harness.mjs';
function board(){const h=harness();h.run("state.locations=['Light:867','Dark:558'].map(card);state.light=[[],[]];state.dark=[[],[]];state.phase=2;state.activeSide='Light';state.hand=[];state.botHand=[];");return h;}
test('Fly Casual quotes its real ship discount at a system without Light presence or icons',()=>{
 const h=board();h.run("globalThis.source=card('Light:963');globalThis.ship=card('Light:2838');state.hand=[source,ship];");
 assert.equal(h.run("hasDeployPresence('Light',state.locations[1])"),false);
 assert.equal(h.run("enHandDeployOptions('Light',source,1,c=>c===ship,1).length>0"),true);
 h.run("globalThis.offer=enHandDeployOptions('Light',source,1,c=>c===ship,1)[0];globalThis.before=state.force.length;offer.resolve();");
 assert.equal(h.run('state.light[1].includes(ship)'),true);
 assert.equal(h.run('before-state.force.length'),1);
 assert.equal(h.run('!!state.enDeployScope'),false);
});
test('Rapid Deployment stops when asked and its restriction remains for the rest of the turn',()=>{
 const h=board();h.run("globalThis.source=card('Light:2022');state.deck=[card('Light:848'),card('Light:848')];globalThis.finished=0;enRapidTroopers('Light',source,0,()=>finished++);");
 assert.equal(h.run("state.pendingCardView?.mode.includes('RapidTrooper')"),true);
 h.run("globalThis.a=legalActions(state,'Light').find(a=>a.kind==='finishCardInformation'&&a.args.includes('done'));if(!a||!performAction(a))throw Error('Missing stop action');");
 assert.equal(h.run('finished'),1);
 assert.equal(h.run("hothDeploymentAllowed(card('Light:1593'),state.locations[0],'Light')"),false);
 assert.equal(h.run("hothDeploymentAllowed(card('Light:2838'),state.locations[1],'Light')"),false);
 h.run('state.game.timing.turn++;');
 assert.equal(h.run("hothDeploymentAllowed(card('Light:1593'),state.locations[0],'Light')"),true);
});
test('Fly Casual discounts the ship once and retains the full cost of an accompanying pilot',()=>{
 const h=board();h.run("globalThis.source=card('Light:963');globalThis.ship=card('Light:1677');globalThis.pilot=card(catalog.find(c=>c.type==='Character'&&enTitle(c)==='rebel pilot').id);state.hand=[source,ship,pilot];globalThis.expected=craftDeployCost(ship,state.locations[1],'Light',pilot)-1;globalThis.before=state.force.length;globalThis.o=enHandDeployOptions('Light',source,1,c=>c===ship,1)[0];if(!o||o.resolve()===false)throw Error('Missing ship plus pilot');");
 assert.equal(h.run('before-state.force.length'),h.run('expected'));
 assert.equal(h.run('ship.occupants.some(o=>o.card===pilot)'),true);
});
test('Rapid Deployment deploys a real discounted trooper and preserves the remaining Reserve cards',()=>{
 const h=board();h.run("globalThis.source=card('Light:2022');globalThis.scout=card('Light:848');state.deck=[scout,card('Light:848')];globalThis.before=state.force.length;enRapidTroopers('Light',source,0,()=>{});globalThis.a=legalActions(state,'Light').find(a=>a.kind==='finishCardInformation'&&a.card?.id==='Light:848');if(!a||!performAction(a))throw Error('Missing deploy action');");
 assert.equal(h.run('state.light[0].includes(scout)'),true);
 assert.equal(h.run('before-state.force.length'),0);
 assert.equal(h.run('state.deck.length'),1);
});
test('Covert Landing offers only scouts aboard the landed starfighter and respects its capacity',()=>{
 const h=board();h.run("globalThis.source=card('Light:581');globalThis.ship=card('Light:2907');state.light[0].push(ship);globalThis.scout=card('Light:848');state.deck=[scout,card('Light:1593')];enCovertScouts('Light',source,ship,0,()=>{});globalThis.a=legalActions(state,'Light').find(a=>a.kind==='finishCardInformation'&&a.card?.id==='Light:848');if(!a||!performAction(a))throw Error('Missing Covert Landing scout');");
 assert.equal(h.run('ship.occupants.some(o=>o.card===scout)'),true);
 assert.equal(h.run("state.deck.some(c=>c.id==='Light:1593')"),true);
 assert.equal(h.run("state.pendingCardView?.choices?.some(c=>c.card?.id==='Light:1593')??false"),false);
});
test('Rematch is offered after an opposing initiated battle and ignores damage while keeping attrition',()=>{
 const h=board();h.run("state.phase=3;state.light[0].push(card('Light:1593'));state.dark[0].push(card('Dark:2355'));state.hand=[card('Light:1129')];globalThis.w={kind:'finishedBattle',side:'Light',site:0,enInitiator:'Dark'};");
 assert.equal(h.run("ccInterruptOptions('Light',w).some(o=>o.mode==='cc:jp:en:rematch')"),true);
 h.run("w.enInitiator='Light';");assert.equal(h.run("ccInterruptOptions('Light',w).some(o=>o.mode==='cc:jp:en:rematch')"),false);
 h.run("battleSession={site:0,initiator:'Light',enRematch:{source:card('Light:1129')},segmented:true,lightDestiny:5,darkDestiny:2,lightPowerMod:0,darkPowerMod:0,extraDraws:{Light:0,Dark:0},powerDestiny:{Light:0,Dark:0},attritionDestiny:{Light:0,Dark:0},participants:{Light:state.light[0],Dark:state.dark[0]},weaponHits:{Light:[],Dark:[]}};globalThis.result=battleDamagePreview();");
 assert.equal(h.run('result.lightDamage+result.darkDamage'),0);
 assert.ok(h.run('result.darkAttrition')>0);
});
test('I Know deploys Leia through an actual free React and continues after cancellation',()=>{
 const h=board();h.run("state.phase=3;globalThis.source=card('Light:1217');globalThis.leia=card('Light:644');state.light[0].push(card('Light:1025'));state.deck=[leia];state.force=[];globalThis.finished=0;globalThis.w=PremiereGame.openResponse(state.game,{kind:'battle',side:'Dark',site:0});enIKnowDeploy('Light',source,0,w,()=>finished++);globalThis.a=legalActions(state,'Light').find(a=>a.kind==='finishCardInformation'&&a.card?.id==='Light:644');if(!a||!performAction(a))throw Error('Missing Leia choice');");
 assert.equal(h.run('PremiereGame.responseWindow(state.game).kind'),'react');
 assert.equal(h.run('state.force.length'),0);
 h.run("PremiereGame.cancelResponse(state.game,PremiereGame.responseWindow(state.game));settleCancelledResponse(state.game);while(state.hothDeferred?.length)state.hothDeferred.shift()();");
 assert.equal(h.run('finished'),1);
 assert.equal(h.run('state.lost.includes(leia)'),true);
});
test('A rematch resolves on the opposing turn using the new initiator costs and the Lost pile',()=>{
 const h=board();h.run("state.phase=3;state.activeSide='Dark';state.botTurn={};state.force=[];state.light[0].push(card('Light:1593'));state.dark[0].push(card('Dark:2355'));globalThis.source=card('Light:1129');state.hand=[source];state.tableEffects=[{card:card('Light:211')}];globalThis.w={kind:'finishedBattle',side:'Light',site:0,enInitiator:'Dark'};globalThis.o=ccInterruptOptions('Light',w).find(o=>o.mode==='cc:jp:en:rematch');");
 assert.equal(h.run('o?.rule.pile'),'Lost');
 assert.equal(h.run("enBattleCost('Light',0)"),0);
 h.run("o.jpResolve(w,()=>{});");
 assert.equal(h.run('battleSession.initiator'),'Light');
 assert.equal(h.run('state.activeSide'),'Dark');
 assert.equal(h.run('state.force.length'),0);
 assert.equal(h.run('!!battleSession.enRematch'),true);
});
