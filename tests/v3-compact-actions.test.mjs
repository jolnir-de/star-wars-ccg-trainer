import test from 'node:test';
import assert from 'node:assert/strict';
import model from '../v3/assets/compact-action-model.js';
import {savedPosition} from './support/v3-save-harness.mjs';
const record=(key,kind,target)=>({key,kind,target,kindLabel:kind,targetLabel:target});
test('only unique legal choices are preselected; different destinations and hosts require a choice',()=>{
 const single=model.resolve([record('one','deploy','site:1')]);assert.equal(single.item.key,'one');
 const targets=[record('one','deploy','site:1'),record('two','deploy','site:2')];
 assert.equal(model.resolve(targets).item,null);assert.equal(model.resolve(targets,{target:'site:2'}).item.key,'two');
 const hosts=[record('one','equip','site:1'),record('two','equip','site:1')];
 const ambiguous=model.resolve(hosts);assert.equal(ambiguous.target,'site:1');assert.equal(ambiguous.item,null);assert.equal(ambiguous.ambiguous,true);
 assert.equal(model.resolve(hosts,{item:'two'}).item.key,'two');
 assert.equal(model.resolve(hosts,{item:'expired'}).item,null);
 assert.equal(model.resolve([],{kind:'equip',target:'site:1',item:'one'}).item,null);
});
test('queue pauses before payment, rejects changed costs and never follows indices to another card',()=>{
 const queue={gameId:1,epoch:2,turn:5,side:'Light',remaining:[{instance:'a',movement:'Landspeed',cost:1}],to:1};
 const view={gameId:1,epoch:2,turn:5,side:'Light',phase:4,blocked:false,offers:[{instance:'a',to:1,movement:'Landspeed',cost:1}]};
 assert.equal(model.step(queue,view).status,'ready');
 assert.equal(model.step(queue,{...view,blocked:true}).status,'pause');
 assert.equal(model.step(queue,{...view,offers:[{...view.offers[0],cost:2}]}).status,'stop');
 assert.equal(model.step(queue,{...view,offers:[{...view.offers[0],instance:'b'}]}).status,'stop');
 for(const change of [{phase:5},{gameId:2},{epoch:3},{turn:6},{side:'Dark'}])assert.equal(model.step(queue,{...view,...change}).status,'stop');
});
for(const side of ['Light','Dark'])test('group UI sends individual real moves, pays exact costs and replays for '+side,async()=>{
 const light=side==='Light',unit=light?'Light:2052':'Dark:2355',start=light?'Light:2447':'Dark:2446',end=light?'Light:2448':'Dark:2458';
 const spec={name:'compact move '+side,format:'premiere-a-new-hope',botVersion:5,player:side,active:side,phase:4,setup:"locations(['"+start+"','"+end+"']);put('"+side+"',0,'"+unit+"');put('"+side+"',0,'"+unit+"');"};
 const h=await savedPosition(spec);
 assert.equal(h.run("groupMovePlans(0,[0,1]).length>0"),true);
 const price=h.run('groupMovePlans(0,[0,1])[0].cost'),before=h.snapshot();
 h.run('globalThis.compactPlan=groupMovePlans(0,[0,1])[0]');
 assert.equal(h.snapshot(),before,'preparing a plan does not mutate state');
 h.run('V3CompactActions.startGroup(compactPlan,0)');
 assert.equal(h.run("PremiereGame.zones(state,playerSide()).board[1].length"),2);
 assert.equal(h.run("PremiereGame.zones(state,playerSide()).force.length"),8-price);
 assert.equal(h.run("currentGame().actions.filter(a=>a.kind==='move').length"),2);
 assert.equal(h.run('V3CompactActions.queue()'),null);assert.equal(h.run('qaInventory().length'),120);assert.equal(h.run('new Set(qaInventory()).size'),120);
 const reload=await savedPosition(spec,h.saved());assert.equal(reload.run('resumeGameFromUI()'),true);assert.equal(reload.snapshot(),h.snapshot());
});
test('real mine destiny pauses a group; resume never pays or moves the first card twice',async()=>{
 const spec={name:'compact mine response',format:'premiere-a-new-hope-hoth',botVersion:5,phase:4,setup:"locations(['Light:2447','Light:2448']);put('Light',0,'Light:1803');put('Light',0,'Light:2052');put('Light',1,'Light:1307');top('Light','Light:1992');"};
 const h=await savedPosition(spec);h.run('V3CompactActions.startGroup(groupMovePlans(0,[0,1])[0],0)');
 assert.equal(h.run("state.pendingCardView?.mode"),'destinyValue');
 assert.equal(h.run('V3CompactActions.queue().state'),'pause');assert.equal(h.run('state.force.length'),7);
 assert.equal(h.run('state.light[0].length'),1);assert.equal(h.run("currentGame().actions.filter(a=>a.kind==='move').length"),1);
 h.run('V3CompactActions.resume()');assert.equal(h.run('state.force.length'),7);
 const pending=await savedPosition(spec,h.saved());assert.equal(pending.run('resumeGameFromUI()'),true);assert.equal(pending.snapshot(),h.snapshot());assert.equal(pending.run('V3CompactActions.queue()'),null,'only executed commands are saved');
 assert.ok(h.act({kind:'finishCardInformation',args:[2]}));
 h.run('V3CompactActions.resume()');
 assert.equal(h.run('V3CompactActions.queue()'),null);assert.equal(h.run('state.force.length'),6);assert.equal(h.run("currentGame().actions.filter(a=>a.kind==='move').length"),2);
 const reload=await savedPosition(spec,h.saved());assert.equal(reload.run('resumeGameFromUI()'),true);assert.equal(reload.snapshot(),h.snapshot());
});
test('a destroyed first mover stops the rest and leaves its second payment untouched',async()=>{
 const spec={name:'compact mine casualty',format:'premiere-a-new-hope-hoth',botVersion:5,phase:4,setup:"locations(['Light:2447','Light:2448']);put('Light',0,'Light:2052');put('Light',0,'Light:2052');put('Light',1,'Light:1307');top('Light','Light:1992');"};
 const h=await savedPosition(spec);h.run('V3CompactActions.startGroup(groupMovePlans(0,[0,1])[0],0)');assert.ok(h.act({kind:'finishCardInformation',args:[2]}));h.run('V3CompactActions.resume()');
 assert.equal(h.run('V3CompactActions.queue().state'),'stop');assert.equal(h.run('state.force.length'),7);assert.equal(h.run('state.light[0].length'),1);assert.equal(h.run("currentGame().actions.filter(a=>a.kind==='move').length"),1);
});
test('legacy movement entry uses the same interruptible flow instead of a blind dispatch loop',async()=>{
 const {readFile}=await import('node:fs/promises'),html=await readFile(new URL('../v3.html',import.meta.url),'utf8');
 const fn=html.slice(html.indexOf('function submitGroupMove('),html.indexOf('function movementTrigger'));
 assert.match(fn,/V3CompactActions.startGroup/);assert.doesNotMatch(fn,/for\s*\(/);
});

test('the real four-card squad rule remains one replayable action with its shared price',async()=>{
 const spec={name:'compact squad',format:'premiere-a-new-hope',botVersion:5,phase:4,setup:"locations(['Light:2447','Light:2448']);put('Light',0,'Light:2048');put('Light',0,'Light:2052');put('Light',0,'Light:2052');put('Light',0,'Light:2052');"};
 const h=await savedPosition(spec);assert.equal(h.run('groupMovePlans(0,[0,1,2,3])[0].cost'),1);assert.ok(h.run('groupMovePlans(0,[0,1,2,3])[0].squad'));
 assert.equal(h.run('V3CompactActions.startGroup(groupMovePlans(0,[0,1,2,3])[0],0)'),true);
 assert.equal(h.run('state.light[1].length'),4);assert.equal(h.run('state.force.length'),7);assert.equal(h.run("currentGame().actions.filter(a=>a.kind==='anhCharacter'&&a.args[0]==='squad').length"),1);
 const reload=await savedPosition(spec,h.saved());assert.equal(reload.run('resumeGameFromUI()'),true);assert.equal(reload.snapshot(),h.snapshot());
});
