import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {harness} from './support/special-edition-harness.mjs';
const json=p=>JSON.parse(readFileSync(new URL('../'+p,import.meta.url),'utf8'));
test('all 324 reviewed SE cards have source-bound German explanations, runtime rules and existing category regression checks',()=>{
 const report=json('docs/special-edition-rule-audit.json'),data=json('v3/data/special-edition.json'),jobs=json('preparations/special-edition/translation-jobs.json');
 const h=harness();assert.equal(report.cards.length,324);assert.equal(new Set(report.cards.map(c=>c.id)).size,324);h.set('ids',report.cards.map(c=>c.id));assert.equal(h.run('ids.every(id=>PremiereCardRules.entry(catalog.find(c=>c.id===id)).complete)'),true);
 for(const c of data.cards){const row=report.cards.find(r=>r.id===c.id);assert.equal(row.frontTextSha256,createHash('sha256').update(c.rawFront.gametext??'').digest('hex'));assert.equal(row.sourceHash,c.explanationReview.sourceHash);assert.equal(row.sourceHash,jobs.items.find(j=>j.id===c.id).sourceHash);assert.ok(c.explanationDe.length>40);assert.ok(row.modules.length&&row.tests.length);for(const p of [...row.modules,...row.tests])assert.ok(existsSync(new URL('../'+p,import.meta.url)),p);if(c.rawBack){assert.ok(c.faceExplanationsDe.front.length>40&&c.faceExplanationsDe.back.length>40);assert.equal(row.backTextSha256,createHash('sha256').update(c.rawBack.gametext??'').digest('hex'));}}
 assert.equal(data.cards.some(c=>c.printText),false);
});
test('sixteen SE decks include their documented required strategy support cards',()=>{
 const decks=Object.values(json('v3/data/special-edition-decks.json').formats)[0];for(const d of [...decks.Light,...decks.Dark])for(const id of d.support?.requiredCards??[])assert.ok(d.cards.some(c=>c.id===id&&c.count>0),d.theme.name+' '+id);
});
