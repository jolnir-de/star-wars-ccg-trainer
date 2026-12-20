import test from 'node:test';
import assert from 'node:assert/strict';
import {savedPosition} from './support/v3-save-harness.mjs';
const spec={name:'deck selection guards',format:'premiere',botVersion:5,phase:2,setup:"locations(['Light:2447']);"};
test('direct deck start rejects stale, disabled and invalid-seed actions without changing the saved match',async()=>{
 const h=await savedPosition(spec),before=h.snapshot(),save=h.saved();h.run("launchOpen=true;launchFaction='light';el('gameMode').value='';selectPlayFormat(premiereFormat)");
 assert.equal(h.run("startLaunchDeck('missing',premiereFormat)"),false);assert.equal(h.run("startLaunchDeck(deckId(selectedDeck('light').deck),hothFormat)"),false);
 h.run("el('start').disabled=true");assert.equal(h.run("startLaunchDeck(deckId(selectedDeck('light').deck),premiereFormat)"),false);
 h.run("el('start').disabled=false;el('gameSeed').validity.valid=false;el('gameSeed').reportValidity=()=>{globalThis.reportedInvalidSeed=true}");
 assert.equal(h.run("startLaunchDeck(deckId(selectedDeck('light').deck),premiereFormat)"),false);assert.equal(h.run('reportedInvalidSeed'),true);assert.equal(h.run("el('matchSettings').open"),true);
 assert.equal(h.snapshot(),before);assert.equal(h.saved(),save);
});
test('a missing custom deck cancels the pending start guard and cannot leave the launcher blocked',async()=>{
 const h=await savedPosition(spec),save=h.saved();h.run("launchOpen=true;launchFaction='light';const base=formatDeckChoices[premiereFormat].light[0].definition;globalThis.custom=V3Decks.put({name:'Ladeprüfung',side:'Light',format:hothFormat,cards:structuredClone(base.cards),startingLocations:[...base.startingLocations]},null);globalThis.pendingChoice=V3Decks.select(custom.id);void 0");
 assert.equal(h.run('V3Decks.pending()'),true);
 const missing=h.run("V3Decks.select('missing')");assert.equal(h.run('V3Decks.pending()'),false);assert.equal(await missing,false);await h.run('pendingChoice');assert.equal(h.run('V3Decks.pending()'),false);assert.equal(h.saved(),save);
});
