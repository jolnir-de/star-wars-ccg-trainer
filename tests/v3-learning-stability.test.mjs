import test from 'node:test';
import assert from 'node:assert/strict';
import {savedPosition} from './support/v3-save-harness.mjs';
const setup="locations(['Light:2447','Light:2448']);put('Light',0,'Light:1593');hand('Light','Light:2052');put('Dark',1,'Dark:2355');";
const spec={name:'V3 learning',phase:2,botVersion:5,setup};
const study=h=>h.run('JSON.stringify(V3Study.snapshot())');
function inventory(h){assert.equal(h.run('qaInventory().length'),120);assert.equal(h.run('new Set(qaInventory()).size'),120);}

test('turn review records prior reasons, source cards and alternatives without changing the game',async()=>{
 const h=await savedPosition(spec),before=h.snapshot();
 h.run("globalThis.studyOffer=legalActions(state,'Light').find(a=>a.kind==='deploy'&&a.args[1]===0);globalThis.studyBefore=V3Study.before(studyOffer)");
 assert.equal(h.snapshot(),before,'capturing advice does not change RNG, offers or either player view');
 assert.ok(h.run('studyBefore.chosen.source.id'));
 assert.ok(h.run('dispatchUI(studyOffer)'));inventory(h);
 const summary=study(h);assert.match(summary,/Rebel Trooper/);assert.match(summary,/reason/);
 const saved=h.saved(),reload=await savedPosition(spec,saved);assert.equal(reload.run('resumeGameFromUI()'),true);
 assert.equal(reload.snapshot(),h.snapshot());assert.equal(study(reload),summary,'same past advice is reconstructed by replay');
 assert.equal(JSON.stringify(JSON.parse(saved)).includes('Nächster Browser-Frame'),false,'timing does not enter autosave');
 const count=h.run('V3Study.snapshot()[0].count');assert.equal(h.run('dispatchUI(studyOffer)'),false,'stale action rejected');assert.equal(h.run('V3Study.snapshot()[0].count'),count);
});

test('phase exit retains a possible missed deployment; failed import preserves its review',async()=>{
 const h=await savedPosition(spec);assert.ok(h.act({kind:'advance'}));
 assert.equal(h.run('V3Study.snapshot().some(t=>!!t.missed)'),true);
 const previous=h.snapshot(),summary=study(h),saved=JSON.parse(h.saved());saved.commands.push({type:'action',side:'Light',kind:'deploy',args:[999,99]});
 assert.equal(h.run('replayScenario('+JSON.stringify(saved)+')'),false);assert.equal(h.snapshot(),previous);assert.equal(study(h),summary);
});

test('required responses are never called a missed strategic opportunity',async()=>{
 const react={...spec,name:'learning response',phase:1,active:'Dark',setup:"locations(['Dark:2458','Light:2447']);put('Dark',0,'Dark:2355');const car=put('Light',1,'Light:1609');PremiereUnits.add(car,take('Light:2040'),'driver','Light');"};
 const h=await savedPosition(react);assert.ok(h.act({kind:'drain',side:'Dark'}));
 const check=h.run("JSON.stringify(legalActions(state,'Light').map(a=>{const b=V3Study.before(a);return {kind:a.kind,required:b?.required,missed:b?.missed}}))");
 const rows=JSON.parse(check);assert.ok(rows.length);assert.ok(rows.every(r=>r.required&&!r.missed));inventory(h);
});

test('strategy courses use real lesson positions, strict metadata and resumable progress',async()=>{
 for(const id of ['luke-build','blaster-plan','fleet-mobility','vader-tarkin']){
  const h=await savedPosition(spec);assert.equal(h.run('V3Courses.start('+JSON.stringify(id)+')'),true,id);inventory(h);
  assert.equal(h.run('V3Courses.progress().index'),0,id);
  const saved=JSON.parse(h.saved());assert.equal(saved.course,id);assert.equal(saved.playFormat,'premiere');
  const reload=await savedPosition(spec,JSON.stringify(saved));assert.equal(reload.run('resumeGameFromUI()'),true,id);assert.equal(reload.snapshot(),h.snapshot(),id);inventory(reload);
  const bad={...saved,course:'not-a-course'};assert.throws(()=>reload.run('parseSavedGame('+JSON.stringify(JSON.stringify(bad))+')'));
  const wrongFormat={...saved,playFormat:undefined};assert.throws(()=>reload.run('parseSavedGame('+JSON.stringify(JSON.stringify(wrongFormat))+')'));
  const wrong={...saved,seed:saved.seed+1};assert.throws(()=>reload.run('parseSavedGame('+JSON.stringify(JSON.stringify(wrong))+')'));
 }
 const h=await savedPosition(spec);assert.equal(h.run("V3Courses.start('luke-build')"),true);
 assert.ok(h.act({kind:'activate',args:[3]}));assert.equal(h.run('V3Courses.progress().index'),1);
 for(let n=0;n<2;n++)assert.ok(h.act({kind:'advance'}));
 assert.ok(h.act({kind:'deploy',where:"action.card?.id==='Light:1593'&&action.args[1]===0"}));
 assert.ok(h.act({kind:'deploy',where:"action.card?.id==='Light:2052'&&action.args[1]===0"}));
 assert.equal(h.run('V3Courses.progress().index===V3Courses.progress().total'),true);
 const reload=await savedPosition(spec,h.saved());assert.equal(reload.run('resumeGameFromUI()'),true);assert.equal(reload.run('V3Courses.progress().index'),3);assert.equal(study(reload),study(h));inventory(reload);
});

test('bounded diagnostics preserve choices, rule state and random sequence',async()=>{
 const h=await savedPosition(spec),before=h.snapshot();
 h.run("globalThis.position=plannedBotPosition(legalActions(state,'Light'),'Light','balanced',{advisor:true});globalThis.choiceA=PremiereBot.choose(position.view,position.actions);for(let n=0;n<90;n++)V3Performance.record('synthetic sample',n);globalThis.choiceB=PremiereBot.choose(position.view,position.actions)");
 assert.equal(h.run('JSON.stringify(choiceA)===JSON.stringify(choiceB)'),true);assert.equal(h.snapshot(),before);
 const sample=JSON.parse(h.run("JSON.stringify(V3Performance.snapshot().metrics.find(m=>m.name==='synthetic sample'))"));
 assert.equal(sample.count,90);assert.equal(sample.meanMs,44.5);assert.equal(sample.maxMs,89);assert.equal(sample.p95RecentMs,86);
 h.run('V3Performance.reset()');assert.equal(h.run('V3Performance.snapshot().metrics.length'),0);assert.equal(h.snapshot(),before);
});

for(const player of ['Light','Dark'])test('seeded legal-command walk preserves 120 instances and deterministic replay for '+player,async()=>{
 const walk={...spec,name:'seeded walk '+player,player,active:player,phase:0,setup:"locations(['Light:2447','Dark:2458']);put('Light',0,'Light:1593');put('Dark',1,'Dark:2355');hand('Light','Light:2052','Light:2838');hand('Dark','Dark:2355','Dark:634');"};
 const h=await savedPosition(walk);let rng=0x5eed1234,executed=0;
 for(let i=0;i<64;i++){
  rng=(Math.imul(rng,1664525)+1013904223)>>>0;
  const offers=JSON.parse(h.run("JSON.stringify(PremiereGame.sides.flatMap(side=>legalActions(state,side)).filter(a=>!V3Battle.blocks()||a.kind==='battleReview').map(a=>({kind:a.kind,side:a.side,args:a.args})))"));
  if(!offers.length)break;
  // Bias toward phase progression to exercise both sides and recycling, but
  // draw the remaining choices with an external PRNG, never the game's RNG.
  const phases=offers.filter(a=>['activate','advance','botStep','botDecision','battleReview'].includes(a.kind));
  const candidates=i%3===0&&phases.length?phases:offers,action=candidates[rng%candidates.length];
  const ok=['botStep','botDecision'].includes(action.kind)?h.run('runBotStep(legalActions(state,botSide()).find(a=>a.kind==='+JSON.stringify(action.kind)+'))'):h.act(action);
  assert.ok(ok,'offered action '+action.kind);executed++;inventory(h);
  if(i%8===7||i===63){
   const reload=await savedPosition(walk,h.saved());assert.equal(reload.run('resumeGameFromUI()'),true,'replay after '+executed);assert.equal(reload.snapshot(),h.snapshot());assert.equal(study(reload),study(h));inventory(reload);
  }
 }
 assert.ok(executed>=32,'walk executes a meaningful sequence: '+executed);
});


test('all previous bot strategy versions retain resumable advice after the storage extraction',async()=>{
 for(const botVersion of [0,1,2,3,4]){
  const old={...spec,name:'old strategy '+botVersion,botVersion};const h=await savedPosition(old);assert.ok(h.act({kind:'advance'}));
  const reload=await savedPosition(old,h.saved());assert.equal(reload.run('resumeGameFromUI()'),true);assert.equal(reload.snapshot(),h.snapshot());assert.equal(study(reload),study(h));inventory(reload);
 }
});

test('changing unknown opponent cards cannot change the remembered recommendation',async()=>{
 const privateSpec={...spec,setup:setup+"hand('Dark','Dark:2355','Dark:634');"},h=await savedPosition(privateSpec);
 const describe="JSON.stringify((({game,...visible})=>visible)(V3Study.before(legalActions(state,'Light').find(a=>a.kind==='advance'))))";
 const before=h.run(describe);
 h.run('const hidden=state.botHand[0];state.botHand[0]=state.botDeck[0];state.botDeck[0]=hidden;v3AdviceCache.clear()');
 assert.equal(h.run(describe),before);inventory(h);
});


test('declining a course replacement preserves even an unsaved active game',async()=>{
 const h=await savedPosition(spec);h.run('activeSaveStored=false;lastSavedValue=null;confirm=()=>false');
 const before=h.snapshot(),saved=h.saved(),summary=study(h);
 assert.equal(h.run("V3Courses.start('luke-build')"),false);assert.equal(h.snapshot(),before);assert.equal(h.saved(),saved);assert.equal(study(h),summary);
});
