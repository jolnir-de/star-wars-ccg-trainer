import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './support/special-edition-harness.mjs';
test('Light Death Star requires completed Death Star Plans and cannot start or convert an existing Death Star',()=>{
 const h=harness();h.run("state.locations=[card('Light:2447')];state.light=[[]];state.dark=[[]];state.locationOrder=[0];globalThis.ds=card('Light:655');");
 assert.equal(h.run("locationPositionsForCard('Light',ds).length"),0);
 h.run("seState().deathStarPlansCompleted={Light:true}");assert.ok(h.run("locationPositionsForCard('Light',ds).length")>0);
 h.run("state.locations.push(card('Dark:654'));state.light.push([]);state.dark.push([]);state.hand=[ds]");assert.equal(h.run("locationPositionsForCard('Light',ds).length"),0);assert.equal(h.run("conversionTarget('Light',0)"),-1);
});
test('Dark moves the Light-side Death Star without changing ownership and R3-T2 raises its movement cost',()=>{
 const h=harness();h.run("state.locations=[card('Light:655'),card(catalog.find(c=>seName(c,'Death Star: Central Core')).id)];state.locationOrder=[0,1];state.light=[[],[card('Light:1998')]];state.dark=[[],[]];state.activeSide='Dark';state.phase=4;state.botForce=pile('Dark',5);globalThis.move=mobileSystemOptions('Dark').find(o=>o.args[1]===1&&o.args[2]===-1);");
 assert.equal(h.run('move.cost'),3);assert.equal(h.run("mobileSystemOptions('Light').length"),0);assert.equal(h.run("moveMobileSystem('Dark',...move.args)"),true);assert.equal(h.run('state.botForce.length'),2);assert.equal(h.run('state.locations[0].owner'),'Light');assert.equal(h.run('spaceParsec(state.locations[0])'),1);
});
test('the current Light Death Star rule adds eight to normal blown-away Force loss',()=>{
 const h=harness();h.run("state.locations=[card('Light:655')];state.light=[[]];state.dark=[[]];state.locationOrder=[0];state.game.executing=true;blowAwaySystem(0);state.game.executing=false;");
 assert.equal(h.run('state.pendingForceLoss.payer'),'Dark');assert.equal(h.run('state.pendingForceLoss.remaining'),12);
});
test('Down With The Emperor survives the destruction of its system on the opponent’s table side',()=>{
 const h=harness();h.run("state.locations=[card('Dark:654'),card('Light:2447')];state.locationOrder=[0,1];state.light=[[],[]];state.dark=[[],[]];globalThis.effect={card:card('Light:766'),site:0,target:'Light'};state.locationEffects={0:[effect]};globalThis.unit=card('Dark:2355');globalThis.before=crewDeployCost(unit,'Dark',state.locations[1]);seKeepBlownAwayEffect(effect,0);");
 assert.equal(h.run('state.tableEffects.includes(effect)'),true);assert.equal(h.run('state.locationEffects[0].includes(effect)'),false);assert.equal(h.run('effect.card.tableSide'),'Dark');assert.equal(h.run("crewDeployCost(unit,'Dark',state.locations[1])"),h.run('before')+8);
});
