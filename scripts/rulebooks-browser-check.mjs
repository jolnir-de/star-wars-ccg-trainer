import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve,sep} from 'node:path';
import {chromium} from 'playwright-core';
import {buildWeb} from './build-web.mjs';
import {rulebooks} from './rulebooks.mjs';
import {startLocalV2Server} from './serve-v2-local.mjs';

test('Rulebook tab and all German readers work without scripts, preserve source links and lead to the current game',{timeout:240000},async()=>{
 const output=await mkdtemp(join(tmpdir(),'swccg-rulebooks-browser-'));let browser,server;
 try{
  let origin=process.env.SWCCG_RULEBOOK_ORIGIN;
  if(!origin){await buildWeb(output);server=startLocalV2Server({port:0,siteRoot:output,reportPath:null});await once(server,'listening');origin='http://127.0.0.1:'+server.address().port;}
  browser=await chromium.launch({channel:process.env.SWCCG_CHROMIUM_CHANNEL||'chrome'});
  const context=await browser.newContext({javaScriptEnabled:false,viewport:{width:1440,height:1000}});
  const requests=[],errors=[];context.on('page',page=>page.on('pageerror',error=>errors.push(error.message)));
  await context.route('**/*',route=>{requests.push(route.request().url());return new URL(route.request().url()).origin===origin?route.continue():route.abort();});
  const page=await context.newPage();page.setDefaultTimeout(10000);page.setDefaultNavigationTimeout(30000);
  await page.goto(origin+'/');await page.getByRole('navigation',{name:'Hauptnavigation'}).getByRole('link',{name:'Regelbücher',exact:true}).click();await page.waitForURL(origin+'/regelbuecher/');
  assert.equal(await page.locator('.rulebook-card').count(),21);
  for(const width of [1440,390,320]){
   await page.setViewportSize({width,height:900});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,'library fits '+width);
   await page.screenshot({path:'.hosting-qa-rulebooks-'+width+'.png',fullPage:width===1440});
  }
  for(const book of rulebooks){
   await page.locator('.rulebook-card[href="'+book.id+'.html"]').click();
   assert.equal(await page.getByRole('heading',{level:1}).textContent(),book.title);
   assert.equal(await page.locator('#quelle a.button').getAttribute('href'),book.source);
   assert.equal(await page.locator('#quelle a.button').getAttribute('target'),'_blank');
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,'reader fits '+book.id);
   assert.equal(await page.locator('.rulebook-label').innerText(),'Ausführliche Regelerklärung · eigene Darstellung');
   assert.ok(await page.locator('.rulebook-chapter').count()>=5);
   const firstChapter=page.locator('.reader-index a').first();await firstChapter.click();assert.equal(new URL(page.url()).hash,'#kapitel-1');
   await page.locator('main>.back-link').first().click();await page.waitForURL(origin+'/regelbuecher/');
  }
  assert.equal(requests.some(url=>/\/(?:v3\/)?(?:engine|data)\/|\.pdf(?:\?|$)/.test(url)),false,'reading loads no game catalogs, rules engines or original PDFs');
  await page.goto(origin+'/regelbuecher/regelbuch-1998.html');await page.screenshot({path:'.hosting-qa-rulebook-reader.png',fullPage:true});
  await page.goto(origin+'/v2.html');await page.waitForURL(origin+'/v3.html');assert.equal(await page.locator('#start').count(),1,'old bookmarks reach the only game');
  await context.close();
  const active=await browser.newContext({reducedMotion:'reduce'});await active.route('**/*',route=>new URL(route.request().url()).origin===origin?route.continue():route.abort());
  const game=await active.newPage();await game.goto(origin+'/regelbuecher/');await game.getByRole('navigation',{name:'Hauptnavigation'}).getByRole('link',{name:'Spielen ↗',exact:true}).click();await game.waitForURL(origin+'/v3.html');await game.waitForFunction(()=>!document.querySelector('#start').disabled);
  assert.equal(await game.locator('a[href="v2.html"]').count(),0);assert.deepEqual(errors,[]);await active.close();
 }finally{
  try{await browser?.close();}finally{if(server){server.closeAllConnections();await new Promise(resolve=>server.close(resolve));}const path=resolve(output);assert.ok(path.startsWith(resolve(tmpdir())+sep)&&path.includes('swccg-rulebooks-browser-'));await rm(path,{recursive:true});}
 }
});
