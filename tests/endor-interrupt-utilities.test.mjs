import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './support/endor-harness.mjs';
test('Were You Looking For Me searches up to two actual communications/protocol droids and excludes other droid classes',()=>{
 const h=harness();h.run("endorSites(['Light:852']);state.hand=[card('Light:2795')];state.deck=[card('Light:343'),card('Light:593'),card(catalog.find(c=>c.side==='Light'&&isDroid(c)&&!endorDroidClass(c,'protocol')&&!endorDroidClass(c,'communications')).id)];globalThis.protocol=state.deck[0],communications=state.deck[1],other=state.deck[2],offer=ccInterruptOptions('Light').find(o=>o.card.id==='Light:2795'&&o.rule.pile==='Used');");assert.ok(h.run('offer'));h.run('offer.jpResolve(null,()=>{});');assert.equal(h.run('state.pendingCardView.choices.some(c=>c.card===other)'),false);h.run('state.pendingCardView.choose(state.pendingCardView.choices.find(c=>c.card===protocol));state.pendingCardView.choose(state.pendingCardView.choices.find(c=>c.card===communications));');assert.equal(h.run('state.hand.includes(protocol)&&state.hand.includes(communications)'),true);assert.equal(h.run('state.deck.includes(other)'),true);assert.equal(h.run('state.pendingCardView'),null);
});
test('Were You Looking For Me requires its first droid, permits declining the second, and preserves legacy optional search',()=>{
 const h=harness();h.run("endorSites(['Light:852']);state.hand=[card('Light:2795')];state.deck=[card('Light:343'),card('Light:593')];globalThis.first=state.deck[0],second=state.deck[1],offer=ccInterruptOptions('Light').find(o=>o.mode.endsWith(':droidSearch'));offer.jpResolve(null,()=>{});");
 assert.equal(h.run("state.pendingCardView.choices.some(c=>c.args[0]==='done')"),false);
 h.run('state.pendingCardView.choose(state.pendingCardView.choices.find(c=>c.card===first));');
 assert.equal(h.run("state.pendingCardView.choices.some(c=>c.args[0]==='done')"),true);
 h.run("state.pendingCardView.choose(state.pendingCardView.choices.find(c=>c.args[0]==='done'));");
 assert.equal(h.run('state.hand.includes(first)&&state.deck.includes(second)'),true);
 h.run("dagoSearch('Light',card('Light:2795'),'deck',()=>true,()=>{},2);");
 assert.equal(h.run("state.pendingCardView.choices.some(c=>c.args[0]==='done')"),true);
});
test('Free Ride accepts AT-STs and skiffs, rejects an AT-AT, and requires control before stealing from table',()=>{
 const h=harness();h.run("endorSites(['Light:852']);globalThis.skiff=catalog.find(c=>c.side==='Dark'&&c.type==='Vehicle'&&/skiff/i.test(c.name));");
 assert.ok(h.run('skiff'));
 for(const [id,eligible]of [['Dark:2496',true],[h.run('skiff.id'),true],['Dark:2495',false]]){
  h.set('f',{id,eligible});h.run("state.hand=[card('Light:980')];state.botHand=[card(f.id)];globalThis.target=state.botHand[0],offer=ccInterruptOptions('Light').find(o=>o.mode.endsWith(':freeRideHand'));offer.jpResolve(null,()=>{});state.pendingCardView.choose(state.pendingCardView.choices[0]);");
  assert.equal(h.run('state.hand.includes(target)'),eligible,id);
 }
 h.run("state.hand=[card('Light:980')];state.botHand=[];state.light[0]=[card('Light:848')];state.dark[0]=[card(skiff.id)];");
 assert.equal(h.run("ccInterruptOptions('Light').filter(o=>o.mode.endsWith(':freeRideTable')).length"),1);
 h.run("state.dark[0][0].occupants=[{role:'passenger',card:card('Dark:242')}];");
 assert.equal(h.run("ccInterruptOptions('Light').some(o=>o.mode.endsWith(':freeRideTable'))"),false);
});
test('Free Ride quoting never reads a hidden opposing card name or type',()=>{
 const h=harness();h.run("endorSites(['Light:852']);state.hand=[card('Light:980')];state.botHand=[new Proxy({},{get(_target,key){if(['name','type','subType','characteristics'].includes(key))throw new Error('Hidden information read during quote: '+key);return undefined;}})];");
 assert.equal(h.run("ccInterruptOptions('Light').filter(o=>o.mode.endsWith(':freeRideHand')).length"),1);
});
test('Endor Celebration and Occupation activate once per occupied Endor battleground, including its system but excluding the hut and other planets',()=>{
 for(const [side,id,ship,scout]of [['Light','Light:844','Light:2904','Light:848'],['Dark','Dark:846','Dark:176','Dark:242']]){
  const h=harness();h.set('f',{side,id,ship,scout});h.run("endorSites(['Light:843','Light:852','Light:855','Light:389']);seOwn(f.side).board[0]=[card(f.ship)];seOwn(f.side).board[1]=[card(f.scout)];seOwn(f.side).board[2]=[card(f.scout)];seOwn(f.side).board[3]=[card(f.ship)];seOwn(f.side).hand.push(card(f.id));seOwn(f.side).deck.splice(0,Infinity,...pile(f.side,6));state.activeSide=f.side;state.phase=0;globalThis.before=seOwn(f.side).force.length,offer=ccInterruptOptions(f.side).find(o=>o.mode.endsWith(':endorActivate'));");assert.ok(h.run('offer'),id);assert.equal(h.run('!!(offer.immuneSense||offer.seSenseImmune)'),false,id);h.run('offer.jpResolve(null,()=>{});');assert.equal(h.run('seOwn(f.side).force.length-before'),2,id);h.run('state.phase=2;');assert.equal(h.run("ccInterruptOptions(f.side).some(o=>o.mode.endsWith(':endorActivate'))"),false,id);
 }
});
test('Free Ride steals an actual bike at a controlled location, loses its carried character, and retains and steals its cannon',()=>{
 const h=harness();h.run("endorSites(['Light:852']);state.light[0]=[card('Light:848')];state.dark[0]=[card('Dark:2327')];globalThis.bike=state.dark[0][0],droid=card(catalog.find(c=>c.side==='Dark'&&isDroid(c)).id),cannon=card(catalog.find(c=>c.type==='Weapon'&&seName(c,'Speeder Bike Cannon')).id);bike.occupants=[{role:'passenger',card:droid}];bike.weapons=[cannon];state.hand=[card('Light:980')];globalThis.offer=ccInterruptOptions('Light').find(o=>o.target===bike);");assert.ok(h.run('offer'));h.run('offer.jpResolve(null,()=>{});');assert.equal(h.run('state.light[0].includes(bike)'),true);assert.equal(h.run('state.dark[0].includes(bike)'),false);assert.equal(h.run('bike.owner'),'Light');assert.equal(h.run('cannon.owner'),'Light');assert.equal(h.run('bike.weapons[0]===cannon'),true);assert.equal(h.run('state.botLost.filter(c=>c===droid).length'),1);assert.equal(h.run('bike.occupants?.length??0'),0);
});
test('Free Ride hand inspection does not inspect hidden types while quoting, peeks privately, and steals only a matching random card',()=>{
 for(const [id,stolen]of [['Dark:2327',true],['Dark:242',false]]){
  const h=harness();h.set('f',{id,stolen});h.run("endorSites(['Light:852']);state.hand=[card('Light:980')];state.botHand=[card(f.id)];globalThis.target=state.botHand[0],before=JSON.stringify({state}),offer=ccInterruptOptions('Light').find(o=>o.mode.endsWith(':freeRideHand'));");assert.ok(h.run('offer'),id);assert.equal(h.run('JSON.stringify({state})===before'),true,id);assert.equal(h.run('offer.label.includes(target.name)'),false,id);h.run('offer.jpResolve(null,()=>{});');assert.equal(h.run('state.pendingCardView.publicView'),false,id);assert.equal(h.run('state.pendingCardView.shown[0]===target'),true,id);h.run('state.pendingCardView.choose(state.pendingCardView.choices[0]);');assert.equal(h.run('state.hand.includes(target)'),stolen,id);assert.equal(h.run('state.botHand.includes(target)'),!stolen,id);
 }
});
