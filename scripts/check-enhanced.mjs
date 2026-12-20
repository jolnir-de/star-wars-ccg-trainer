import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import data from '../v3/engine/premiere-data.js';
import {harness} from '../tests/support/enhanced-harness.mjs';
const root=new URL('../',import.meta.url),read=async p=>JSON.parse(await readFile(new URL(p,root),'utf8'));
export const SOURCE_DIGEST='0ee2940422974e806fb5155295c03381daa0bddd1b79a64baad6a89eecb37a02';
export async function validateEnhanced(){
 const names=['premiere','a-new-hope','hoth','dagobah','cloud-city','jabbas-palace','special-edition','endor','death-star-ii'],format=data.ENHANCED_FORMAT;
 const sets=[['enhanced-premiere','108',4,2],['enhanced-cloud-city','109',5,7],['enhanced-jabbas-palace','110',4,8]];
 const payloads=await Promise.all(sets.map(async([n])=>read('v3/data/'+n+'.json'))),payload=payloads.flatMap(p=>p.cards);
 const source=payload.map(c=>Object.fromEntries(['id','sourceId','side','set','gempId','rawFront','rawBack','personas','rulings'].filter(k=>c[k]!==undefined).map(k=>[k,c[k]])));
 assert.equal(createHash('sha256').update(JSON.stringify(source)).digest('hex'),SOURCE_DIGEST,'Enhanced-Daten müssen der öffentlichen, festgeschriebenen Quelle entsprechen');
 const catalogs=await Promise.all(names.map(async(n,i)=>data.readCatalog(await read('v3/data/'+n+'.json'),String(i+1))));
 for(const [i,[,set,light,dark]]of sets.entries()){const cards=data.readCatalog(payloads[i],set);assert.equal(cards.filter(c=>c.side==='Light').length,light);assert.equal(cards.filter(c=>c.side==='Dark').length,dark);catalogs.push(cards);}
 const cards=catalogs.flat();assert.equal(cards.length,1904);assert.equal(payload.length,30);
 for(const c of payload){assert.equal(c.printText,undefined);assert.equal(c.printSource,undefined);assert.ok(c.explanationDe?.trim().length>20,c.id+' deutsche Erklärung');if(c.rawBack)for(const face of ['front','back'])assert.ok(c.faceExplanationsDe?.[face]?.length>20,c.id+' '+face);}
 const starters=await read('v3/data/premiere-starter-decks.json'),themes=await read('v3/data/premiere-themed-decks.json'),decks=await read('v3/data/enhanced-decks.json'),used=new Set();
 const choices=data.readFormatDeckChoices(format,starters,themes,decks,cards);
 for(const side of ['Light','Dark']){const definitions=decks.formats[format][side];assert.equal(definitions.length,8);assert.equal(new Set(definitions.map(d=>d.theme.id)).size,8);assert.equal(new Set(definitions.map(d=>d.theme.cover)).size,8);for(const definition of definitions){assert.ok(definition.cards.some(c=>c.id===definition.theme.cover));assert.ok(definition.cards.some(c=>data.ENHANCED_SETS.includes(cards.find(v=>v.id===c.id).set)));assert.ok(definition.strategy.start&&definition.strategy.opening&&definition.strategy.tactics);for(const c of definition.cards)used.add(c.id);}for(const choice of choices[side.toLowerCase()])assert.equal(choice.deck.cards.length,60);}
 assert.deepEqual(payload.filter(c=>!used.has(c.id)).map(c=>c.id),[],'Alle 30 Karten müssen in auswählbaren Enhanced-Decks vorkommen');
 const h=harness(),coverage=JSON.parse(h.run('JSON.stringify(catalog.filter(c=>PremiereData.ENHANCED_SETS.includes(c.set)).map(c=>({id:c.id,complete:PremiereCardRules.entry(c).complete,released:PremiereData.isReleasedExpansionCard(c,39),old:PremiereData.isReleasedExpansionCard(c,38)})))'));
 assert.equal(coverage.length,30);assert.deepEqual(coverage.filter(c=>!c.complete||!c.released||c.old),[]);
 return {physicalCards:30,editions:[6,12,12],pool:1904,decks:16,cardsPerDeck:60,implemented:coverage.length};
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url)console.log(JSON.stringify(await validateEnhanced()));
