import {test} from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './support/original-harness.mjs';
const setup=()=>{const h=harness();h.run("state.locations=[card('Light:1732')];state.light=[[]];state.dark=[[]];state.locationOrder=[0];globalThis.c=card('Light:371');globalThis.w=card('Light:372');c.weapons=[w];state.light[0].push(c);");return h;};
test('returning a character to hand loses attached weapons once',()=>{const h=setup();h.run("seLoseFromTable(c,'hand');");assert.equal(h.run('state.hand.includes(c)'),true);assert.equal(h.run('state.lost.filter(x=>x===w).length'),1);assert.equal(h.run('state.used.includes(w)'),false);});
test('ordinary table loss loses both root and attached cards, preserving owners',()=>{const h=setup();h.run("seLoseFromTable(c);");assert.equal(h.run('state.lost.includes(c)&&state.lost.includes(w)'),true);assert.equal(h.run('state.used.includes(w)'),false);});
test('temporary Theed values clear when a card returns and is redeployed during the same turn',()=>{const h=setup();h.run("c.origTheedPowerZero={turn:state.game.timing.turn};c.origTheedSpeed={turn:state.game.timing.turn};seLoseFromTable(c,'hand');state.hand.splice(state.hand.indexOf(c),1);state.light[0].push(c);");assert.equal(h.run('c.origTheedPowerZero'),undefined);assert.equal(h.run('c.origTheedSpeed'),undefined);});
