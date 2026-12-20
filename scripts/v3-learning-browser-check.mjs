import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve,sep} from 'node:path';
import {chromium} from 'playwright-core';
import {buildWeb} from './build-web.mjs';
import {startLocalV2Server} from './serve-v2-local.mjs';
import {savedPosition} from '../tests/support/v3-save-harness.mjs';
import {installFixture} from './support/v3-battle-fixture.mjs';

test('V3 turn reviews, strategy courses and local diagnostics work on desktop/mobile and resume',{timeout:240000},async()=>{
 const output=await mkdtemp(join(tmpdir(),'swccg-v3-learning-browser-'));let browser,server;
 try{
  let origin=process.env.SWCCG_LEARNING_ORIGIN;
  if(!origin){await buildWeb(output);server=startLocalV2Server({port:0,siteRoot:output,reportPath:null});await once(server,'listening');origin='http://127.0.0.1:'+server.address().port;}
  browser=await chromium.launch({channel:process.env.SWCCG_CHROMIUM_CHANNEL||'chrome'});
  const page=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[],requests=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());page.on('request',r=>requests.push(r.url()));
  await page.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.abort());
  await page.goto(origin+'/v3.html');await page.waitForFunction(()=>!document.querySelector('#start').disabled,{},{timeout:10000}).catch(async e=>{console.log('Load failure',errors,await page.locator('#hint').textContent());throw e;});
  await page.evaluate(()=>localStorage.setItem('swccg.v2.autosave','learning-sentinel'));
  assert.equal(await page.locator('#studyTurnButton').isDisabled(),true);
  await page.locator('#performanceButton').click();assert.match(await page.locator('#performanceBody').innerText(),/V3 startbereit ab Navigation/);
  await page.locator('#performanceDialog button').first().click();
  for(const [id,title] of [['luke-build','Luke & Rebellen'],['blaster-plan','Rebellen-Blaster'],['fleet-mobility','Rebellen-Mobilität'],['vader-tarkin','Vader & Tarkin']]){
   await page.locator('#studyCoursesButton').click();
   assert.equal(await page.evaluate(()=>automaticBotAction()),null,'course dialog pauses automation');
   const course=page.locator('.study-course').filter({has:page.getByRole('heading',{name:new RegExp(title)})});
   await course.locator('details summary').click();assert.ok((await course.locator('details p').innerText()).length>40);
   await course.getByRole('button',{name:/Übung (neu )?starten/}).click();
   assert.equal(await page.evaluate(()=>activeSave.course),id);assert.equal(await page.locator('#courseProgress').isVisible(),true);
   assert.equal(await page.evaluate(()=>PremiereGame.sides.flatMap(side=>Object.values(PremiereGame.zones(state,side))).length>0),true);
  }
  // Use native lesson setup here: no test fixture replaces the actual course position.
  await page.locator('#studyCoursesButton').click();await page.locator('.study-course').first().getByRole('button',{name:'Übung starten',exact:true}).click();
  await page.evaluate(()=>dispatchUI(legalActions(state,playerSide()).find(a=>a.kind==='activate'&&a.args[0]===3)));
  assert.match(await page.locator('#courseProgress').innerText(),/2 \/ 3/);
  const summary=await page.evaluate(()=>JSON.stringify(V3Study.snapshot()));
  await page.locator('#studyTurnButton').click();assert.match(await page.locator('#studyTurnBody').innerText(),/Guter Schritt/);assert.match(await page.locator('#studyTurnBody').innerText(),/Vorbereitung für den nächsten Zug/);
  assert.equal(await page.evaluate(()=>{el('autoBot').checked=true;return automaticBot();}),false,'review actually blocks enabled automation');
  await page.evaluate(()=>{el('autoBot').checked=false;});
  await page.locator('#studyTurnDialog').screenshot({path:'dist/v3-learning-review-desktop.png'});
  await page.locator('#studyTurnDialog button').first().click();
  const save=await page.evaluate(()=>localStorage.getItem(saveKey));await page.reload();await page.waitForFunction(()=>!document.querySelector('#start').disabled);await page.locator('#resumeGame').click();
  await page.waitForFunction(()=>!!state&&!launchOpen);assert.equal(await page.evaluate(()=>activeSave.course),'luke-build');assert.equal(await page.evaluate(()=>JSON.stringify(V3Study.snapshot())),summary);assert.equal(await page.evaluate(()=>localStorage.getItem(saveKey)),save);
  // A real optional deployment provides a missed opportunity and exportable earlier position.
  const spec={name:'learning review browser',format:'premiere-a-new-hope',botVersion:5,phase:2,active:'Light',player:'Light',setup:"locations(['Light:2447','Light:2448']);put('Light',0,'Light:1593');hand('Light','Light:2052');"};
  await installFixture(page,spec);const h=await savedPosition(spec);assert.equal(await page.evaluate(value=>importScenario(value),h.saved()),true);
  assert.ok(await page.evaluate(()=>dispatchUI(legalActions(state,playerSide()).find(a=>a.kind==='advance'))));await page.locator('#studyTurnButton').click();
  assert.match(await page.locator('#studyTurnBody').innerText(),/Rebel Trooper/);
  const firstDetails=page.locator('#studyTurnBody article > details');await firstDetails.locator(':scope > summary').click();
  const before=await page.evaluate(()=>JSON.stringify({save:scenarioSnapshot(),state:PremiereGame.playerView(state,playerSide()),history:V3Study.snapshot()}));
  const download=page.waitForEvent('download');await page.locator('.study-decision button').filter({hasText:'Position vor dieser Entscheidung exportieren'}).first().click();
  const file=await download;assert.match(file.suggestedFilename(),/swccg-v3-partie-/);await file.delete();
  assert.equal(await page.evaluate(()=>JSON.stringify({save:scenarioSnapshot(),state:PremiereGame.playerView(state,playerSide()),history:V3Study.snapshot()})),before,'prefix export leaves game, save and current history untouched');
  await page.locator('#studyTurnBody .study-source').first().click();assert.equal(await page.locator('#cardInspector').evaluate(d=>d.open),true);await page.locator('#cardInspector .dialog-header form button').click();
  for(const width of [1440,390,320]){await page.setViewportSize({width,height:900});assert.ok(await page.locator('#studyTurnDialog').evaluate(n=>n.scrollWidth<=n.clientWidth+1),'review fits '+width);}
  await page.locator('#studyTurnDialog').screenshot({path:'dist/v3-learning-review-mobile.png'});await page.locator('#studyTurnDialog button').first().click();
  await page.locator('#performanceButton').click();const metrics=await page.evaluate(()=>V3Performance.snapshot());
  assert.ok(metrics.metrics.some(m=>m.name==='Darstellung'&&m.count>0));assert.ok(metrics.metrics.some(m=>m.name==='Regelaktion einschließlich Darstellung'&&m.count>0));assert.ok(metrics.metrics.some(m=>m.name==='Nächster Browser-Frame nach Aktion'&&m.count>0));assert.ok(metrics.metrics.some(m=>m.name==='Bot-/Kandidatenbewertung'&&m.count>0));
  assert.ok(await page.locator('#performanceDialog').evaluate(n=>n.scrollWidth<=n.clientWidth+1));
  console.log('V3 local timing sample:',JSON.stringify(metrics.metrics));
  await page.locator('#performanceDialog button').first().click();
  assert.equal(await page.evaluate(()=>localStorage.getItem('swccg.v2.autosave')),'learning-sentinel');
  assert.equal(requests.some(url=>/\/(?:engine|data)\//.test(new URL(url).pathname)&&!new URL(url).pathname.startsWith('/v3/')),false,'no V2 game download');
  assert.equal(requests.some(url=>/\/v3\/(?:engine|data)\/.*(?:hoth|dagobah|cloud-city|jabbas-palace|special-edition)/.test(url)),false,'courses do not load later editions');
  assert.deepEqual(errors,[]);
 }finally{try{await browser?.close();}finally{if(server){server.closeAllConnections();await new Promise((r,j)=>server.close(e=>e?j(e):r()));}const target=resolve(output);if(!target.startsWith(resolve(tmpdir())+sep)||!target.includes('swccg-v3-learning-browser-'))throw Error('Unexpected temporary directory');await rm(target,{recursive:true});}}
});
