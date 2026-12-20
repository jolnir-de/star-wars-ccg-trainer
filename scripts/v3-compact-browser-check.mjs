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

test('V3 compact actions select legal targets, confirm explicitly, preserve reactions and fit mobile',{timeout:240000},async()=>{
 const output=await mkdtemp(join(tmpdir(),'swccg-v3-compact-browser-'));let browser,server;
 try{
  let origin=process.env.SWCCG_COMPACT_ORIGIN;
  if(!origin){await buildWeb(output);server=startLocalV2Server({port:0,siteRoot:output,reportPath:null});await once(server,'listening');origin='http://127.0.0.1:'+server.address().port;}
  browser=await chromium.launch({channel:process.env.SWCCG_CHROMIUM_CHANNEL||'chrome'});
  const page=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[],requests=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());page.on('request',r=>requests.push(r.url()));
  await page.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.abort());
  const load=async spec=>{await page.goto(origin+'/v3.html');await page.waitForFunction(()=>!document.querySelector('#start').disabled);if(spec.format?.includes('hoth'))await page.evaluate(()=>ensureHothFormat());await installFixture(page,spec);const h=await savedPosition(spec);await page.evaluate(value=>importScenario(value),h.saved());return h;};
  const base={name:'quick deploy',format:'premiere-a-new-hope',botVersion:5,phase:2,player:'Light',active:'Light',setup:"locations(['Light:2447']);hand('Light','Light:2052');"};
  await load(base);await page.evaluate(()=>localStorage.setItem('swccg.v2.autosave','compact-sentinel'));
  assert.equal(await page.locator('#quickActionDock').isVisible(),true);assert.equal(await page.locator('#phaseAdvisor').isVisible(),false);
  const position=()=>page.evaluate(()=>JSON.stringify({revision:currentGame().revision,rng:currentGame().randomState,save:localStorage.getItem(saveKey),force:state.force.length,hand:state.hand.map(c=>c.instanceId)}));
  const before=await position();await page.locator('#handCard0').click();
  assert.equal(await page.locator('#quickTarget').inputValue(),'site:0');assert.equal(await page.locator('#quickConfirm').isEnabled(),true);assert.equal(await position(),before,'unique preselection does not pay or play');
  await page.locator('#quickAdvice').click();assert.equal(await page.locator('#phaseAdvisor').isVisible(),true);await page.locator('#quickAdvice').click();
  await page.keyboard.press('Alt+a');assert.equal(await page.locator('#quickKind').evaluate(n=>n===document.activeElement),true);
  await page.keyboard.press('Control+Enter');assert.equal(await page.evaluate(()=>state.hand.length),0);assert.equal(await page.evaluate(()=>state.light[0].length),1);assert.match(await page.locator('#quickFeedback').innerText(),/Ausgeführt|Begonnen/);
  // Several sites require an explicit choice; clicking a legal playmat marker only prepares it.
  await load({...base,setup:"locations(['Light:2447','Light:2448']);hand('Light','Light:2052');"});await page.locator('#handCard0').click();const multi=await position();
  assert.equal(await page.locator('#quickTarget').inputValue(),'');assert.equal(await page.locator('#quickConfirm').isDisabled(),true);
  assert.equal(await page.locator('#board .quick-target-pick').count(),2);await page.locator('#playmatLocation1 .quick-target-pick').click();
  assert.equal(await page.locator('#quickTarget').inputValue(),'site:1');assert.equal(await position(),multi);
  const legacy=await page.locator('#playmatSelection .playmat-action-list').evaluate(n=>getComputedStyle(n).display);assert.equal(legacy,'none');
  await page.locator('#quickDetails').click();assert.notEqual(await page.locator('#playmatSelection .playmat-action-list').evaluate(n=>getComputedStyle(n).display),'none');
  await page.evaluate(()=>{globalThis.qaOldQuickConfirm=el('quickConfirm').onclick;dispatchUI(legalActions(state,playerSide()).find(a=>a.kind==='advance'));});
  const advanced=await position();assert.equal(await page.evaluate(()=>qaOldQuickConfirm()),false);assert.equal(await position(),advanced,'stale confirmation is rejected');
  // One site with two hosts still requires choosing the exact host.
  await load({...base,setup:"locations(['Light:2447']);put('Light',0,'Light:2052');put('Light',0,'Light:2052');hand('Light','Light:259');"});await page.locator('#handCard0').click();
  assert.equal(await page.locator('#quickTarget').inputValue(),'site:0');assert.equal(await page.locator('#quickVariant').inputValue(),'');assert.equal(await page.locator('#quickConfirm').isDisabled(),true);
  const variants=await page.locator('#quickVariant option').evaluateAll(nodes=>nodes.map(n=>n.value).filter(Boolean));assert.ok(variants.length>=2);await page.locator('#quickVariant').selectOption(variants[0]);assert.equal(await page.locator('#quickConfirm').isEnabled(),true);
  // Consecutive draws remain separate confirmations with the keyboard focus retained.
  await load({...base,phase:5,setup:"locations(['Light:2447']);"});
  await page.locator('[data-quick-kind="draw"]').click();await page.keyboard.press('Control+Enter');await page.keyboard.press('Control+Enter');
  assert.equal(await page.evaluate(()=>state.hand.length),2);assert.equal(await page.evaluate(()=>state.force.length),6);assert.equal(await page.evaluate(()=>currentGame().actions.filter(a=>a.kind==='draw').length),2);
  // Text input and a real drain response keep their own keyboard/decision handling.
  await load(base);await page.evaluate(()=>{const input=document.createElement('input');input.id='compactEditing';document.body.append(input);input.focus();});
  await page.keyboard.press('Alt+t');assert.equal(await page.evaluate(()=>selected),-1);await page.evaluate(()=>document.getElementById('compactEditing').remove());
  await load({...base,active:'Dark',phase:1,setup:"locations(['Dark:2458','Light:2447']);put('Dark',0,'Dark:2355');const speeder=put('Light',1,'Light:1609');PremiereUnits.add(speeder,take('Light:2040'),'driver','Light');"});
  await page.evaluate(()=>dispatchUI(legalActions(state,'Dark').find(a=>a.kind==='drain'&&a.args[0]===0)));const response=page.locator('#extraActionDialog');assert.equal(await response.evaluate(d=>d.open),true);
  const responding=await position();await page.keyboard.press('Alt+a');assert.equal(await response.evaluate(d=>d.contains(document.activeElement)),true);assert.equal(await position(),responding);
  await response.getByRole('button',{name:'Playmat ansehen',exact:true}).click();await page.locator('#quickConfirm').click();assert.equal(await response.evaluate(d=>d.open),true);assert.equal(await position(),responding,'opening the existing decision does not repeat the drain');
  // Group movement, exact payments, replay and all three existing table views.
  for(const side of ['Light','Dark']){
   const light=side==='Light',unit=light?'Light:2052':'Dark:2355',start=light?'Light:2447':'Dark:2446',end=light?'Light:2448':'Dark:2458';
   const spec={...base,name:'quick group '+side,phase:4,player:side,active:side,setup:"locations(['"+start+"','"+end+"']);put('"+side+"',0,'"+unit+"');put('"+side+"',0,'"+unit+"');"};
   await load(spec);await page.keyboard.press('Alt+m');const dialog=page.locator('#quickGroupDialog');assert.equal(await dialog.evaluate(d=>d.open),true);
   assert.equal(await page.evaluate(()=>automaticBotAction()),null);
   await dialog.locator('input[type=checkbox]').nth(0).check();assert.equal(await dialog.locator('input[type=checkbox]').nth(0).evaluate(n=>n===document.activeElement),true);await dialog.locator('input[type=checkbox]').nth(1).check();assert.equal(await dialog.locator('#quickGroupTarget').inputValue(),'1');
   assert.match(await dialog.innerText(),/2 Force gesamt/);
   for(const width of [1440,390,320]){await page.setViewportSize({width,height:900});assert.ok(await dialog.evaluate(n=>n.scrollWidth<=n.clientWidth+1),'group fits '+width);}
   await page.setViewportSize({width:1440,height:1000});await dialog.locator('#quickGroupConfirm').click();
   assert.equal(await page.evaluate(()=>PremiereGame.zones(state,playerSide()).board[1].length),2);assert.equal(await page.evaluate(()=>PremiereGame.zones(state,playerSide()).force.length),6);assert.match(await page.locator('#quickFeedback').innerText(),/Sammelbewegung abgeschlossen/);
   assert.equal(await page.evaluate(()=>currentGame().actions.filter(a=>a.kind==='move').length),2);
   for(const mode of ['classic','command','table']){await page.locator('#tableViewChoice').selectOption(mode);for(const width of [1440,390,320]){await page.setViewportSize({width,height:900});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'page '+mode+' '+width);const dock=await page.locator('#quickActionDock').boundingBox();assert.ok(dock.x>=0&&dock.x+dock.width<=width+1);assert.ok(dock.y+dock.height<=900);}}
   await page.locator('#quickActionDock').screenshot({path:'dist/compact-'+side.toLowerCase()+'-mobile.png'});
   const save=await page.evaluate(()=>localStorage.getItem(saveKey)),result=await position();await page.reload();await page.waitForFunction(()=>!document.querySelector('#start').disabled);await installFixture(page,spec);await page.getByRole('button',{name:'Partie fortsetzen',exact:true}).click();await page.waitForFunction(()=>!!state&&!launchOpen);assert.equal(await position(),result);assert.equal(await page.evaluate(()=>localStorage.getItem(saveKey)),save);assert.equal(await page.evaluate(()=>V3CompactActions.queue()),null);
  }
  assert.equal(await page.evaluate(()=>localStorage.getItem('swccg.v2.autosave')),'compact-sentinel');
  assert.equal(requests.some(url=>/\/v3\/(?:engine|data)\/.*(?:hoth|dagobah|cloud-city|jabbas-palace|special-edition)/.test(url)),false);
  // An explicit Hoth scenario exercises the visible paused queue and the actual R2 destiny choice.
  const mine={...base,name:'visible mine interruption',format:'premiere-a-new-hope-hoth',phase:4,setup:"locations(['Light:2447','Light:2448']);put('Light',0,'Light:1803');put('Light',0,'Light:2052');put('Light',1,'Light:1307');top('Light','Light:1992');"};
  await load(mine);await page.locator('#quickGroup').click();await page.locator('#quickGroupBody input[type=checkbox]').nth(0).check();await page.locator('#quickGroupBody input[type=checkbox]').nth(1).check();await page.locator('#quickGroupConfirm').click();
  assert.equal(await page.evaluate(()=>state.pendingCardView?.mode),'destinyValue');assert.equal(await page.evaluate(()=>state.force.length),7);assert.equal(await page.locator('#quickResume').isDisabled(),true);
  await page.locator('#extraActionDialog button[onclick*="[2]"]').click();assert.equal(await page.evaluate(()=>state.pendingCardView),null);assert.equal(await page.evaluate(()=>state.force.length),7);
  assert.match(await page.locator('.quick-queue').innerText(),/1 \/ 2 begonnen/);await page.locator('#quickResume').click();assert.equal(await page.evaluate(()=>state.force.length),6);assert.equal(await page.evaluate(()=>currentGame().actions.filter(a=>a.kind==='move').length),2);assert.equal(await page.evaluate(()=>V3CompactActions.queue()),null);
  assert.deepEqual(errors,[]);
 }finally{try{await browser?.close();}finally{if(server){server.closeAllConnections();await new Promise((r,j)=>server.close(e=>e?j(e):r()));}const target=resolve(output);if(!target.startsWith(resolve(tmpdir())+sep)||!target.includes('swccg-v3-compact-browser-'))throw Error('Unexpected temporary directory');await rm(target,{recursive:true});}}
});
