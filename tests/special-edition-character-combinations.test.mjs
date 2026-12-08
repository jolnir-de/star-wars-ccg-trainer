import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './support/special-edition-harness.mjs';
test('Harc Seff offers a choice before Force loss and pays exactly the chosen reduction',()=>{
 const h=harness();h.run("state.locations=[card(catalog.find(c=>c.side==='Light'&&seName(c,'Tatooine: Mos Eisley')).id),card(catalog.find(c=>c.side==='Light'&&seName(c,'Tatooine: Cantina')).id)];state.locationOrder=[0,1];state.light=[[card('Light:1109')],[]];state.dark=[[],[]];state.force=pile('Light',4);state.pendingForceLoss=null;beginForceLoss('Light',3,{reason:'drain',locationIndex:1});");
 assert.equal(h.run('state.pendingForceLoss'),null);assert.ok(h.run('state.pendingCardView.choices.some(c=>c.args[0]===3)'));
 h.run('state.pendingCardView.choose(state.pendingCardView.choices.find(c=>c.args[0]===2));');assert.equal(h.run('state.force.length'),2);assert.equal(h.run('state.pendingForceLoss.remaining'),1);
});
test('TK-422 deploys undercover only where an Imperial is present and may voluntarily break cover in own move phase for 3 Force',()=>{
 const h=harness();h.run("state.locations=[card('Light:2447')];state.light=[[]];state.dark=[[]];globalThis.tk=card('Light:2612');");
 assert.equal(h.run('characterLocationAllowed(tk,state.locations[0])'),false);
 h.run("state.dark[0].push(card('Dark:2355'));state.light[0].push(tk);openDeploymentReaction('Light',[tk]);");
 assert.equal(h.run('tk.undercover'),true);assert.equal(h.run('tk.tableSide'),'Dark');
 h.run("state.game.responses=[];state.activeSide='Light';state.phase=4;state.force=pile('Light',5);globalThis.offer=seProviders.flatMap(p=>p('Light')).find(o=>o.mode==='cc:se:breakCover');");
 assert.ok(h.run('!!offer'));h.run("offer.resolve('Light');");assert.equal(h.run('!!tk.undercover'),false);assert.equal(h.run('!!tk.captured'),false);assert.equal(h.run('state.force.length'),2);
});
test('Dodo reorders only the actual top cards of Force without changing count or revealing them to the opponent',()=>{
 const h=harness();h.run("state.force=pile('Dark',5);state.botForce=pile('Dark',5);globalThis.before=state.botForce.slice();seReorderForce('Dark',card('Dark:750'),2);globalThis.top=state.pendingCardView.choices[0].card;state.pendingCardView.choose(state.pendingCardView.choices[0]);state.pendingCardView.choose(state.pendingCardView.choices[0]);");
 assert.equal(h.run('state.botForce.length'),5);assert.equal(h.run('state.botForce.at(-1)===top'),true);assert.equal(h.run('state.botForce.slice(0,3).every((c,i)=>c===before[i])'),true);
});

test('multiple Incom Engineers add only two total battle destiny and reach related sites from the system',()=>{
 const h=harness();h.run("state.locations=[card('Light:2849'),card('Light:2853')];state.light=[[card('Light:1663')],[card('Light:2838')]];state.dark=[[],[]];PremiereUnits.add(state.light[0][0],card('Light:1297'),'passenger','Light');PremiereUnits.add(state.light[0][0],card('Light:1297'),'passenger','Light');globalThis.ship=state.light[1][0];PremiereUnits.add(ship,card('Light:2052'),'pilot','Light');battleSession={site:1,participants:{Light:[ship],Dark:[]},lightDestiny:1,darkDestiny:0};hothBattleDestinyResult('Light',[{value:1,cancelled:false}],{});");
 assert.equal(h.run('battleSession.seBattleDestinyRows.Light.length'),1);assert.equal(h.run('battleSession.seBattleDestinyRows.Light[0].value'),2);assert.equal(h.run('battleImmunity("Light",ship,1)'),3);
});
