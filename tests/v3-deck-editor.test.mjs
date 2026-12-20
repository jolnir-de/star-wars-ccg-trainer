import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import model from '../v3/assets/deck-library.js';
import data from '../v3/engine/premiere-data.js';
import {savedPosition} from './support/v3-save-harness.mjs';
const read=name=>JSON.parse(readFileSync(new URL('../v3/data/'+name+'.json',import.meta.url)));
const names=['premiere','a-new-hope','hoth','dagobah','cloud-city','jabbas-palace','special-edition','endor','death-star-ii'];
const catalogs=names.map((name,i)=>data.readCatalog(read(name),String(i+1))),starter=read('premiere-starter-decks'),themes=read('premiere-themed-decks');
const id='custom-abcdefghijklmnopqrst';
const record=(side='Light',format='premiere',definition=starter.decks[side])=>({id,name:'Mein Deck',side,format,cards:structuredClone(definition.cards),startingLocations:structuredClone(definition.startingLocations)});
const context=(format,catalog,opposite)=>({catalog,opposite,readDecks:data.readStarterDecks,rules:38});
const spec={name:'editor match',format:'premiere',botVersion:5,phase:2,setup:"locations(['Light:2447']);"};

test('deck interchange stores only canonical identifiers/counts and never carries arbitrary card texts',()=>{
 const deck=record(),roundtrip=model.importDeck(model.exportDeck(deck));delete deck.id;assert.deepEqual(roundtrip,deck);
 const payload=JSON.parse(model.exportDeck(deck));payload.deck.printTexts=['private'];assert.throws(()=>model.importDeck(JSON.stringify(payload)),/Deckfelder/);
 for(const change of [{side:'Dark'},{format:'not-a-format'},{cards:[{id:'Light:2447',count:1,gametext:'text'}]},{cards:[{id:'Light:2447',count:1},{id:'Light:2447',count:2}]},{cards:[{id:'Light:2447',count:1.5}]},{startingLocations:['Light:999999']}])assert.throws(()=>model.clean({...record(),...change}));
 assert.throws(()=>model.importDeck(JSON.stringify({version:3,commands:[]})),/Deckdatei/);assert.throws(()=>model.parse('{'));
 assert.throws(()=>model.parse(JSON.stringify({schema:1,decks:[record(),record()]})),/Deckkennung/);
});

test('all nine formats and both sides can become legal custom decks through the existing validator',()=>{
 assert.deepEqual([...model.formats].sort(),Object.keys(data.PLAY_FORMATS).sort());
 for(const [index,name]of names.entries()){
  const format=model.formats[index],pool=catalogs.slice(0,index+1).flat(),variants=read(index<2?'play-format-decks':name+'-decks');
  const options=data.readFormatDeckChoices(format,starter,themes,variants,pool);
  for(const side of ['Light','Dark']){
   const key=side.toLowerCase(),opposite=options[side==='Light'?'dark':'light'][0].definition;
   const deck=record(side,format,options[key][1].definition),result=model.validate(deck,context(format,pool,opposite));
   assert.equal(result.valid,true,format+' '+side+' '+result.errors);assert.equal(result.choice.deck.cards.length,60);assert.equal(result.choice.deck.theme.id,id);
  }
 }
});

test('invalid sizes, unreleased sets, missing starts and Objective prerequisites remain blocked',()=>{
 const ctx=context('premiere',catalogs[0],starter.decks.Dark),base=record();
 assert.equal(model.validate({...base,cards:base.cards.map((e,i)=>i?e:{...e,count:e.count+1})},ctx).valid,false);
 assert.equal(model.validate({...base,startingLocations:[]},ctx).valid,false);
 assert.equal(model.validate({...base,cards:[{id:'Light:999999',count:60}],startingLocations:[]},ctx).valid,false);
 const seFormat=model.formats.find(f=>f.endsWith('-special-edition')),pool=catalogs.flat(),choices=data.readFormatDeckChoices(seFormat,starter,themes,read('special-edition-decks'),pool);
 const choice=choices.dark.find(c=>c.definition.cards.some(e=>e.id==='Dark:6361')),objective=record('Dark',seFormat,choice.definition);
 assert.equal(model.validate(objective,context(seFormat,pool,choices.light[0].definition)).valid,true);
 const missing=pool.find(c=>c.name.replace(/^•+/,'').toLowerCase()==='visage of the emperor');assert.ok(missing);
 const removed=objective.cards.find(e=>e.id===missing.id);objective.cards=objective.cards.filter(e=>e.id!==missing.id);const filler=objective.cards.find(e=>e.id==='Dark:2355');if(filler)filler.count+=removed.count;else objective.cards.push({id:'Dark:2355',count:removed.count});
 assert.equal(model.validate(objective,context(seFormat,pool,choices.light[0].definition)).valid,false);
});

test('filters combine side, edition, type and ability text without mutating catalog cards',()=>{
 const before=JSON.stringify(catalogs[0]);const result=model.filter(catalogs.flat(),{side:'Light',set:'1',type:'Character',search:'trooper'});
 assert.ok(result.length);assert.ok(result.every(c=>c.side==='Light'&&c.set==='1'&&c.type==='Character'));assert.equal(JSON.stringify(catalogs[0]),before);
});

for(const side of ['Light','Dark'])test('custom '+side+' deck starts with 120 physical instances and resumes after its library entry is deleted',async()=>{
 const h=await savedPosition(spec);
 h.run('globalThis.customRecord='+JSON.stringify(record(side))+';delete customRecord.id;globalThis.savedCustom=V3Decks.put(customRecord,null);selectPlayFormat(premiereFormat);deckSelector('+JSON.stringify(side.toLowerCase())+').value=savedCustom.id;el(\'playerSideChoice\').value='+JSON.stringify(side)+';el(\'autoBotDeck\').checked=false;el(\'gameMode\').value=\'\';');
 assert.equal(h.run('startNewGame(8721)'),true);h.run('saveActiveGame()');
 assert.equal(h.run('activeSave.decks.decks.'+side+'.theme.id===savedCustom.id'),true);
 assert.ok(h.act({kind:'chooseStart',side,where:"action.card?.id==='"+(side==='Light'?'Light:2448':'Dark:2458')+"'"}));assert.ok(h.act({kind:'beginGame',side}));
 assert.equal(h.run('qaInventory().length'),120);assert.equal(h.run('new Set(qaInventory()).size'),120);
 h.run('V3Decks.remove(savedCustom.id,JSON.stringify(savedCustom))');
 const reload=await savedPosition(spec,h.saved());assert.equal(reload.run('V3Decks.items().length'),0);assert.equal(reload.run('resumeGameFromUI()'),true);assert.equal(reload.snapshot(),h.snapshot());
});

test('unfinished decks are retained as drafts and excluded from actual launch choices',async()=>{
 const h=await savedPosition(spec),deck=record();deck.cards[0].count++;
 h.run('globalThis.draftRecord=V3Decks.put('+JSON.stringify({...deck,id:undefined})+',null)');
 assert.equal(h.run('V3Decks.items().length'),1);assert.equal(h.run('V3Decks.validate(draftRecord).valid'),false);
 assert.equal(h.run('V3Decks.choices(premiereFormat,formatDeckChoices[premiereFormat]).light.some(c=>deckId(c.deck)===draftRecord.id)'),false);
});

test('conflicting saves and deletions never overwrite the changed deck or the active game',async()=>{
 const h=await savedPosition(spec),before=h.snapshot();h.run('globalThis.a=V3Decks.put('+JSON.stringify({...record(),id:undefined})+',null);globalThis.old=JSON.stringify(a);globalThis.b=V3Decks.put({...a,name:\'Andere Änderung\'},old)');
 assert.throws(()=>h.run('V3Decks.put({...a,name:\'Veraltete Änderung\'},old)'),/inzwischen/);assert.throws(()=>h.run('V3Decks.remove(a.id,old)'),/inzwischen/);
 assert.equal(h.run('V3Decks.find(a.id).name'),'Andere Änderung');assert.equal(h.snapshot(),before);
});

test('corrupt local storage and quota failures preserve the old data and active autosave',async()=>{
 const h=await savedPosition(spec),before=h.snapshot(),game=h.saved();h.run("localStorage.setItem(V3DeckModel.key,'broken')");
 assert.equal(h.run('!!V3Decks.error()'),true);assert.throws(()=>h.run('V3Decks.put('+JSON.stringify({...record(),id:undefined})+',null)'),/nicht lesbar/);assert.equal(h.run('localStorage.getItem(V3DeckModel.key)'),'broken');assert.equal(h.saved(),game);assert.equal(h.snapshot(),before);
 h.run("localStorage.removeItem(V3DeckModel.key);V3Decks.load();globalThis.realSet=localStorage.setItem;localStorage.setItem=(key,value)=>{if(key===V3DeckModel.key)throw Error('QuotaExceeded');return realSet(key,value)}");
 assert.throws(()=>h.run('V3Decks.put('+JSON.stringify({...record(),id:undefined})+',null)'),/Quota/);assert.equal(h.run('V3Decks.items().length'),0);assert.equal(h.saved(),game);
});


test('canonical saved records keep the same conflict identity after a library reload',async()=>{
 const h=await savedPosition(spec);h.run('globalThis.item=V3Decks.put('+JSON.stringify({...record(),id:undefined})+',null);globalThis.signature=JSON.stringify(item);V3Decks.load(true)');
 assert.equal(h.run('JSON.stringify(V3Decks.find(item.id))===signature'),true);
 h.run('V3Decks.remove(item.id,signature)');assert.equal(h.run('V3Decks.items().length'),0);
});
