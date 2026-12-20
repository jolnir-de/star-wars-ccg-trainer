import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './support/endor-harness.mjs';
test('Closed Door prevents opposing unit deployment and movement to Bunker and lifts immediately when the Effect leaves',()=>{
 const h=harness();h.run("endorSites(['Light:852','Dark:853']);state.light[0]=[card('Light:848')];state.force=pile('Light',20);state.locationEffects={0:[{card:card('Dark:423'),site:0,target:'Dark'}]};globalThis.unit=state.light[0][0];");assert.equal(h.run('characterLocationAllowed(unit,state.locations[1])'),false);assert.equal(h.run("travelOptions(unit,'Light',0,1).length"),0);assert.equal(h.run("hothMovementAllowed('Light',unit,0,1,'relocate')"),false);h.run('state.locationEffects={};');assert.equal(h.run('characterLocationAllowed(unit,state.locations[1])'),true);
});
test('Closed Door cancels on opponent control of Back Door or Landing Platform',()=>{
 const h=harness();h.run("endorSites(['Light:852','Dark:853','Light:866']);globalThis.effect=card('Dark:423');state.locationEffects={0:[{card:effect,site:0,target:'Dark'}]};state.light[2]=[card('Light:848')];for(const p of endorContinuousProviders)p();");assert.equal(h.run('state.botLost.includes(effect)'),true);
});
test('Perimeter Patrol bars each deployed opposing Rebel or craft for the turn and schedules one real Force loss',()=>{
 const h=harness();h.run("endorSites(['Dark:853','Light:852','Light:858']);state.dark[0]=[card('Dark:242')];state.light[1]=[card('Light:848')];state.locationEffects={0:[{card:card('Dark:1901'),site:0,target:'Dark'}]};state.hothDeferred=[];state.game.executing=true;globalThis.unit=state.light[1][0];openDeploymentReaction('Light',[unit]);");assert.equal(h.run('barredThisTurn(unit)'),true);assert.equal(h.run("battleCandidates('Light',1).includes(unit)"),false);assert.equal(h.run("travelOptions(unit,'Light',1,2).length"),0);assert.equal(h.run('state.hothDeferred.length'),1);h.run('state.hothDeferred.shift()();');assert.equal(h.run('state.pendingForceLoss.payer'),'Light');assert.equal(h.run('state.pendingForceLoss.remaining'),1);h.run('state.game.timing.turn++;');assert.equal(h.run('barredThisTurn(unit)'),false);
});
test('Perimeter Patrol excludes Rebel Landing Site and non-Rebel characters and needs Bunker control',()=>{
 const h=harness();h.run("endorSites(['Dark:853','Light:867','Light:852']);state.dark[0]=[card('Dark:242')];state.light[1]=[card('Light:848')];state.light[2]=[card('Light:904')];state.locationEffects={0:[{card:card('Dark:1901'),site:0,target:'Dark'}]};state.hothDeferred=[];openDeploymentReaction('Light',[state.light[1][0],state.light[2][0]]);");assert.equal(h.run('state.hothDeferred.length'),0);assert.equal(h.run('barredThisTurn(state.light[1][0])'),false);
});
