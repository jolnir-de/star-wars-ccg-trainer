import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {harness} from './support/original-harness.mjs';

const snapshotPath=process.argv.find(a=>a.startsWith('--snapshot='))?.slice('--snapshot='.length);
if(snapshotPath)test('the unfinished Seed4015 CI snapshot cannot reoffer Ghana for its already canceled drain',()=>{
 const h=harness();h.set('qaGhanaSnapshotText',readFileSync(snapshotPath,'utf8'));
 h.run("globalThis.qaGhanaSnapshot=JSON.parse(qaGhanaSnapshotText,(_k,v)=>v?.__originalSnapshotType==='Map'?new Map(v.entries):v?.__originalSnapshotType==='Set'?new Set(v.values):v);state=qaGhanaSnapshot.state;battleSession=qaGhanaSnapshot.battleSession;setupDecks=qaGhanaSnapshot.setupDecks;globalThis.qaGhanaWindow=PremiereGame.responseWindow(state.game);");
 assert.equal(h.run('qaGhanaWindow.kind'),'drain');
 assert.equal(h.run('qaGhanaWindow.cancelled'),true);
 assert.equal(h.run("origResponses.flatMap(p=>p('Dark',qaGhanaWindow)).filter(o=>o.mode==='cc:orig:ghanaCancel').length"),0);
 assert.equal(h.run("performAction(legalActions(state,'Light').find(a=>a.kind==='passResponse'),false)"),true);
 assert.equal(h.run("legalActions(state,'Dark').filter(a=>a.mode==='cc:orig:ghanaCancel').length"),0);
 assert.equal(h.run("performAction(PremiereGame.offer(state.game,'Dark','hothAction',['cc:orig:ghanaCancel','Dark:21']),false)"),false,'the stale CI Ghana command is rejected through the real action validator');
});

function board(){const h=harness();h.run(`
 state.locations=[card('Light:2479'),card('Light:2468'),card('Light:2441')];state.locationOrder=[0,1,2];state.light=[[card('Light:367')],[],[card('Light:1974')]];state.dark=[[],[card('Dark:1034')],[]];state.locationEffects={};state.tableEffects=[];state.phase=1;state.activeSide='Light';state.game.playerSide='Light';state.botTurn=null;state.drainedSitesThisTurn=[];state.drainedCardsThisTurn=[];seState().objectives={};state.hand=[];state.botHand=[];state.force=pile('Light',5);state.botForce=pile('Dark',5);state.deck=pile('Light',10);state.botDeck=pile('Dark',10);state.used=[];state.botUsed=[];state.lost=[];state.botLost=[];battleSession=null;
 globalThis.qaGhana=state.dark[1][0];globalThis.qaGhanaWindows=[];
 globalThis.qaGhanaOffers=()=>legalActions(state,'Dark').filter(a=>a.mode==='cc:orig:ghanaCancel');
 globalThis.qaGhanaAct=(side,predicate,label)=>{const a=legalActions(state,side).find(predicate);if(!a)throw Error(label+': missing offer; '+JSON.stringify({window:PremiereGame.responseWindow(state.game),loss:state.pendingForceLoss,actions:legalActions(state,side).map(a=>({kind:a.kind,args:a.args,mode:a.mode}))}));if(!performAction(a,false))throw Error(label+': action rejected');return a;};
 globalThis.qaGhanaDrain=slot=>{qaGhanaAct('Light',a=>a.kind==='drain'&&a.args[0]===slot,'Initiate drain '+slot);const w=PremiereGame.responseWindow(state.game);if(w?.kind!=='drain')throw Error('Missing native drain window');qaGhanaWindows.push(w);return w;};
 `);return h;}

test('Ghana paid cancellation stops being legal on that native drain while the response stays open',()=>{
 const h=board();
 h.run("qaGhanaDrain(0);globalThis.qaBefore=state.botLost.length;globalThis.qaPhysicalPayment=state.botForce.at(-1);globalThis.qaFirstGhanaAction=qaGhanaAct('Dark',a=>a.mode==='cc:orig:ghanaCancel','Ghana cancel');");
 assert.equal(h.run('state.pendingForceLoss?.payer'),'Dark');
 h.run("qaGhanaAct('Dark',a=>a.kind==='loseForce'&&a.args[0]==='force','Pay Ghana loss');");
 assert.equal(h.run('state.botLost.length-qaBefore'),1);
 assert.equal(h.run('state.botLost.includes(qaPhysicalPayment)'),true);
 assert.equal(h.run('qaGhanaWindows[0].cancelled'),true);
 assert.equal(h.run('PremiereGame.responseWindow(state.game)===qaGhanaWindows[0]'),true);
 assert.equal(h.run('qaGhanaOffers().length'),0);
 h.run("qaGhanaAct('Light',a=>a.kind==='passResponse','Light passes canceled drain');");
 assert.equal(h.run('qaGhanaOffers().length'),0);
 assert.equal(h.run('performAction(qaFirstGhanaAction,false)'),false,'a stale real response offer cannot pay or cancel the same drain again');
 assert.equal(h.run('state.botLost.length'),1);
 h.run("qaGhanaAct('Dark',a=>a.kind==='passResponse','Dark finishes canceled drain');");
 assert.equal(h.run('PremiereGame.responseWindow(state.game)'),null);
 assert.equal(h.run('state.pendingForceLoss'),null);
 assert.equal(h.run('state.lost.length'),0);
 assert.equal(h.run('state.botLost.length'),1);
});

test('a later independent native drain in the same Control phase offers Ghana again and charges a second loss',()=>{
 const h=board();
 h.run("qaGhanaDrain(0);qaGhanaAct('Dark',a=>a.mode==='cc:orig:ghanaCancel','First Ghana cancel');qaGhanaAct('Dark',a=>a.kind==='loseForce'&&a.args[0]==='force','First Ghana loss');qaGhanaAct('Light',a=>a.kind==='passResponse','First Light pass');qaGhanaAct('Dark',a=>a.kind==='passResponse','First Dark pass');qaGhanaDrain(2);");
 assert.equal(h.run('qaGhanaWindows.length'),2);
 assert.equal(h.run('qaGhanaWindows[0]===qaGhanaWindows[1]'),false);
 assert.equal(h.run('qaGhanaWindows[1].cancelled??false'),false);
 assert.equal(h.run('qaGhanaOffers().length'),1);
 h.run("qaGhanaAct('Dark',a=>a.mode==='cc:orig:ghanaCancel','Second Ghana cancel');qaGhanaAct('Dark',a=>a.kind==='loseForce'&&a.args[0]==='force','Second Ghana loss');qaGhanaAct('Light',a=>a.kind==='passResponse','Second Light pass');qaGhanaAct('Dark',a=>a.kind==='passResponse','Second Dark pass');");
 assert.equal(h.run('state.botLost.length'),2);
 assert.equal(h.run('state.lost.length'),0);
 assert.equal(h.run('qaGhanaWindows.every(w=>w.cancelled)'),true);
 assert.equal(h.run('state.pendingForceLoss'),null);
 assert.equal(h.run('PremiereGame.responseWindow(state.game)'),null);
 assert.equal(h.run("state.game.actions.filter(a=>a.kind==='drain').length"),2);
 assert.equal(h.run("state.game.actions.filter(a=>a.kind==='hothAction'&&a.args[0]==='cc:orig:ghanaCancel').length"),2);
});
