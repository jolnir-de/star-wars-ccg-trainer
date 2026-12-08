import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve,sep} from 'node:path';
import {chromium} from 'playwright-core';
import {buildWeb} from './build-web.mjs';
import {startLocalV2Server} from './serve-v2-local.mjs';
const format='premiere-a-new-hope-hoth-dagobah-cloud-city-jabbas-palace-special-edition';
test('V3 loads Special Edition on demand, starts Objective decks for both sides and resumes them without changing the V2 save',{timeout:240000},async()=>{
 const output=await mkdtemp(join(tmpdir(),'swccg-special-edition-'));let server,browser;
 try{
  await buildWeb(output);server=startLocalV2Server({port:0,siteRoot:output,reportPath:null});await once(server,'listening');
  const origin='http://127.0.0.1:'+server.address().port;
  browser=await chromium.launch({channel:process.env.SWCCG_CHROMIUM_CHANNEL||'chrome'});
  const page=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[],requests=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>requests.push(new URL(r.url()).pathname));page.on('dialog',d=>d.accept());
  await page.route('**/*',route=>new URL(route.request().url()).origin===origin?route.continue():route.abort());
  await page.goto(origin+'/v3.html');await page.waitForFunction(()=>!document.querySelector('#start').disabled);
  await page.evaluate(()=>localStorage.setItem('swccg.v2.autosave','preserve-v2-save'));
  await page.locator('#launchSides [data-side="light"]').click();
  assert.equal(await page.locator('[data-deck-format="'+format+'"] [data-deck]').count(),8);
  assert.equal(requests.some(p=>/\/v3\/(engine|data)\/.*special-edition/.test(p)),false,'SE rules/catalog stay lazy while covers are visible');
  await page.locator('[data-deck-format="'+format+'"] [data-deck]').first().click();
  await page.waitForFunction(format=>!!formatDeckChoices?.[format],format);
  assert.deepEqual(await page.evaluate(()=>({cards:seCatalog.length,light:formatDeckChoices[specialEditionFormat].light.filter(d=>d.deck.theme).length,dark:formatDeckChoices[specialEditionFormat].dark.filter(d=>d.deck.theme).length})),{cards:1512,light:8,dark:8});
  assert.equal(new Set(requests.filter(p=>/\/v3\/engine\/special-edition-all\./.test(p))).size,1,'SE code is one deduplicated bundle');
  await page.evaluate(()=>{el('autoBot').checked=false;el('autoBot').dispatchEvent(new Event('change'));el('autoBotDeck').checked=false;renderLaunch();deckSelector('dark').value=deckId(formatDeckChoices[specialEditionFormat].dark.find(d=>d.deck.cards.some(c=>c.id==='Dark:6161')).deck);});
  await page.locator('#start').click();
  await page.evaluate(()=>{
   for(let n=0;setupDecks&&!state&&n<60;n++){
    const side=playerSide(),offers=legalActions(null,side);
    const action=offers.find(a=>a.kind==='retrySetup')??offers.find(a=>a.kind==='chooseStart')??offers.find(a=>a.kind==='beginGame');
    if(!action||!dispatchUI(action))throw Error('Missing start action '+JSON.stringify({offers:offers.map(a=>a.kind),bot:legalActions(null,botSide()).map(a=>a.kind),setup:setupDecks&&{revealed:!!setupDecks.revealed},state:!!state,pending:state?.pendingCardView?.mode}));
   }
  });
  const pendingBefore=await page.evaluate(()=>({mode:state.pendingCardView?.mode,choices:state.pendingCardView?.choices.map(c=>c.args),seed:currentGame().seed}));
  assert.match(pendingBefore.mode,/SEInitialRebel/);
  await page.reload();await page.getByRole('button',{name:'Partie fortsetzen',exact:true}).click();await page.waitForFunction(()=>!!state&&!launchOpen);
  assert.deepEqual(await page.evaluate(()=>({mode:state.pendingCardView?.mode,choices:state.pendingCardView?.choices.map(c=>c.args),seed:currentGame().seed})),pendingBefore,'pending captive selection is reconstructed by action replay');
  await page.evaluate(()=>{
   for(let n=0;state?.pendingCardView&&n<100;n++){
    const side=state.pendingCardView.side,offers=legalActions(state,side),choice=offers.find(a=>a.kind==='finishCardInformation'&&!['pass','done','none'].includes(a.args[0]))??offers[0];
    if(!choice||!dispatchUI(choice))throw Error('Missing setup choice '+state.pendingCardView.mode);
   }
   if(setupDecks||state.pendingCardView)throw Error('Setup did not finish');
  });
  assert.equal(await page.evaluate(()=>currentGame().playFormat),format);
  assert.equal(await page.evaluate(()=>seOwn('Light').hand.length),8);
  assert.equal(await page.evaluate(()=>seOwn('Dark').hand.length),8);
  assert.equal(await page.evaluate(()=>!!seObjective('Light')),true);
  await page.evaluate(()=>{const entries=ongoingEffects('Light'),index=entries.findIndex(e=>e.card.type==='Objective');if(index<0)throw Error('Objective missing from effects');inspectOngoingEffect('Light',index,currentGame().id,currentGame().revision);});
  assert.equal(await page.getByRole('button',{name:'7-Seite ansehen',exact:true}).isVisible(),true);
  assert.match(await page.locator('#cardInspectorBody').innerText(),/0-Seite · Deutsche Erklärung[\s\S]*7-Seite · Deutsche Erklärung/);
  await page.getByRole('button',{name:'7-Seite ansehen',exact:true}).click();
  assert.equal(await page.locator('#cardInspectorBody .card-inspector-content > img').getAttribute('src'),await page.evaluate(()=>seObjective('Light').card.images.back));
  const before=await page.evaluate(()=>({seed:currentGame().seed,format:currentGame().playFormat,hand:state.hand.map(c=>c.instanceId),objective:seObjective('Light').card.id}));
  await page.reload();await page.getByRole('button',{name:'Partie fortsetzen',exact:true}).click();await page.waitForFunction(()=>!!state&&!launchOpen);
  assert.deepEqual(await page.evaluate(()=>({seed:currentGame().seed,format:currentGame().playFormat,hand:state.hand.map(c=>c.instanceId),objective:seObjective('Light').card.id})),before);
  assert.equal(await page.evaluate(()=>localStorage.getItem('swccg.v2.autosave')),'preserve-v2-save');
  await page.goto(origin+'/v3.html');await page.waitForFunction(()=>!document.querySelector('#start').disabled);
  await page.locator('#launchSides [data-side="dark"]').click();
  await page.locator('[data-deck-format="'+format+'"] [data-deck]').first().click();await page.waitForFunction(format=>!!formatDeckChoices?.[format],format);
  await page.evaluate(()=>{el('autoBot').checked=false;el('autoBot').dispatchEvent(new Event('change'));});
  await page.locator('#start').click();
  await page.evaluate(()=>{for(let n=0;setupDecks&&!state&&n<60;n++){const offers=legalActions(null,playerSide()),a=offers.find(a=>a.kind==='retrySetup')??offers.find(a=>a.kind==='chooseStart')??offers.find(a=>a.kind==='beginGame');if(!a||!dispatchUI(a))throw Error('Dark starting choice missing');}for(let n=0;state.pendingCardView&&n<100;n++){const offers=legalActions(state,state.pendingCardView.side),a=offers.find(a=>a.kind==='finishCardInformation'&&!['pass','done','none'].includes(a.args[0]))??offers[0];if(!a||!dispatchUI(a))throw Error('Dark setup prompt missing');}if(setupDecks||state.pendingCardView)throw Error('Dark setup incomplete');});
  assert.equal(await page.evaluate(()=>playerSide()),'Dark');assert.equal(await page.evaluate(()=>seOwn('Dark').hand.length),8);assert.equal(await page.evaluate(()=>seOwn('Light').hand.length),8);
  const darkBefore=await page.evaluate(()=>({seed:currentGame().seed,side:playerSide(),format:currentGame().playFormat,hand:seOwn('Dark').hand.map(c=>c.instanceId),objective:seObjective('Dark').card.id}));
  await page.reload();await page.getByRole('button',{name:'Partie fortsetzen',exact:true}).click();await page.waitForFunction(()=>!!state&&!launchOpen);
  assert.deepEqual(await page.evaluate(()=>({seed:currentGame().seed,side:playerSide(),format:currentGame().playFormat,hand:seOwn('Dark').hand.map(c=>c.instanceId),objective:seObjective('Dark').card.id})),darkBefore);
  assert.equal(await page.evaluate(()=>localStorage.getItem('swccg.v2.autosave')),'preserve-v2-save');
  assert.deepEqual(errors,[]);
 }finally{
  await browser?.close();if(server?.listening)await new Promise(resolve=>server.close(resolve));
  assert.ok(resolve(output).startsWith(resolve(tmpdir())+sep));await rm(output,{recursive:true,force:true});
 }
});
