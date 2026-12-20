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
const format='premiere-a-new-hope-hoth-dagobah-cloud-city-jabbas-palace-special-edition-endor';
const portraits={name:'Endor battle portraits',format,rulesVersion:37,botVersion:5,phase:3,player:'Light',active:'Light',setup:"locations(['Light:2447']);put('Light',0,'Light:396');put('Dark',0,'Dark:634');"};
const damage={name:'human damage decisions',format:'premiere-a-new-hope',botVersion:5,phase:3,player:'Light',active:'Light',setup:"locations(['Light:2447']);put('Light',0,'Light:2052');put('Dark',0,'Dark:634');hand('Light','Light:2052');"};
test('V3 helper folds without changing the match, Jedi UI follows the deck, Endor portraits and damage choices stay usable',{timeout:420000},async()=>{
 const output=await mkdtemp(join(tmpdir(),'swccg-v3-match-assistance-'));let browser,server;
 try{
  let origin=process.env.SWCCG_HELPER_ORIGIN;
  if(!origin){await buildWeb(output);server=startLocalV2Server({port:0,siteRoot:output,reportPath:null});await once(server,'listening');origin='http://127.0.0.1:'+server.address().port;}
  browser=await chromium.launch({channel:process.env.SWCCG_CHROMIUM_CHANNEL||'chrome'});
  const page=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());
  // Deterministic image geometry; remote image availability is tested separately.
  await page.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.request().resourceType()==='image'?r.fulfill({contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="70" height="100"><rect width="70" height="100" fill="#234"/></svg>'}):r.abort());
  const ready=async()=>{await page.goto(origin+'/v3.html');await page.waitForFunction(()=>!document.querySelector('#start').disabled);};
  const load=async spec=>{await ready();if(spec.format===format)await page.evaluate(()=>ensureEndorFormat());await installFixture(page,spec);const h=await savedPosition(spec);await page.evaluate(v=>importScenario(v),h.saved());};
  await ready();await page.evaluate(()=>localStorage.setItem('swccg.v2.autosave','match-assistance-v2-sentinel'));
  await load(portraits);
  assert.equal(await page.locator('#openJediTraining').isVisible(),false);
  const snapshot=()=>page.evaluate(()=>JSON.stringify({revision:currentGame().revision,rng:currentGame().randomState,save:localStorage.getItem(saveKey)}));
  const before=await snapshot(),dock=page.locator('#quickActionDock');
  const expandedHeight=await dock.evaluate(n=>n.getBoundingClientRect().height);
  await page.getByRole('button',{name:'Partiehelfer einklappen',exact:true}).click();
  assert.equal(await page.locator('#quickDockBody').isVisible(),false);assert.equal(await snapshot(),before);
  assert.ok(await dock.evaluate(n=>n.getBoundingClientRect().height)<expandedHeight);
  await page.reload();await page.waitForFunction(()=>!document.querySelector('#start').disabled);await installFixture(page,portraits);await page.getByRole('button',{name:'Partie fortsetzen',exact:true}).click();await page.waitForFunction(()=>!!state&&!launchOpen);
  assert.equal(await page.getByRole('button',{name:'Partiehelfer ausklappen',exact:true}).isVisible(),true);
  await page.keyboard.press('Alt+a');assert.equal(await page.locator('#quickDockBody').isVisible(),true);
  await page.locator('#quickAdvice').click();const fold=page.locator('#phaseAdvisor > .advisor-fold');await fold.locator(':scope > summary').click();assert.equal(await fold.evaluate(n=>n.open),false);await page.evaluate(()=>render());assert.equal(await fold.evaluate(n=>n.open),false);await fold.locator(':scope > summary').click();
  await page.evaluate(()=>dispatchUI(legalActions(state,playerSide()).find(a=>a.kind==='battle')));
  const battle=page.locator('#battleAnalysis');
  assert.equal(await battle.locator('.v3-fighter img').count(),await page.evaluate(()=>PremiereGame.sides.reduce((n,s)=>n+activeBattleUnits(s).length,0)));
  assert.equal(await battle.locator('.v3-fighter img').count(),2);
  const chewie=await page.evaluate(()=>findCatalogCard('Light:396').images.print??findCatalogCard('Light:396').image);
  assert.equal(await battle.locator('.v3-fighter img').first().getAttribute('src'),chewie);
  await page.waitForFunction(()=>[...document.querySelectorAll('.v3-fighter img')].every(i=>i.complete&&i.naturalWidth>0));
  await battle.getByRole('button',{name:/Chewbacca Of Kashyyyk.*ansehen/}).click();assert.equal(await page.locator('#cardInspector').evaluate(n=>n.open),true);await page.locator('#cardInspector').getByRole('button',{name:'Schließen',exact:true}).click();
  await battle.locator('.v3-fighter img').first().dispatchEvent('error');assert.equal(await battle.locator('.v3-fighter .v3-scan-unavailable').first().isVisible(),true);
  await load(damage);
  await page.evaluate(()=>{for(let n=0;n<40&&battleSession?.damage?.priority!=='Light';n++){const a=PremiereGame.sides.flatMap(s=>legalActions(state,s)).find(a=>['battle','passResponse','passWeapons','skipDestiny','passDamage'].includes(a.kind));if(!a||!dispatchUI(a))throw Error('Missing damage step');}});
  const guide=battle.locator('.v3-damage-guide');assert.equal(await guide.isVisible(),true);assert.match(await guide.innerText(),/Vorschlag: Forfeit/);assert.match(await guide.innerText(),/Reserve Deck/);assert.match(await guide.innerText(),/Force Pile/);assert.match(await guide.innerText(),/Used Pile/);
  const untouched=await snapshot();await guide.locator('.v3-damage-hand > summary').click();assert.match(await guide.innerText(),/konkrete Handkarte|genau diese Handkarte/);assert.equal(await snapshot(),untouched);
  for(const width of [1440,390,320]){await page.setViewportSize({width,height:1000});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'page fits '+width);assert.ok(await battle.locator('#battleContent').evaluate(n=>n.scrollWidth<=n.clientWidth+1),'damage guide fits '+width);}
  await page.setViewportSize({width:1440,height:1000});
  const quote=await page.evaluate(()=>{const r=v3DamageGuide(legalActions(state,playerSide())).recommended;return {after:r.after,card:r.action.card.instanceId};});
  await guide.locator('[data-damage-recommended] button').first().click();
  assert.deepEqual(await page.evaluate(()=>({damage:battleSession.damage.debt.Light.damage,attrition:battleSession.damage.debt.Light.attrition})),quote.after);
  assert.equal(await page.evaluate(id=>state.lost.some(c=>c.instanceId===id),quote.card),true);
  await page.reload();await page.waitForFunction(()=>!document.querySelector('#start').disabled);await installFixture(page,damage);await page.getByRole('button',{name:'Partie fortsetzen',exact:true}).click();await page.waitForFunction(()=>!!battleSession&&!launchOpen);
  assert.deepEqual(await page.evaluate(()=>({damage:battleSession.damage.debt.Light.damage,attrition:battleSession.damage.debt.Light.attrition})),quote.after);
  const training={...portraits,name:'training deck',phase:2,setup:"locations(['Light:2447']);hand('Light','Light:1071');"};await load(training);assert.equal(await page.locator('#openJediTraining').isVisible(),true);
  assert.equal(await page.evaluate(()=>localStorage.getItem('swccg.v2.autosave')),'match-assistance-v2-sentinel');assert.deepEqual(errors,[]);
 }finally{try{await browser?.close();}finally{if(server){server.closeAllConnections();await new Promise((r,j)=>server.close(e=>e?j(e):r()));}const target=resolve(output);if(!target.startsWith(resolve(tmpdir())+sep)||!target.includes('swccg-v3-match-assistance-'))throw Error('Unexpected temporary directory');await rm(target,{recursive:true});}}
});
