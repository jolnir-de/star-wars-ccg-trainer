import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './support/endor-harness.mjs';
const json=(h,x)=>JSON.parse(h.run('JSON.stringify('+x+')'));
function board(h,ids){h.set('siteIds',ids);h.run("state.locations=siteIds.map(card);state.locationOrder=state.locations.map((_,i)=>i);state.light=siteIds.map(()=>[]);state.dark=siteIds.map(()=>[]);state.locationEffects={};state.locationWeapons={};state.tableEffects=[];state.se={objectives:{},history:[],turnEffects:[]};state.activeSide='Light';state.phase=2;");}
test('Endor placement preserves the official five site groups and permits Back Door throughout exterior sites',()=>{
 const h=harness();board(h,['Light:854','Light:866','Dark:850','Light:858','Light:860','Light:855','Light:843']);
 assert.deepEqual(json(h,"locationPositionsForCard('Light',card('Light:852'))"),[2,3,4]);
 assert.deepEqual(json(h,"locationPositionsForCard('Light',card('Light:863'))"),[2,3,4]);
 assert.deepEqual(json(h,"initialLocationOrder([card('Light:843'),card('Light:860'),card('Light:854'),card('Light:866'),card('Light:855'),card('Light:858')])"),[2,3,5,1,4,0]);
});
test('Ewok Village and Dense Forest reject prohibited craft deployment and movement',()=>{
 const h=harness();board(h,['Light:858','Light:860','Dark:861']);
 assert.equal(h.run("craftDeployCost(card('Dark:2495'),state.locations[0],'Dark')"),null);
 assert.equal(h.run("craftDeployCost(card('Dark:2495'),state.locations[1],'Dark')"),null);
 assert.equal(h.run("travelOptions(card('Dark:2495'),'Dark',2,1).length"),0);
});
test('Endor control text changes generation, drains, deployment and Forfeit with traced sources',()=>{
 const h=harness();board(h,['Light:389','Dark:383','Light:855','Dark:861','Dark:856']);
 h.run("state.light[0].push(card('Light:332'));state.light[3].push(card('Light:404'));state.dark[2].push(card('Dark:2355'));globalThis.ewok=card('Light:902');");
 assert.equal(h.run("crewDeployCost(ewok,'Light',state.locations[2])"),Math.max(0,h.run('ewok.deploy')-1));
 assert.equal(h.run("cardForfeitValueAt(ewok,'Light',3)"),Math.max(0,h.run("enLocBase.forfeit(ewok,'Light',3)")-1));
 h.run("state.light[3]=[];state.dark[3].push(card('Dark:2355'));state.activeSide='Dark';state.phase=1;");
 assert.equal(h.run("forceDrainEffects('Dark',3).modifier"),1);
 assert.ok(h.run("V3CostTrace.capture(()=>crewDeployCost(ewok,'Light',state.locations[4])).rows.length>=1"));
});
test('Dark Bunker limits Light movement to a Back Door origin and suspends the shield only under Light control',()=>{
 const h=harness();board(h,['Dark:853','Light:852','Dark:861']);h.run("state.phase=4;globalThis.rebel=card('Light:2052');state.light[0].push(rebel);");
 assert.equal(h.run('enShieldSuspended()'),true);
 assert.equal(h.run("travelOptions(rebel,'Light',2,0).length"),0);
 assert.ok(h.run("travelOptions(rebel,'Light',1,0).some(m=>m.kind==='Endor-Back-Door')"));
});
test('Endor Objectives flip at their specified conditions and leave play on destruction',()=>{
 const h=harness();board(h,['Light:843','Light:854']);
 h.run("seState().objectives.Light={card:card('Light:5838'),flipped:false};seState().objectives.Dark={card:card('Dark:6281'),flipped:false};state.locations[1].blownAway=true;for(const p of enContinuousProviders)p();");
 assert.equal(h.run("seObjective('Light').flipped"),true);assert.equal(h.run("seObjective('Dark').outOfPlay"),true);
 h.run('state.locations[0].blownAway=true;for(const p of enContinuousProviders)p();');assert.equal(h.run("seObjective('Light').outOfPlay"),true);
});
test('Imperial Outpost limits opponent battle destiny and grants AT-ST immunity with provenance',()=>{
 const h=harness();board(h,['Dark:861']);h.run("seState().objectives.Dark={card:card('Dark:6281'),flipped:true};");
 assert.equal(h.run("battleDestinyDrawCount('Light',0,8,'Light',3)"),1);
 assert.ok(h.run("battleImmunity('Dark',card('Dark:2496'),0,[])>=3"));
});
test('Endor Objective setup deploys real cards from Reserve before the starting hands',()=>{
 const h=harness();h.run("globalThis.makeDeck=(side,ids)=>{const cs=ids.map(card);while(cs.length<60)cs.push(card(side==='Light'?'Light:2052':'Dark:1264'));return {cards:cs,startingIndices:[0]};};globalThis.decks={light:makeDeck('Light',['Light:5838','Light:843','Light:867']),dark:makeDeck('Dark',['Dark:6281','Dark:842','Dark:853','Dark:865'])};start(5,false,false,decks,37,4,'Light','balanced',EndorRules.FORMAT);performAction(legalActions(null,'Dark')[0]);performAction(legalActions(null,'Light')[0]);finishSetup();globalThis.steps=0;while(state.pendingCardView&&++steps<40){const side=state.pendingCardView.side;performAction(legalActions(state,side).find(a=>a.kind==='finishCardInformation'));}");
 assert.deepEqual(json(h,"[seOwn('Light').hand.length,seOwn('Dark').hand.length]"),[8,8]);
 assert.ok(h.run("state.locations.some(c=>c?.id==='Light:867')&&state.locations.some(c=>c?.id==='Dark:853')&&state.locations.some(c=>c?.id==='Dark:865')"));
});
test('Epic Event performs real destiny draws, allows escape, destroys both sites and causes eight Force loss',()=>{
 const h=harness();board(h,['Light:854','Light:852','Dark:865']);h.run("state.phase=1;state.light[0].push(card('Light:2052'));globalThis.epic=card('Light:646');state.locationEffects[0]=[{card:epic,target:'Light',site:0}];state.locationWeapons[0]=[card('Light:915'),card('Light:915'),card('Light:915'),card('Light:915'),card('Light:915')];state.deck=pile('Light',10);enEpicAttempt('Light',state.locationEffects[0][0],0);globalThis.steps=0;while(state.game.responses.length&&++steps<100){const w=PremiereGame.responseWindow(state.game);PremiereGame.passResponse(state.game,w.priority);}while(state.pendingCardView&&++steps<100){const actions=legalActions(state,'Light'),a=actions.find(a=>a.kind==='finishCardInformation'&&a.args.includes('move'))??actions.find(a=>a.kind==='finishCardInformation');if(!a)throw Error('Missing epic escape action');performAction(a);}");
 assert.deepEqual(json(h,'[state.locations[0].blownAway,state.locations[2].blownAway]'),[true,true]);
 assert.equal(h.run("seOwn('Light').board[1].length"),1);
 assert.ok(h.run("seOwn('Light').lost.some(c=>c.id==='Light:646')"));
 assert.ok(h.run("!!state.pendingForceLoss||seOwn('Dark').lost.length>=8"));
});
test('Flipped Endor Objective protects drains from opponent cancellation at a supported site',()=>{
 const h=harness();board(h,['Dark:861']);h.run("seState().objectives.Light={card:card('Light:5838'),flipped:true};state.light[0].push(card(catalog.find(c=>c.side==='Light'&&c.type==='Character'&&c.subType==='Rebel'&&seTrait(c,'scout')).id));");
 assert.equal(h.run("enObjectiveDrainProtected('Light',0)"),true);
 h.run("state.botHand=[card('Dark:520')];globalThis.w=PremiereGame.openResponse(state.game,{kind:'drain',side:'Light',site:0});");
 assert.equal(h.run("hothInterruptOptions('Dark',w).some(o=>o.card.id==='Dark:520')"),false);
 assert.equal(h.run("PremiereGame.cancelResponse(state.game,w)"),false);
 assert.equal(h.run('w.cancelled'),false);
 h.run('seObjective(\'Light\').flipped=false;');
 assert.equal(h.run("hothInterruptOptions('Dark',w).some(o=>o.card.id==='Dark:520')"),true);
 assert.equal(h.run("PremiereGame.cancelResponse(state.game,w)"),true);
});
test('Endor drain protection still permits its controller to cancel and honors the explicit React exception',()=>{
 const h=harness();board(h,['Dark:861']);h.run("seState().objectives.Light={card:card('Light:5838'),flipped:true};state.light[0].push(card('Light:848'));globalThis.w=PremiereGame.openResponse(state.game,{kind:'drain',side:'Light',site:0});drainResolvingSource=card('Light:521');");
 assert.equal(h.run('PremiereGame.cancelResponse(state.game,w)'),true);
 h.run("w.cancelled=false;drainResolvingSource=card('Dark:520');state.enResolvingReact={kind:'react',side:'Dark'};");
 assert.equal(h.run('PremiereGame.cancelResponse(state.game,w)'),true);
});
