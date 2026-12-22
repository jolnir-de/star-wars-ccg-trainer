// Public-data audit helper; this file never reads private Premiere material.
import {readFileSync} from 'node:fs';
const root=new URL('../',import.meta.url),read=p=>readFileSync(new URL(p,root),'utf8');
const source=read('v3/engine/original-tatooine.js');
const ids=new Set();for(const match of source.matchAll(/for\(const id of (\[[^\]]+\])\)OriginalTatooineImplemented.add/g))for(const id of JSON.parse(match[1].replaceAll("'",'"')))ids.add(id);
for(const m of source.matchAll(/OriginalTatooineImplemented.add\('([^']+)'\)/g))ids.add(m[1]);
const cards=JSON.parse(read('v3/data/tatooine.json')).cards;
const catalogIds=new Set(cards.map(c=>c.id));for(const id of ids)if(!catalogIds.has(id))ids.delete(id);
const remaining=cards.filter(c=>!ids.has(c.id));
const explanations=JSON.parse(read('v3/data/original-tatooine-explanations.json'));
const missingExplanation=[...ids].filter(id=>!explanations[id]),extraExplanation=Object.keys(explanations).filter(id=>!catalogIds.has(id));
if(missingExplanation.length||extraExplanation.length)throw Error('Explanation mismatch: '+JSON.stringify({missingExplanation,extraExplanation}));
console.log(JSON.stringify({total:cards.length,implemented:ids.size,explained:Object.keys(explanations).length,remaining:remaining.map(c=>({id:c.id,name:c.rawFront.title,text:c.rawFront.gametext}))},null,2));
