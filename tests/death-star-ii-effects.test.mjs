import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './support/death-star-ii-harness.mjs';
test('DSII effects deploy only in own deploy phase and enforce system/Emperor targets',()=>{
 const h=harness();h.run("state.hand=[card('Light:1484'),card('Light:1667')];state.locations=[card('Light:2447')];state.light=[[]];state.dark=[[]];state.phase=2;state.activeSide='Light'");
 assert.deepEqual(Array.from(h.run("ds2EffectDeployOptions('Light').map(o=>o.card.id)")),['Light:1667']);
 h.run('state.phase=1');assert.equal(h.run("ds2EffectDeployOptions('Light').length"),0);
});
test('Critical Error requires a leader at own war room and preserves hidden top-card choice',()=>{
 const h=harness();h.run("state.hand=[card('Light:587')];state.locations=[{...card('Light:2447'),name:'Yavin 4: War Room',owner:'Light'}];state.light=[[{...card('Light:2052'),characteristics:['leader']}]];state.dark=[[]];state.botDeck=[card('Dark:242')]");
 assert.equal(h.run("ccInterruptOptions('Light').some(o=>o.mode==='cc:jp:ds2:criticalPeek')"),true);
 h.run("state.locations[0].owner='Dark'");assert.equal(h.run("ccInterruptOptions('Light').some(o=>o.mode==='cc:jp:ds2:criticalPeek')"),false);
});
test('Prepared Defenses and Medical Frigate modify own battle draws only',()=>{
 const h=harness();h.run("state.hand=[card('Light:1119')];globalThis.w={kind:'destiny',purpose:'battle',side:'Light',draw:{value:3}};globalThis.o=ccInterruptOptions('Light',w).find(o=>o.mode==='cc:jp:ds2:battleDraw');o.jpResolve(w,()=>{});");
 assert.equal(h.run('w.draw.value'),4);h.run("w.purpose='weapon'");assert.equal(h.run("ccInterruptOptions('Light',w).some(o=>o.mode==='cc:jp:ds2:battleDraw')"),false);
});
test('DSII starting effects stay in Lost and are limited to three unconditional free table effects',()=>{
 const h=harness();h.run("globalThis.s=card('Light:1119');state.lost=[s];state.deck=[card('Light:1667'),card('Light:2364'),card('Light:2653'),card('Light:2898'),card('Light:1207'),card('Light:1156')];globalThis.finished=false;seStartingEffects('Light',s,()=>finished=true)");
 assert.equal(h.run("state.pendingCardView.choices.some(c=>c.card?.id==='Light:1207'||c.card?.id==='Light:1156')"),false);
 for(let i=0;i<3;i++)h.run("{const p=state.pendingCardView;finishCardInformation('Light',...p.choices.find(c=>c.card).args);}");
 assert.equal(h.run('state.tableEffects.length'),3);assert.equal(h.run('finished'),true);assert.equal(h.run('state.lost.includes(s)'),true);
});
test('Strike Planning search has precisely two uses per game',()=>{
 const h=harness();h.run("state.tableEffects=[{card:card('Light:2364'),target:'Light'}];state.deck=[{...card('Light:2052'),name:'General Example',characteristics:['general']},{...card('Light:2052'),name:'General Other',characteristics:['general']}];globalThis.e=state.tableEffects[0].card");
 assert.equal(h.run("ds2Providers.flatMap(p=>p('Light')).filter(o=>o.mode?.includes('strikeSearch')||o.label?.includes('Zweimal')).length"),1);
 h.run('e.ds2StrikeUses=2');assert.equal(h.run("ds2Providers.flatMap(p=>p('Light')).some(o=>o.label?.includes('Zweimal'))"),false);
});
test('DSII effect rules and starting availability remain isolated from Endor',()=>{
 const h=harness();h.run("state.game.playFormat=EndorRules.FORMAT;state.game.cardRulesVersion=37;state.hand=[card('Light:1667')];state.phase=2;state.activeSide='Light'");
 assert.equal(h.run("hothEffectOptions('Light').some(o=>o.card.id==='Light:1667')"),false);assert.equal(h.run("seStartingInterrupt(card('Light:1119'),'Light')"),false);
});
test('DSII protection, real weapon forfeit and Force Lightning resolve through engine functions',()=>{
 const h=harness();
 h.run("state.locations=[card('Light:2447')];state.light=[[card('Light:2052')]];state.dark=[[{...card('Dark:242'),name:'Emperor Palpatine',personas:['Emperor'],ability:7}]];state.tableEffects=[{card:card('Light:2376'),target:'Light'}];globalThis.c=state.light[0][0];globalThis.w={...card('Dark:164'),owner:'Light',side:'Light',instanceId:'test:blaster',name:'Blaster'};c.weapons=[w];battleSession={site:0,participants:{Light:[c],Dark:[state.dark[0][0]]},damage:{debt:{Light:{damage:7,attrition:5,hits:[],immunity:[]},Dark:{damage:0,attrition:0,hits:[],immunity:[]}},result:{lightTotal:0,darkTotal:7},priority:'Light',passes:0},hitUnits:{Light:[],Dark:[]}};");
 assert.equal(h.run("battleDamageOptions('Light').some(o=>o.kind==='ds2WeaponForfeit')"),true);
 assert.equal(h.run("battleDamageAction('Light','ds2WeaponForfeit',[c.instanceId,w.instanceId])"),true);
 assert.equal(h.run("state.used.includes(w)"),true);assert.equal(h.run('battleSession.damage.debt.Light.damage'),4);assert.equal(h.run('battleSession.damage.debt.Light.attrition'),2);
 h.run("c.weapons=[{...w,instanceId:'test:another'}]");assert.equal(h.run("battleDamageOptions('Light').some(o=>o.kind==='ds2WeaponForfeit')"),false);
 h.run("battleSession=null;state.botHand=[card('Dark:969')];globalThis.o=ccInterruptOptions('Dark').find(o=>o.mode==='cc:jp:ds2:lightningDefense'&&o.choice?.includes(c.instanceId));");
 // The target list includes both the opposing character and Emperor himself.
 assert.equal(h.run("ccInterruptOptions('Dark').filter(o=>o.mode==='cc:jp:ds2:lightningDefense').length"),2);
 h.run("globalThis.lightning=ccInterruptOptions('Dark').find(o=>o.mode==='cc:jp:ds2:lightningDefense'&&o.label.includes(c.name));globalThis.before=PremiereWeapons.defense(c,cardAbility(c));lightning.jpResolve(null,()=>{})");
 assert.equal(h.run('PremiereWeapons.defense(c,cardAbility(c))'),Math.max(0,h.run('before')-4));h.run('state.game.timing.turn++');assert.equal(h.run('PremiereWeapons.defense(c,cardAbility(c))'),h.run('before'));
});
test('DSII costs, unconditional Alter immunity and stack privacy remain explicit',()=>{
 const h=harness();h.run("state.locations=[card('Light:2447')];state.light=[[]];state.dark=[[]];state.phase=2;state.activeSide='Light';state.hand=[card('Light:1207'),card('Light:1156')];state.force=[]");
 assert.equal(h.run("ds2EffectDeployOptions('Light').some(o=>o.card.id==='Light:1207')"),false);
 h.run("state.force=[card('Light:2052'),card('Light:2052')]");assert.equal(h.run("ds2EffectDeployOptions('Light').find(o=>o.card.id==='Light:1207').cost"),2);
 assert.equal(h.run("alterTarget(card('Light:2653'),0)"),false);
 h.run("state.tableEffects=[{card:{...card('Light:1207'),support:[card('Dark:242')]},target:'Light'}];globalThis.view=PremiereGame.playerView(state,'Dark')");
 assert.deepEqual(JSON.parse(h.run('JSON.stringify(view.players.Light.tableEffects[0].support)')),[{faceDown:true}]);assert.equal(h.run('state.tableEffects[0].card.support[0].id'),'Dark:242');
});
test('DSII starting Operational As Planned selects each prescribed card and records six-card draw',()=>{
 const h=harness();h.run("state.locations=[{...card('Light:2447'),name:'Endor',type:'Location',subType:'System'}];state.light=[[]];state.dark=[[]];state.botDeck=[card('Dark:1849'),{...card('Dark:242'),name:'Death Star II',type:'Location',subType:'System'},{...card('Dark:242'),name:'Moff Jerjerrod',personas:['Jerjerrod']},card('Dark:482')];globalThis.s=state.botDeck.shift();state.botLost=[s];globalThis.finished=false;seStartingEffects('Dark',s,()=>finished=true)");
 for(let i=0;i<3;i++)h.run("{const p=state.pendingCardView;finishCardInformation('Dark',...p.choices.find(c=>c.card).args);}");
 assert.equal(h.run('state.ds2OperationalStart.Dark'),true);assert.equal(h.run('state.botHand.length'),3);assert.equal(h.run('finished'),true);assert.equal(h.run('state.botLost.includes(s)'),true);
});
test('Anakin queues the physical Luke card during mass losses and serializes without callbacks',()=>{
 const h=harness();h.run("state.locations=[card('Light:2447')];state.light=[[{...card('Light:2052'),name:'Luke Skywalker',personas:['Luke']},card('Light:2052')]];state.dark=[[{...card('Dark:242'),name:'Darth Vader',personas:['Vader']}]];state.hand=[card('Light:108')];globalThis.luke=state.light[0][0];globalThis.other=state.light[0][1];globalThis.prompts=0;withShipWeaponResponse=(frame,done)=>{globalThis.pendingFrame=frame;globalThis.resume=done;prompts++;};loseTableCard('Light',0,luke);loseTableCard('Light',0,other);");
 assert.equal(h.run('prompts'),1);assert.equal(h.run('state.light[0].length'),0);assert.equal(h.run('state.ds2AnakinLossQueue[0].card===luke'),true);assert.equal(h.run('state.lost.includes(other)'),true);assert.equal(h.run('state.lost.includes(luke)'),false);
 const queue=JSON.parse(h.run('JSON.stringify(state.ds2AnakinLossQueue)'));assert.equal(queue.length,1);assert.equal(queue[0].card.name,'Luke Skywalker');assert.equal(Object.values(queue[0]).some(v=>typeof v==='function'),false);
 h.run('pendingFrame.ds2Saved=true;resume(pendingFrame)');assert.equal(h.run('state.ds2AnakinLossQueue.length'),0);assert.equal(h.run('state.light[0][0]===luke'),true);assert.equal(h.run('state.lost.includes(luke)'),false);
 h.run("state.hand=[];loseTableCard('Light',0,luke)");assert.equal(h.run('prompts'),1);assert.equal(h.run('state.lost.includes(luke)'),true);
});
test('Rebel Leadership also grants forfeit to generals deployed later that turn',()=>{
 const h=harness();h.run("state.hand=[card('Light:2039')];state.locations=[card('Light:2447')];state.light=[[]];state.dark=[[]];globalThis.o=ccInterruptOptions('Light').find(o=>o.mode==='cc:jp:ds2:leadershipForfeit');o.jpResolve(null,()=>{});globalThis.c={...card('Light:2052'),characteristics:['general']};state.light[0].push(c);globalThis.withLeadership=cardForfeitValueAt(c,'Light',0);state.game.timing.turn++;globalThis.after=cardForfeitValueAt(c,'Light',0)");
 assert.equal(h.run('withLeadership'),h.run('after')+1);
});
test('Unmodifiable stacking losses bypass all optional reduction providers',()=>{
 const h=harness();h.run("globalThis.paid=null;seBeforeForceLoss('Light',1,{reason:'ds2Unreducible',unmodifiable:true},n=>paid=n)");assert.equal(h.run('paid'),1);assert.equal(h.run("forceLossReductionOptions('Light',{remaining:3,unmodifiable:true},'remaining').length"),0);
});
test('Anakin preserves Luke and his real weapon after recursive open-vehicle loss, but never triggers on return to hand',()=>{
 const h=harness();h.run("state.locations=[card('Light:2447')];globalThis.luke={...card('Light:2052'),name:'Luke Skywalker',personas:['Luke'],weapons:[card('Dark:164')]};globalThis.weapon=luke.weapons[0];globalThis.vehicle={...card('Light:2052'),type:'Vehicle',subType:'Transport',name:'Open Transport',occupants:[{card:luke,role:'passenger'}]};state.light=[[vehicle]];state.dark=[[{...card('Dark:242'),name:'Darth Vader',personas:['Vader']}]];state.hand=[card('Light:108')];globalThis.calls=0;withShipWeaponResponse=(frame,done)=>{globalThis.pendingFrame=frame;globalThis.resume=done;calls++;};loseTableCard('Light',0,vehicle);");
 assert.equal(h.run('calls'),1);assert.equal(h.run('state.ds2AnakinLossQueue[0].card===luke'),true);assert.equal(h.run('state.lost.includes(vehicle)'),true);assert.equal(h.run('state.botLost.includes(weapon)'),true);assert.equal(h.run('state.lost.includes(luke)'),false);
 h.run('pendingFrame.ds2Saved=true;resume(pendingFrame)');assert.equal(h.run('state.light[0].includes(luke)'),true);assert.equal(h.run('luke.weapons[0]===weapon'),true);assert.equal(h.run('state.botLost.includes(weapon)'),false);assert.equal(h.run('state.ds2AnakinLossQueue.length'),0);
 h.run("seReturnCharacter(luke,'Light')");assert.equal(h.run('calls'),1);
});
