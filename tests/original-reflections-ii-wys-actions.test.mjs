import {test} from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './support/original-harness.mjs';
const h=harness();
function board(){h.run(`(()=>{
 state.locations=[card('Light:2473'),card('Light:2474')];state.locationOrder=[0,1];state.light=[[],[]];state.dark=[[],[]];state.locationEffects={};state.tableEffects=[];state.activeSide='Light';state.game.playerSide='Light';state.phase=2;state.botTurn=null;state.activated=true;state.pendingCardView=null;state.pendingForceLoss=null;state.pendingReserveSearch=null;state.game.responses=[];state.game.timing.pending=null;state.gameWinner=null;battleSession=null;
 for(const side of PremiereGame.sides){const own=origOwn(side);own.hand.splice(0);own.used.splice(0);own.lost.splice(0);own.deck.splice(0);own.force.splice(0);own.force.push(...Array.from({length:12},()=>card(side==='Light'?'Light:26':'Dark:220')));own.deck.push(...Array.from({length:6},()=>card(side==='Light'?'Light:26':'Dark:220')));}
 state.se={objectives:{Light:{card:card('Light:6004'),flipped:true}},turnEffects:[],history:[]};state.originalR2CompletedRuns={Light:{kessel:2}};delete state.originalR2LostSearch;delete state.originalR2LostInterrupts;
 const character=persona=>card(catalog.find(c=>c.side==='Light'&&c.type==='Character'&&ccPersona(c,persona)&&c.set==='1').id);
 state.light[0].push(character('Luke'),character('Han'),character('Leia'));state.light[1].push(character('Obi-Wan'));state.dark[0].push(card('Dark:292'));
 globalThis.wysPool=[...new Set(['Light:523','Light:2868','Light:2309','Light:1754','Light:1184','Light:2515','Light:2867',...['shufflePile','limitedResources','gravelStorm','pileInterrupt','groupRelocation','namedCancellation','cancelTableEffect','searchLightsaber','helpObi','damageRelief'].map(event=>catalog.find(c=>c.side==='Light'&&c.type==='Interrupt'&&PremiereCardRules.entry(c).effects.some(r=>r.event===event))?.id).filter(Boolean)])];
 state.lost=wysPool.map(card);
 globalThis.wysSignature=actions=>actions.filter(a=>a.originalLostInterrupt).map(a=>JSON.stringify({kind:a.kind,args:a.args,uid:a.card?.instanceId,cost:a.cost,mode:a.mode,responseKind:a.responseKind})).sort();
 globalThis.wysReference=()=>{const fast=baseLegalActions;baseLegalActions=r2InterruptDispatchBase.actions;try{return wysSignature(legalActions(state,'Light'));}finally{baseLegalActions=fast;}};
 })()`);}
test('WYS Interrupt fastpath matches full-tree offers in every phase with real separate hand sizes and both active sides',()=>{
 board();const results=JSON.parse(h.run(`JSON.stringify((()=>{const results=[];for(const phase of [0,1,2,3,4,5])for(const active of ['Light','Dark'])for(const handSize of [0,2]){state.phase=phase;state.activeSide=active;state.hand=Array.from({length:handSize},()=>card('Light:75'));const before=JSON.stringify({hand:state.hand,lost:state.lost}),expected=wysReference(),actual=wysSignature(legalActions(state,'Light'));results.push({phase,active,handSize,expected,actual,unchanged:before===JSON.stringify({hand:state.hand,lost:state.lost})});}return results;})())`,240000));
 for(const r of results){assert.deepEqual(r.actual,r.expected,JSON.stringify({phase:r.phase,active:r.active,handSize:r.handSize}));assert.equal(r.unchanged,true);}
 assert.ok(results.some(r=>r.actual.length>0));
 const stewUid=h.run("state.lost.find(c=>c.id==='Light:2867').instanceId"),stew=r=>r.actual.map(JSON.parse).some(a=>a.uid===stewUid);
 assert.equal(stew(results.find(r=>r.phase===2&&r.active==='Dark'&&r.handSize===0)),false);
 assert.equal(stew(results.find(r=>r.phase===2&&r.active==='Dark'&&r.handSize===2)),true);
});
test('WYS preserves full-tree counter/drain/destiny response offers and payment/Objective postfilters',()=>{
 board();const results=JSON.parse(h.run(`JSON.stringify((()=>{const results=[];for(const kind of ['interrupt','drain','destiny'])for(const paid of [true,false]){state.force=paid?Array.from({length:12},()=>card('Light:26')):[];state.phase=1;state.activeSide='Dark';const frame={kind,side:'Dark',priority:'Light',passes:0,site:0,card:card('Dark:2216'),interrupt:'sense',counterMode:'direct',amount:2,purpose:'battle',draw:{card:card('Dark:220'),value:2,cancelled:false}};state.game.responses=[frame];const expected=wysReference(),actual=wysSignature(legalActions(state,'Light'));results.push({kind,paid,expected,actual});}state.game.responses=[];return results;})())`,180000));
 for(const r of results)assert.deepEqual(r.actual,r.expected,JSON.stringify({kind:r.kind,paid:r.paid}));
 assert.ok(results.find(r=>r.kind==='interrupt'&&r.paid).actual.length>0);
});
test('WYS weapon/damage windows match playable full-tree Interrupts and do not spend a Lost card as ordinary Force loss',()=>{
 board();const results=JSON.parse(h.run(`JSON.stringify((()=>{const results=[];state.phase=3;state.activeSide='Light';for(const segment of ['weapons','damage','power','initiation']){battleSession={site:0,initiator:'Light',segmented:true,segment,weaponTurn:segment==='weapons'?'Light':null,lightCard:null,darkCard:null,lightLoss:[],darkLoss:[],usedWeapons:[],weaponHits:{Light:[],Dark:[]},hitUnits:{Light:[],Dark:[]},participants:{Light:state.light[0],Dark:state.dark[0]},damage:{priority:'Light',passes:0,result:{lightTotal:0,darkTotal:10},debt:{Light:{damage:3,attrition:2,hits:[],charged:[],immunity:[]},Dark:{damage:0,attrition:0,hits:[],charged:[],immunity:[]}}}};const expected=wysReference(),offers=legalActions(state,'Light'),actual=wysSignature(offers);results.push({segment,expected,actual,illegal:offers.some(a=>a.originalLostInterrupt&&['battleForceLoss','battleHandForfeit'].includes(a.originalR2Action?.kind))});}return results;})())`,180000));
 for(const r of results){assert.deepEqual(r.actual,r.expected,r.segment);assert.equal(r.illegal,false);}
 assert.ok(results.find(r=>r.segment==='weapons').actual.length>0);
});
test('Twelve Lost Interrupts require one normal phase tree and preserve source identity during requested revalidation',()=>{
 board();h.run(`state.phase=2;state.lost=Array.from({length:12},()=>card('Light:523'));globalThis.treeCount=0;globalThis.fastCount=0;globalThis.savedTree=r2InterruptDispatchBase.actions;globalThis.savedFast=r2InterruptBaseActions;r2InterruptDispatchBase.actions=function(...args){treeCount++;return savedTree(...args);};r2InterruptBaseActions=function(...args){fastCount++;return savedFast(...args);};try{globalThis.offers=legalActions(state,'Light');globalThis.counts={treeCount,fastCount};globalThis.option=offers.find(a=>a.originalLostInterrupt&&a.originalR2Action.mode?.endsWith('tunnel'));globalThis.validated=legalActions(state,'Light',{kind:option.kind,args:option.args}).find(a=>a.kind===option.kind&&a.args.length===option.args.length&&a.args.every((v,i)=>v===option.args[i]));treeCount=0;fastCount=0;state.game.cardRulesVersion=39;state.game.playFormat=PremiereData.ENHANCED_FORMAT;globalThis.oldOffers=legalActions(state,'Light');globalThis.oldCounts={treeCount,fastCount};}finally{state.game.cardRulesVersion=40;state.game.playFormat=PremiereData.ORIGINAL_FORMAT;r2InterruptDispatchBase.actions=savedTree;r2InterruptBaseActions=savedFast;}`);
 assert.equal(h.run('counts.treeCount'),1);assert.equal(h.run('counts.fastCount'),12);assert.equal(h.run('!!validated&&validated.card===option.card'),true);assert.equal(h.run('state.hand.length'),0);assert.equal(h.run('state.lost.length'),12);
 assert.equal(h.run('oldCounts.treeCount'),1);assert.equal(h.run('oldCounts.fastCount'),0);assert.equal(h.run('oldOffers.some(a=>a.originalLostInterrupt)'),false);
});
