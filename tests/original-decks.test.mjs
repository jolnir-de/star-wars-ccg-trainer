import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {harness} from './support/original-harness.mjs';
const payload=JSON.parse(readFileSync(new URL('../v3/data/original-decks.json',import.meta.url)));
test('all8 Coruscant and Premium objectives have different German front and back explanations',()=>{const faces=JSON.parse(readFileSync(new URL('../v3/data/original-objective-faces-premium-coruscant.json',import.meta.url)));assert.deepEqual(Object.keys(faces).sort(),['Light:5725','Dark:6635','Light:5320','Dark:6534','Light:5802','Light:5962','Dark:6535','Dark:6543'].sort());for(const value of Object.values(faces)){assert.ok(value.front.length>100);assert.ok(value.back.length>100);assert.notEqual(value.front,value.back);}});
test('all16 original themes pass the real deck validator with60 cards and legal external stacks',()=>{
 const h=harness();h.set('originalDeckPayload',payload);
 h.run('globalThis.originalValidatedDecks=PremiereData.readThemedDecks({schema:1,decks:originalDeckPayload.formats[PremiereData.ORIGINAL_FORMAT]},catalog,{format:PremiereData.ORIGINAL_FORMAT,cardRulesVersion:40});');
 for(const side of ['light','dark'])assert.equal(h.run('originalValidatedDecks.'+side+'.length'),8);
 assert.equal(h.run('Object.values(originalValidatedDecks).flat().every(c=>c.deck.cards.length===60&&c.deck.externalCards.length===(c.definition.theme.id==="original-carbon-testing"?11:10))'),true);
 assert.equal(h.run('Object.values(originalValidatedDecks).flat().every(c=>c.deck.externalCards.every(x=>x.type==="Defensive Shield"||x.id==="Dark:6435"))'),true);
});
test('theme setup cards and plans stay usable, with no prohibited WYS counters or external Prize duplication',()=>{
 const format=Object.keys(payload.formats)[0],themes=payload.formats[format];
 assert.equal(themes.Light.length+themes.Dark.length,16);
 const ids=new Set();for(const [side,decks]of Object.entries(themes))for(const d of decks){assert.ok(!ids.has(d.theme.id));ids.add(d.theme.id);assert.equal(d.cards.reduce((n,r)=>n+r.count,0),60);assert.ok(d.cards.every(r=>r.id.startsWith(side+':')));assert.ok(d.botPlan.keyCards.every(id=>d.cards.some(c=>c.id===id)));assert.ok(d.cards.some(c=>c.id===d.theme.cover));assert.ok(d.cards.every(c=>c.id!=='Dark:6435'));}
 const wys=themes.Light.find(d=>d.theme.id==='original-watch-your-step');assert.ok(wys.cards.every(c=>!['Light:99','Light:2221','Light:2218','Light:97'].includes(c.id)));
 const carbon=themes.Dark.find(d=>d.theme.id==='original-carbon-testing');assert.deepEqual(carbon.externalCards.filter(c=>c.id==='Dark:6435'),[{id:'Dark:6435',count:1}]);
});
test('all16 themes prepare their real Starting Effect and all12 objectives finish their physical setup',()=>{
 const h=harness();h.set('originalDeckPayload',payload);
 h.run(`globalThis.originalDeckSetupResults=[];for(const [side,definitions]of Object.entries(originalDeckPayload.formats[PremiereData.ORIGINAL_FORMAT]))for(const definition of definitions){
  const all=definition.cards.flatMap(row=>Array.from({length:row.count},()=>card(row.id))),objective=all.find(c=>c.type==='Objective'),deck=all.filter(c=>c!==objective),game=PremiereGame.actionState(100,7);game.cardRulesVersion=40;game.playFormat=PremiereData.ORIGINAL_FORMAT;game.playerSide='Light';game.starterDecks={light:{externalCards:[]},dark:{externalCards:[]}};game.starterDecks[side.toLowerCase()].externalCards=definition.externalCards.map(row=>catalog.find(c=>c.id===row.id));
  state=PremiereGame.createState(game,side==='Light'?deck:[],side==='Dark'?deck:[],[null],[],'Light');state.seStarting=true;battleSession=null;seState();globalThis.setupComplete=0;
  try{if(objective){state.se.objectives[side]={card:objective,flipped:false};seSetupObjective(side,()=>setupComplete++);}else{origPrepareStartingEffects();setupComplete++;}
  let guard=0;while(state.pendingCardView&&guard++<20){const p=state.pendingCardView;p.choose(p.choices.find(c=>c.card)??p.choices[0]);}
  if(setupComplete!==1)throw Error('Aufbau nicht abgeschlossen');if(origR3Stack(side).length!==10)throw Error('Zusatzstapel nicht10');if(!state.tableEffects.some(e=>e.card.id===(side==='Light'?'Light:107':'Dark:931')))throw Error('Starting Effect fehlt');if(objective&&origOwn(side).deck.includes(objective))throw Error('Objective noch im Deck');
  if(definition.theme.id==='original-carbon-testing'&&r2PrizeEntries().length!==1)throw Error('Jabba’s Prize nicht genau einmal aufgebaut');originalDeckSetupResults.push(definition.theme.id);
  }catch(error){throw Error(definition.theme.id+': '+error.message,{cause:error});}
 }`);
 assert.equal(h.run('originalDeckSetupResults.length'),16);
});
test('both race themes leave their physical Arena in Reserve for their real Starting Interrupt',()=>{
 const h=harness();h.set('originalDeckPayload',payload);
 h.run(`globalThis.raceDeckStarts=0;for(const side of ['Light','Dark']){const definition=originalDeckPayload.formats[PremiereData.ORIGINAL_FORMAT][side].find(d=>d.theme.id===(side==='Light'?'original-podrace-anakin':'original-podrace-sebulba')),all=definition.cards.flatMap(row=>Array.from({length:row.count},()=>card(row.id))),location=all.find(c=>c.id===definition.startingLocations[0]),deck=all.filter(c=>c!==location),game=PremiereGame.actionState(100,7);game.cardRulesVersion=40;game.playFormat=PremiereData.ORIGINAL_FORMAT;game.playerSide='Light';game.starterDecks={light:{externalCards:[]},dark:{externalCards:[]}};game.starterDecks[side.toLowerCase()].externalCards=definition.externalCards.map(row=>catalog.find(c=>c.id===row.id));state=PremiereGame.createState(game,side==='Light'?deck:[],side==='Dark'?deck:[],[location],[0],'Light');battleSession=null;origPrepareStartingEffects();const source=origOwn(side).deck.find(c=>c.id===(side==='Light'?'Light:1917':'Dark:2346'));origOwn(side).deck.splice(origOwn(side).deck.indexOf(source),1);origOwn(side).lost.push(source);globalThis.raceStartDone=0;seStartingEffects(side,source,()=>raceStartDone++);let guard=0;while(state.pendingCardView&&guard++<20){const p=state.pendingCardView;p.choose(p.choices.find(c=>c.card)??p.choices[0]);}if(raceStartDone!==1||!origRaceAll().some(p=>p.side===side)||!state.locations.some(c=>c&&/podrace arena/i.test(c.name))||!state.tableEffects.some(e=>e.card.id===(side==='Light'?'Light:302':'Dark:301')))throw Error(side+' Podrace-Start nicht vollständig');raceDeckStarts++;}`);
 assert.equal(h.run('raceDeckStarts'),2);
});
