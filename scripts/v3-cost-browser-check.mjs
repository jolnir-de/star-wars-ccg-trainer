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

async function installFixture(page,spec){await page.evaluate(spec=>{
 const previous=finishSetup;finishSetup=function(){const result=previous();if(!result)return result;
 const game=state.game,pool=[...state.locations.filter(Boolean),...PremiereGame.sides.flatMap(side=>{const z=PremiereGame.zones(state,side);return [...z.deck,...z.hand,...z.force,...z.used,...z.lost];})];
 if(pool.length!==120)throw Error('Expected 120 real instances');state=PremiereGame.createState(game,pool.filter(c=>c.owner==='Light'),pool.filter(c=>c.owner==='Dark'),[],[],spec.active);
 for(const side of PremiereGame.sides){const z=PremiereGame.zones(state,side);z.deck.push(...z.hand.splice(0));}
 const take=id=>{for(const side of PremiereGame.sides)for(const name of ['deck','hand','force','used','lost']){const pile=PremiereGame.zones(state,side)[name],i=pile.findIndex(c=>c.id===id);if(i>=0)return pile.splice(i,1)[0];}throw Error('Missing '+id);};
 const locations=ids=>{state.locations=ids.map(take);state.light=ids.map(()=>[]);state.dark=ids.map(()=>[]);state.locationOrder=initialLocationOrder(state.locations);};
 const put=(side,slot,id)=>{const card=take(id);PremiereGame.zones(state,side).board[slot].push(card);return card;};
 const hand=(side,...ids)=>PremiereGame.zones(state,side).hand.push(...ids.map(take));
 state.phase=spec.phase;state.activated=true;state.botTurn=null;eval(spec.setup);
 for(const side of PremiereGame.sides)PremiereGame.moveTop(PremiereGame.zones(state,side).deck,PremiereGame.zones(state,side).force,8);return result;
 };el('autoBot').checked=false;el('autoBotBattle').checked=false;el('autoBotDamage').checked=false;
},spec);}


const format='premiere-a-new-hope-hoth-dagobah-cloud-city-jabbas-palace';
const scenario=side=>({name:'cost browser '+side,format,phase:2,player:side,active:side,setup:`locations(['Light:2447','Light:2448','Light:2430']);state.locations[1].collapsed=true;put('Light',0,'Light:529');put('Light',0,'Light:2052');put('Dark',0,'Dark:12');put('Dark',0,'Dark:2355');PremiereGame.zones(state,'Light').hand.push(take('Light:2'),take('Light:265'));PremiereGame.zones(state,'Dark').hand.push(take('Dark:2355'),take('Dark:264'));`});
test('V3 explains canonical deploy and movement costs, source cards, payment and resumed positions for both sides',{timeout:180000},async()=>{
 const output=await mkdtemp(join(tmpdir(),'swccg-v3-cost-browser-'));let browser,server;
 try{
  await buildWeb(output,{legacyV2:true});server=startLocalV2Server({port:0,siteRoot:output,reportPath:null});await once(server,'listening');const origin='http://127.0.0.1:'+server.address().port;
  browser=await chromium.launch({channel:process.env.SWCCG_CHROMIUM_CHANNEL||'chrome'});const page=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[],requests=[];
  page.on('dialog',d=>d.accept());page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>requests.push(r.url()));await page.route('**/*',route=>new URL(route.request().url()).origin===origin?route.continue():route.abort());
  await page.goto(origin+'/v2.html');await page.waitForFunction(()=>!document.querySelector('#start').disabled);assert.equal(requests.some(url=>url.includes('/v3/')),false,'V2 has no V3 download');
  for(const side of ['Light','Dark']){
   const spec=scenario(side),saved=await savedPosition(spec);await page.goto(origin+'/v3.html');await page.waitForFunction(()=>!document.querySelector('#start').disabled);await page.evaluate(()=>ensureJabbasPalaceFormat());await installFixture(page,spec);assert.equal(await page.evaluate(value=>importScenario(value),saved.saved()),true,await page.locator('#gameSaveStatus').innerText());await page.waitForFunction(()=>!launchOpen&&!!state);
   await page.evaluate(()=>{const own=PremiereGame.zones(state,playerSide());selected=own.hand.findIndex(c=>c.id===(playerSide()==='Light'?'Light:2':'Dark:2355'));render();});
   assert.ok(await page.getByRole('button',{name:'Kosten erklären',exact:true}).count());
   const action=await page.evaluate(()=>{const a=legalActions(state,playerSide()).find(o=>o.kind==='deploy'&&o.args[0]===selected&&o.args[1]===0);if(!a)throw Error('Deploy offer missing');return {kind:a.kind,side:a.side,args:a.args,gameId:a.gameId,revision:a.revision};});
   const before=await page.evaluate(()=>({force:PremiereGame.zones(state,playerSide()).force.length,revision:currentGame().revision,quote:costQuoteFor(legalActions(state,playerSide()).find(o=>o.kind==='deploy'&&o.args[0]===selected&&o.args[1]===0))}));
   await page.evaluate(action=>openCostCalculation(action),action);const dialog=page.locator('#costCalculationDialog');await dialog.waitFor({state:'visible'});assert.match(await dialog.innerText(),/Grundkosten|Deploy-Grundkosten/);assert.equal(await page.evaluate(()=>currentGame().revision),before.revision);
   if(side==='Light'){assert.match(await dialog.innerText(),/Droiden-Aufschlag/);await dialog.getByRole('button',{name:/5D6-RA-7/}).first().click();await page.locator('#cardInspector').waitFor({state:'visible'});await page.locator('#cardInspector').getByRole('button',{name:'Schließen',exact:true}).click();}
   for(const width of [1440,390,320]){await page.setViewportSize({width,height:1000});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'page fits '+width);assert.ok(await dialog.evaluate(node=>node.scrollWidth<=node.clientWidth+1),'cost dialog fits '+width);}
   await page.setViewportSize({width:1440,height:1000});await dialog.screenshot({path:'.hosting-qa-v3-cost-'+side.toLowerCase()+'.png'});await dialog.getByRole('button',{name:/Aktion ausführen/}).click();assert.equal(await page.evaluate(()=>PremiereGame.zones(state,playerSide()).force.length),before.force-before.quote.total);
   await page.evaluate(()=>{for(let i=0;i<10&&PremiereGame.responseWindow(state.game);i++){const a=PremiereGame.sides.flatMap(side=>legalActions(state,side)).find(a=>a.kind==='passResponse');if(!a||!dispatchUI(a))throw Error('Response could not pass');}for(let i=0;i<3&&state.phase!==4;i++){const a=legalActions(state,playerSide()).find(a=>a.kind==='advance');if(!a||!dispatchUI(a))throw Error('Could not reach movement');}});
   const move=await page.evaluate(()=>{const a=legalActions(state,playerSide()).find(a=>a.kind==='move'&&a.to===1&&a.movementKind==='Landspeed');if(!a)throw Error('Move offer missing');return {request:{kind:a.kind,side:a.side,args:a.args,gameId:a.gameId,revision:a.revision},quote:costQuoteFor(a)};});
   await page.evaluate(action=>openCostCalculation(action),move.request);assert.match(await dialog.innerText(),/Eingestürzte Site/);assert.match(await dialog.innerText(),/Bewegungs/);await dialog.getByRole('button',{name:'Schließen',exact:true}).click();
   await page.reload();await page.waitForFunction(()=>!document.querySelector('#start').disabled);await installFixture(page,spec);await page.getByRole('button',{name:'Partie fortsetzen',exact:true}).click();await page.waitForFunction(()=>!launchOpen&&state?.phase===4);const resumed=await page.evaluate(args=>costQuoteFor(legalActions(state,playerSide()).find(a=>a.kind==='move'&&a.args.every((v,i)=>v===args[i]))),move.request.args);const {gameId:newId,...after}=resumed,{gameId:oldId,...beforeReload}=move.quote;assert.deepEqual(after,beforeReload);
  }
  assert.deepEqual(errors,[]);
 }finally{try{await browser?.close();}finally{if(server){server.closeAllConnections();await new Promise((resolve,reject)=>server.close(e=>e?reject(e):resolve()));}const target=resolve(output);if(!target.startsWith(resolve(tmpdir())+sep)||!target.includes('swccg-v3-cost-browser-'))throw Error('Unexpected temp directory');await rm(target,{recursive:true});}}
});
