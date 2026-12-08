import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {harness} from './support/special-edition-harness.mjs';
const payload=()=>JSON.parse(readFileSync(new URL('../v3/data/special-edition-decks.json',import.meta.url),'utf8'));
test('Sixteen sixty-card theme decks cover all 324 Special Edition cards and only editions through set 7',()=>{
 const h=harness();h.set('newDecks',payload());
 const result=JSON.parse(h.run("JSON.stringify((()=>{const sides=newDecks.formats[SpecialEditionRules.FORMAT],built=PremiereData.readThemedDecks({schema:1,decks:sides},catalog,{format:SpecialEditionRules.FORMAT,cardRulesVersion:36});return Object.fromEntries(PremiereGame.sides.map(side=>[side,{decks:built[side.toLowerCase()].length,sizes:built[side.toLowerCase()].map(d=>d.deck.cards.length),covered:new Set(sides[side].flatMap(d=>d.cards.map(c=>c.id)).filter(id=>catalog.find(c=>c.id===id).set==='7')).size,allowed:built[side.toLowerCase()].every(d=>d.deck.cards.every(c=>Number(c.set)<=7)),objectives:built[side.toLowerCase()].filter(d=>d.deck.cards.some(c=>c.type==='Objective')).length}]))})())"));
 for(const side of ['Light','Dark']){assert.equal(result[side].decks,8);assert.ok(result[side].sizes.every(n=>n===60));assert.equal(result[side].covered,162);assert.equal(result[side].allowed,true);assert.equal(result[side].objectives,5);}
});
test('Objectives cannot start without their actual mandatory cards in the same 60-card deck',()=>{
 const h=harness(),p=payload();const format=Object.keys(p.formats)[0],d=p.formats[format].Light[0],entry=d.cards.find(c=>c.id==='Light:608');d.cards.splice(d.cards.indexOf(entry),1);d.cards.find(c=>c.id==='Light:2052').count+=entry.count;h.set('newDecks',p);
 assert.throws(()=>h.run("PremiereData.readThemedDecks({schema:1,decks:newDecks.formats[SpecialEditionRules.FORMAT]},catalog,{format:SpecialEditionRules.FORMAT,cardRulesVersion:36})"),/Objective-Aufbaukarte fehlt/);
});
test('Special Edition and Objectives remain excluded from a Jabba’s Palace game',()=>{
 const h=harness(),p=payload(),definitions=Object.values(p.formats)[0];h.set('definitions',definitions);
 assert.throws(()=>h.run("PremiereData.readThemedDecks({schema:1,decks:definitions},catalog,{format:JabbasPalaceRules.FORMAT,cardRulesVersion:35})"),/anderen Edition/);
});
