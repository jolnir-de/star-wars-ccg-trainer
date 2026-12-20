import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import data from '../v3/engine/premiere-data.js';
import {harness} from '../tests/support/endor-harness.mjs';
const root=new URL('../',import.meta.url),read=async p=>JSON.parse(await readFile(new URL(p,root),'utf8'));
export const SOURCE_DIGEST='92a8b1bb450cd9cd4e9f597a2314fffbd978444d2e99e16116589ccb4ea866ab';
export async function validateEndor(){
 const names=['premiere','a-new-hope','hoth','dagobah','cloud-city','jabbas-palace','special-edition','endor'],format=names.join('-');
 const payload=await read('v3/data/endor.json'),source=payload.cards.map(c=>Object.fromEntries(['id','sourceId','side','set','gempId','rawFront','rawBack','personas','rulings'].filter(k=>c[k]!==undefined).map(k=>[k,c[k]])));
 assert.equal(createHash('sha256').update(JSON.stringify(source)).digest('hex'),SOURCE_DIGEST,'Endor muss zur festgeschriebenen öffentlichen PC-Quelle passen');
 const catalogs=await Promise.all(names.map(async(n,i)=>data.readCatalog(await read('v3/data/'+n+'.json'),String(i+1)))),cards=catalogs.flat();
 assert.equal(cards.length,1692);assert.equal(catalogs[7].length,180);
 for(const side of ['Light','Dark'])assert.equal(catalogs[7].filter(c=>c.side===side).length,90);
 for(const c of payload.cards){assert.equal(c.printText,undefined);assert.equal(c.printSource,undefined);assert.ok(c.explanationDe?.trim().length>20,c.id+' deutsche Erklärung');if(c.rawBack)for(const face of ['front','back'])assert.ok(c.faceExplanationsDe?.[face]?.length>20,c.id+' '+face);}
 const starters=await read('v3/data/premiere-starter-decks.json'),themes=await read('v3/data/premiere-themed-decks.json'),decks=await read('v3/data/endor-decks.json'),used=new Set();
 const choices=data.readFormatDeckChoices(format,starters,themes,decks,cards);
 for(const side of ['Light','Dark']){
  const definitions=decks.formats[format][side];assert.equal(definitions.length,8);
  assert.equal(choices[side.toLowerCase()].filter(c=>c.deck.theme&&c.deck.cards.some(c=>c.set==='8')).length,8);
  assert.equal(new Set(definitions.map(d=>d.theme.id)).size,8);assert.equal(new Set(definitions.map(d=>d.theme.cover)).size,8);
  for(const definition of definitions){assert.ok(definition.cards.some(c=>c.id===definition.theme.cover));assert.ok(definition.strategy.start&&definition.strategy.opening&&definition.strategy.tactics);for(const c of definition.cards)used.add(c.id);}
 }
 assert.deepEqual(catalogs[7].filter(c=>!used.has(c.id)).map(c=>c.id),[],'Alle 180 Endor-Karten haben einen Platz in den Themendecks');
 const h=harness(),coverage=JSON.parse(h.run("JSON.stringify(catalog.filter(c=>c.set==='8').map(c=>({id:c.id,complete:PremiereCardRules.entry(c).complete,released:PremiereData.isReleasedExpansionCard(c,37)})))"));
 assert.deepEqual(coverage.filter(c=>!c.complete||!c.released),[],'Unvollständige Endor-Karten verhindern die Veröffentlichung');
 assert.equal(coverage.length,180);
 return {physicalCards:180,cardsPerSide:90,pool:1692,decks:16,cardsPerDeck:60,implemented:coverage.length};
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url)console.log(JSON.stringify(await validateEndor()));
