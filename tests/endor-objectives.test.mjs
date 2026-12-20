import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './support/endor-harness.mjs';
import {readFileSync} from 'node:fs';
function objective(h,side,id,flipped=false){h.set('oFixture',{side,id,flipped});h.run("seState().objectives[oFixture.side]={card:card(oFixture.id),flipped:oFixture.flipped,outOfPlay:false};");}

test('Endor Objectives use their actual deck cards before either eight-card hand',()=>{
 const h=harness();h.run("globalThis.build=(side,ids)=>{const cs=ids.map(card);while(cs.length<60)cs.push(card(side==='Light'?'Light:2052':'Dark:1264'));return {cards:cs,startingIndices:[0]};};globalThis.decks={light:build('Light',['Light:5838','Light:843','Light:867']),dark:build('Dark',['Dark:6281','Dark:842','Dark:853','Dark:865'])};start(5,false,false,decks,37,4,'Light','balanced',EndorRules.FORMAT);performAction(legalActions(null,'Dark')[0]);performAction(legalActions(null,'Light')[0]);finishSetup();");
 assert.equal(h.run('state.locations.filter(Boolean).length'),4);
 assert.equal(h.run("seOwn('Light').hand.length"),8);assert.equal(h.run("seOwn('Dark').hand.length"),8);
 assert.equal(h.run("seOwn('Dark').deck.some(c=>c.id==='Dark:853')"),false);
});

test('Strike Team flips only in the matching move phase with two Rebel scouts at each controlled exterior site, and reverses only in opponent move',()=>{
 const h=harness();assert.equal(h.run('typeof endorObjective'),'function');objective(h,'Light','Light:5838');
 h.run("endorSites(['Light:852','Light:863','Light:867']);state.activeSide='Light';state.phase=2;for(let i=0;i<3;i++)state.light[i]=[card('Light:848'),card('Light:848')];endorContinuousProviders.forEach(p=>p());");
 assert.equal(h.run("endorObjective('Light').flipped"),false);
 h.run('state.phase=4;endorContinuousProviders.forEach(p=>p());');assert.equal(h.run("endorObjective('Light').flipped"),true);
 h.run("for(let i=0;i<3;i++){state.light[i]=[];state.dark[i]=[card('Dark:242')];}endorContinuousProviders.forEach(p=>p());");assert.equal(h.run("endorObjective('Light').flipped"),true);
 h.run("state.activeSide='Dark';endorContinuousProviders.forEach(p=>p());");assert.equal(h.run("endorObjective('Light').flipped"),false);
});

test('Imperial Outpost needs both actual Effects, caps opposing battle draws and leaves play after any Endor location is blown away',()=>{
 const h=harness();assert.equal(h.run('typeof endorObjective'),'function');objective(h,'Dark','Dark:6281');
 h.run("endorSites(['Dark:842','Dark:853']);state.locationEffects[0]=[{card:card('Dark:885'),site:0,target:'Dark'},{card:card('Dark:1830'),site:0,target:'Dark'}];endorContinuousProviders.forEach(p=>p());");assert.equal(h.run("endorObjective('Dark').flipped"),true);
 h.run("state.light[1]=[card('Light:1593')];state.dark[1]=[card('Dark:242')];battleSession={site:1,initiator:'Light',extraDraws:{Light:1,Dark:0},participants:{Light:state.light[1].slice(),Dark:state.dark[1].slice()}};");
 assert.equal(h.run("battleDestinyDrawCount('Light',1,4,'Light')"),1);
 assert.equal(h.run("battleImmunity('Dark',card('Dark:2497'),1,[])"),3);
 h.run('state.locationEffects[0].pop();endorContinuousProviders.forEach(p=>p());');assert.equal(h.run("endorObjective('Dark').flipped"),false);
 assert.equal(h.run("battleDestinyDrawCount('Light',1,4,'Light')"),2);
 h.run('state.locations[1].blownAway=true;endorContinuousProviders.forEach(p=>p());');assert.equal(h.run("endorObjective('Dark').outOfPlay"),true);
});

test('The front-side Strike Team cap limits actual drain loss to one, and its back grants appropriate attrition immunity',()=>{
 const h=harness();assert.equal(h.run('typeof endorObjective'),'function');objective(h,'Light','Light:5838');
 h.run("endorSites(['Light:852']);state.light[0]=[card('Light:848')];state.game.playerSide='Dark';beginForceLoss('Dark',5,{reason:'drain',locationIndex:0});");
 assert.equal(h.run('state.pendingForceLoss.remaining'),1);
 h.run("state.pendingForceLoss=null;endorObjective('Light').flipped=true;");
 assert.equal(h.run("battleImmunity('Light',state.light[0][0],0,[])"),4);
});

test('Endor Objective deck validation rejects missing mandatory real setup cards',()=>{
 const h=harness(),p=JSON.parse(readFileSync(new URL('../v3/data/special-edition-decks.json',import.meta.url),'utf8')),definitions=Object.values(p.formats)[0];
 const light=structuredClone(definitions.Light[0]),dark=structuredClone(definitions.Dark[0]);delete light.botPlan;delete dark.botPlan;
 light.cards=[{id:'Light:5838',count:1},{id:'Light:843',count:1},{id:'Light:2052',count:58}];light.startingLocations=[];light.theme.cover='Light:5838';
 h.set('badDefinitions',{Light:[light],Dark:[dark]});
 assert.throws(()=>h.run("PremiereData.readThemedDecks({schema:1,decks:badDefinitions},catalog,{format:EndorRules.FORMAT,cardRulesVersion:37})"),/Objective-Aufbaukarte fehlt/);
});

test('Protected Endor drains retain own modifiers and ignore hostile Projection or Come Here You Big Coward cancellation',()=>{
 const h=harness();objective(h,'Dark','Dark:6281',true);h.run("endorSites(['Dark:861']);state.dark[0]=[card('Dark:242')];state.locationEffects[0]=[{card:card('Light:1956'),target:'Dark',site:0}];globalThis.protectedDrain=V3DrainTrace.snapshot(forceDrainEffects('Dark',0),0).total;endorObjective('Dark').flipped=false;globalThis.unprotectedDrain=V3DrainTrace.snapshot(forceDrainEffects('Dark',0),0).total;");
 assert.equal(h.run('protectedDrain-unprotectedDrain'),1);
 objective(h,'Light','Light:5838',true);h.run("endorSites(['Light:854']);state.light[0]=[card('Light:848')];state.tableEffects=[{card:card('Dark:6178'),target:'Dark'}];state.game.playerSide='Dark';resolveForceDrain('Light',0,0);");
 assert.equal(h.run('state.pendingForceLoss?.remaining'),2);
});

test('Canceled scout game text does not remove printed traits from Objective control and protection conditions',()=>{
 const h=harness();objective(h,'Light','Light:5838');h.run("endorSites(['Light:852','Light:863','Light:867']);state.activeSide='Light';state.phase=4;for(let i=0;i<3;i++){state.light[i]=[card('Light:848'),card('Light:848')];for(const c of state.light[i])c.gameTextCancelled=true;}endorContinuousProviders.forEach(p=>p());");
 assert.equal(h.run("endorObjective('Light').flipped"),true);assert.ok(h.run("endorProtectedDrain('Light',0)"));
});

test('A protected Force drain prevents initiation of direct cancel actions while leaving normal response priority available',()=>{
 const h=harness();objective(h,'Light','Light:5838');h.run("endorSites(['Light:852']);state.light[0]=[card('Light:848')];state.activeSide='Light';state.phase=1;state.botHand=[card('Dark:1957')];PremiereGame.openResponse(state.game,{kind:'drain',side:'Light',site:0});");
 assert.equal(h.run("legalActions(state,'Dark').some(a=>a.mode==='cc:payOrCancel')"),true);
 h.run("endorObjective('Light').flipped=true;");
 assert.equal(h.run("legalActions(state,'Dark').some(a=>a.mode==='cc:payOrCancel')"),false);
 assert.equal(h.run("legalActions(state,'Dark').some(a=>a.kind==='passResponse')"),true);
});

test('Front-side search and back-side retrieval have independent once-per-phase usage and retrieve into Used, not hand',()=>{
 const h=harness();objective(h,'Light','Light:5838');h.run("endorSites(['Light:852']);state.activeSide='Light';state.phase=2;state.deck=[card('Light:854')];endorProviders.flatMap(p=>p('Light')).find(o=>o.card.id==='Light:5838').resolve('Light');performAction(legalActions(state,'Light').find(a=>a.kind==='finishCardInformation'));endorObjective('Light').flipped=true;state.phase=5;globalThis.scout=card('Light:848');state.lost=[scout];");
 assert.equal(h.run("endorProviders.flatMap(p=>p('Light')).some(o=>o.mode==='cc:se:endorObjectiveRetrieve')"),true);
 h.run("endorProviders.flatMap(p=>p('Light')).find(o=>o.mode==='cc:se:endorObjectiveRetrieve').resolve('Light');performAction(legalActions(state,'Light').find(a=>a.kind==='finishCardInformation'));");
 assert.equal(h.run('state.used.includes(scout)'),true);assert.equal(h.run('state.hand.includes(scout)'),false);
});
