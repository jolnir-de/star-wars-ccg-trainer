import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import model from '../v3/assets/deck-library.js';
import data from '../v3/engine/premiere-data.js';
import {harness} from './support/original-harness.mjs';
const read=n=>JSON.parse(readFileSync(new URL('../v3/data/'+n+'.json',import.meta.url),'utf8'));
const h=harness(),catalog=JSON.parse(h.run('JSON.stringify(catalog)')),defs=read('original-decks').formats[data.ORIGINAL_FORMAT];
const record=(side,d=defs[side][0])=>({name:d.theme.name,side,format:data.ORIGINAL_FORMAT,cards:structuredClone(d.cards),startingLocations:[...d.startingLocations],externalCards:structuredClone(d.externalCards)});
const context=side=>({catalog,opposite:defs[side==='Light'?'Dark':'Light'][0],readDecks:data.readStarterDecks,rules:40});
test('all sixteen Original templates retain external cards through editor import export and validation',()=>{
 for(const side of ['Light','Dark'])for(const d of defs[side]){const r=record(side,d),round=model.importDeck(model.exportDeck(r));assert.deepEqual(round,r);const result=model.validate(round,context(side));assert.equal(result.valid,true,d.theme.id+' '+result.errors);assert.equal(result.choice.deck.cards.length,60);assert.equal(result.choice.deck.externalCards.length,r.externalCards.reduce((n,c)=>n+c.count,0));}
});
test('external cards require own Starting Effect; only Carbon Chamber Testing may add one Prize',()=>{
 const r=record('Light'),start=r.cards.find(c=>c.id==='Light:107');r.cards=r.cards.filter(c=>c!==start);r.cards.find(c=>c.id!=='Light:6006').count+=start.count;assert.equal(model.validate(r,context('Light')).valid,false);
 const dark=record('Dark');dark.externalCards.push({id:'Dark:6435',count:1});assert.equal(model.validate(dark,context('Dark')).valid,false);
 const cct=record('Dark',defs.Dark.find(d=>d.cards.some(c=>c.id==='Dark:6161')));assert.equal(cct.externalCards.reduce((n,c)=>n+c.count,0),11);assert.equal(model.validate(cct,context('Dark')).valid,true);
});
test('Defensive Shields may also be part of the sixty-card deck and external payloads reject texts and wrong sides',()=>{
 const r=record('Light',defs.Light.find(d=>d.theme.id==='original-otsd-patrouille')),shield=catalog.find(c=>c.id===r.externalCards[0].id&&c.type==='Defensive Shield');assert.ok(shield);const replace=r.cards.find(c=>catalog.find(v=>v.id===c.id)?.type==='Character');if(--replace.count===0)r.cards.splice(r.cards.indexOf(replace),1);r.cards.push({id:shield.id,count:1});assert.equal(model.validate(r,context('Light')).valid,true);
 assert.throws(()=>model.clean({...r,externalCards:[{id:shield.id,count:1,gametext:'private text'}]}));assert.throws(()=>model.clean({...r,externalCards:[{id:'Dark:40',count:1}]}));assert.throws(()=>model.clean({...r,externalCards:[{id:shield.id,count:11}]}));
});
test('all 613 new cards are available to side and edition filters without changing earlier formats',()=>{
 const ids=new Set();for(const set of data.ORIGINAL_SETS)for(const side of ['Light','Dark'])for(const c of model.filter(catalog,{side,set})){assert.equal(c.side,side);assert.equal(c.set,set);ids.add(c.id);}assert.equal(ids.size,613);assert.ok(!data.PLAY_FORMATS[data.ENHANCED_FORMAT].some(s=>data.ORIGINAL_SETS.includes(s)));
});
