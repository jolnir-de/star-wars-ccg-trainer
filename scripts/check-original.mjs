import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import data from '../v3/engine/premiere-data.js';
import {harness} from '../tests/support/original-harness.mjs';
import {originalModules,originalDataFiles} from './original-modules.mjs';
const read=async p=>JSON.parse(await readFile(new URL('../'+p,import.meta.url),'utf8'));
export const SOURCE_DIGEST='c321fd5104150bc072b808010dcd4429c3ee887b79902e6e4d5cc5e9ccb601d0';
export const datasets=[["101","premiere-2-player"],["102","jedi-pack"],["103","rebel-leader"],["104","esb-2-player"],["106","official-tournament-sealed-deck"],["111","third-anthology"],["112","jabbas-palace-sealed-deck"],["10","reflections-ii"],["11","tatooine"],["12","coruscant"],["13","reflections-iii"],["14","theed-palace"]];
export async function validateOriginal(){
 const payloads=await Promise.all(datasets.map(async([set,name])=>read('v3/data/'+name+'.json'))),records=payloads.flatMap(p=>p.cards);
 const source=records.map(c=>Object.fromEntries(['id','sourceId','side','set','gempId','rawFront','rawBack','personas','rulings'].filter(k=>c[k]!==undefined).map(k=>[k,c[k]])));
 assert.equal(createHash('sha256').update(JSON.stringify(source)).digest('hex'),SOURCE_DIGEST,'Originalkarten müssen unverändert zur fixierten öffentlichen Quelle passen');
 assert.equal(records.length,613);assert.equal(new Set(records.map(c=>c.id)).size,613);
 for(const c of records){assert.equal(c.printText,undefined);assert.equal(c.printSource,undefined);assert.ok(c.explanationDe?.trim().length>20,c.id+' deutsche Erklärung');assert.ok(!/\(AI\)/.test(c.rawFront.title));if(c.rawBack)for(const face of ['front','back'])assert.ok(c.faceExplanationsDe?.[face]?.length>20,c.id+' '+face);}
 assert.ok(!records.some(c=>c.id==='Dark:6365'),'Game Aid ist keine spielbare Karte');
 const baseNames=['premiere','a-new-hope','hoth','dagobah','cloud-city','jabbas-palace','special-edition','endor','death-star-ii'];
 const catalogs=await Promise.all(baseNames.map(async(n,i)=>data.readCatalog(await read('v3/data/'+n+'.json'),String(i+1))));
 for(const [name,set]of [['enhanced-premiere','108'],['enhanced-cloud-city','109'],['enhanced-jabbas-palace','110']])catalogs.push(data.readCatalog(await read('v3/data/'+name+'.json'),set));
 for(const [i,[set]]of datasets.entries())catalogs.push(data.readCatalog(payloads[i],set));
 const cards=catalogs.flat();assert.equal(cards.length,2517);assert.equal(new Set(cards.map(c=>c.id)).size,2517);assert.equal(cards.filter(c=>c.texts.print!==null).length,16);
 for(const c of cards.filter(c=>data.ORIGINAL_SETS.includes(c.set))){assert.ok(data.isReleasedExpansionCard(c,40),c.id);assert.equal(data.isReleasedExpansionCard(c,39),false,c.id+' früherer Regelstand');}
 const starters=await read('v3/data/premiere-starter-decks.json'),themes=await read('v3/data/premiere-themed-decks.json'),decks=await read('v3/data/original-decks.json'),choices=data.readFormatDeckChoices(data.ORIGINAL_FORMAT,starters,themes,decks,cards);
 for(const side of ['Light','Dark']){const definitions=decks.formats[data.ORIGINAL_FORMAT][side];assert.equal(definitions.length,8);assert.equal(new Set(definitions.map(d=>d.theme.id)).size,8);assert.equal(new Set(definitions.map(d=>d.theme.cover)).size,8);for(const d of definitions){assert.ok(d.cards.some(c=>c.id===d.theme.cover));assert.ok(d.cards.some(c=>data.ORIGINAL_SETS.includes(cards.find(v=>v.id===c.id).set)));assert.ok(d.strategy.start&&d.strategy.opening&&d.strategy.tactics);}for(const c of choices[side.toLowerCase()])assert.equal(c.deck.cards.length,60);}
 const h=harness(),coverage=JSON.parse(h.run('JSON.stringify(catalog.filter(c=>OriginalRules.SETS.includes(c.set)).map(c=>({id:c.id,complete:PremiereCardRules.entry(c).complete})))'));assert.equal(coverage.length,613);assert.deepEqual(coverage.filter(c=>!c.complete),[],'Keine importierte Karte ohne ausdrückliche Implementierung freigeben');
 const actual=(await readdir(new URL('../v3/engine/',import.meta.url))).filter(n=>/^original-.*\.js$/.test(n)).map(n=>'v3/engine/'+n).sort();assert.deepEqual([...originalModules].sort(),actual,'Öffentliche Modulliste aktuell');assert.equal(originalDataFiles.length,12);
 return {additionalCards:613,pool:2517,implemented:613,editions:12,decks:16,cardsPerDeck:60,privatePrintTextsPublished:0};
}
if(process.argv[1]&&pathToFileURL(resolve(process.argv[1])).href===import.meta.url)console.log(JSON.stringify(await validateOriginal()));
