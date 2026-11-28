import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './support/v3-drain-harness.mjs';
import {harness as stable} from './support/jabbas-palace-harness.mjs';
import {checkSavedSteps,savedPosition} from './support/v3-save-harness.mjs';
import trace from '../v3/engine/combat-explanation.js';
const rootPosition=`state.phase=3;state.locations[0]=card('Light:2447');state.light[0]=[card('Light:1803')];state.dark[0]=[card('Dark:634')];`;
const read=(h,code)=>JSON.parse(h.run('JSON.stringify('+code+')'));
function gaps(snapshot){const found=[];function visit(row,path=[]){if(row.kind==='gap'&&Math.abs(row.value)>1e-8)found.push({path,value:row.value});for(const child of row.rows??[])visit(child,path.concat(row.label));}snapshot.rows.forEach(row=>visit(row));return found;}
function equation(row){if(row.rows){assert.ok(Math.abs(trace.sum(row.rows)-(Number.isFinite(row.value)?row.value:trace.sum(row.rows)))<1e-8,row.label);for(const child of row.rows)if(!child.canceled)equation(child);}}
function check(h,site=0,initiator){const before=h.run('JSON.stringify(state)'),plain=read(h,`battleTotals(${site},${JSON.stringify(initiator)})`),snapshot=read(h,`explainCombatTotals(${site},${JSON.stringify(initiator)})`);assert.deepEqual(snapshot.totals,plain);assert.deepEqual(gaps(snapshot),[]);snapshot.rows.forEach(equation);assert.equal(h.run('JSON.stringify(state)'),before,'explaining is read-only');return snapshot;}
test('collection is opt-in, restores its context after errors and preserves unknown values',()=>{
 assert.equal(trace.term('x',4,null,'x'),4);assert.throws(()=>trace.capture(()=>trace.group('x','nested',null,()=>{throw Error('expected');})),/expected/);assert.equal(trace.active(),false);
 const result=trace.capture(()=>trace.group('x','unknown',null,()=>trace.term('x',null,null,'unknown')));assert.equal(result.totals,null);assert.equal(result.rows[0].value,null);
});
test('all 367 units across representative sites and a system retain V2 numbers and exact source equations',{timeout:180000},()=>{
 const a=stable(),b=harness([],true);for(const h of [a,b])h.run(`state.game.cardRulesVersion=35;globalThis.qaCases=[];const qaLocations=[/tatooine: docking bay 94/i,/hoth: echo command center/i,/dagobah: jungle/i,/cloud city: carbonite chamber/i,/audience chamber/i,/yavin 4: jungle/i].map(re=>catalog.find(c=>c.type==='Location'&&re.test(c.name)));qaLocations.push(catalog.find(c=>c.type==='Location'&&c.subType==='System'));globalThis.qaProblems=[];for(const location of qaLocations.filter(Boolean))for(const source of catalog.filter(c=>['Character','Vehicle','Starship'].includes(c.type))){const unit=card(source.id),side=unit.side,board=side==='Light'?state.light:state.dark;state.locations[0]=card(location.id);state.light[0]=[];state.dark[0]=[];board[0]=[unit];if(['Starship','Vehicle'].includes(unit.type)){const pilot=catalog.find(c=>c.side===side&&c.type==='Character'&&c.pilot&&!c.uniquenessLimit);if(pilot)unit.occupants=[{card:card(pilot.id),role:unit.type==='Vehicle'?'driver':'pilot'}];}qaCases.push({unit:unit.id,location:location.id,totals:battleTotals(0)});${h===b?`const snapshot=explainCombatTotals(0);const visit=row=>{if(row.kind==='gap')qaProblems.push({unit:unit.id,site:location.id,value:row.value});for(const child of row.rows??[])visit(child)};snapshot.rows.forEach(visit);`:''}}`);
 assert.deepEqual(read(b,'qaCases'),read(a,'qaCases'));assert.deepEqual(read(b,'qaProblems'),[]);assert.ok(read(b,'qaCases.length')>=2500);
});
const cases=[
 ['EG-6 and another droid',`state.dark[0]=[card('Dark:816'),card('Dark:594')];`,['Dark:816']],
 ['Hoth Rebel aura',`state.locations[0]=catalog.find(c=>c.type==='Location'&&/hoth: echo command center/i.test(c.name));state.light[0]=[card('Light:1018'),card('Light:2052')];`,['Light:1018']],
 ['equipment at a site',`state.light[0][0].attachments=[card('Light:2157')];state.light[0][0].weapons=[card('Light:2714')];`,['Light:2714']],
 ['a lightsaber at the Cloud City site',`state.locations[0]=card('Light:453');state.light[0][0].weapons=[card('Light:1813')];`,['Light:453']],
 ['pilot text and pilot ability at a system',`state.locations[0]=catalog.find(c=>c.type==='Location'&&c.subType==='System');const ship=catalog.find(c=>c.side==='Light'&&c.type==='Starship'&&c.name==='X-wing');state.light[0]=[card(ship.id)];state.light[0][0].occupants=[{card:card('Light:1803'),role:'pilot'}];`,['Light:1803']],
 ['Beedo in the Audience Chamber',`state.locations[0]=card('Light:1354');state.dark[0]=[card('Dark:214')];`,['Dark:214']],
 ['ambassador on another site',`state.locations[1]=card('Light:1354');state.light[1]=[card('Light:2156')];state.light[0]=[card('Light:2844')];`,['Light:2156']],
 ['completed Jedi Test ability',`const pupil=card('Light:1495'),test=card('Light:2272');test.dagobahJediTest=4;pupil.attachments=[test];state.light[0]=[pupil];`,['Light:2272']],
 ['sleeping unit',`state.light[0][0].asleep=true;`,['Light:1803']],
 ['unknown ability remains unknown',`state.light[0][0].ability=null;`,[]],
 ['meditation overwrites earlier bonuses',`state.light[0][0].dagobahMeditationUntil=state.game.timing.turn;`,['Light:1803']],
 ['per-card doubling and after-double charge',`battleSession={site:0,initiator:'Light',participants:{Light:state.light[0],Dark:state.dark[0]},segmented:true,doubledPowerCards:new Set(state.light[0]),chargedTroopers:new Map([[state.light[0][0],{amount:3,afterDouble:true,source:V3DrainTrace.ref(card('Dark:2633'))}]])};`,['Dark:2633']],
];
for(const [name,arrange,ids]of cases)test('exact public sources and stable numbers: '+name,()=>{
 const a=stable(),b=harness([],true);for(const h of [a,b])h.run(`state.game.cardRulesVersion=35;`+rootPosition+arrange.replaceAll('V3DrainTrace.ref(card(\'Dark:2633\'))',h===a?'null':"V3DrainTrace.ref(card('Dark:2633'))"));
 assert.deepEqual(read(b,'battleTotals(0)'),read(a,'battleTotals(0)'));const explanation=check(b);const text=JSON.stringify(explanation);for(const id of ids)assert.ok(text.includes(id),id+' is explained');
});
test('answer-time changes update the calculation without exposing the opponent hand',()=>{
 const h=harness([],true);h.run(rootPosition+`const secret=card('Dark:2355');secret.name='QA SECRET HAND';state.botHand=[secret];`);const first=check(h);h.run(`state.light[0][0].attachments=[card('Dark:692')];`);const second=check(h);assert.equal(JSON.stringify(first).includes('QA SECRET HAND'),false);assert.equal(JSON.stringify(second).includes('QA SECRET HAND'),false);
});
test('excluded and carried units are described without adding their power twice',()=>{
 const h=harness([],true);h.run(rootPosition+`const carrier=card('Light:2161'),passenger=card('Light:2052');carrier.occupants=[{card:passenger,role:'passenger'}];state.light[0].push(carrier);state.light[0][0].excludedFromBattle=true;battleSession={site:0,initiator:'Light',segmented:true,participants:{Light:state.light[0],Dark:state.dark[0]}};`);
 const snapshot=check(h);assert.ok(snapshot.excluded.some(e=>e.card.id==='Light:2052'&&/Besatzung/.test(e.reason)));assert.ok(snapshot.excluded.some(e=>e.card.id==='Light:1803'));
});

test('equipment and global-effect combinations retain exact arithmetic and card sources',{timeout:180000},()=>{
 const a=stable(),b=harness([],true);for(const h of [a,b])h.run(`state.game.cardRulesVersion=35;globalThis.qaCombinations=[];globalThis.qaGaps=[];const base=catalog.find(c=>c.id==='Light:1803'),items=catalog.filter(c=>['Weapon','Device','Effect'].includes(c.type));for(const item of items)for(const scope of ['attached','global']){const host=card(base.id),source=card(item.id);state.locations[0]=card('Light:2447');state.light[0]=[host];state.dark[0]=[];state.locationEffects[0]=[];state.tableEffects=[];if(scope==='attached'){if(item.type==='Weapon')host.weapons=[source];else host.attachments=[source];}else state.tableEffects=[{card:source,target:item.side,host}];qaCombinations.push({id:item.id,scope,totals:battleTotals(0)});${h===b?`const visit=row=>{if(row.kind==='gap')qaGaps.push({item:item.id,scope,value:row.value});for(const child of row.rows??[])visit(child)};explainCombatTotals(0).rows.forEach(visit);`:''}}`);
 assert.deepEqual(read(b,'qaCombinations'),read(a,'qaCombinations'));assert.deepEqual(read(b,'qaGaps'),[]);assert.ok(read(b,'qaCombinations.length')>500);
});
test('a barred card is counted on the site but correctly excluded from the prospective battle',()=>{
 const h=harness([],true);h.run(rootPosition+`state.light[0][0].noBattleTurn=state.game.timing.turn;state.light[0].push(card('Light:2052'));state.activeSide='Light';`);
 const preview=read(h,"battleOpeningPreview('Light',0)"),explanation=read(h,"explainCombatTotals(0,'Light')");assert.ok(preview);assert.deepEqual(explanation.totals,{lightPower:preview.sides.Light.power,darkPower:preview.sides.Dark.power,lightAbility:preview.sides.Light.ability,darkAbility:preview.sides.Dark.ability});assert.ok(explanation.excluded.some(e=>e.card.id==='Light:1803'));
});
test('Kiffex attributes Vul’s doubled printed ability to the location before training bonuses',()=>{
 const h=harness([],true);h.run(`state.locations[0]=card('Light:1435');state.locations[1]=card('Light:2447');state.light[0]=[card('Light:2838'),card('Light:2907')];state.dark[0]=[];state.light[1]=[card('Light:2730')];state.dark[1]=[];`);const snapshot=check(h,1);assert.equal(snapshot.totals.lightAbility,4);assert.ok(JSON.stringify(snapshot).includes('Kiffex verdoppelt gedruckte Ability'));
});
for(const side of ['Light','Dark'])test('power-resolution snapshots survive every saved action and import for '+side,async()=>{
 await checkSavedSteps({name:'power snapshot '+side,active:side,player:side,phase:3,setup:`locations(['Light:2447']);put('Light',0,'Light:1593');put('Dark',0,'Dark:634');`,steps:[
 {kind:'battle',side}, {kind:'destiny',side}, {kind:'destiny',side:side==='Light'?'Dark':'Light',expect:"!!battleSession.v3PowerExplanation&&battleSession.segment==='damage'&&battleSession.v3PowerExplanation.totals.lightPower===3&&battleSession.v3PowerExplanation.totals.darkPower===6"}
 ]});
});
