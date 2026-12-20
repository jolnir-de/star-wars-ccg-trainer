import test from 'node:test';
import assert from 'node:assert/strict';
import {checkSavedSteps,savedPosition} from './support/v3-save-harness.mjs';

const format='premiere-a-new-hope-hoth-dagobah-cloud-city-jabbas-palace-special-edition-endor-death-star-ii';
const ds2=spec=>({...spec,format,rulesVersion:38});
const orderSpec=ds2({
 name:'Death Star II Admiral orders replace and replay through real UI actions',phase:2,
 setup:`locations(['Dark:842']);put('Light',0,'Light:179');hand('Light','Light:354','Light:514');`,
 steps:[
  {kind:'hothAction',side:'Light',where:"action.mode==='cc:ds2:order'&&action.card.id==='Light:354'",expect:"state.tableEffects.some(e=>e.card.id==='Light:354')"},
  {kind:'hothAction',side:'Light',where:"action.mode==='cc:ds2:order'&&action.card.id==='Light:514'",expect:"state.tableEffects.filter(e=>e.card.type===\"Admiral's Order\").length===1&&state.tableEffects.some(e=>e.card.id==='Light:514')&&state.used.some(c=>c.id==='Light:354')"}
 ]
});

test('DSII save: format selection and both Admiral-order checkpoints preserve deterministic UI replay',async()=>{
 const h=await checkSavedSteps(orderSpec),saved=JSON.parse(h.saved());
 assert.equal(h.run('launchFormat()'),format);
 assert.equal(h.run('state.game.playFormat'),format);
 assert.equal(h.run('state.game.cardRulesVersion'),38);
 assert.equal(saved.playFormat,format);
 assert.equal(saved.cardRulesVersion,38);
 assert.ok(saved.commands.some(c=>JSON.stringify(c).includes('cc:ds2:order')));
});

test('DSII save: sector movement resumes inside the real movement-destiny choice',()=>checkSavedSteps(ds2({
 name:'Death Star II Coolant Shaft move waits for its physical destiny card',phase:4,
 setup:`locations(['Dark:842','Dark:658','Dark:660','Dark:659']);state.locations[2].dagobahSystemSlot=1;state.locations[3].dagobahSystemSlot=1;state.mobileSystems={'Dark:658':{orbit:0,parsec:8}};put('Light',2,'Light:179');top('Light','Light:1992');`,
 steps:[
  {kind:'move',side:'Light',where:"action.card.id==='Light:179'&&action.from===2&&action.to===3",expect:"state.pendingCardView?.mode==='destinyValue'&&state.light[3].some(c=>c.id==='Light:179')"},
  {kind:'finishCardInformation',side:'Light',args:[2],expect:"!state.pendingCardView&&state.light[3].some(c=>c.id==='Light:179')&&state.used.some(c=>c.id==='Light:1992')"}
 ]
})));

test('DSII save: V3 order save, reload and JSON import preserve an independent V2 storage value',async()=>{
 const h=await savedPosition(orderSpec),v2='{"version":2,"sentinel":"stable V2 save remains byte-for-byte unchanged"}';
 h.run(`localStorage.setItem('swccg.v2.autosave',${JSON.stringify(v2)});`);
 assert.equal(h.act(orderSpec.steps[0]),true);
 const value=h.saved(),snapshot=h.snapshot();
 assert.equal(h.run("saveKey"),'swccg.v3.autosave');
 assert.equal(h.run("localStorage.getItem('swccg.v2.autosave')"),v2);
 assert.equal(h.run(`replayScenario(parseSavedGame(${JSON.stringify(value)}))`),true);
 assert.equal(h.snapshot(),snapshot);
 assert.equal(h.run("localStorage.getItem('swccg.v2.autosave')"),v2);
 const reload=await savedPosition(orderSpec,value);
 reload.run(`localStorage.setItem('swccg.v2.autosave',${JSON.stringify(v2)});`);
 assert.equal(reload.run('resumeGameFromUI()'),true);
 assert.equal(reload.snapshot(),snapshot);
 assert.equal(reload.act(orderSpec.steps[1]),true);
 assert.equal(reload.run("localStorage.getItem('swccg.v2.autosave')"),v2);
 assert.equal(JSON.parse(reload.saved()).playFormat,format);
});
