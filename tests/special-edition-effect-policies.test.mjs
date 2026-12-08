import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './support/special-edition-harness.mjs';
test('cancelling own drain modifiers retains bonuses printed on the opposing side card and excludes the targeted system itself',()=>{
 const h=harness();h.run("state.locations=[card(catalog.find(c=>c.side==='Light'&&seName(c,'Tatooine')).id),card('Light:2437'),card(catalog.find(c=>c.side==='Dark'&&seName(c,'Coruscant')).id)];state.light=[[],[card('Light:2052')],[]];state.dark=[[],[],[]];state.locationOrder=[1,0,2];state.locationEffects={2:[{card:card('Dark:14'),site:2,targetSystem:0,target:'Dark'}]};globalThis.plan=V3DrainTrace.base(1,state.locations[1],'Light',1);plan=V3DrainTrace.modify(plan,[V3DrainTrace.term('modifier',2,card('Light:315'),'eigener Bonus'),V3DrainTrace.term('modifier',1,card('Dark:451'),'gegnerischer Standortbonus')]);globalThis.result=seSuppressDrain(plan,r=>seOwnModifier(r,'Light'),[state.locationEffects[2][0].card]);");
 assert.equal(h.run('result.modifier'),1);assert.equal(h.run('result.trace.find(r=>r.amount===2).status'),'canceled');assert.notEqual(h.run('result.trace.find(r=>r.label==="gegnerischer Standortbonus").status'),'canceled');
});
test('Wise Advice routes a card cancelled by the opponent’s Sense to Used without triggering a loss',()=>{
 const h=harness();h.run("state.tableEffects=[{card:card('Light:2815'),target:'Light'}];globalThis.target=card('Light:718');state.used=[];state.lost=[];seOnCardCanceled({interrupt:'sense',side:'Dark'},{card:target});loseOwnedCard(target,'Light','hand');");
 assert.equal(h.run('state.used.includes(target)'),true);assert.equal(h.run('state.lost.includes(target)'),false);
});
test('First Strike adds a separately sourced cost only to an opponent’s actual Interrupt play in a battle it initiated',()=>{
 const h=harness();h.run("state.locations=[card('Light:2447')];state.light=[[card('Light:2052')]];state.dark=[[card('Dark:2355')]];state.tableEffects=[{card:card('Dark:950'),target:'Dark'}];battleSession={site:0,initiator:'Dark',participants:{Light:state.light[0],Dark:state.dark[0]},weaponTurn:'Light',segment:'weapons',segmented:true};state.hand=[card('Light:718')];globalThis.action={kind:'pileInterrupt',side:'Light',card:state.hand[0],args:[0]};");
 assert.equal(h.run("seInterruptTax('Light').length"),1);assert.equal(h.run("seInterruptTax('Dark').length"),0);assert.equal(h.run('sePlaysInterrupt(action)'),true);
 assert.equal(h.run("sePlaysInterrupt({...action,kind:'battleForceLoss'})"),false);assert.equal(h.run("sePlaysInterrupt({...action,kind:'finishCardInformation'})"),false);
 h.run("battleSession.initiator='Light'");assert.equal(h.run("seInterruptTax('Light').length"),0);
});
test('once-per-game character text is shared by copies of that card for the same player',()=>{
 const h=harness();h.run("globalThis.a=card('Light:778');globalThis.b=card('Light:778');seMark(a,'merchant','game');");assert.equal(h.run("seUsed(b,'merchant','game')"),true);
});
test('First Strike is actually paid once when playing All Wings Report In, before its search resolves',()=>{
 const h=harness();h.run("state.locations=[card('Light:2849')];state.light=[[card('Light:340')]];state.dark=[[card('Dark:1865')]];state.phase=3;state.activeSide='Dark';state.tableEffects=[{card:card('Dark:950'),target:'Dark'}];battleSession={site:0,initiator:'Dark',participants:{Light:state.light[0],Dark:state.dark[0]},weaponTurn:'Light',segment:'weapons',segmented:true};state.hand=[card('Light:88')];state.deck=[card('Light:340')];state.force=pile('Light',5);state.used=[];globalThis.offers=legalActions(state,'Light');globalThis.action=offers.find(a=>a.card?.id==='Light:88'&&a.kind==='hothAction');");
 assert.ok(h.run('!!action'));assert.equal(h.run('action.cost'),1);
 assert.equal(h.run('performAction(action)'),true);assert.equal(h.run('state.force.length'),4);
});
