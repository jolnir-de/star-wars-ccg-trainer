import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {mkdtemp,rm,readFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve,sep} from 'node:path';
import {chromium} from 'playwright-core';
import {buildWeb} from './build-web.mjs';
import {startLocalV2Server} from './serve-v2-local.mjs';
import data from '../v3/engine/premiere-data.js';
const format=data.ORIGINAL_FORMAT,payload=JSON.parse(await readFile(new URL('../v3/data/original-decks.json',import.meta.url),'utf8')),definitions=payload.formats[format];
test('all sixteen Original decks start with physical extras; own stack UI, editor and replay stay isolated from V2',{timeout:360000},async()=>{
 const output=await mkdtemp(join(tmpdir(),'swccg-original-'));let server,browser;
 try{
  await buildWeb(output);server=startLocalV2Server({port:0,siteRoot:output,reportPath:null});await once(server,'listening');
  const origin='http://127.0.0.1:'+server.address().port;
  browser=await chromium.launch({channel:process.env.SWCCG_CHROMIUM_CHANNEL||'chrome'});
  const page=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[],requests=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>requests.push(new URL(r.url()).pathname));page.on('dialog',d=>d.accept());
  await page.route('**/*',route=>new URL(route.request().url()).origin===origin?route.continue():route.abort());
  for(const [side,list]of Object.entries(definitions))for(const [index,definition]of list.entries()){
   const rivalSide=side==='Light'?'Dark':'Light',rival=definitions[rivalSide][(index+3)%8],sample={side,deck:definition.theme.id,rival:rival.theme.id,expected:120+definition.externalCards.reduce((n,r)=>n+r.count,0)+rival.externalCards.reduce((n,r)=>n+r.count,0)};
   await page.goto(origin+'/v3.html');await page.waitForFunction(()=>!document.querySelector('#start').disabled);
   if(side==='Light'&&index===0)assert.equal(requests.some(p=>/\/v3\/(engine|data|assets)\/original/.test(p)),false,'Original rules remain lazy at first startup');
   if(side==='Light'&&index===0){const details=await page.evaluate(async()=>{await ensureOriginalCatalog();return {text:cardTextDetails(originalCatalog.find(c=>c.id==='Dark:6435')),rulesLoaded:typeof OriginalRules!=='undefined'};});assert.match(details.text,/V3 · Originalkarten bis Theed Palace/);assert.match(details.text,/Vorderseite · Deutsche Erklärung/);assert.equal(details.rulesLoaded,false,'Catalog inspection does not load the optional game engine');}
   await page.evaluate(()=>localStorage.setItem('swccg.v2.autosave','preserve-v2-save'));
   await page.locator('#launchSides [data-side="'+side.toLowerCase()+'"]').click();
   assert.equal(await page.locator('[data-deck-format="'+format+'"] [data-deck]').count(),8);
   await page.locator('[data-deck-format="'+format+'"] [data-deck="'+sample.deck+'"]').click();
   await page.waitForFunction(format=>!!formatDeckChoices?.[format],format).catch(async e=>{throw Error(e.message+' '+JSON.stringify({errors,hint:await page.locator('#playFormatHint').innerText(),recent:requests.slice(-12)}));});
   assert.equal(await page.evaluate(()=>origCatalog.length),2517);
   const invalid=await page.evaluate(()=>{const fail=[];for(const side of ['Light','Dark'])for(const c of formatDeckChoices[originalFormat][side.toLowerCase()].filter(c=>c.deck.theme?.id.startsWith('original-'))){const d=c.definition,result=V3Decks.validate({name:d.theme.name,side,format:originalFormat,cards:d.cards,startingLocations:d.startingLocations,externalCards:d.externalCards});if(!result.valid)fail.push({id:d.theme.id,errors:result.errors});}return fail;});assert.deepEqual(invalid,[],'new themes validate in real editor');
   if(index===0){await page.evaluate(sample=>showStarterDeck(sample.side.toLowerCase(),sample.deck,originalFormat),sample);assert.match(await page.locator('#starterDeckTitle').innerText(),/60 Karten · 10 Zusatzkarten/);assert.match(await page.locator('#starterDeckCards').innerText(),/Zusatzstapel und Aufbaukarten/);assert.ok(await page.locator('#starterDeckCards .deck-card-link').count()>definition.cards.length);await page.locator('#starterDeckDialog').evaluate(e=>e.close());}
   await page.evaluate(sample=>{el('autoBot').checked=false;el('autoBot').dispatchEvent(new Event('change'));el('autoBotDeck').checked=false;renderLaunch();const side=sample.side==='Light'?'dark':'light';deckSelector(side).value=deckId(formatDeckChoices[originalFormat][side].find(d=>d.deck.theme?.id===sample.rival).deck);},sample);
   await page.locator('#start').click();
   await page.evaluate(()=>{
    for(let n=0;setupDecks&&!state&&n<60;n++){const offers=legalActions(null,playerSide()),preferred=setupDecks?.decks?.[playerSide().toLowerCase()]?.botPlan?.start,a=offers.find(a=>a.kind==='retrySetup')??offers.find(a=>a.kind==='chooseStart'&&a.card?.id===preferred)??offers.find(a=>a.kind==='chooseStart')??offers.find(a=>a.kind==='beginGame');if(!a||!dispatchUI(a))throw Error('Original start missing '+offers.map(a=>a.kind));}
    for(let n=0;state&&(state.pendingCardView||PremiereGame.responseWindow(state.game)||state.game.timing.pending)&&n<250;n++){const own=legalActions(state,playerSide()),enemy=legalActions(state,botSide()),offers=own.length?own:enemy,actor=offers[0]?.side;let a;const prior=state.game.playerSide;try{state.game.playerSide=PremiereGame.otherSide(actor);a=botPromptAction(offers);}finally{state.game.playerSide=prior;}a??=offers.find(a=>a.kind==='passResponse')??offers.find(a=>a.kind==='finishCardInformation'&&a.args[0]==='pass')??offers[0];if(!a||!dispatchUI(a))throw Error('Original setup stalled '+state.pendingCardView?.mode+' '+offers.map(a=>a.kind));}
    if(setupDecks||state.pendingCardView||PremiereGame.responseWindow(state.game)||state.game.timing.pending)throw Error('Original setup incomplete');
   });
   assert.equal(await page.evaluate(()=>currentGame().playFormat),format);
   assert.equal(await page.evaluate(()=>currentGame().cardRulesVersion),40);
   assert.deepEqual(await page.evaluate(()=>{const inv=OriginalPhysicalInventory.collect(state);return {total:inv.total,duplicates:inv.duplicates};}),{total:sample.expected,duplicates:[]},sample.deck+' physical setup');
   const publicView=await page.evaluate(()=>{const v=PremiereGame.playerView(state,playerSide());return {own:v.original.shields[playerSide()],rival:v.original.shields[botSide()]};});
   assert.equal(publicView.own.count,10);assert.ok(publicView.own.cards.every(c=>c.id&&!c.faceDown));assert.ok(publicView.rival.cards.every(c=>c.faceDown&&!c.id));
   await page.getByRole('button',{name:'Zusatzstapel ansehen · 10',exact:true}).click();assert.equal(await page.locator('#originalToolsDialog').evaluate(e=>e.open),true);assert.ok((await page.locator('#originalToolsBody').innerText()).includes('Shield-Spielaktionen'));await page.locator('#originalToolsDialog').getByRole('button',{name:'Schließen',exact:true}).click();
   const before=await page.evaluate(()=>JSON.stringify({seed:currentGame().seed,side:playerSide(),format:currentGame().playFormat,hand:PremiereGame.zones(state,playerSide()).hand.map(c=>c.instanceId),ids:OriginalPhysicalInventory.collect(state).ids,original:PremiereGame.playerView(state,playerSide()).original}));
   await page.reload();await page.getByRole('button',{name:'Partie fortsetzen',exact:true}).click();await page.waitForFunction(()=>!!state&&!launchOpen);
   assert.equal(await page.evaluate(()=>JSON.stringify({seed:currentGame().seed,side:playerSide(),format:currentGame().playFormat,hand:PremiereGame.zones(state,playerSide()).hand.map(c=>c.instanceId),ids:OriginalPhysicalInventory.collect(state).ids,original:PremiereGame.playerView(state,playerSide()).original})),before,'replay '+sample.deck);
   assert.equal(await page.evaluate(()=>localStorage.getItem('swccg.v2.autosave')),'preserve-v2-save');
  }
  // Editing external setup cards never mutates the active match.
  const cct=definitions.Dark.find(d=>d.cards.some(c=>c.id==='Dark:6161')),editorRecord={name:cct.theme.name,side:'Dark',format,cards:cct.cards,startingLocations:cct.startingLocations,externalCards:cct.externalCards};
  const matchBeforeEditor=await page.evaluate(()=>JSON.stringify({seed:currentGame().seed,ids:OriginalPhysicalInventory.collect(state).ids}));
  await page.evaluate(()=>openDeckEditor());
  await page.evaluate(record=>V3DeckEditor.importText(JSON.stringify({application:'swccg-v3-deck',schema:1,deck:record})),editorRecord);
  assert.match(await page.locator('#editorDeck').innerText(),/Zusatzstapel und Aufbaukarten · 11/);
  assert.equal(await page.locator('[data-editor-external="Dark:6435"]').count(),1);
  const shieldId=cct.externalCards.find(c=>c.id!=='Dark:6435').id,external=page.locator('[data-editor-external="'+shieldId+'"]');
  await external.getByRole('button',{name:'Zusatzkarte entfernen',exact:true}).click();
  assert.equal(await page.evaluate(()=>V3DeckModel.total(V3DeckEditor.snapshot())),60);
  assert.equal(await page.evaluate(()=>V3DeckEditor.snapshot().externalCards.reduce((n,r)=>n+r.count,0)),10);
  await page.evaluate(id=>V3DeckEditor.externalAmount(id,1),shieldId);
  assert.equal(await page.evaluate(()=>V3Decks.validate(V3DeckEditor.snapshot()).valid),true);
  assert.equal(await page.evaluate(()=>JSON.stringify({seed:currentGame().seed,ids:OriginalPhysicalInventory.collect(state).ids})),matchBeforeEditor);
  await page.evaluate(()=>closeDeckEditor());
  await page.evaluate(()=>inspectDeckCard('Dark:6435'));
  assert.match(await page.locator('#cardInspectorBody').innerText(),/Vorderseite · Deutsche Erklärung/);
  assert.doesNotMatch(await page.locator('#cardInspectorBody').innerText(),/[07]-Seite · Deutsche Erklärung/);
  assert.equal(new Set(requests.filter(p=>/\/v3\/engine\/original-all\./.test(p))).size,1);assert.deepEqual(errors,[]);
 }finally{await browser?.close();if(server?.listening)await new Promise(resolve=>server.close(resolve));assert.ok(resolve(output).startsWith(resolve(tmpdir())+sep));await rm(output,{recursive:true,force:true});}
});
