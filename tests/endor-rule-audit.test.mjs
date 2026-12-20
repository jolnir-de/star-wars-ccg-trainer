import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as preparation from '../scripts/prepare-endor.mjs';
const read=path=>JSON.parse(readFileSync(new URL('../'+path,import.meta.url),'utf8'));
// Structural validator fixture only; it is not evidence that these cards are implemented.
const fixture=snapshot=>({schema:1,edition:'endor',sourceRevision:snapshot.revision,cards:preparation.endorRuleSources(snapshot).map(c=>({id:c.id,sourceHash:c.sourceHash,status:'verified',modules:['v3/engine/endor-session.js'],tests:['tests/endor-data.test.mjs'],clauses:c.sources.map(s=>({key:s.key,sourceKey:s.key,text:s.text,status:'verified',modules:['v3/engine/endor-session.js'],tests:['tests/endor-data.test.mjs']}))}))});
test('Endor audit rejects missing/duplicate IDs, wrong hashes, pending clauses and nonexistent evidence files',()=>{
 assert.equal(typeof preparation.validateEndorRuleAudit,'function');const snapshot=read('v3/data/endor.json'),audit=fixture(snapshot);assert.equal(preparation.validateEndorRuleAudit(snapshot,audit).cards,180);
 for(const change of [a=>a.cards.pop(),a=>a.cards.push(a.cards[0]),a=>a.cards[0].sourceHash='0'.repeat(64),a=>a.cards[0].clauses[0].status='unimplemented',a=>a.cards[0].modules=['v3/engine/missing-endor-evidence.js'],a=>a.cards[0].tests=['tests/missing-endor-evidence.test.mjs'],a=>a.cards[0].clauses=[]]){const bad=structuredClone(audit);change(bad);assert.throws(()=>preparation.validateEndorRuleAudit(snapshot,bad));}
});
test('The actual Endor audit cannot authorize a release while Go For Help or another executable clause is unresolved',()=>{
 assert.equal(typeof preparation.validateEndorRuleAudit,'function');const snapshot=read('v3/data/endor.json'),audit=read('docs/endor-rule-audit.json');assert.throws(()=>preparation.validateEndorRuleAudit(snapshot,audit),/nicht freigegeben/);assert.equal(audit.cards.find(c=>c.id==='Dark:1043').status,'source-blocked');assert.equal(audit.releaseApproval,false);
});
