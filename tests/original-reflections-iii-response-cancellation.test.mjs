import {test} from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './support/original-harness.mjs';

function board(setup=''){
 const h=harness();
 h.run("state.locations=[card('Light:1744'),card('Light:1742')];state.light=[[],[]];state.dark=[[],[]];state.locationOrder=[0,1];state.tableEffects=[];state.locationEffects={};battleSession=null;state.activeSide='Light';state.phase=1;state.activated=true;state.game.actions.splice(0);state.game.revision=0;for(const side of PremiereGame.sides){for(const pile of ['hand','force','used','lost'])origOwn(side)[pile].splice(0);}seState().objectives={};"+setup);
 return h;
}
function open(h,side,frame){h.run(`state.game.playerSide=${JSON.stringify(side)};PremiereGame.openResponse(state.game,${frame});globalThis.w=PremiereGame.responseWindow(state.game);`);}
function offers(h,side,key){h.run(`globalThis.offers=legalActions(state,${JSON.stringify(side)}).filter(a=>a.mode?.endsWith(${JSON.stringify(key)}));`);return h.run('offers.length');}
function opponentPass(h,side){assert.equal(h.run(`performAction(legalActions(state,${JSON.stringify(side)}).find(a=>a.kind==='passResponse'),false)`),true);}

test('native Ebb cancellation removes repeat Ebb and Droidekas responses without consuming a second card',()=>{
 const h=board("globalThis.maul=card('Dark:1580');globalThis.first=card('Dark:2521');globalThis.second=card('Dark:2521');maul.originalCombatCards=[first,second];state.dark[0].push(maul);state.light[1].push(card('Light:1983'));state.tableEffects.push({card:card('Dark:686'),target:'Dark'});globalThis.droid=card(catalog.find(c=>c.side==='Dark'&&c.type==='Character'&&c.uniquenessLimit!==1&&corDestroyer(c)).id);origOwn('Dark').deck.push(droid);globalThis.droidekas={card:card('Dark:2803'),target:'Dark',support:[]};state.tableEffects.push(droidekas);");
 open(h,'Dark',"{kind:'drain',side:'Light',site:1}");
 assert.equal(offers(h,'Dark','r3EbbDrain'),2);
 h.run("globalThis.stale=origResponses.flatMap(p=>p('Dark',w)).find(o=>o.card===second&&o.mode.endsWith('r3EbbDrain'));globalThis.staleDroid=origResponses.flatMap(p=>p('Dark',w)).find(o=>o.mode.endsWith('r3DroidekaDrain'));globalThis.oldCommand=offers.find(a=>a.card===second);");
 assert.equal(h.run('!!staleDroid'),true);
 assert.equal(h.run('performAction(offers.find(a=>a.card===first),false)'),true);
 opponentPass(h,'Light');
 assert.equal(h.run('w.cancelled'),true);
 assert.equal(offers(h,'Dark','r3EbbDrain'),0);
 assert.equal(offers(h,'Dark','r3DroidekaDrain'),0);
 assert.equal(h.run("requestAction(oldCommand.kind,'Dark',oldCommand.args,false)"),false);
 assert.equal(h.run("stale.resolve('Dark')"),false);
 assert.equal(h.run("staleDroid.resolve('Dark')"),false);
 assert.equal(h.run('maul.originalCombatCards.length===1&&maul.originalCombatCards[0]===second'),true);
 assert.equal(h.run("origOwn('Dark').lost.filter(c=>c===first).length"),1);
 assert.equal(h.run("droidekas.support.length===0&&origOwn('Dark').deck.includes(droid)"),true);
});

test('native Leia cancellation is offered once per window and keeps the remaining Lost card and allowance',()=>{
 const h=board("state.light[0].push(card('Light:1499'));state.dark[1].push(card('Dark:1580'));origOwn('Light').lost.push(card('Light:75'),card('Light:117'));");
 open(h,'Light',"{kind:'drain',side:'Dark',site:1}");
 assert.equal(offers(h,'Light','r3LeiaDrain'),1);
 h.run("globalThis.stale=origResponses.flatMap(p=>p('Light',w)).find(o=>o.mode.endsWith('r3LeiaDrain'));");
 assert.equal(h.run('performAction(offers[0],false)'),true);
 opponentPass(h,'Dark');
 assert.equal(offers(h,'Light','r3LeiaDrain'),0);
 assert.equal(h.run("stale.resolve('Light')"),false);
 assert.equal(h.run('state.originalR3LeiaDrains.Light'),1);
 assert.equal(h.run("origOwn('Light').lost.length"),1);
});

test('native Sabacc cancellation pays exactly one hand card and rejects a stale second payment',()=>{
 const h=board("globalThis.shield=card('Light:2902');state.tableEffects.push({card:shield,target:'Light'});globalThis.first=card('Light:75');globalThis.second=card('Light:117');origOwn('Light').hand.push(first,second);globalThis.sabacc=card(catalog.find(c=>c.side==='Dark'&&c.type==='Interrupt'&&origTitle(c).includes('sabacc')).id);");
 open(h,'Light',"{kind:'interrupt',side:'Dark',card:sabacc}");
 assert.equal(offers(h,'Light','r3CancelSabacc'),2);
 h.run("globalThis.stale=origResponses.flatMap(p=>p('Light',w)).find(o=>o.args.includes(second.instanceId));globalThis.oldCommand=offers.find(o=>o.args.includes(second.instanceId));");
 assert.equal(h.run('performAction(offers.find(o=>o.args.includes(first.instanceId)),false)'),true);
 opponentPass(h,'Dark');
 assert.equal(offers(h,'Light','r3CancelSabacc'),0);
 assert.equal(h.run("requestAction(oldCommand.kind,'Light',oldCommand.args,false)"),false);
 assert.equal(h.run("stale.resolve('Light')"),false);
 assert.equal(h.run("origOwn('Light').lost.filter(c=>c===first).length"),1);
 assert.equal(h.run("origOwn('Light').hand.length===1&&origOwn('Light').hand[0]===second"),true);
});

for(const fixture of [
 {name:'named Interrupt',side:'Dark',source:'Dark:2680',frame:"{kind:'interrupt',side:'Light',card:card(catalog.find(c=>origTitle(c)==='hyper escape').id)}",mode:'r3NamedCancel'},
 {name:'revealed Combat Card',side:'Light',source:'Light:2363',frame:"{kind:'originalCombatCard',side:'Dark',combatCard:card('Dark:971')}",mode:'r3CancelCombatCard'},
 {name:'duel initiation',side:'Dark',source:'Dark:624',frame:"{kind:'cloudCityDuelBegin',side:'Light',duel:{original:true,participants:{Light:[],Dark:[]}}}",mode:'r3CancelDuel'},
 {name:'battle initiation',side:'Dark',source:'Dark:2584',frame:"{kind:'battle',side:'Light',site:0}",mode:'r3CorridorCancel',setup:"state.dark[0].push(card('Dark:1580'));state.light[0].push(card('Light:1983'),card('Light:1805'));"}
])test('R3 counter cannot be played again against cancelled '+fixture.name,()=>{
 const h=board((fixture.setup??'')+`globalThis.source=card('${fixture.source}');origOwn('${fixture.side}').hand.push(source);for(let i=0;i<3;i++)origOwn('${fixture.side}').force.push(card('${fixture.side==='Light'?'Light:75':'Dark:2097'}'));`);
 open(h,fixture.side,fixture.frame);
 assert.equal(offers(h,fixture.side,fixture.mode),1);
 h.run(`globalThis.stale=ccInterruptOptions('${fixture.side}',w).find(o=>o.mode.endsWith('${fixture.mode}'));globalThis.move=ccInterruptOptions('${fixture.side}',w).find(o=>o.mode.endsWith('r3CorridorMove'));globalThis.originalUnits=state.light[0].slice();`);
 assert.equal(h.run('PremiereGame.cancelResponse(state.game,w)'),true);
 assert.equal(offers(h,fixture.side,fixture.mode),0);
 assert.equal(h.run(`ccInterruptOptions('${fixture.side}',w).some(o=>o.mode.endsWith('r3CorridorMove'))`),false);
 assert.equal(h.run(`origOwn('${fixture.side}').hand.includes(source)`),true);
 if(fixture.mode==='r3CancelCombatCard'){
  h.run('globalThis.done=false;stale.jpResolve(w,()=>done=true);');
  assert.equal(h.run('done&&!w.destinyPenalty'),true);
 }
 if(fixture.mode==='r3CorridorCancel'){
  assert.equal(h.run('!!move'),true);
  h.run('globalThis.done=false;move.jpResolve(w,()=>done=true);');
  assert.equal(h.run('done&&originalUnits.every(c=>state.light[0].includes(c)&&!c.originalR3ArmamentTurn)'),true);
 }
});

test('cancelled duel destiny cannot receive Ebb bonus, including a previously captured resolver',()=>{
 const h=board("origOwn('Dark').hand.push(card('Dark:2521'));globalThis.draw={card:card('Dark:280'),value:4,cancelled:false};");
 open(h,'Dark',"{kind:'destiny',purpose:'cloudCityDuel',side:'Dark',draw}");
 h.run("globalThis.stale=ccInterruptOptions('Dark',w).find(o=>o.mode.endsWith('r3EbbDestiny'));");
 assert.equal(h.run('!!stale'),true);
 h.run('draw.cancelled=true;globalThis.done=false;stale.jpResolve(w,()=>done=true);');
 assert.equal(h.run('done'),true);
 assert.equal(h.run('draw.value'),4);
 assert.equal(h.run("ccInterruptOptions('Dark',w).some(o=>o.mode.endsWith('r3EbbDestiny'))"),false);
 h.run('draw.cancelled=false;w.cancelled=true;stale.jpResolve(w,()=>{});');
 assert.equal(h.run('draw.value'),4);
 assert.equal(h.run("ccInterruptOptions('Dark',w).some(o=>o.mode.endsWith('r3EbbDestiny'))"),false);
});

for(const fixture of [{id:'Light:470',side:'Light',mode:'r3ColoExchange',support:"[card('Light:1371')]"},{id:'Light:1847',side:'Dark',mode:'r3OpeeStack',support:'[]'}])test('cancelled destiny keeps physical '+fixture.mode+' cards intact',()=>{
 const h=board(`globalThis.effect={card:card('${fixture.id}'),target:'Light',support:${fixture.support}};state.tableEffects.push(effect);globalThis.old=card('${fixture.side==='Light'?'Light:75':'Dark:280'}');globalThis.draw={card:old,value:4,cancelled:false};`);
 open(h,'Light',`{kind:'destiny',purpose:'battle',side:'${fixture.side}',draw}`);
 if(fixture.side==='Light')opponentPass(h,'Dark');
 assert.equal(offers(h,'Light',fixture.mode),1);
 h.run(`globalThis.stale=origResponses.flatMap(p=>p('Light',w)).find(o=>o.mode.endsWith('${fixture.mode}'));globalThis.before=effect.support.slice();draw.cancelled=true;`);
 assert.equal(offers(h,'Light',fixture.mode),0);
 assert.equal(h.run("stale.resolve('Light')"),false);
 assert.equal(h.run('effect.support.length===before.length&&effect.support.every((c,i)=>c===before[i])'),true);
 assert.equal(h.run('draw.card===old&&!draw.originalR3Held&&!draw.originalR3ToLost'),true);
 h.run('draw.cancelled=false;w.cancelled=true;');
 assert.equal(offers(h,'Light',fixture.mode),0);
 assert.equal(h.run("stale.resolve('Light')"),false);
});

test('Grabber remains a legal native followup to a just-played cancelled Interrupt',()=>{
 const h=board("globalThis.shield=card('Light:37');globalThis.effect={card:shield,target:'Light',support:[]};state.tableEffects.push(effect);origOwn('Light').force.push(card('Light:75'));globalThis.target=card('Dark:280');");
 open(h,'Light',"{kind:'interrupt',side:'Dark',card:target}");
 assert.equal(h.run('PremiereGame.cancelResponse(state.game,w)'),true);
 assert.equal(offers(h,'Light','r3GrabInterrupt'),1);
 assert.equal(h.run('performAction(offers[0],false)'),true);
 assert.equal(h.run('target.grabbedBy===shield.instanceId&&effect.stackPending===target'),true);
 assert.equal(h.run("origOwn('Light').force.length"),0);
});
