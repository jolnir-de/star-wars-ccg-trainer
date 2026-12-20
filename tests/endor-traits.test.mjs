import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './support/endor-harness.mjs';
test('Biker scouts have all four referenced characteristics without deriving species from enemy lore',()=>{
 const h=harness();assert.equal(h.run('typeof endorBikerScout'),'function');
 h.run("globalThis.scout=card('Dark:242');globalThis.ewok=card('Light:407');");
 for(const trait of ['biker scout','scout','trooper','stormtrooper'])assert.equal(h.run('seTrait(scout,'+JSON.stringify(trait)+')'),true,trait);
 assert.equal(h.run('endorEwok(ewok)'),true);assert.equal(h.run('endorEwok(scout)'),false);
 assert.equal(h.run('endorScout(scout)'),true);
 h.run('state.game.cardRulesVersion=36;');assert.equal(h.run('endorEnabled()'),false);
});
