import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve,sep} from 'node:path';
import {chromium} from 'playwright-core';
import {buildWeb} from './build-web.mjs';
import {startLocalV2Server} from './serve-v2-local.mjs';

test('Falcon cockpit keeps controls usable and only game links trigger an accessible hyperspace jump',{timeout:180000},async()=>{
  const output=await mkdtemp(join(tmpdir(),'swccg-cockpit-browser-'));let browser,server;
  try{
    await buildWeb(output);server=startLocalV2Server({port:0,siteRoot:output,reportPath:null});await once(server,'listening');
    const origin='http://127.0.0.1:'+server.address().port;
    browser=await chromium.launch({channel:process.env.SWCCG_CHROMIUM_CHANNEL||'chrome'});
    const context=await browser.newContext({viewport:{width:1440,height:1000},reducedMotion:'no-preference'});
    await context.route('**/*',route=>{
      const url=new URL(route.request().url());if(url.origin!==origin)return route.abort();
      if(/^\/v[23]\.html$/.test(url.pathname))return route.fulfill({contentType:'text/html',body:'<!doctype html><title>Spielziel</title><h1>'+url.pathname+'</h1>'});
      return route.continue();
    });
    const page=await context.newPage(),errors=[];page.on('pageerror',error=>errors.push(error.message));page.setDefaultTimeout(10000);page.setDefaultNavigationTimeout(30000);
    await page.clock.install({time:new Date('2026-01-01T00:00:00Z')});
    const home=async()=>{await page.goto(origin+'/');await page.waitForFunction(()=>document.querySelector('.cockpit-frame').complete&&document.querySelector('.cockpit-frame').naturalWidth===1672);};
    await home();await page.clock.pauseAt(new Date('2026-01-01T00:10:00Z'));
    assert.equal(await page.locator('.brand-logo').evaluate(image=>image.complete&&image.naturalWidth===274),true,'Header displays the original CCG logo');
    assert.equal(await page.locator('.hero .jump-hint').count(),0);assert.equal(await page.locator('.cockpit-terminal>.eyebrow').count(),0);
    assert.deepEqual(await page.locator('.cockpit-frame').evaluate(image=>{
      const canvas=document.createElement('canvas');canvas.width=image.naturalWidth;canvas.height=image.naturalHeight;const ctx=canvas.getContext('2d');ctx.drawImage(image,0,0);
      return [.22,.60].map(y=>ctx.getImageData(Math.round(canvas.width*.5),Math.round(canvas.height*y),1,1).data[3]);
    }),[0,0],'Real transparent windows reveal the animated scene');
    for(const width of [1440,390,320]){
      await page.setViewportSize({width,height:width===1440?1000:844});
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true,'No overflow at '+width);
      assert.equal(await page.getByRole('heading',{level:1}).isVisible(),true);
      assert.equal(await page.locator('.cockpit-console .cockpit-terminal').count(),1);assert.equal(await page.locator('.cockpit-console .table-scene .galaxy-map').isVisible(),true);assert.equal(await page.locator('a[href="v2.html"]').count(),0);
      assert.equal(await page.evaluate(()=>{
        const windows=[document.querySelector('body>.topbar'),document.querySelector('.cockpit-console'),...document.querySelectorAll('main>.section'),document.querySelector('body>.footer')].map(node=>node.getBoundingClientRect());
        return windows.every(rect=>Math.abs(rect.left-windows[0].left)<1&&Math.abs(rect.width-windows[0].width)<1);
      }),true,'All homepage windows share the same width and outer edges at '+width);
      for(const path of ['v3.html'])assert.equal(await page.locator('.hero .actions a[href="'+path+'"]').isVisible(),true);
      await page.screenshot({path:'.hosting-qa-cockpit-'+width+'.png'});
    }
    await page.setViewportSize({width:1440,height:1000});
    await page.locator('.hero .actions a[href="v3.html"]').click();
    assert.equal(page.url(),origin+'/','Navigation waits for the jump');
    assert.equal(await page.locator('.hyperjump-lock').isVisible(),true);
    assert.match(await page.locator('.hyperjump-status').textContent(),/Spiel/);
    assert.equal(await page.locator('main').evaluate(main=>main.inert),true);
    assert.equal(await page.locator('.hyperjump-skip').evaluate(button=>button===document.activeElement),true);
    await page.locator('.hero .actions a[href="v3.html"]').dispatchEvent('click',{button:0});
    assert.match(await page.locator('.hyperjump-status').textContent(),/Spiel/,'A second click cannot replace the destination');
    await page.clock.runFor(450);
    assert.equal(await page.locator('.hyperjump-canvas').evaluate(canvas=>{const ctx=canvas.getContext('2d'),pixels=ctx.getImageData(0,0,canvas.width,canvas.height).data;let bright=0;for(let i=0;i<pixels.length;i+=4)if(pixels[i]>70&&pixels[i+2]>130)bright++;return bright>100;}),true,'Visible star trails are rendered');
    await page.screenshot({path:'.hosting-qa-hyperspace.png'});
    await page.clock.runFor(650);await page.waitForURL(origin+'/v3.html');
    await page.goBack();await page.locator('.cockpit-frame').waitFor();
    assert.equal(await page.locator('.hyperjump-lock').isVisible(),false);
    assert.equal(await page.locator('main').evaluate(main=>main.inert),false,'Back navigation restores usable controls');
    await page.getByRole('link',{name:'Anleitungen',exact:true}).click();await page.waitForURL(origin+'/anleitungen/');
    await home();
    assert.equal(await page.locator('.hero .actions a[href="v3.html"]').evaluate(anchor=>{
      let allowed=false;
      window.addEventListener('click',event=>{allowed=!event.defaultPrevented;event.preventDefault();},{once:true});
      anchor.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,button:0,ctrlKey:true}));
      return allowed;
    }),true,'Modified clicks keep the browser default action');
    const popupPromise=context.waitForEvent('page');
    await page.locator('.hero .actions a[href="v3.html"]').evaluate(anchor=>anchor.target='_blank');
    await page.locator('.hero .actions a[href="v3.html"]').click();
    const popup=await popupPromise;await popup.waitForURL(origin+'/v3.html');await popup.close();
    await page.locator('.hero .actions a[href="v3.html"]').evaluate(anchor=>anchor.removeAttribute('target'));
    assert.equal(await page.locator('.hyperjump-lock').isVisible(),false,'Modified clicks keep native new-tab behavior');
    await page.locator('.hero .actions a[href="v3.html"]').focus();await page.keyboard.press('Enter');
    await page.locator('.hyperjump-lock').waitFor();await page.keyboard.press('Escape');await page.waitForURL(origin+'/v3.html');
    await home();await page.emulateMedia({reducedMotion:'reduce'});
    await page.locator('.hero .actions a[href="v3.html"]').click();await page.waitForURL(origin+'/v3.html');
    assert.deepEqual(errors,[]);
    const noScript=await browser.newContext({javaScriptEnabled:false,viewport:{width:390,height:844}});
    try{
      await noScript.route('**/*',route=>new URL(route.request().url()).origin===origin?route.continue():route.abort());
      const fallback=await noScript.newPage();await fallback.goto(origin+'/');
      assert.equal(await fallback.locator('.hyperjump-lock').isVisible(),false);
      await fallback.locator('.hero .actions a[href="v3.html"]').click();await fallback.waitForURL(origin+'/v3.html');
    }finally{await noScript.close();}
  }finally{
    try{await browser?.close();}finally{
      if(server){server.closeAllConnections();await new Promise(resolve=>server.close(resolve));}
      const target=resolve(output);if(!target.startsWith(resolve(tmpdir())+sep)||!target.includes('swccg-cockpit-browser-'))throw Error('Unexpected temporary directory');
      await rm(target,{recursive:true});
    }
  }
});
