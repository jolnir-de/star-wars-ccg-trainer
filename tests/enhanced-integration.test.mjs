import test from 'node:test';
import assert from 'node:assert/strict';
import {validateEnhanced} from '../scripts/check-enhanced.mjs';
import {harness} from './support/enhanced-harness.mjs';
test('Enhanced public source, exact30 cards, German help,16 decks and rule boundary validate',async()=>assert.equal((await validateEnhanced()).implemented,30));
test('Mara is an Alien and Imperial through existing deployment and card targets',()=>{const h=harness();h.run("state.locations=[card('Dark:2446')];state.dark=[[]];state.light=[[]];globalThis.m=card('Dark:1644');state.dark[0].push(card('Dark:1029'));");assert.equal(h.run("PremiereUnits.hasSubtype(m,'Imperial')&&PremiereUnits.hasSubtype(m,'Alien')"),true);assert.equal(h.run("matchesRegisteredTarget(m,'imperial-or-alien')"),true);assert.equal(h.run("matchesRegisteredTarget(m,'rebel-or-alien')"),true);assert.equal(h.run("PremiereUnits.hasSubtype(m,'Rebel')"),false);});
test('Enhanced permanent weapons retain their printed marker for real Overload targeting',()=>{const h=harness();assert.equal(h.run("card('Light:1598').permanentWeapon"),true);assert.equal(h.run("card('Dark:1248').permanentWeapon"),true);assert.equal(h.run("card('Dark:1644').permanentWeapon??false"),false);});
