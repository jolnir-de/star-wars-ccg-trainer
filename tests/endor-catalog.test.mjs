import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import data from '../v3/engine/premiere-data.js';
import {validateEndor} from '../scripts/check-endor.mjs';
const payload=()=>JSON.parse(readFileSync(new URL('../v3/data/endor.json',import.meta.url),'utf8'));
test('Endor keeps its pinned 180 public records, complete rules, German explanations and sixteen sixty-card decks',async()=>{
 assert.deepEqual(await validateEndor(),{physicalCards:180,cardsPerSide:90,pool:1692,decks:16,cardsPerDeck:60,implemented:180});
});
test('Endor release IDs, rule version, errata and Objective back faces are checked independently',()=>{
 const cards=data.readCatalog(payload(),'8');
 assert.ok(cards.every(c=>data.isReleasedExpansionCard(c,37)&&!data.isReleasedExpansionCard(c,36)));
 assert.equal(data.isReleasedExpansionCard({...cards[0],gempId:'8_9999'},37),false);
 assert.equal(cards.filter(c=>c.objectiveFaces&&c.images.back).length,2);
 const bad=payload();bad.cards.find(c=>c.rawFront.errataSymbol==='E1'&&c.rawFront.printableSlipUrl).rawFront.printableSlipUrl=null;
 assert.throws(()=>data.readCatalog(bad,'8'),/Korrekturslip/);
 const wrong=payload();wrong.cards[0].set='7';assert.throws(()=>data.readCatalog(wrong,'8'),/Ungültige Edition/);
});
