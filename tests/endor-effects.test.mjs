import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {harness as endorHarness} from './support/endor-harness.mjs';
function harness(){const h=endorHarness();for(const [name,binding] of [['support','enSupportBase'],['reactions','enReactionBase']])if(h.run("typeof "+binding+"==='undefined'"))h.run(readFileSync(new URL('../v3/engine/endor-effect-'+name+'.js',import.meta.url),'utf8'));return h;}
test('Endor Effects deploy only in own deploy phase and preserve concrete host restrictions',()=>{
 const h=harness();h.run("state.hand=[card('Light:573'),card('Light:211')];state.phase=2;state.activeSide='Light';state.locations=[card('Light:2447')];state.light=[[]];state.dark=[[]]");
 assert.equal(h.run("enEffectDeployOptions('Light').map(o=>o.card.id).join(',')"),'Light:211');
 h.run('state.phase=1');assert.equal(h.run("enEffectDeployOptions('Light').length"),0);
});
test('Battle Plan makes battles free and requires a battleground site AND system for free drains',()=>{
 const h=harness();h.run("state.locations=[card('Light:2447')];state.light=[[card('Light:2052')]];state.dark=[[]];state.tableEffects=[{card:card('Light:211'),target:'Light'}];state.force=Array.from({length:6},()=>card('Light:2052'));state.activeSide='Light';state.phase=1;globalThis.plan=drainPlan('Light',0)");
 assert.equal(h.run('battleInitiationCost(0)'),0);assert.equal(h.run('plan.cost'),3);
 h.run("state.force=[]");assert.equal(h.run("drainPlan('Light',0)"),null);
});
test('Training forfeit requires both a non-unique soldier and a non-unique blaster',()=>{
 const h=harness();h.run("state.locations=[card('Light:2447')];state.light=[[]];state.dark=[[]];globalThis.c=card('Light:2052');globalThis.before=cardForfeitValueAt(c,'Light',0);state.tableEffects=[{card:card('Light:507'),target:'Light'}]");
 assert.equal(h.run("cardForfeitValueAt(c,'Light',0)"),h.run('before'));
 h.run("c.weapons=[{name:'Blaster',type:'Weapon',side:'Light',owner:'Light',uniquenessLimit:null}]");
 assert.equal(h.run("cardForfeitValueAt(c,'Light',0)"),h.run('before')+2);
 h.run('c.weapons[0].uniquenessLimit=1');assert.equal(h.run("cardForfeitValueAt(c,'Light',0)"),h.run('before'));
});
test('Training bonus applies once to total weapon destiny, independently of draw count',()=>{
 const h=harness();h.run("globalThis.c=card('Light:2052');c.weapons=[{name:'Blaster',type:'Weapon',side:'Light',owner:'Light'}];state.tableEffects=[{card:card('Light:507'),target:'Light'}];globalThis.shot={host:c,weapon:c.weapons[0],from:0,target:card('Dark:242')};globalThis.rows=seWeaponTotalRows('Light',shot)");
 assert.equal(h.run("rows.filter(r=>r.source?.id==='Light:507').reduce((n,r)=>n+r.value,0)"),1);
});
test('Dead Ewok zero forfeit expires and Eee Chu Wawa text cancellation does not erase printed ability',()=>{
 const h=harness();h.run("state.locations=[card('Light:2447')];state.light=[[card('Light:902')]];state.dark=[[]];globalThis.c=state.light[0][0];globalThis.ability=cardAbility(c);enSetCondition(c,card('Dark:647'),'forfeitZero');enSetCondition(c,card('Dark:813'),'textOff')");
 assert.equal(h.run("cardForfeitValueAt(c,'Light',0)"),0);assert.equal(h.run('PremiereUnits.textSuppressed(c)'),true);assert.equal(h.run('cardAbility(c)'),h.run('ability'));
 h.run('state.game.timing.turn++');assert.equal(h.run('PremiereUnits.textSuppressed(c)'),false);
});
test('Lost In The Wilderness requires an exterior site without opposing ships or vehicles',()=>{
 const h=harness();h.run("state.hand=[card('Light:1584')];state.locations=[card('Light:2447')];state.light=[[]];state.dark=[[card('Dark:242')]];globalThis.w={kind:'drain',side:'Dark',site:0};");
 assert.equal(h.run("ccInterruptOptions('Light',w).some(o=>o.mode==='cc:jp:en:wilderness')"),true);
 h.run("state.dark[0].push(card('Dark:2495'))");assert.equal(h.run("ccInterruptOptions('Light',w).some(o=>o.mode==='cc:jp:en:wilderness')"),false);
});
test('Relentless Tracking requires a same or adjacent scout and excludes droids',()=>{
 const h=harness();h.run("state.botHand=[card('Dark:2081')];state.activeSide='Dark';state.phase=2;state.locations=[card('Light:2447')];state.light=[[card('Light:2052')]];state.dark=[[]]");
 assert.equal(h.run("enEffectDeployOptions('Dark').length"),0);
 h.run("state.dark[0].push(card('Dark:242'))");assert.equal(h.run("enEffectDeployOptions('Dark').length"),1);
});
test('Endor implementation registry names actual implemented Effect cards',()=>{
 const h=harness();assert.equal(h.run("EndorEffectsImplemented.has('Light:74')"),true);assert.equal(h.run("EndorEffectsImplemented.has('Light:211')"),true);
});
test('Yub Yub and Eee Chu Wawa cancellation branches use Lost while Main Course cancellation uses Used',()=>{
 const h=harness();h.run("state.hand=[card('Light:2905')];state.botHand=[card('Dark:813'),card('Dark:1620')];globalThis.y=ccInterruptOptions('Light',{kind:'interrupt',side:'Dark',card:card('Dark:647')}).find(o=>o.mode==='cc:jp:en:cancel');globalThis.e=ccInterruptOptions('Dark',{kind:'interrupt',side:'Light',card:card('Light:2311')}).find(o=>o.mode==='cc:jp:en:cancel');globalThis.m=ccInterruptOptions('Dark',{kind:'interrupt',side:'Light',card:card(catalog.find(c=>enTitle(c)==='frozen assets').id)}).find(o=>o.mode==='cc:jp:en:cancel');");
 assert.equal(h.run('y.rule.pile'),'Lost');assert.equal(h.run('e.rule.pile'),'Lost');assert.equal(h.run('m.rule.pile'),'Used');assert.equal(h.run('m.seSenseImmune'),true);
});
test('Aim High charges the announced retrieval amount even when Lost contains fewer cards',()=>{
 const h=harness();h.run("state.tableEffects=[{card:card('Light:74'),target:'Light'}];state.botLost=[card('Dark:242')];state.botForce=pile('Dark',2);globalThis.called=false;PremiereGame.retrieveForce(state,'Dark',4,()=>called=true);globalThis.before=state.botLost.length;state.enRetrievalQueue.shift()();");
 assert.equal(h.run('before'),1);assert.equal(h.run('called'),false);assert.equal(h.run("state.pendingCardView.choices.some(c=>c.args[0]==='pay')"),false);
});
test('Ewok And Roll reacts to an arriving AT-ST only with an Ewok present and can crash it',()=>{
 const h=harness();h.run("state.locations=[card('Light:858')];state.light=[[card('Light:902')]];state.dark=[[card(catalog.find(c=>c.set==='8'&&enATST(c)).id)]];state.hand=[card('Light:895')];state.deck=[{...card('Light:259'),destiny:7}];globalThis.w={kind:'enArrived',side:'Dark',site:0,card:state.dark[0][0]};globalThis.o=ccInterruptOptions('Light',w).find(o=>o.mode==='cc:jp:en:ewokTrip');o.jpResolve(w,()=>{});");
 assert.equal(h.run('state.dark[0][0].crashed'),true);
});
test('Imperial Tyranny gives a whole-weapon bonus only against a non-unique alien',()=>{
 const h=harness();h.run("state.botHand=[card('Dark:1288')];globalThis.w={kind:'weaponTarget',side:'Dark',shot:{host:card('Dark:242'),weapon:card('Dark:164'),target:card('Light:902'),from:0}};globalThis.o=ccInterruptOptions('Dark',w).find(o=>o.mode==='cc:jp:en:tyrannyWeapon');o.jpResolve(w,()=>{});");
 assert.equal(h.run('w.shot.enTotal[0].value'),2);
 h.run('w.shot.target.uniquenessLimit=1');assert.equal(h.run("ccInterruptOptions('Dark',w).some(o=>o.mode==='cc:jp:en:tyrannyWeapon')"),false);
});
test('Endor equipment adds destiny only to weapon and battle draws and Biker Scout Gear preserves illegal mounts',()=>{
 const h=harness();h.run("state.tableEffects=[{card:card('Dark:241'),target:'Dark'}];globalThis.blaster=card(catalog.find(c=>enTitle(c)==='scout blaster').id)");
 assert.equal(h.run("seDestinyCardRows('Dark',blaster,'enCharacter').filter(r=>r.source?.id==='Dark:241').length"),0);assert.equal(h.run("seDestinyCardRows('Dark',blaster,'battle').filter(r=>r.source?.id==='Dark:241').reduce((n,r)=>n+r.value,0)"),2);assert.equal(h.run("weaponDeployCost(blaster,card('Dark:2495'))"),null);
});
test('Printed alien identity remains a legal Dead Ewok target after game text was canceled',()=>{
 const h=harness();h.run("state.locations=[card('Light:858')];state.light=[[card('Light:902')]];state.dark=[[]];state.botHand=[card('Dark:647')];enSetCondition(state.light[0][0],card('Dark:813'),'textOff')");
 assert.equal(h.run("ccInterruptOptions('Dark').some(o=>o.mode==='cc:jp:en:alienZero')"),true);
});
test('Crossfire suspends Maneuvering Flaps forfeit at the affected location',()=>{
 const h=harness();h.run("state.locations=[card('Light:2447')];globalThis.vehicle=card(catalog.find(c=>c.side==='Light'&&c.type==='Vehicle'&&/^Combat/.test(c.subType)).id);state.light=[[vehicle]];state.dark=[[card('Dark:242')]];seStartTimedEffect('Light',card('Light:1641'),'flaps');globalThis.before=cardForfeitValueAt(vehicle,'Light',0);state.dark[0][0].weapons=[{name:'Blaster',type:'Weapon',owner:'Dark',side:'Dark'}];state.tableEffects=[{card:card('Dark:588'),target:'Dark'}]");
 assert.equal(h.run("cardForfeitValueAt(vehicle,'Light',0)"),h.run('before')-2);
});
test('Sergeant Irol adds two to his controller’s destiny when his vehicle is a contest target',()=>{
 const h=harness();h.run("state.locations=[card('Light:858')];state.light=[[{...card('Light:2328'),maneuver:0}]];state.dark=[[{...card('Dark:2327'),maneuver:0,occupants:[{card:card('Dark:2231'),role:'pilot'}]}]];state.hand=[];state.botHand=[];state.deck=[{...card('Light:259'),destiny:4}];state.botDeck=[{...card('Dark:1264'),destiny:3}];globalThis.vehicle=state.light[0][0];enVehicleContest('Light',card('Light:1032'),enEffectTargets('Light')[0],enEffectTargets('Dark').find(e=>e.card.type==='Vehicle'),()=>{});");
 assert.equal(h.run('state.lost.includes(vehicle)'),true);assert.equal(h.run('state.dark[0].length'),1);
});
test('Were You Looking For Me counts three Ewoks with C-3PO in the same physical place',()=>{
 const h=harness();h.run("state.locations=[card('Light:858')];globalThis.threepio=card(catalog.find(c=>c.type==='Character'&&ccPersona(c,'C-3PO')).id);globalThis.ewoks=Array.from({length:3},()=>card('Light:902'));globalThis.carrier=card(catalog.find(c=>c.type==='Vehicle'&&PremiereUnits.enclosed(c)&&/([4-9]|[1-9][0-9]) passengers/i.test(c.gametext)).id);carrier.owner='Light';carrier.controller='Light';carrier.occupants=ewoks.map(card=>({card,role:'passenger'}));state.light=[[threepio,carrier]];state.dark=[[card('Dark:2355')]];state.hand=[card('Light:2795')];battleSession={site:0,initiator:'Light',segmented:true,segment:'power',participants:{Light:[threepio,carrier,...ewoks],Dark:state.dark[0]},extraDraws:{Light:0,Dark:0},powerDestiny:{Light:0,Dark:0},attritionDestiny:{Light:0,Dark:0}};globalThis.o=ccInterruptOptions('Light').find(o=>o.mode==='cc:jp:en:threepioDestiny');o.jpResolve(null,()=>{});");
 assert.equal(h.run('battleSession.extraDraws.Light'),1);
 h.run("state.light[0].splice(state.light[0].indexOf(threepio),1);carrier.occupants.push({card:threepio,role:'passenger'});battleSession.extraDraws.Light=0;globalThis.o=ccInterruptOptions('Light').find(o=>o.mode==='cc:jp:en:threepioDestiny');o.jpResolve(null,()=>{});");
 assert.equal(h.run('battleSession.extraDraws.Light'),2);
});
test('Endor Effect and Interrupt offers skip null, undefined and empty location slots',()=>{
 const h=harness();h.run("state.locations=[card('Light:858'),null,undefined,,,card(catalog.find(c=>c.side==='Light'&&isSite(c)&&/war room/i.test(c.name)).id)];state.locationOrder=[0,5];state.light=Array.from({length:6},()=>[]);state.dark=Array.from({length:6},()=>[]);state.locationEffects={};state.locationWeapons={};state.tableEffects=[];state.deck=[];state.botDeck=[];globalThis.checked=0;for(const template of catalog.filter(c=>c.set==='8'&&['Effect','Interrupt'].includes(c.type))){state.hand=[];state.botHand=[];const side=template.side;enOwn(side).hand.push(card(template.id));state.activeSide=side;for(const phase of [0,1,2,3,4,5]){state.phase=phase;enEffectDeployOptions(side);ccInterruptOptions(side);checked++;}}",10000);
 assert.equal(h.run('checked'),72*6);
 h.run("state.hand=[card('Light:1224')];state.botHand=[];state.activeSide='Light';state.phase=2");
 assert.equal(h.run("enEffectDeployOptions('Light').map(o=>o.site).join(',')"),'5');
 h.run("state.hand=[];state.botHand=[card('Dark:2202')];state.activeSide='Dark'");
 assert.equal(h.run("enEffectDeployOptions('Dark').map(o=>o.site).join(',')"),'0,5');
 assert.equal(h.run('enExterior(1)||enExterior(2)||enExterior(3)'),false);
});
