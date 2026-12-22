import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
const names=['premiere-2-player','jedi-pack','rebel-leader','esb-2-player','official-tournament-sealed-deck','third-anthology','jabbas-palace-sealed-deck'];
const cards=names.flatMap(name=>JSON.parse(readFileSync(new URL('../v3/data/'+name+'.json',import.meta.url))).cards);
test('Premium original product scope contains 69 cards',()=>assert.equal(cards.length,69));
if(process.env.PREMIUM_REMAINING){const explanations=JSON.parse(readFileSync(new URL('../v3/data/original-premium-explanations.json',import.meta.url)));console.log(cards.filter(c=>!explanations[c.id]).map(c=>c.id+' | '+c.rawFront.title+' | '+c.rawFront.gametext).join('\n'));}
