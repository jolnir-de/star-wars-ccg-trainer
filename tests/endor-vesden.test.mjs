import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './support/endor-harness.mjs';
function prepare(h,link=true){h.set('link',link);h.run("globalThis.loc=link?catalog.find(c=>isSite(c)&&c.cardIcons.includes('Scomp Link')):catalog.find(c=>isSite(c)&&sitePlanet(c)==='endor'&&!c.cardIcons.includes('Scomp Link'));endorSites([loc.id]);state.dark[0]=[card('Dark:1759'),card('Dark:242')];state.dark[0][0].destiny=3;state.dark[0][1].destiny=2;state.light[0]=[card('Light:848')];state.light[0][0].destiny=7;globalThis.insert=card('Light:1768');insert.insertedIntoReserveBy='Light';state.botDeck=[insert];state.deck=Array.from({length:8},()=>card('Light:904'));state.game.executing=true;state.game.playerSide='Dark';globalThis.finished=false;dagoResolveTop('Dark',()=>{finished=true;});");}
test('Vesden may shield one own character per location before the actual Never Tell Me The Odds comparison',()=>{
 const h=harness();prepare(h);assert.ok(h.run('state.pendingCardView'));assert.equal(h.run('state.botDeck.at(-1)===insert'),true);
 h.run("state.pendingCardView.choose(state.pendingCardView.choices.find(c=>c.card===state.dark[0][0]));");assert.equal(h.run('state.pendingForceLoss.payer'),'Light');assert.equal(h.run('state.pendingForceLoss.remaining'),1);
});
test('Vesden can decline shielding, and cannot use the ability without being present at a Scomp link',()=>{
 const h=harness();prepare(h);h.run("state.pendingCardView.choose(state.pendingCardView.choices.find(c=>c.args[0]==='skip'));");assert.equal(h.run('state.pendingForceLoss.payer'),'Dark');assert.equal(h.run('state.pendingForceLoss.remaining'),2);
 const noLink=harness();prepare(noLink,false);assert.equal(noLink.run('state.pendingCardView'),undefined);assert.equal(noLink.run('state.pendingForceLoss.payer'),'Dark');
});
test('Vesdens shield bonus expires with the turn and is cleared when the character leaves table',()=>{
 const h=harness();h.run("endorSites(['Light:852']);globalThis.c=card('Dark:242');c.endorVesdenShield={turn:state.game.timing.turn,source:{id:'Dark:1759'}};globalThis.base=PremiereBattle.printedDestiny(c);");assert.equal(h.run('endorDestinyNumber(c,base)'),h.run('base+3'));
 h.run('state.game.timing.turn++;');assert.equal(h.run('endorDestinyNumber(c,base)'),h.run('base'));
 h.run('c.endorVesdenShield.turn=state.game.timing.turn;PremiereUnits.remove(c,()=>{},()=>{});');assert.equal(h.run('endorDestinyNumber(c,base)'),h.run('base'));
});
