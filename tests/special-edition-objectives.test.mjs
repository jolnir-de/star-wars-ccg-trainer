import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './support/special-edition-harness.mjs';
const json=(h,code)=>JSON.parse(h.run('JSON.stringify('+code+')'));
function setup(h,light,dark){
 h.set('fixtureIds',{light,dark});
 h.run("globalThis.deckFixture=(side,ids)=>{const cs=ids.map(card);while(cs.length<60)cs.push(card(side==='Light'?'Light:2052':'Dark:1264'));return {cards:cs,startingIndices:[0]};};globalThis.decks={light:deckFixture('Light',fixtureIds.light),dark:deckFixture('Dark',fixtureIds.dark)};start(5,false,false,decks,36,4,'Light','balanced',SpecialEditionRules.FORMAT);performAction(legalActions(null,'Dark')[0]);performAction(legalActions(null,'Light')[0]);finishSetup();");
}
const finishPrompts=h=>h.run("globalThis.steps=0;while(state.pendingCardView&&++steps<40){const side=state.pendingCardView.side;const offer=legalActions(state,side).find(a=>a.kind==='finishCardInformation');if(!offer)throw Error('Kein legaler Aufbauabschluss');performAction(offer);}if(steps>=40)throw Error('Aufbau läuft nicht aus');");
const inventory=h=>h.run("(()=>{const cards=new Set(),objects=new Set();function visit(x){if(!x||typeof x!=='object'||objects.has(x))return;objects.add(x);if(x.instanceId&&x.type)cards.add(x.instanceId);for(const [k,v]of Object.entries(x))if(k!=='game')visit(v);}for(const side of PremiereGame.sides)visit(seOwn(side));visit(state.locations);visit(state.tableEffects);visit(state.locationEffects);visit(state.convertedLocations);visit(state.se.objectives);return cards.size;})()");
test('Two Objectives replace both starting locations, finish before the eight-card hands, and preserve 120 physical cards',()=>{
 const h=harness();const coruscant=h.run("catalog.find(c=>c.side==='Dark'&&seName(c,'Coruscant')).id");
 setup(h,['Light:5468','Light:608'],['Dark:6426',coruscant]);finishPrompts(h);
 assert.deepEqual(json(h,'[seOwn("Light").hand.length,seOwn("Dark").hand.length]'),[8,8]);
 assert.equal(h.run('state.locations.filter(Boolean).length'),2);
 assert.equal(inventory(h),120);
 assert.equal(h.run('state.se.objectives.Light.card.id'),'Light:5468');
 assert.equal(h.run("state.game.cardRulesVersion"),36);
});
test('Rescue The Princess protects its Leia from Carbon Chamber Testing and imprisons both real cards under Dark control',()=>{
 const h=harness();
 const leia=h.run("catalog.find(c=>c.side==='Light'&&ccPersona(c,'Leia')&&c.ability<4).id");
 setup(h,['Light:5866','Light:674','Light:676','Light:2853','Light:2859',leia],['Dark:6161','Dark:437','Dark:380','Dark:457']);
 assert.equal(h.run("seOwn('Light').hand.length"),0);
 assert.equal(h.run("state.pendingCardView.mode"),'hothDagCloudSEInitialRebel');
 assert.ok(h.run("!state.pendingCardView.choices.some(c=>ccPersona(c.card,'Leia'))"));
 finishPrompts(h);
 const captives=json(h,"seUnits().filter(e=>e.card.captured).map(e=>({side:e.side,owner:e.card.owner,controller:e.card.controller,imprisoned:e.card.imprisoned,leia:ccPersona(e.card,'Leia'),site:state.locations[e.slot].id}))");
 assert.equal(captives.length,2);
 assert.ok(captives.every(c=>c.side==='Dark'&&c.owner==='Light'&&c.controller==='Dark'&&c.imprisoned));
 assert.equal(captives.find(c=>c.leia).site,'Light:674');
 assert.equal(inventory(h),120);
 assert.deepEqual(json(h,'[seOwn("Light").hand.length,seOwn("Dark").hand.length]'),[8,8]);
});
test('Hidden Base uses deployment history, keeps its indicator outside the deck and permits voluntary flipping after conversions',()=>{
 const h=harness();h.run("seState().objectives.Light={card:card('Light:5576'),flipped:false,outOfPlay:false,secretPlanet:'bothawui'};state.locations=[null];state.locationOrder=[0];state.light=[[]];state.dark=[[]];");
 const systems=h.run("catalog.filter(c=>c.side==='Light'&&isPlanetSystem(c)&&c.icons.light>0&&c.icons.dark>0&&!c.locationTags.includes('Mobile')).slice(0,6).map(c=>c.id)");
 h.set('systemIds',systems);
 h.run("for(const id of systemIds){const c=card(id);placeLocationCard('Light',c,boardLocationOrder().length);}seObjective('Light').secretPlanet=locationTitle(state.locations[0]);");
 assert.equal(h.run("Object.keys(seObjective('Light').deployedSystems).length"),6);
 h.run("state.locations[0]={...state.locations[0],side:'Dark'};");
 assert.ok(h.run("seProviders.flatMap(p=>p('Light')).some(o=>o.mode==='cc:se:flipHidden')"));
});
test('Hidden Base taxes the draw before moving a card, including a failed draw after paying the last Force',()=>{
 const h=harness();h.run("seState().objectives.Light={card:card('Light:5576'),flipped:true};state.botForce=pile('Dark',1);");
 assert.equal(h.run("drawFor('Dark')"),true);
 assert.equal(h.run('state.botForce.length'),0);
 h.run("state.botForce=pile('Dark',3);globalThis.before=state.botHand.length;globalThis.used=state.botUsed.length;");
 assert.equal(h.run("drawFor('Dark')"),true);
 assert.equal(h.run('state.botHand.length-before'),1);
 assert.equal(h.run('state.botUsed.length-used'),1);
 assert.equal(h.run('state.botForce.length'),1);
});
test('Objective cost, immunity and Forfeit calculations identify their source card',()=>{
 const h=harness();
 h.run("seState().objectives.Light={card:card('Light:5468'),flipped:true};state.locations=[card('Light:608')];state.light=[[]];state.dark=[[]];");
 assert.ok(h.run("crewDeployCost(card('Dark:2355'),'Dark',state.locations[0])>=2"));
 h.run("seState().objectives.Dark={card:card('Dark:6161'),flipped:true};");
 const protection=json(h,"V3Protection.capture(()=>battleImmunity('Dark',card('Dark:611'),0,[]))");
 assert.ok(protection.value>=4);assert.ok(protection.rows.some(r=>r.source?.id==='Dark:6161'));
});
test('ISB-defined spies persist after the Objective leaves play',()=>{
 const h=harness();h.run("seState().objectives.Dark={card:card('Dark:6426'),flipped:false,isbDefined:true,outOfPlay:true};globalThis.agent=card(catalog.find(c=>c.side==='Dark'&&c.type==='Character'&&/\\bISB\\b|\\bRebel|\\bRebellion/i.test(c.lore??'')).id);");
 assert.equal(h.run('seIsbAgent(agent,"Dark")'),true);assert.equal(h.run('isSpyCharacter(agent)'),true);
});
test('Objectives remain inactive for older saved V3 formats even with a newer engine loaded',()=>{
 const h=harness();h.run("seState().objectives.Light={card:card('Light:5576'),flipped:true};state.game.playFormat=JabbasPalaceRules.FORMAT;state.botForce=pile('Dark',1);");
 assert.equal(h.run("drawFor('Dark')"),true);
 assert.equal(h.run('state.botForce.length'),0);
});

test('MWHL retains Test 5 and its actual chosen Reserve card separately, retrieves ten, then suspends tests while Luke is absent',()=>{
 const h=harness();h.run("state.locations=[card(catalog.find(c=>c.side==='Light'&&isSite(c)&&sitePlanet(c)==='dagobah').id)];state.light=[[card('Light:1593')]];state.dark=[[]];globalThis.luke=state.light[0][0];globalThis.testCard=card(catalog.find(c=>c.side==='Light'&&DagobahRules.testNumber(c)===5).id);globalThis.effect={card:testCard,apprentice:luke,mentor:card(catalog.find(c=>c.side==='Light'&&c.type==='Character'&&ccPersona(c,'Yoda')).id),site:0};state.tableEffects=[effect];state.deck=pile('Light',20);state.lost=pile('Light',15);state.used=[];seState().objectives.Light={card:card('Light:5740'),flipped:false};dagoCompleteJedi(effect);globalThis.choice=state.pendingCardView.choices[0];globalThis.destinyCard=choice.card;for(const p of seContinuousProviders)p();state.pendingCardView.choose(choice);");
 assert.equal(h.run("seObjective('Light').flipped"),true);assert.equal(h.run('state.used.length'),10);assert.equal(h.run('state.lost.length'),5);assert.equal(h.run('testCard.support[0]===destinyCard'),true);assert.equal(h.run('state.deck.includes(destinyCard)'),false);assert.equal(h.run('luke.attachments.includes(testCard)'),false);assert.equal(h.run('dagoTests(luke).includes(testCard)'),true);
 h.run('state.light[0]=[];for(const p of seContinuousProviders)p();');assert.equal(h.run('state.tableEffects.some(e=>e.card===testCard)'),true);assert.equal(h.run('seCompletedTests(luke).length'),0);
});

test('MWHL prevents a drain at the Dagobah system and Prisoner 2187 retrieval there',()=>{
 const h=harness();h.run("state.locations=[card(catalog.find(c=>c.side==='Light'&&isSystem(c)&&seName(c,'Dagobah')).id)];state.light=[[]];state.dark=[[]];seState().objectives.Light={card:card('Light:5740'),flipped:false};globalThis.leia=card('Light:1945');leia.captured=true;leia.controller='Dark';state.dark[0].push(leia);state.lost=pile('Light',10);state.used=[];rallyCaptive(leia,0);");assert.equal(h.run("forceDrainEffects('Light',0)"),null);assert.equal(h.run('state.used.length'),0);assert.equal(h.run('state.lost.length'),10);
});
