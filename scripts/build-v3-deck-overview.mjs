import {readFile,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {buildDeckOverview} from './build-deck-overview.mjs';
import data from '../v3/engine/premiere-data.js';
import {originalDataFiles} from './original-modules.mjs';
const read=async name=>JSON.parse(await readFile(new URL('../v3/data/'+name+'.json',import.meta.url),'utf8'));
export async function buildV3DeckOverview(){
 const overview=await buildDeckOverview();
 const cards=(await Promise.all(['premiere','a-new-hope','hoth','dagobah','cloud-city','jabbas-palace','special-edition','endor','death-star-ii'].map(async(name,i)=>data.readCatalog(await read(name),String(i+1))))).flat();
 cards.push(...(await Promise.all([['enhanced-premiere','108'],['enhanced-cloud-city','109'],['enhanced-jabbas-palace','110']].map(async([name,set])=>data.readCatalog(await read(name),set)))).flat());
 cards.push(...(await Promise.all(originalDataFiles.map(async p=>{const payload=JSON.parse(await readFile(new URL('../'+p,import.meta.url),'utf8'));return data.readCatalog(payload,payload.cards[0].set);}))).flat());
 const byId=new Map(cards.map(c=>[c.id,c]));
 for(const edition of ['special-edition','endor','death-star-ii','enhanced','original']){
 const payload=await read(edition+'-decks');
 for(const [format,sides]of Object.entries(payload.formats))overview.formats[format]=Object.fromEntries(Object.entries(sides).map(([side,decks])=>[side.toLowerCase(),decks.map(deck=>{
  const cover=byId.get(deck.theme.cover);assert.ok(cover?.image&&deck.cards.some(c=>c.id===cover.id));
  return {id:deck.theme.id,name:deck.theme.name,cover:{id:cover.id,name:cover.name,image:cover.image}};
 })]));
 }
 return overview;
}
const output=new URL('../v3/data/deck-overview.json',import.meta.url),overview=await buildV3DeckOverview();
if(process.argv.includes('--check')){assert.deepEqual(JSON.parse(await readFile(output,'utf8')),overview);console.log('V3-Deckübersicht einschließlich Special Edition, Endor, Death Star II, Enhanced und Originalkarten aktuell.');}
else await writeFile(output,JSON.stringify(overview,null,2)+'\n');
