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

const format='premiere-a-new-hope-hoth-dagobah-cloud-city';
const scenario=side=>({name:'combat browser '+side,format,phase:3,player:side,active:side,setup:`locations(['Light:2447']);const obi=put('Light',0,'Light:1803');obi.weapons=[take('Light:1813')];obi.attachments=[take('Light:1554')];const barred=put('Light',0,'Light:2052');barred.noBattleTurn=state.game.timing.turn;put('Dark',0,'Dark:634');put('Dark',0,'Dark:816');put('Dark',0,'Dark:1989');`});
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

test('V3 explains power and ability at locations, previews and resumed battles; both versions are linked',{timeout:180000},async()=>{
 const output=await mkdtemp(join(tmpdir(),'swccg-v3-combat-browser-'));let browser,server;
 try{
  await buildWeb(output);server=startLocalV2Server({port:0,siteRoot:output,reportPath:null});await once(server,'listening');const origin='http://127.0.0.1:'+server.address().port;
  browser=await chromium.launch({channel:process.env.SWCCG_CHROMIUM_CHANNEL||'chrome'});const page=await browser.newPage({viewport:{width:1440,height:1000}}),errors=[],requests=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());page.on('request',r=>requests.push(r.url()));await page.route('**/*',route=>new URL(route.request().url()).origin===origin?route.continue():route.abort());
  await page.goto(origin+'/');const nav=page.getByRole('navigation',{name:'Hauptnavigation'});
  assert.equal(await nav.getByRole('link',{name:'V2 spielen ↗',exact:true}).getAttribute('href'),'v2.html');assert.equal(await nav.getByRole('link',{name:'V3 testen ↗',exact:true}).getAttribute('href'),'v3.html');
  for(const width of [1440,390,320]){await page.setViewportSize({width,height:1000});assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'homepage fits '+width);assert.ok(await nav.getByRole('link',{name:'V3 testen ↗'}).isVisible());}
  assert.equal(requests.some(url=>/\/(?:v3\/)?(?:engine|data)\//.test(url)),false,'home has no game/catalog downloads');await nav.getByRole('link',{name:'V2 spielen ↗'}).click();await page.waitForFunction(()=>!document.querySelector('#start').disabled);assert.equal(requests.some(url=>/\/v3\/(?:engine|data)\//.test(url)),false,'V2 does not load V3');
  const ready=async()=>{await page.goto(origin+'/v3.html');await page.waitForFunction(()=>!document.querySelector('#start').disabled);await page.evaluate(()=>ensureCloudCityFormat());};
  for(const side of ['Light','Dark']){
   await page.setViewportSize({width:1440,height:1000});const spec=scenario(side),h=await savedPosition(spec);await ready();await installFixture(page,spec);await page.evaluate(value=>importScenario(value),h.saved());
   const revision=await page.evaluate(()=>currentGame().revision);await page.locator('#playmatLocation0 .light-zone').getByRole('button',{name:'Power / Ability erklären',exact:true}).click();
   const dialog=page.locator('#combatCalculationDialog');assert.equal(await dialog.evaluate(d=>d.open),true);assert.match(await dialog.innerText(),/Light Side.*Power.*Ability/s);
   await dialog.getByRole('button',{name:'•Obi-Wan Kenobi',exact:true}).first().click();assert.equal(await page.locator('#cardInspector').evaluate(d=>d.open),true);await page.locator('#cardInspector').getByRole('button',{name:'Schließen',exact:true}).click();
   await dialog.getByRole('button',{name:'Dark Side',exact:true}).click();assert.match(await dialog.innerText(),/EG-6/);await dialog.getByRole('button',{name:'Beide Seiten',exact:true}).click();
   for(const width of [1440,390,320]){await page.setViewportSize({width,height:1000});assert.ok(await dialog.evaluate(d=>d.getBoundingClientRect().width<=innerWidth),'power dialog fits '+width);assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));}
   await page.setViewportSize({width:1440,height:1000});await dialog.screenshot({path:'.hosting-qa-v3-power-'+side.toLowerCase()+'.png'});await dialog.getByRole('button',{name:'Schließen',exact:true}).click();assert.equal(await page.evaluate(()=>currentGame().revision),revision,'inspecting makes no game action');
   await page.locator('#playmatLocation0').getByRole('button',{name:/^Kampfvorschau/}).click();await page.locator('#battlePreview').getByRole('button',{name:'Power / Ability erklären',exact:true}).click();
   const expected=await page.evaluate(()=>(()=>{const p=battleOpeningPreview(playerSide(),0);return {lightPower:p.sides.Light.power,darkPower:p.sides.Dark.power,lightAbility:p.sides.Light.ability,darkAbility:p.sides.Dark.ability};})());assert.deepEqual(await page.evaluate(()=>explainCombatTotals(0,playerSide()).totals),expected);
   assert.match(await dialog.innerText(),/Lightsaber Proficiency/);await dialog.locator('.combat-excluded').first().locator('summary').click();assert.match(await dialog.innerText(),/nicht teilnahmeberechtigt/);await dialog.getByRole('button',{name:'Schließen',exact:true}).click();await page.locator('#battlePreviewConfirm').click();
   const before=await page.evaluate(()=>JSON.stringify(explainCombatTotals(0)));await page.reload();await page.waitForFunction(()=>!document.querySelector('#start').disabled);await installFixture(page,spec);await page.getByRole('button',{name:'Partie fortsetzen',exact:true}).click();await page.waitForFunction(()=>!!battleSession&&!launchOpen);assert.equal(await page.evaluate(()=>JSON.stringify(explainCombatTotals(0))),before);
   await page.evaluate(()=>{for(let i=0;i<20&&!battleSession?.v3PowerExplanation;i++){const offers=PremiereGame.sides.flatMap(side=>legalActions(state,side));const action=offers.find(a=>['passResponse','passWeapons','destiny','skipDestiny'].includes(a.kind));if(!action||!dispatchUI(action))throw Error('No way through combat: '+offers.map(a=>a.kind));}if(!battleSession.v3PowerExplanation)throw Error('Power snapshot missing');});
   await page.locator('#battleDetails').getByRole('button',{name:'Power / Ability erklären',exact:true}).click();assert.match(await dialog.innerText(),/Gesicherte Werte bei der Power-Feststellung/);assert.match(await dialog.innerText(),/Power nach Kampfmodifikatoren/);await dialog.getByRole('button',{name:'Aktuelle Standortwerte',exact:true}).click();assert.match(await dialog.innerText(),/Aktuelle Kampfteilnehmer/);
   await dialog.getByRole('button',{name:'Schließen',exact:true}).click();
  }
  assert.deepEqual(errors,[]);
 }finally{try{await browser?.close();}finally{if(server){server.closeAllConnections();await new Promise((resolve,reject)=>server.close(e=>e?reject(e):resolve()));}const target=resolve(output);if(!target.startsWith(resolve(tmpdir())+sep)||!target.includes('swccg-v3-combat-browser-'))throw Error('Unexpected temporary directory');await rm(target,{recursive:true});}}
});
