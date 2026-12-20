import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {mkdtemp,mkdir,readFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve,sep} from 'node:path';
import {chromium} from 'playwright-core';
import {buildWeb} from './build-web.mjs';
import {startLocalV2Server} from './serve-v2-local.mjs';

test('V3 deck editor validates, filters, persists, imports, launches both sides and keeps V2/active games intact',{timeout:300000},async()=>{
 const output=await mkdtemp(join(tmpdir(),'swccg-v3-editor-'));let browser,server;
 try{
  let origin=process.env.SWCCG_DECK_EDITOR_ORIGIN;
  if(!origin){await buildWeb(output);server=startLocalV2Server({port:0,siteRoot:output,reportPath:null});await once(server,'listening');origin='http://127.0.0.1:'+server.address().port;}
  await mkdir('dist',{recursive:true});browser=await chromium.launch({channel:process.env.SWCCG_CHROMIUM_CHANNEL||'chrome'});
  assert.equal(browser.contexts().length,0);
  const page=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[],requests=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());page.on('request',r=>requests.push(new URL(r.url()).pathname));
  await page.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.abort());
  const load=async()=>{await page.goto(origin+'/v3.html');await page.waitForFunction(()=>!document.querySelector('#start').disabled);};
  const open=async()=>{await page.locator('#deckEditorButton').click();await page.locator('#editorName').waitFor();};
  const sources=async()=>{if(!await page.locator('#editorSources').evaluate(n=>n.open))await page.locator('#editorSources>summary').click();};
  const more=async()=>{if(!await page.locator('#editorMore').evaluate(n=>n.open))await page.locator('#editorMore>summary').click();};
  const saved=()=>page.evaluate(()=>localStorage.getItem(saveKey));
  const snapshot=()=>page.evaluate(()=>JSON.stringify({seed:currentGame().seed,rng:currentGame().randomState,revision:currentGame().revision,side:playerSide(),format:currentGame().playFormat,hand:state?.hand.map(c=>c.instanceId),bot:state?.botHand.map(c=>c.instanceId),locations:state?.locations.map(c=>c?.id),force:state?.force.length,botForce:state?.botForce.length}));
  const start=async side=>{
   await page.evaluate(()=>{el('autoBotDeck').checked=false;el('autoBot').checked=false;el('autoBot').dispatchEvent(new Event('change'));});await page.locator('#start').click();
   await page.evaluate(side=>{
    const preferred=side==='Light'?'Light:2448':'Dark:2458';
    for(let n=0;setupDecks&&!state&&n<60;n++){const offers=legalActions(null,playerSide()),a=offers.find(a=>a.kind==='retrySetup')??offers.find(a=>a.kind==='chooseStart'&&a.card?.id===preferred)??offers.find(a=>a.kind==='chooseStart')??offers.find(a=>a.kind==='beginGame');if(!a||!dispatchUI(a))throw Error('Missing start choice');}
    for(let n=0;state?.pendingCardView&&n<100;n++){const offers=legalActions(state,state.pendingCardView.side),a=offers.find(a=>a.kind==='finishCardInformation'&&!['pass','done','none'].includes(a.args[0]))??offers[0];if(!a||!dispatchUI(a))throw Error('Missing Objective choice');}
    if(!state||setupDecks||state.pendingCardView)throw Error('Incomplete setup');
   },side);
  };
  await load();await page.evaluate(()=>localStorage.setItem('swccg.v2.autosave','editor-sentinel'));
  assert.equal(requests.some(p=>/\/deck-editor[.-]/.test(p)),false,'editor UI and CSS stay lazy');
  assert.equal(requests.some(p=>/\/v3\/(engine|data)\/.*(?:hoth|dagobah|cloud-city|jabbas-palace|special-edition)/.test(p)),false);
  const openingSave=await saved();await open();assert.equal(await page.evaluate(()=>{el('autoBot').checked=true;const blocked=automaticBot();el('autoBot').checked=false;return blocked;}),false,'editor pauses enabled automation');
  await sources();await page.locator('#editorCopyTemplate').click();await page.locator('#editorName').fill('Meine Rebellen');assert.match(await page.locator('#editorStatus').innerText(),/Entwurf automatisch/);
  assert.match(await page.locator('#editorValidation').innerText(),/60 \/ 60.*spielbereit/);
  const trooper=page.locator('#editorDeck [data-editor-card="Light:2052"] input[type=number]');const initial=Number(await trooper.inputValue());await trooper.fill(String(initial+1));await trooper.blur();
  assert.equal(await page.locator('#editorUse').isDisabled(),true);assert.match(await page.locator('#editorValidation').innerText(),/61/);
  await page.locator('#editorDeck [data-editor-card="Light:2052"] input[type=number]').fill(String(initial));await page.locator('#editorName').focus();
  await page.locator('#editorSearch').fill('Rebel Trooper');assert.ok(await page.locator('#editorPool .editor-card').count()>=1);
  await page.locator('#editorPool [data-editor-card="Light:2052"] .editor-card-name').click();assert.equal(await page.locator('#cardInspector').evaluate(d=>d.open),true);await page.locator('#cardInspector .dialog-header form button').click();
  await page.locator('#editorSearch').fill('');await page.locator('#editorType').selectOption('Starship');assert.ok(await page.locator('#editorPool .editor-card').count()>0);await page.locator('#editorType').selectOption('');
  await page.locator('#editorSave').click();assert.equal(await page.evaluate(()=>V3Decks.items().length),1);assert.equal(await saved(),openingSave,'editing library does not write match autosave');
  const id=await page.evaluate(()=>V3DeckEditor.snapshot().id);
  const download=page.waitForEvent('download');await page.locator('#editorExport').click();const file=await download;const exported=await readFile(await file.path(),'utf8');await file.delete();assert.equal(JSON.parse(exported).application,'swccg-v3-deck');assert.equal(exported.includes('gametext'),false);
  const draft=await page.evaluate(()=>JSON.stringify(V3DeckEditor.snapshot()));assert.equal(await page.evaluate(async()=>{try{await V3DeckEditor.importText('{broken');return true;}catch{return false;}}),false);assert.equal(await page.evaluate(()=>JSON.stringify(V3DeckEditor.snapshot())),draft);
  await page.locator('#editorSources>summary').click();
  await page.locator('#deckEditorDialog').screenshot({path:'dist/v3-deck-editor-desktop.png'});
  for(const width of [390,320]){await page.setViewportSize({width,height:900});assert.ok(await page.locator('#deckEditorDialog').evaluate(n=>n.scrollWidth<=n.clientWidth+1),'editor fits '+width);}
  await page.locator('#deckEditorDialog').screenshot({path:'dist/v3-deck-editor-mobile.png'});await page.setViewportSize({width:1440,height:1000});
  await page.locator('#editorUse').click();assert.equal(await page.locator('#deckEditorDialog').evaluate(d=>d.open),false);assert.equal(await page.locator('[data-custom-deck="'+id+'"]').getAttribute('aria-pressed'),'true');
  await start('Light');assert.equal(await page.evaluate(()=>currentGame().starterDecks.light.theme.id),id);
  const match=await snapshot(),matchSave=await saved();await page.reload();await page.waitForFunction(()=>!document.querySelector('#start').disabled);await page.locator('#resumeGame').click();await page.waitForFunction(()=>!!state&&!launchOpen);assert.equal(await snapshot(),match);
  await open();await more();await page.locator('#editorDelete').click();assert.equal(await page.evaluate(()=>V3Decks.items().length),0);assert.equal(await saved(),matchSave);await page.locator('#deckEditorDialog .dialog-header button').click();
  if(!await page.locator('#matchSettings').evaluate(n=>n.open))await page.locator('#matchSettings>summary').click();
  await page.locator('#viewLightDeck').click();assert.match(await page.locator('#starterDeckTitle').innerText(),/Meine Rebellen/);await page.locator('#starterDeckDialog .dialog-header button').click();
  await page.reload();await page.waitForFunction(()=>!document.querySelector('#start').disabled);await page.locator('#resumeGame').click();await page.waitForFunction(()=>!!state&&!launchOpen);assert.equal(await snapshot(),match,'embedded deck snapshot survives deleted library');
  await open();await sources();await page.locator('#editorFile').setInputFiles({name:'deck.json',mimeType:'application/json',buffer:Buffer.from(exported)});await page.waitForFunction(()=>!!document.querySelector('#editorName')&&V3DeckEditor.snapshot().id===undefined&&document.querySelector('#editorStatus').textContent.startsWith('Importiert'));assert.equal(await page.locator('#editorName').inputValue(),'Meine Rebellen');
  await page.locator('#editorSave').click();const importedId=await page.evaluate(()=>V3DeckEditor.snapshot().id);assert.notEqual(importedId,id);
  // Simulate another tab's storage write without opening a second browser tab.
  await page.evaluate(()=>{const key=V3DeckModel.key,lib=JSON.parse(localStorage.getItem(key));lib.decks[0].name='Änderung aus anderem Tab';localStorage.setItem(key,JSON.stringify(lib));dispatchEvent(new StorageEvent('storage',{key}));});
  await page.locator('#editorSave').click();assert.match(await page.locator('#editorStatus').innerText(),/inzwischen geändert/);assert.equal(await page.evaluate(()=>V3Decks.items()[0].name),'Änderung aus anderem Tab');await page.locator('#editorSaveCopy').click();assert.equal(await page.evaluate(()=>V3Decks.items().length),2);
  await page.locator('#editorSide').selectOption('Dark');await sources();await page.locator('#editorCopyTemplate').click();await page.locator('#editorName').fill('Mein Imperium');await page.locator('#editorSave').click();await page.locator('#editorUse').click();await start('Dark');assert.equal(await page.evaluate(()=>playerSide()),'Dark');assert.match(await page.evaluate(()=>currentGame().starterDecks.dark.theme.id),/^custom-/);
  assert.equal(requests.some(p=>/\/v3\/(engine|data)\/.*(?:hoth|dagobah|cloud-city|jabbas-palace|special-edition)/.test(p)),false,'Premiere editor never fetches other formats');
  await open();const beforeFormatSnapshot=await snapshot(),beforeFormatSave=await saved();const se='premiere-a-new-hope-hoth-dagobah-cloud-city-jabbas-palace-special-edition';await page.locator('#editorFormat').selectOption(se);await page.waitForFunction(()=>!!formatDeckChoices?.[specialEditionFormat]&&!!document.querySelector('#editorTemplate'));
  assert.equal(await snapshot(),beforeFormatSnapshot,'loading editor format does not mutate active match');assert.equal(await saved(),beforeFormatSave);
  const objective=await page.evaluate(()=>deckId(formatDeckChoices[specialEditionFormat].dark.find(c=>c.deck.cards.some(c=>c.id==='Dark:6361')).deck));await sources();await page.locator('#editorTemplate').selectOption(objective);await sources();await page.locator('#editorCopyTemplate').click();assert.equal(await page.locator('#editorUse').isEnabled(),true);await page.locator('#editorName').fill('Eigenes Objective');await page.locator('#editorUse').click();await start('Dark');assert.equal(await page.evaluate(()=>!!seObjective('Dark')),true);
  const seMatch=await snapshot();await page.reload();await page.waitForFunction(()=>!document.querySelector('#start').disabled);await page.locator('#resumeGame').click();await page.waitForFunction(()=>!!state&&!launchOpen);assert.equal(await snapshot(),seMatch);
  assert.equal(await page.evaluate(()=>localStorage.getItem('swccg.v2.autosave')),'editor-sentinel');assert.equal(requests.some(p=>/^\/(?:engine|data)\//.test(p)),false,'no V2 data download');assert.deepEqual(errors,[]);
 }finally{try{await browser?.close();}finally{if(server){server.closeAllConnections();await new Promise((r,j)=>server.close(e=>e?j(e):r()));}const target=resolve(output);if(!target.startsWith(resolve(tmpdir())+sep)||!target.includes('swccg-v3-editor-'))throw Error('Unexpected temporary directory');await rm(target,{recursive:true});}}
});
