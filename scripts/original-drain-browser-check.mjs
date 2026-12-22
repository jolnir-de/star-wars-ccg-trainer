import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {readFileSync,readdirSync} from 'node:fs';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,resolve,sep,basename} from 'node:path';
import {chromium} from 'playwright-core';
import {buildWeb} from '../scripts/build-web.mjs';
import {startLocalV2Server} from '../scripts/serve-v2-local.mjs';
const root=new URL('../',import.meta.url),read=p=>readFileSync(new URL(p,root),'utf8');
const sets=[['101','premiere-2-player'],['102','jedi-pack'],['103','rebel-leader'],['104','esb-2-player'],['106','official-tournament-sealed-deck'],['111','third-anthology'],['112','jabbas-palace-sealed-deck'],['10','reflections-ii'],['11','tatooine'],['12','coruscant'],['13','reflections-iii'],['14','theed-palace']];
test('real drain UI chooses the whole saber source, pays its loss, renders receipt and replays physical commands',{timeout:150000},async t=>{
 let server,browser,page;const started=new Date().toISOString(),output=await mkdtemp(join(tmpdir(),'swccg-r3-drain-ui-'));
 try{
  await buildWeb(output);server=startLocalV2Server({port:0,reportPath:null,siteRoot:output});await once(server,'listening');const origin='http://127.0.0.1:'+server.address().port;
  t.diagnostic('Temporary R3 drain browser/server: Node PID '+process.pid+', port '+server.address().port+', started '+started);
  browser=await chromium.launch({channel:process.env.SWCCG_CHROMIUM_CHANNEL||'chrome'});page=await browser.newPage({viewport:{width:1440,height:1000}});const errors=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('dialog',d=>d.accept());await page.route('**/*',route=>new URL(route.request().url()).origin===origin?route.continue():route.abort());
  await page.goto(origin+'/v3.html');try{await page.waitForFunction(()=>!document.querySelector('#start').disabled);}catch(error){throw new Error(error.message+'; browser errors '+JSON.stringify(errors)+'; hint '+await page.locator('#hint').innerText());}await page.evaluate(()=>ensureEnhancedFormat());
  if(await page.evaluate(()=>typeof ensureOriginalFormat==='function'))await page.evaluate(()=>ensureOriginalFormat());
  if(!await page.evaluate(()=>typeof origGameEnabled==='function')){
   await page.evaluate(payloads=>{for(const [set,payload]of payloads)catalog.push(...PremiereData.readCatalog(payload,set));},sets.map(([set,name])=>[set,JSON.parse(read('v3/data/'+name+'.json'))]));
   const names=readdirSync(new URL('v3/engine/',root)).filter(n=>/^original-.*\.js$/.test(n));
   for(const name of ['original-rules.js','original-session.js',...names.filter(n=>n.endsWith('-rules.js')&&n!=='original-rules.js').sort(),...names.filter(n=>!n.endsWith('-rules.js')&&n!=='original-session.js').sort()])await page.addScriptTag({content:read('v3/engine/'+name)});
   await page.evaluate(()=>{origCatalog=catalog;OriginalRules.registerCards(catalog);});
  }
  await page.evaluate(()=>{
   el('autoBot').checked=false;el('autoBotBattle').checked=false;el('autoBotDeck').checked=false;
   globalThis.r3DrainFixture=()=>{
    const make=(side,ids)=>{const filler=origCatalog.find(c=>c.side===side&&c.type==='Character'&&!c.uniquenessLimit&&Number.isFinite(c.ability));return [...ids,...Array(60-ids.length).fill(filler.id)].map((id,i)=>({...structuredClone(origCatalog.find(c=>c.id===id)),owner:side,instanceId:side+':'+(i+1)}));};
    const game=PremiereGame.actionState(404,7);Object.assign(game,{cardRulesVersion:40,playFormat:PremiereData.ORIGINAL_FORMAT,playerSide:'Dark'});
    state=PremiereGame.createState(game,make('Light',['Light:1744']),make('Dark',['Dark:1580','Dark:1656','Dark:2097']),[],[],'Dark');battleSession=null;
    for(const side of PremiereGame.sides){const own=PremiereGame.zones(state,side);own.deck.push(...own.hand.splice(0));}
    const take=id=>{for(const side of PremiereGame.sides){const deck=PremiereGame.zones(state,side).deck,at=deck.findIndex(c=>c.id===id);if(at>=0)return deck.splice(at,1)[0];}throw Error('Missing fixture '+id);};
    state.locations=[take('Light:1744')];state.light=[[]];state.dark=[[]];state.locationOrder=[0];const maul=take('Dark:1580');maul.weapons=[take('Dark:1656')];state.dark[0].push(maul);PremiereGame.zones(state,'Dark').hand.push(take('Dark:2097'));PremiereGame.setPhase(state,1);state.activated=true;seState();
    setupDecks=null;launchOpen=false;launchFaction='dark';activeSave=null;for(const dialog of document.querySelectorAll('dialog[open]'))dialog.close();selected=-1;renderLaunch();render();
   };
   r3DrainFixture();
  });
  assert.equal(await page.locator('#playmatLocation0').getByRole('button',{name:'Drain-Berechnung',exact:true}).count(),1);await page.locator('#playmatLocation0').getByRole('button',{name:'Drain-Berechnung',exact:true}).click();const dialog=page.locator('#drainCalculationDialog');
  assert.equal(await dialog.locator('[data-drain-source]').count(),1);assert.match(await dialog.innerText(),/Maul/);assert.match(await dialog.innerText(),/vorher 1 Force verlieren/);
  await dialog.locator('[data-drain-source]').check();assert.match(await dialog.locator('#drainSourcePreview').innerText(),/1 Force verlieren/);assert.equal(await dialog.locator('[data-drain-bonus="1"]').count(),0);
  await page.setViewportSize({width:320,height:1000});assert.ok(await dialog.evaluate(d=>d.getBoundingClientRect().width<=innerWidth));assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await page.setViewportSize({width:1440,height:1000});
  await dialog.locator('#drainSourceConfirm').click();await page.waitForFunction(()=>state.pendingForceLoss?.payer==='Dark');
  const payment=page.locator('#extraActionDialog');assert.match(await payment.innerText(),/Kosten des freiwilligen Drain-Bonus/);assert.match(await payment.innerText(),/Vor dem Drain 1 Force verlieren/);assert.match(await payment.innerText(),/Maul/);
  const cardName=await page.evaluate(()=>PremiereGame.zones(state,'Dark').hand[0].name);await payment.getByRole('button',{name:'Hand · '+cardName,exact:true}).click();
  await page.evaluate(()=>{for(let n=0;state.pendingForceLoss?.payer==='Light'&&n<20;n++){const action=legalActions(state,'Light').find(a=>a.kind==='loseForce');if(!action||!dispatchUI(action))throw Error('Opponent cannot pay drain');}});
  assert.equal(await page.evaluate(()=>state.drainExplanations.at(-1).selfCostPaid),1);assert.equal(await page.evaluate(()=>state.drainExplanations.at(-1).resolved.bonus),2);assert.equal(await page.evaluate(()=>state.drainExplanations.at(-1).status),'complete');
  await page.locator('#playmatLocation0').getByRole('button',{name:'Drain-Ergebnis ansehen',exact:true}).click();assert.match(await dialog.innerText(),/1 Force verlieren/);assert.match(await dialog.innerText(),/Maul/);await dialog.getByRole('button',{name:'Schließen',exact:true}).click();
  const before=await page.evaluate(()=>JSON.stringify(state.drainExplanations)),commands=await page.evaluate(()=>JSON.parse(JSON.stringify(state.game.actions)));
  await page.evaluate(commands=>{r3DrainFixture();for(const command of commands){const action=PremiereGame.offer(state.game,command.side,command.kind,command.args);if(!performAction(action,false))throw Error('Replay failed: '+JSON.stringify(command)+'; payer '+state.pendingForceLoss?.payer+'; legal '+JSON.stringify(legalActions(state,command.side).map(a=>({kind:a.kind,args:a.args})))+'; history '+JSON.stringify(state.game.actions));}},commands);
  assert.equal(await page.evaluate(()=>JSON.stringify(state.drainExplanations)),before);
  assert.equal(await page.evaluate(()=>{const ids=[];const visit=c=>{if(!c?.instanceId)return;ids.push(c.instanceId);for(const w of [...c.weapons??[],...c.attachments??[],...c.originalCombatCards??[]])visit(w);for(const o of c.occupants??[])visit(o.card);};for(const c of state.locations.filter(Boolean))visit(c);for(const side of PremiereGame.sides){const z=PremiereGame.zones(state,side);for(const pile of ['deck','hand','force','used','lost'])for(const c of z[pile])visit(c);for(const row of z.board)for(const c of row)visit(c);}for(const e of state.tableEffects)visit(e.card);return ids.length===120&&new Set(ids).size===120;}),true);
  assert.deepEqual(errors,[]);
 }finally{
  if(browser){await browser.close();assert.equal(browser.isConnected(),false);assert.equal(page?.isClosed(),true);}
  if(server){server.closeAllConnections();if(server.listening)await new Promise((resolve,reject)=>server.close(e=>e?reject(e):resolve()));assert.equal(server.listening,false);}
  assert.ok(resolve(output).startsWith(resolve(tmpdir())+sep)&&basename(output).startsWith('swccg-r3-drain-ui-'));await rm(output,{recursive:true,force:true});
 }
});
