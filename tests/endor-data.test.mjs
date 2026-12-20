import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import data from '../v3/engine/premiere-data.js';
import {harness} from './support/endor-harness.mjs';
const read=name=>JSON.parse(readFileSync(new URL('../'+name,import.meta.url),'utf8'));
const snapshot=()=>{const path=new URL('../v3/data/endor.json',import.meta.url);assert.ok(existsSync(path),'Endor catalog must be present');return JSON.parse(readFileSync(path,'utf8'));};

test('Endor source identity, 90 cards per side and historical release boundary',()=>{
 assert.equal(data.ENDOR,'8');
 const payload=snapshot(),cards=data.readCatalog(payload,'8'),known=read('data/collector-endor.json');
 assert.equal(cards.length,180);assert.equal(new Set(cards.map(c=>c.id)).size,180);
 for(const side of ['Light','Dark'])assert.equal(cards.filter(c=>c.side===side).length,90);
 for(const card of cards){const c=known.cards.find(c=>c.id===card.id);assert.equal(card.name,c.name);assert.equal(card.gempId,c.catalogId);assert.equal(card.images.print,c.image);assert.equal(data.isReleasedExpansionCard(card,36),false);assert.equal(data.isReleasedExpansionCard(card,37),true);assert.equal(data.isReleasedExpansionCard({...card,gempId:'8_999'},37),false);}
 assert.equal(cards.filter(c=>c.type==='Objective').length,2);assert.equal(cards.filter(c=>c.type==='Epic Event').length,1);
 for(const c of cards.filter(c=>c.type==='Objective')){assert.ok(c.objectiveFaces.front.gametext);assert.ok(c.objectiveFaces.back.gametext);assert.notEqual(c.images.print,c.images.back);}
 assert.equal(cards.filter(c=>c.texts.print!=null).length,0);
});

test('Endor format enables earlier rules without changing a version-36 SE game',()=>{
 snapshot();const h=harness();
 assert.equal(h.run('catalog.length'),1692);
 for(const enabled of ['hothEnabled','dagobahEnabled','cloudCityEnabled','jpEnabled','seEnabled','seGameEnabled','endorEnabled'])assert.equal(h.run(enabled+'()'),true,enabled);
 h.run('state.game.playFormat=SpecialEditionRules.FORMAT;state.game.cardRulesVersion=36;');
 assert.equal(h.run('seEnabled()'),true);assert.equal(h.run('endorEnabled()'),false);
 h.run('state.game.playFormat=JabbasPalaceRules.FORMAT;state.game.cardRulesVersion=35;');
 assert.equal(h.run('seEnabled()'),false);assert.equal(h.run('endorEnabled()'),false);
});

test('Endor preparation rejects altered identities and unverified public source bytes',async()=>{
 const path=new URL('../scripts/prepare-endor.mjs',import.meta.url);assert.ok(existsSync(path),'Endor source verifier must be present');
 const {checkEndorSnapshot,verifyInput}=await import(path.href),p=snapshot();
 assert.throws(()=>verifyInput('Light.json',Buffer.from('{}')));
 const changed=structuredClone(p);changed.cards[0].gempId='8_999';assert.throws(()=>checkEndorSnapshot(changed,read('data/collector-endor.json')));
 const altered=structuredClone(p);altered.cards[0].rawFront.gametext+=' invented rule';assert.throws(()=>checkEndorSnapshot(altered,read('data/collector-endor.json')),/abweichende öffentliche Quelle/);
 const badErratum=structuredClone(p);badErratum.cards.find(c=>c.id==='Dark:2793').rawFront.gametext+=' invented rule';assert.throws(()=>data.readCatalog(badErratum,'8'),/Erratum/);
 assert.equal(checkEndorSnapshot(p,read('data/collector-endor.json')).cards,180);
});
