import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import * as preparation from '../scripts/prepare-endor.mjs';
import data from '../v3/engine/premiere-data.js';
const read=path=>JSON.parse(readFileSync(new URL('../'+path,import.meta.url),'utf8'));
const fixture=()=>{const snapshot=read('v3/data/endor.json');return {snapshot,result:{schema:1,edition:'endor',status:'unreviewed',items:snapshot.cards.map(c=>({id:c.id,sourceHash:c.sourceHash,explanationDe:'Erklärung zu '+c.rawFront.title,...(c.rawBack?{faces:{front:'Vorderseite',back:'Rückseite'}}:{})}))}};};
test('Endor translation validation requires all 180 unique bound IDs and four Objective face explanations',()=>{
 assert.equal(typeof preparation.validateEndorTranslationResult,'function');const {snapshot,result}=fixture();assert.equal(preparation.validateEndorTranslationResult(snapshot,result).items,180);
 for(const change of [r=>r.items.pop(),r=>r.items.push(r.items[0]),r=>r.items[0].sourceHash='0'.repeat(64),r=>r.items[0].explanationDe='',r=>delete r.items.find(i=>i.faces).faces.back,r=>r.items[0].printText='private text']){const broken=structuredClone(result);change(broken);assert.throws(()=>preparation.validateEndorTranslationResult(snapshot,broken));}
});
test('Only independently reviewed text may be applied, preserving every raw source and source hash',()=>{
 assert.equal(typeof preparation.applyEndorExplanations,'function');const {snapshot,result}=fixture();assert.throws(()=>preparation.applyEndorExplanations(snapshot,result));
 const path=new URL('../docs/endor-explanation-review.json',import.meta.url);assert.ok(existsSync(path));const report=JSON.parse(readFileSync(path,'utf8')),updated=preparation.applyEndorExplanations(snapshot,report);assert.deepEqual(updated.cards.map(c=>({id:c.id,hash:c.sourceHash,front:c.rawFront,back:c.rawBack})),snapshot.cards.map(c=>({id:c.id,hash:c.sourceHash,front:c.rawFront,back:c.rawBack})));
 const normalized=data.readCatalog(updated,'8');assert.equal(normalized.filter(c=>c.texts.explanationDe).length,180);assert.equal(normalized.filter(c=>c.objectiveFaces).flatMap(c=>[c.objectiveFaces.front.explanationDe,c.objectiveFaces.back.explanationDe]).filter(Boolean).length,4);assert.match(normalized.find(c=>c.id==='Dark:2224').texts.explanationDe,/1 Destiny/);assert.doesNotMatch(normalized.find(c=>c.id==='Dark:2224').texts.explanationDe,/1 Battle Destiny/);assert.equal(report.independentEngineApproval,false);assert.deepEqual(report.ruleHolds,['Dark:1043']);
});
