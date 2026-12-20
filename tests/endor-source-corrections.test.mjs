import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import data from '../v3/engine/premiere-data.js';
import * as preparation from '../scripts/prepare-endor.mjs';
const snapshot=()=>JSON.parse(readFileSync(new URL('../v3/data/endor.json',import.meta.url),'utf8'));
test('Endor active text accepts only the two exact image-backed source clarifications and preserves raw text',()=>{
 const payload=snapshot(),card=payload.cards.find(c=>c.id==='Dark:473'),original=card.rawFront.gametext;card.activeText=original.replace('Bunker of an','Bunker or an');card.sourceCorrection={kind:'public-card-image-clarification',sourceHash:card.sourceHash,sourceUrl:'https://res.starwarsccg.org/cards/Endor-Dark/large/coloneldyer.gif',imageSha256:'71c2ebcdbd96ef6fb6d0d45bcbad7c308b70fee03f3f10f8ffee953911402dff'};
 assert.match(data.readCatalog(payload,'8').find(c=>c.id===card.id).gametext,/Bunker or an/);assert.equal(card.rawFront.gametext,original);
 for(const change of [c=>c.activeText+=' invented rule',c=>c.sourceCorrection.sourceHash='0'.repeat(64),c=>c.sourceCorrection.sourceUrl='https://example.com/card',c=>c.sourceCorrection.imageSha256='0'.repeat(64)]){const altered=structuredClone(payload);change(altered.cards.find(c=>c.id===card.id));assert.throws(()=>data.readCatalog(altered,'8'),/Endor-Quellenkorrektur/);}
});
test('The source-correction application keeps Go For Help unresolved and changes no raw source hashes',()=>{
 assert.equal(typeof preparation.applyEndorSourceCorrections,'function');const before=snapshot(),report=JSON.parse(readFileSync(new URL('../docs/endor-source-corrections.json',import.meta.url),'utf8')),after=preparation.applyEndorSourceCorrections(before,report);assert.deepEqual(after.cards.map(c=>({id:c.id,sourceHash:c.sourceHash,rawFront:c.rawFront,rawBack:c.rawBack})),before.cards.map(c=>({id:c.id,sourceHash:c.sourceHash,rawFront:c.rawFront,rawBack:c.rawBack})));
 const cards=data.readCatalog(after,'8');assert.match(cards.find(c=>c.id==='Dark:2224').gametext,/may draw one destiny/);assert.doesNotMatch(cards.find(c=>c.id==='Dark:2224').gametext,/may draw one battle destiny/);assert.equal(after.cards.find(c=>c.id==='Dark:1043').activeText,undefined);assert.equal(report.openCases.find(c=>c.id==='Dark:1043').status,'unresolved');
});
test('Endor Objective English faces show their own text while the combined pinned raw source stays untouched',()=>{
 const payload=snapshot(),raw=JSON.stringify(payload.cards.filter(c=>c.rawBack)),cards=data.readCatalog(payload,'8');
 for(const [id,frontTitle,backTitle]of [['Light:5838','Rebel Strike Team','Garrison Destroyed'],['Dark:6281','Endor Operations','Imperial Outpost']]){
  const c=cards.find(c=>c.id===id);assert.equal(c.objectiveFaces.front.title,frontTitle);assert.equal(c.objectiveFaces.back.title,backTitle);assert.ok(c.objectiveFaces.front.gametext.startsWith('Deploy Endor system'));assert.ok(c.objectiveFaces.back.gametext.startsWith('{While}'));assert.equal(c.objectiveFaces.front.gametext.includes(backTitle+':'),false);assert.equal(c.objectiveFaces.back.gametext.includes(frontTitle+':'),false);
 }
 assert.equal(JSON.stringify(payload.cards.filter(c=>c.rawBack)),raw);
});
