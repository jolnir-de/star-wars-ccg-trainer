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
const spec={name:'battle browser',format:'premiere-a-new-hope-hoth-dagobah-cloud-city',phase:3,player:'Light',active:'Light',setup:`locations(['Light:2447']);const obi=put('Light',0,'Light:1803');obi.weapons=[take('Light:1813')];put('Dark',0,'Dark:2355');`};
import {installFixture} from './support/v3-battle-fixture.mjs';

test('V3 battle explains weapons, automates enemy losses and waits for the player to close the saved result',{timeout:180000},async()=>{
 const output=await mkdtemp(join(tmpdir(),'swccg-v3-battle-browser-'));let browser,server;
 try{
  const origin=process.env.SWCCG_BATTLE_ORIGIN;
  let base=origin;
  if(!base){await buildWeb(output);server=startLocalV2Server({port:0,siteRoot:output,reportPath:null});await once(server,'listening');base='http://127.0.0.1:'+server.address().port;}
  browser=await chromium.launch({channel:process.env.SWCCG_CHROMIUM_CHANNEL||'chrome'});const page=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());await page.route('**/*',route=>new URL(route.request().url()).origin===base?route.continue():route.abort());
  await page.goto(base+'/v3.html');await page.waitForFunction(()=>!document.querySelector('#start').disabled);await page.evaluate(()=>ensureCloudCityFormat());
  const h=await savedPosition(spec);await installFixture(page,spec);await page.evaluate(value=>importScenario(value),h.saved());
  await page.evaluate(()=>dispatchUI(legalActions(state,'Light').find(a=>a.kind==='battle')));const dialog=page.locator('#battleAnalysis');assert.equal(await dialog.evaluate(d=>d.open),true);
  const revision=await page.evaluate(()=>currentGame().revision);await dialog.getByRole('button',{name:'Angriff erklären',exact:true}).first().click();
  const weapon=page.locator('#weaponCalculationDialog');assert.match(await weapon.innerText(),/Feuerkosten.*Waffen-Destiny/s);assert.equal(await page.evaluate(()=>currentGame().revision),revision);
  await weapon.getByRole('button',{name:'Schließen',exact:true}).click();await dialog.getByRole('button',{name:/^Feuern/}).first().click();assert.equal(await page.evaluate(()=>battleSession.v3ShotSerial),1);
  await page.emulateMedia({reducedMotion:'reduce'});assert.equal(await page.evaluate(()=>getComputedStyle(el('battleLaser')).display),'none');
  const saveBefore=await page.evaluate(()=>localStorage.getItem(saveKey));await page.reload();await page.waitForFunction(()=>!document.querySelector('#start').disabled);await installFixture(page,spec);await page.getByRole('button',{name:'Partie fortsetzen',exact:true}).click();await page.waitForFunction(()=>!!battleSession&&!launchOpen);assert.equal(await page.evaluate(()=>battleSession.v3ShotSerial),1);
  await page.evaluate(()=>{for(let i=0;i<40&&!battleSession?.damage;i++){const offers=PremiereGame.sides.flatMap(s=>legalActions(state,s));const a=offers.find(a=>['passResponse','passWeapons','skipDestiny'].includes(a.kind));if(!a||!dispatchUI(a))throw Error('Stuck '+offers.map(a=>a.kind));}el('autoBotDamage').checked=true;presentGame();});
  await page.waitForFunction(()=>!!V3Battle.review(),{timeout:30000});assert.equal(await dialog.evaluate(d=>d.open),true);assert.match(await dialog.innerText(),/So wurden die Verluste beglichen/);assert.match(await dialog.innerText(),/Gegner · Dark Side/);assert.match(await dialog.innerText(),/Force-Verlust/);assert.ok(await page.evaluate(()=>state.v3BattleReport.payments.some(p=>p.kind==='battleForceLoss'&&p.side==='Dark')));
  await page.keyboard.press('Escape');assert.equal(await dialog.evaluate(d=>d.open),true);const held=await page.evaluate(()=>currentGame().revision);await page.evaluate(()=>{el('autoBot').checked=true;scheduleAutomaticBot();});assert.equal(await page.evaluate(()=>automaticBotAction()),null);
  await dialog.getByRole('button',{name:'Rechnung & Wirkung ansehen',exact:true}).first().click();assert.match(await weapon.innerText(),/Verwendete Feuerkosten/);await weapon.getByRole('button',{name:'Schließen',exact:true}).click();
  for(const width of [1440,390,320]){await page.setViewportSize({width,height:1000});assert.ok(await dialog.evaluate(d=>d.getBoundingClientRect().width<=innerWidth));assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));assert.ok(await dialog.locator('#battleContent').evaluate(d=>d.scrollWidth<=d.clientWidth+1),'battle content fits '+width);}
  await page.setViewportSize({width:1440,height:1000});await dialog.screenshot({path:'.hosting-qa-v3-battle-result.png'});assert.equal(await page.evaluate(()=>currentGame().revision),held);
  const report=await page.evaluate(()=>JSON.stringify(state.v3BattleReport));await page.reload();await page.waitForFunction(()=>!document.querySelector('#start').disabled);await installFixture(page,spec);await page.getByRole('button',{name:'Partie fortsetzen',exact:true}).click();await page.waitForFunction(()=>!!state?.v3BattleReport&&!launchOpen);assert.equal(await page.evaluate(()=>JSON.stringify(state.v3BattleReport)),report);assert.equal(await dialog.evaluate(d=>d.open),true);
  await dialog.getByRole('button',{name:'Kampf abschließen',exact:true}).click();assert.equal(await dialog.evaluate(d=>d.open),false);assert.equal(await page.evaluate(()=>state.v3BattleReport.awaiting),false);await page.getByRole('button',{name:'Letzten Kampf ansehen',exact:true}).click();assert.equal(await dialog.evaluate(d=>d.open),true);await dialog.getByRole('button',{name:'Zurück zur Playmat',exact:true}).click();assert.equal(await dialog.evaluate(d=>d.open),false);assert.deepEqual(errors,[]);assert.ok(saveBefore);
 }finally{try{await browser?.close();}finally{if(server){server.closeAllConnections();await new Promise((r,j)=>server.close(e=>e?j(e):r()));}const target=resolve(output);if(!target.startsWith(resolve(tmpdir())+sep)||!target.includes('swccg-v3-battle-browser-'))throw Error('Unexpected temporary directory');await rm(target,{recursive:true});}}
});
