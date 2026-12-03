import {readFileSync} from 'node:fs';
import data from '../../v3/engine/premiere-data.js';
export const editions=['premiere','a-new-hope','hoth','dagobah','cloud-city','jabbas-palace'];
export const formats=editions.map((_,i)=>editions.slice(0,i+1).join('-'));
export const readV3=name=>JSON.parse(readFileSync(new URL('../../v3/data/'+name+'.json',import.meta.url),'utf8'));
export function deckPool(read=readV3){const cards=editions.flatMap((name,i)=>data.readCatalog(read(name),String(i+1))),starters=read('premiere-starter-decks'),themes=read('premiere-themed-decks'),base=read('play-format-decks');return {cards,starters,themes,rows:formats.flatMap((format,i)=>{const source=i<2?base:read(editions[i]+'-decks'),choices=data.readFormatDeckChoices(format,starters,themes,source,cards.filter(c=>Number(c.set)<=i+1));return ['light','dark'].flatMap(side=>choices[side].filter(({deck})=>i===0||deck.cards.some(c=>Number(c.set)===i+1)).map(({definition,deck})=>({format,edition:editions[i],side:side==='light'?'Light':'Dark',id:deck.theme?.id??'starter',name:deck.theme?.name??'Premiere Starter',definition,deck})));})};}
