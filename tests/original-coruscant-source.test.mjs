import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
const source=JSON.parse(readFileSync(new URL('../v3/data/coruscant.json',import.meta.url))).cards.map(c=>({...c,id:c.sourceId,front:c.rawFront}));
test('Coruscant scope consists of 180 original standard cards without alternate artwork',()=>assert.equal(source.length,180));
if(process.env.CORUSCANT_AUDIT)console.log(source.filter(c=>c.front.type==='Interrupt').map(c=>[c.side+':'+c.id,c.front.title,c.front.subType]).join('\n'));
if(process.env.CORUSCANT_PILOTS)console.log(source.filter(c=>[365,1545,1728,1766].includes(c.id)).map(c=>[c.side+':'+c.id,c.front.title,c.front.gametext]).join('\n'));
if(process.env.CORUSCANT_TEXT){const ids=new Set(process.env.CORUSCANT_TEXT.split(',').map(Number));console.log(source.filter(c=>ids.has(c.id)).map(c=>[c.side+':'+c.id,c.front.title,c.front.gametext]).join('\n'));}
if(process.env.CORUSCANT_REMAINING){const explanations=JSON.parse(readFileSync(new URL('../v3/data/original-coruscant-explanations.json',import.meta.url)));console.log('Explained:',Object.keys(explanations).length);console.log(source.filter(c=>!explanations[c.side+':'+c.id]).map(c=>c.side+':'+c.id+' '+c.front.title).join('\n'));}
