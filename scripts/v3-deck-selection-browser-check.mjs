import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {mkdtemp,mkdir,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve,sep} from 'node:path';
import {chromium} from 'playwright-core';
import {buildWeb} from './build-web.mjs';
import {startLocalV2Server} from './serve-v2-local.mjs';

test('V3 foreground key cards and per-deck start buttons preserve selection, loading and existing saves',{timeout:240000},async()=>{
 const output=await mkdtemp(join(tmpdir(),'swccg-v3-deck-selection-'));let browser,server,releaseCards;
 try{
  let origin=process.env.SWCCG_DECK_SELECTION_ORIGIN;
  if(!origin){await buildWeb(output);server=startLocalV2Server({port:0,siteRoot:output,reportPath:null});await once(server,'listening');origin='http://127.0.0.1:'+server.address().port;}
  await mkdir('dist',{recursive:true});browser=await chromium.launch({channel:process.env.SWCCG_CHROMIUM_CHANNEL||'chrome'});assert.equal(browser.contexts().length,0);
  const page=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[],requests=[];let accept=true,gate=false,waiting=false;
  page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>accept?d.accept():d.dismiss());page.on('request',r=>requests.push(new URL(r.url()).pathname));
  const cardsGate=new Promise(r=>releaseCards=r);
  await page.route('**/*',async r=>{const url=new URL(r.request().url());if(url.origin!==origin){if(process.env.SWCCG_DECK_SELECTION_IMAGES==='1'&&url.hostname==='res.starwarsccg.org'&&r.request().resourceType()==='image')return r.continue();return r.abort();}if(gate&&/^\/v3\/data\/hoth[.]/.test(url.pathname)){waiting=true;await cardsGate;}return r.continue();});
  const load=async()=>{await page.goto(origin+'/v3.html');await page.waitForFunction(()=>!document.querySelector('#start').disabled);};
  const visibleStarts=()=>page.locator('#launchScreen [data-launch-start]:visible');
  const activeTile=()=>page.locator('#launchDeckGrid .launch-deck-tile').filter({has:page.locator('.launch-deck[aria-pressed=true]')});
  const saved=()=>page.evaluate(()=>localStorage.getItem(saveKey));
  await load();await page.evaluate(()=>localStorage.setItem('swccg.v2.autosave','deck-selection-sentinel'));
  for(const side of ['light','dark']){
   if(await page.locator('#backToSide').isVisible())await page.locator('#backToSide').click();
   await page.locator('#launchSides [data-side='+side+']').click();
   const first=page.locator('[data-deck-format=premiere] .launch-deck').nth(1);await first.click();
   const id=await first.getAttribute('data-deck');assert.equal(await visibleStarts().count(),1);assert.equal(await visibleStarts().getAttribute('data-launch-start'),id);
   assert.equal(await visibleStarts().evaluate(n=>n.closest('.launch-deck-tile').querySelector('.launch-deck').getAttribute('aria-pressed')),'true');
   await page.keyboard.press('Tab');assert.equal(await visibleStarts().evaluate(n=>n===document.activeElement),true,'keyboard reaches the selected deck start directly');
   await page.evaluate(()=>{globalThis.oldStart=el('launchScreen').querySelector('[data-launch-start]:not([hidden])').onclick;});
   await page.locator('[data-deck-format=premiere] .launch-deck').nth(2).click();const before=await saved();
   assert.equal(await page.evaluate(()=>oldStart()),false);assert.equal(await saved(),before,'stale start cannot replace a save');assert.equal(await visibleStarts().count(),1);
   for(const width of [1440,390,320]){
    await page.setViewportSize({width,height:900});await activeTile().scrollIntoViewIfNeeded();
    const card=await activeTile().locator('.launch-deck-feature').boundingBox(),back=await activeTile().locator('.launch-deck-visual>.launch-original-cover').boundingBox();
    assert.ok(card.width>back.width*1.4,'front is clearly larger '+side+' '+width);assert.ok(card.height>back.height*1.4);
    assert.equal(await activeTile().locator('.launch-deck-visual').evaluate(n=>{const front=n.querySelector('.launch-deck-feature'),back=n.querySelector(':scope>.launch-original-cover');return Number(getComputedStyle(front).zIndex)>Number(getComputedStyle(back).zIndex);}),true,'key card is in foreground');
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'page fits '+width);
    const start=await visibleStarts().boundingBox();assert.ok(start.width>=44&&start.height>=36,'usable start target');
   }
   await activeTile().screenshot({path:'dist/v3-deck-selection-'+side+'-mobile.png'});await page.setViewportSize({width:1440,height:1000});await activeTile().screenshot({path:'dist/v3-deck-selection-'+side+'-desktop.png'});
  }
  assert.equal(requests.some(p=>/\/v3\/(engine|data)\/.*(?:hoth|dagobah|cloud-city|jabbas-palace|special-edition)/.test(p)),false,'larger covers still use metadata only');
  // The card action enters the normal setup, with the exact selected deck.
  const darkId=await visibleStarts().getAttribute('data-launch-start');await visibleStarts().click();
  assert.equal(await page.evaluate(()=>launchOpen),false);assert.equal(await page.evaluate(()=>activeSave.decks.decks.Dark.theme.id),darkId);assert.equal(await page.evaluate(()=>!!setupDecks&&!state),true);
  const existing=await saved();assert.ok(existing);await page.locator('#configureGame').click();await page.locator('#launchSides [data-side=light]').click();await page.locator('[data-deck-format=premiere] .launch-deck').nth(1).click();
  accept=false;await visibleStarts().click();accept=true;assert.equal(await saved(),existing);assert.equal(await page.evaluate(()=>launchOpen),true,'cancel keeps the current match');
  // Bad seed feedback opens its settings instead of attempting a hidden invalid field.
  await page.evaluate(()=>{el('gameSeed').value='-1';});await visibleStarts().click();assert.equal(await page.locator('#matchSettings').evaluate(n=>n.open),true);assert.equal(await saved(),existing);await page.evaluate(()=>{el('gameSeed').value='';});
  // Custom decks from a larger format remain lazy; old actions are blocked while loading.
  gate=true;const customId=await page.evaluate(()=>{const definition=formatDeckChoices[premiereFormat].light[0].definition;return V3Decks.put({name:'Direktstart Hoth',side:'Light',format:hothFormat,cards:structuredClone(definition.cards),startingLocations:[...definition.startingLocations]},null).id;});
  await page.locator('#customDeckSection [data-custom-deck="'+customId+'"]').click();
  for(let n=0;n<100&&!waiting;n++)await new Promise(r=>setTimeout(r,20));assert.equal(waiting,true);
  assert.equal(await page.evaluate(()=>V3Decks.pending()),true);assert.equal(await visibleStarts().isDisabled(),true);assert.equal(await page.evaluate(()=>{const b=el('launchScreen').querySelector('[data-launch-start]:not([hidden])');return b.onclick();}),false);
  await page.locator('[data-deck-format=premiere] .launch-deck').nth(2).click();const kept=await visibleStarts().getAttribute('data-launch-start');releaseCards();gate=false;
  await page.waitForFunction(()=>!!formatDeckChoices[hothFormat]);assert.equal(await visibleStarts().getAttribute('data-launch-start'),kept,'late canceled load cannot change selection');
  await page.locator('#customDeckSection [data-custom-deck="'+customId+'"]').click();await page.waitForFunction(()=>!V3Decks.pending());
  assert.equal(await visibleStarts().count(),1);assert.equal(await visibleStarts().getAttribute('data-launch-start'),customId);assert.equal(await visibleStarts().isEnabled(),true);
  await visibleStarts().click();assert.equal(await page.evaluate(()=>launchOpen),false);assert.equal(await page.evaluate(()=>activeSave.decks.decks.Light.theme.id),customId);assert.equal(await page.evaluate(()=>activeSave.playFormat),'premiere-a-new-hope-hoth');
  assert.equal(await page.evaluate(()=>localStorage.getItem('swccg.v2.autosave')),'deck-selection-sentinel');assert.equal(requests.some(p=>/^\/(?:engine|data)\//.test(p)),false);assert.deepEqual(errors,[]);
 }finally{releaseCards?.();try{await browser?.close();}finally{if(server){server.closeAllConnections();await new Promise((r,j)=>server.close(e=>e?j(e):r()));}const target=resolve(output);if(!target.startsWith(resolve(tmpdir())+sep)||!target.includes('swccg-v3-deck-selection-'))throw Error('Unexpected temporary directory');await rm(target,{recursive:true});}}
});
