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

test('V3 adviser covers both sides, battle preview, answers, mobile layout and deterministic resume',{timeout:240000},async()=>{
 const output=await mkdtemp(join(tmpdir(),'swccg-v3-advisor-browser-'));let browser,server;
 try{
  let origin=process.env.SWCCG_ADVISOR_ORIGIN;
  if(!origin){await buildWeb(output);server=startLocalV2Server({port:0,siteRoot:output,reportPath:null});await once(server,'listening');origin='http://127.0.0.1:'+server.address().port;}
  browser=await chromium.launch({channel:process.env.SWCCG_CHROMIUM_CHANNEL||'chrome'});
  const page=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[],requests=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());page.on('request',r=>requests.push(r.url()));
  await page.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.abort());
  await page.goto(origin+'/v3.html');await page.waitForFunction(()=>!document.querySelector('#start').disabled);
  assert.equal(await page.locator('#botStrength').inputValue(),'5');await page.evaluate(()=>localStorage.setItem('swccg.v2.autosave','advisor-v2-sentinel'));
  const load=async spec=>{await page.goto(origin+'/v3.html');await page.waitForFunction(()=>!document.querySelector('#start').disabled);await installFixture(page,spec);const h=await savedPosition(spec);await page.evaluate(value=>importScenario(value),h.saved());await page.locator('#quickAdvice').click();return h;};
  for(const phase of [0,1,2,4,5]){
   const spec={name:'phase '+phase,format:'premiere-a-new-hope',botVersion:5,phase,player:'Light',active:'Light',setup:"locations(['Light:2447']);put('Light',0,'Light:1803');hand('Light','Light:2052');"+(phase===0?'state.activated=false;':'')};
   await load(spec);const panel=page.locator('#phaseAdvisor');assert.equal(await panel.isVisible(),true);assert.match(await panel.innerText(),/Empfehlung/);assert.match(await panel.innerText(),/Alternative/);assert.match(await panel.innerText(),/Force zurückhalten/);assert.doesNotMatch(await panel.innerText(),/undefined|NaN/);
  }
  for(const side of ['Light','Dark']){
   const spec={name:'advice '+side,format:'premiere-a-new-hope',botVersion:5,phase:3,player:side,active:side,setup:"locations(['Light:2447']);put('Light',0,'Light:1803');put('Dark',0,'Dark:2355');"};
   await load(spec);const panel=page.locator('#phaseAdvisor');assert.match(await panel.innerText(),/Kampfentscheidung/);const before=await page.evaluate(()=>JSON.stringify({revision:currentGame().revision,rng:currentGame().randomState,save:localStorage.getItem(saveKey)}));
   await panel.locator('.advisor-battle summary').first().click();assert.match(await panel.innerText(),/Mögliche Battle-Destiny/);assert.match(await panel.innerText(),/Forfeit/);assert.match(await panel.innerText(),/Immunität/);assert.match(await panel.innerText(),/Kontrolle danach/);assert.match(await panel.innerText(),/keine Sieggarantie/);
   for(const width of [1440,390,320]){await page.setViewportSize({width,height:1000});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'page fits '+width);assert.ok(await panel.evaluate(d=>d.scrollWidth<=d.clientWidth+1),'adviser fits '+width);}
   await page.setViewportSize({width:1440,height:1000});if(side==='Light')await panel.screenshot({path:'dist/advisor-desktop.png'});assert.equal(await page.evaluate(()=>JSON.stringify({revision:currentGame().revision,rng:currentGame().randomState,save:localStorage.getItem(saveKey)})),before,'reading advice does not play or reveal a card');
   await page.evaluate(()=>openBattlePreview(legalActions(state,playerSide()).find(a=>a.kind==='battle')));const preview=page.locator('#battlePreview');assert.equal(await preview.evaluate(d=>d.open),true);assert.match(await preview.locator('#battlePreviewAdvice').innerText(),/Angreifen|Erst verstärken|Verzichten/);await page.keyboard.press('Escape');
   const model=await page.evaluate(()=>JSON.stringify(v3AdviceModel(legalActions(state,playerSide()))));
   await page.reload();await page.waitForFunction(()=>!document.querySelector('#start').disabled);await installFixture(page,spec);await page.getByRole('button',{name:'Partie fortsetzen',exact:true}).click();await page.waitForFunction(()=>!!state&&!launchOpen);
   assert.equal(await page.evaluate(()=>JSON.stringify(v3AdviceModel(legalActions(state,playerSide())))),model);
   await page.evaluate(()=>dispatchUI(legalActions(state,playerSide()).find(a=>a.kind==='battle')));assert.equal(await page.locator('#battleAnalysis').evaluate(d=>d.open),true);assert.equal(await page.locator('#battleAdvisor').isVisible(),true);
   assert.match(await page.locator('#battleAdvisor').innerText(),/Empfehlung|Gegner/);
  }
  assert.equal(await page.evaluate(()=>localStorage.getItem('swccg.v2.autosave')),'advisor-v2-sentinel');
  assert.equal(requests.some(url=>/\/v3\/(?:engine|data)\/.*(?:hoth|dagobah|cloud-city|jabbas-palace|special-edition)/.test(url)),false,'advice causes no expansion downloads');
  assert.deepEqual(errors,[]);
 }finally{try{await browser?.close();}finally{if(server){server.closeAllConnections();await new Promise((r,j)=>server.close(e=>e?j(e):r()));}const target=resolve(output);if(!target.startsWith(resolve(tmpdir())+sep)||!target.includes('swccg-v3-advisor-browser-'))throw Error('Unexpected temporary directory');await rm(target,{recursive:true});}}
});
