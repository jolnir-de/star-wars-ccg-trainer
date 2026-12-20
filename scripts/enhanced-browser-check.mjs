import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve,sep} from 'node:path';
import {chromium} from 'playwright-core';
import {buildWeb} from './build-web.mjs';
import {startLocalV2Server} from './serve-v2-local.mjs';
const format='premiere-a-new-hope-hoth-dagobah-cloud-city-jabbas-palace-special-edition-endor-death-star-ii-enhanced';
test('Enhanced decks remain lazy; all four Objective starts use physical cards and resume in both player roles',{timeout:240000},async()=>{
 const output=await mkdtemp(join(tmpdir(),'swccg-enhanced-'));let server,browser;
 try{
  await buildWeb(output);server=startLocalV2Server({port:0,siteRoot:output,reportPath:null});await once(server,'listening');
  const origin='http://127.0.0.1:'+server.address().port;
  browser=await chromium.launch({channel:process.env.SWCCG_CHROMIUM_CHANNEL||'chrome'});
  const page=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[],requests=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>requests.push(new URL(r.url()).pathname));page.on('dialog',d=>d.accept());
  await page.route('**/*',route=>new URL(route.request().url()).origin===origin?route.continue():route.abort());
  for(const sample of [{side:'light',deck:'enhanced-minenkolonie',rival:'enhanced-bespindeal',light:'Light:5817',dark:'Dark:6699'},{side:'dark',deck:'enhanced-jabbas-hof',rival:'enhanced-hans-befreiung',light:'Light:6044',dark:'Dark:6206'}]){
   await page.goto(origin+'/v3.html');await page.waitForFunction(()=>!document.querySelector('#start').disabled);
   await page.evaluate(()=>localStorage.setItem('swccg.v2.autosave','preserve-v2-save'));
   await page.locator('#launchSides [data-side="'+sample.side+'"]').click();
   assert.equal(await page.locator('[data-deck-format="'+format+'"] [data-deck]').count(),8);
   if(sample.side==='light')assert.equal(requests.some(p=>/\/v3\/(engine|data)\/enhanced/.test(p)),false);
   await page.locator('[data-deck-format="'+format+'"] [data-deck="'+sample.deck+'"]').click();
   await page.waitForFunction(format=>!!formatDeckChoices?.[format],format);
   assert.deepEqual(await page.evaluate(()=>({cards:enhCatalog.length,light:formatDeckChoices[enhancedFormat].light.filter(d=>d.deck.theme).length,dark:formatDeckChoices[enhancedFormat].dark.filter(d=>d.deck.theme).length})),{cards:1904,light:8,dark:8});
   assert.equal(await page.evaluate(()=>{const choice=formatDeckChoices[enhancedFormat].light.find(c=>c.deck.theme),definition=choice.definition;return V3Decks.validate({name:'Enhanced-Editorprüfung',side:'Light',format:enhancedFormat,cards:definition.cards,startingLocations:definition.startingLocations}).valid;}),true,'Enhanced theme remains legal in the real local editor');
   await page.evaluate(sample=>{el('autoBot').checked=false;el('autoBot').dispatchEvent(new Event('change'));el('autoBotDeck').checked=false;renderLaunch();const side=sample.side==='light'?'dark':'light';deckSelector(side).value=deckId(formatDeckChoices[enhancedFormat][side].find(d=>d.deck.theme?.id===sample.rival).deck);},sample);
   await page.locator('#start').click();
   await page.evaluate(()=>{
    for(let n=0;setupDecks&&!state&&n<60;n++){const offers=legalActions(null,playerSide()),a=offers.find(a=>a.kind==='retrySetup')??offers.find(a=>a.kind==='chooseStart')??offers.find(a=>a.kind==='beginGame');if(!a||!dispatchUI(a))throw Error('Enhanced starting action missing '+offers.map(a=>a.kind));}
    for(let n=0;state?.pendingCardView&&n<150;n++){const side=state.pendingCardView.side,offers=legalActions(state,side),a=offers.find(a=>a.kind==='finishCardInformation'&&a.args[0]==='pass')??offers.find(a=>a.kind==='finishCardInformation')??offers[0];if(!a||!dispatchUI(a))throw Error('Enhanced setup choice missing '+state.pendingCardView.mode);}
    if(setupDecks||state.pendingCardView)throw Error('Enhanced setup incomplete');
   });
   assert.equal(await page.evaluate(()=>currentGame().playFormat),format);
   assert.deepEqual(await page.evaluate(()=>[seObjective('Light').card.id,seObjective('Dark').card.id]),[sample.light,sample.dark]);
   assert.equal(await page.evaluate(()=>{const seen=new Set(),ids=[];function visit(v,k){if(k==='starterDecks'||!v||typeof v!=='object'||seen.has(v))return;seen.add(v);if(v.instanceId)ids.push(v.instanceId);for(const [key,item]of Object.entries(v))visit(item,key);}visit(state);return ids.length===120&&new Set(ids).size===120;}),true);
   if(sample.side==='dark')assert.equal(await page.evaluate(()=>enhUnits().some(e=>e.card.enhProfitHan&&e.card.frozen&&e.card.captured)),true);
   await page.evaluate(()=>{const entries=ongoingEffects(playerSide()),i=entries.findIndex(e=>e.card.type==='Objective');inspectOngoingEffect(playerSide(),i,currentGame().id,currentGame().revision);});
   assert.equal(await page.getByRole('button',{name:'7-Seite ansehen',exact:true}).isVisible(),true);
   assert.match(await page.locator('#cardInspectorBody').innerText(),/0-Seite · Deutsche Erklärung[\s\S]*7-Seite · Deutsche Erklärung/);
   const before=await page.evaluate(()=>JSON.stringify({seed:currentGame().seed,side:playerSide(),format:currentGame().playFormat,hand:PremiereGame.zones(state,playerSide()).hand.map(c=>c.instanceId),objectives:state.seObjectives}));
   await page.reload();await page.getByRole('button',{name:'Partie fortsetzen',exact:true}).click();await page.waitForFunction(()=>!!state&&!launchOpen);
   assert.equal(await page.evaluate(()=>JSON.stringify({seed:currentGame().seed,side:playerSide(),format:currentGame().playFormat,hand:PremiereGame.zones(state,playerSide()).hand.map(c=>c.instanceId),objectives:state.seObjectives})),before);
   assert.equal(await page.evaluate(()=>localStorage.getItem('swccg.v2.autosave')),'preserve-v2-save');
  }
  assert.equal(new Set(requests.filter(p=>/\/v3\/engine\/enhanced-all\./.test(p))).size,1);assert.deepEqual(errors,[]);
 }finally{await browser?.close();if(server?.listening)await new Promise(resolve=>server.close(resolve));assert.ok(resolve(output).startsWith(resolve(tmpdir())+sep));await rm(output,{recursive:true,force:true});}
});
