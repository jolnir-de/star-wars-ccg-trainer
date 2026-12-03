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
  // Public-source explanation before a voluntary Forfeit, then the saved payment receipt.
  const lossSpec={...spec,name:'Forfeit sources browser',setup:"locations(['Light:2447']);const unit=put('Light',0,'Light:2052');unit.attachments=[take('Light:2435')];const vader=put('Dark',0,'Dark:634');vader.attachments=[take('Dark:1637')];"};
  await page.goto(base+'/v3.html');await page.waitForFunction(()=>!document.querySelector('#start').disabled);await page.evaluate(()=>ensureCloudCityFormat());await installFixture(page,lossSpec);const lossSave=await savedPosition(lossSpec);await page.evaluate(value=>importScenario(value),lossSave.saved());
  await page.evaluate(()=>{for(let i=0;i<30&&!battleSession?.damage;i++){const a=PremiereGame.sides.flatMap(s=>legalActions(state,s)).find(a=>['battle','passResponse','passWeapons','skipDestiny'].includes(a.kind));if(!a||!dispatchUI(a))throw Error('Could not reach damage');}});
  await dialog.getByRole('button',{name:'Forfeit erklären',exact:true}).first().click();assert.match(await weapon.innerText(),/Wirksamer Forfeit/);assert.match(await weapon.innerText(),/Tatooine Utility Belt/);const untouched=await page.evaluate(()=>currentGame().revision);
  await weapon.getByRole('button',{name:'Tatooine Utility Belt',exact:true}).click();assert.equal(await page.locator('#cardInspector').evaluate(d=>d.open),true);await page.locator('#cardInspector').getByRole('button',{name:'Schließen',exact:true}).click();assert.equal(await page.evaluate(()=>currentGame().revision),untouched);
  for(const width of [1440,390,320]){await page.setViewportSize({width,height:1000});assert.ok(await weapon.evaluate(d=>d.scrollWidth<=d.clientWidth+1),'Forfeit dialog fits '+width);}await page.setViewportSize({width:1440,height:1000});await weapon.screenshot({path:'.hosting-qa-v3-forfeit-sources.png'});
  await weapon.getByRole('button',{name:'Schließen',exact:true}).click();await page.evaluate(()=>dispatchUI(legalActions(state,playerSide()).find(a=>a.kind==='battleForfeit')));
  await page.evaluate(()=>{for(let i=0;i<100&&!V3Battle.review();i++){const a=PremiereGame.sides.flatMap(s=>legalActions(state,s)).find(a=>['passResponse','passDamage','battleForceLoss'].includes(a.kind));if(!a||!dispatchUI(a))throw Error('Could not finish losses');}});
  const payment=await page.evaluate(()=>state.v3BattleReport.payments.find(p=>p.kind==='battleForfeit'));assert.ok(payment.forfeit.rows.length);await dialog.getByText('Forfeit-Rechnung mit Quellkarten',{exact:true}).click();assert.match(await dialog.innerText(),/Tatooine Utility Belt/);
  const protection=dialog.getByText('Attrition-Schutz und Pflicht-Forfeits erklären',{exact:true}).last();await protection.click();assert.match(await dialog.innerText(),/Mandalorian Armor/);assert.ok(await dialog.locator('.is-canceled').count(),'weaker armor is explicitly inactive');
  await page.reload();await page.waitForFunction(()=>!document.querySelector('#start').disabled);await installFixture(page,lossSpec);await page.getByRole('button',{name:'Partie fortsetzen',exact:true}).click();await page.waitForFunction(()=>!!state?.v3BattleReport&&!launchOpen);assert.deepEqual(await page.evaluate(()=>state.v3BattleReport.payments.find(p=>p.kind==='battleForfeit')),payment);assert.deepEqual(errors,[]);

 }finally{try{await browser?.close();}finally{if(server){server.closeAllConnections();await new Promise((r,j)=>server.close(e=>e?j(e):r()));}const target=resolve(output);if(!target.startsWith(resolve(tmpdir())+sep)||!target.includes('swccg-v3-battle-browser-'))throw Error('Unexpected temporary directory');await rm(target,{recursive:true});}}
});
