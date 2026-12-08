import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './support/special-edition-harness.mjs';

test('Farm can download its actual Hydroponics Station and Vaporator outside Tatooine',()=>{
 const h=harness();h.run("state.locations=[seNamedGeneric(card('Light:928'),'tibrin')];state.light=[[card('Light:2052')]];state.dark=[[]];state.phase=2;state.activeSide='Light';state.hand=[];state.deck=catalog.filter(c=>c.side==='Light'&&['hydroponics station','vaporator'].includes(seTitle(c))).map(c=>card(c.id));state.force=pile('Light',10);globalThis.options=seFarmDeployOptions('Light',state.locations[0],0);");
 assert.equal(h.run('options.length'),2);assert.equal(h.run('options[0].resolve("Light")'),true);
 assert.equal(h.run('state.locationEffects[0].length'),1);assert.equal(h.run('state.deck.length'),1);assert.equal(h.run('!!state.seFarmDeploy'),false);
});

test('Hidden Base actually downloads systems from Reserve Deck and obeys its once-per-phase limit',()=>{
 const h=harness();h.run("state.locations=[card('Light:2083')];state.light=[[]];state.dark=[[]];state.phase=2;state.activeSide='Light';state.hand=[];state.deck=[card('Light:608')];seState().objectives.Light={card:card('Light:5576'),flipped:false};globalThis.options=seProviders.flatMap(p=>p('Light')).filter(o=>o.mode==='cc:jp:deployReserve');");
 assert.ok(h.run('options.length>0'));assert.equal(h.run('options[0].resolve("Light")'),true);
 assert.equal(h.run('state.deck.length'),0);assert.equal(h.run("state.locations.some(c=>c?.id==='Light:608')"),true);
 assert.equal(h.run("seUsed(seObjective('Light').card,'objectiveDeploy')"),true);
});

test('Hunt Down may return Death Star Assault Squadron as the Vader persona, with attachments going to Used',()=>{
 const h=harness();h.run("state.locations=[card('Dark:2429')];state.light=[[]];state.dark=[[card('Dark:656')]];state.phase=4;state.activeSide='Dark';state.botTurn=true;state.botForce=pile('Dark',8);state.botUsed=[];state.botHand=[];seState().objectives.Dark={card:card('Dark:6361'),flipped:false};globalThis.ship=state.dark[0][0];ship.weapons=[card('Dark:1324')];globalThis.weapon=ship.weapons[0];globalThis.offer=seProviders.flatMap(p=>p('Dark')).find(o=>o.mode==='cc:se:returnCharacter');");
 assert.ok(h.run('!!offer'));assert.equal(h.run('offer.resolve("Dark")'),true);
 assert.equal(h.run('state.botHand.includes(ship)'),true);assert.equal(h.run('state.botUsed.includes(weapon)'),true);assert.equal(h.run('state.dark[0].length'),0);
});

test('Hidden Base loses probe cards at blown systems and never offers probing at a blown system',()=>{
 const h=harness();h.run("state.locations=[card('Light:608'),card('Dark:2429')];state.locations[0].blownAway=true;state.light=[[],[]];state.dark=[[card('Dark:656')],[]];seState().objectives.Light={card:card('Light:5576'),flipped:true,secretPlanet:'tatooine',probes:[{site:0,side:'Dark',card:card('Dark:2355')}]};state.botLost=[];state.phase=2;for(const p of seContinuousProviders)p();");
 assert.equal(h.run('state.botLost.length'),1);assert.equal(h.run("seObjective('Light').probes.length"),0);
 assert.equal(h.run("seProviders.flatMap(p=>p('Dark')).some(o=>o.mode==='cc:se:probe'&&o.site===0)"),false);
});

test('In Range clamps maneuver at zero and the reduction disappears after the turn',()=>{
 const h=harness();h.run("state.locations=[card('Light:2849')];state.light=[[card('Light:2838')]];state.dark=[[]];globalThis.ship=state.light[0][0];PremiereUnits.add(ship,card('Light:2052'),'pilot','Light');globalThis.base=craftStats(ship,0).maneuver;seTargetTurn(ship,card('Dark:1295'),'maneuver',state.game.timing.turn,-6);");
 assert.equal(h.run('craftStats(ship,0).maneuver'),0);h.run('state.game.timing.turn++;');assert.equal(h.run('craftStats(ship,0).maneuver'),h.run('base'));
});

test('Hit And Run permits hyperspeed but not landing and consumes the regular move',()=>{
 const h=harness();h.run("state.locations=[card('Light:2849'),card('Light:608'),card('Light:2853')];state.light=[[card('Light:340')],[],[]];state.dark=[[],[],[]];state.phase=3;state.activeSide='Light';state.force=pile('Light',10);globalThis.ship=state.light[0][0];PremiereUnits.add(ship,card('Light:2052'),'pilot','Light');seHitAndRun('Light',card('Light:1147'),0,()=>{});globalThis.prompt=state.pendingCardView;");
 assert.ok(h.run('!!prompt'));assert.ok(h.run('prompt.choices.some(c=>c.option?.to===1)'));assert.equal(h.run('prompt.choices.some(c=>c.option?.to===2)'),false);
 h.run("globalThis.choice=prompt.choices.find(c=>c.option?.to===1);prompt.choose(choice);");
 assert.equal(h.run('regularMovementUsed(ship)'),true);assert.equal(h.run('state.light[1].includes(ship)'),true);
});

test('First Aid loses its chosen hand card before the interrupt response, even if subsequently cancelled',()=>{
 const h=harness();h.run("state.locations=[card('Light:2447')];state.light=[[]];state.dark=[[]];globalThis.aid=card('Light:948'),payment=card('Light:2052');state.hand=[payment,aid];state.lost=[];state.used=[];globalThis.valid=sePayInterruptCardCost('Light',{card:aid,seHandLoss:payment});");
 assert.equal(h.run('valid'),true);assert.equal(h.run('state.hand.length'),1);assert.equal(h.run('state.hand[0]===aid'),true);assert.equal(h.run('state.lost.includes(payment)'),true);
});

test('Dantooine-defined squadron repair costs use modified power and ignore direct deployment modifiers',()=>{
 const h=harness();h.run("state.locations=[card('Light:608')];state.light=[[]];state.dark=[[]];seState().objectives.Light={card:card('Light:5468'),flipped:true};globalThis.ship=card('Light:2839');globalThis.before=seRepairCost(ship,'Light');seStartTimedEffect('Light',card('Light:2244'),'sfoils');");
 assert.equal(h.run('before'),6);assert.equal(h.run("seRepairCost(ship,'Light')"),8);
});

test('empowered Hoth Sentry raises Jedi Test 2 minimum after its fixed six ability requirement',()=>{
 const h=harness();h.run("state.locations=[card(catalog.find(c=>c.side==='Light'&&/^hoth: north ridge/.test(seTitle(c))).id)];state.light=[[card('Light:1024'),card('Light:1593')]];state.dark=[[card('Dark:2355')]];state.light[0][1].attachments=[Object.assign(card(catalog.find(c=>c.side==='Light'&&DagobahRules.testNumber(c)===2).id),{dagobahJediTest:2})];state.locationEffects={0:[{card:card('Light:1164'),site:0,sentryMode:'power'}]};");
 assert.equal(h.run("dagoCompleted('Light',2)"),true);assert.equal(h.run("minimumBattleDestinyAbility('Dark',0)"),8);
});

test('Ben revives a character forfeited in this battle, not one from an earlier battle at the same site',()=>{
 const h=harness();h.run("state.locations=[card('Light:2447')];state.light=[[card('Light:219')]];state.dark=[[]];globalThis.fresh=card('Light:2052'),old=card('Light:2052');state.lost=[fresh,old];state.seLastBattle=3;state.seForfeits=[{uid:fresh.instanceId,side:'Light',site:0,turn:state.game.timing.turn,battle:3},{uid:old.instanceId,side:'Light',site:0,turn:state.game.timing.turn,battle:2}];globalThis.offers=seResponses.flatMap(p=>p('Light',{kind:'finishedBattle',site:0})).filter(o=>o.mode==='cc:se:revive');");
 assert.equal(h.run('offers.length'),1);assert.equal(h.run('offers[0].args.includes(fresh.instanceId)'),true);h.run("offers[0].resolve('Light');");assert.equal(h.run('state.light[0].includes(fresh)'),true);assert.equal(h.run('state.lost.includes(old)'),true);
});

test('Rescue The Princess flips only when Leia moves to the War Room and ignores a Leia lost from hand',()=>{
 const h=harness();h.run("state.locations=[card('Light:2853'),card('Light:2859')];state.light=[[],[card(catalog.find(c=>c.side==='Light'&&ccPersona(c,'Leia')&&c.ability<4).id)]];state.dark=[[],[]];seState().objectives.Light={card:card('Light:5866'),flipped:false};globalThis.leia=state.light[1][0];for(const p of seContinuousProviders)p();");
 assert.equal(h.run("seObjective('Light').flipped"),false);h.run("loseOwnedCard(card(leia.id),'Light','hand');");assert.equal(h.run("!!seObjective('Light').outOfPlay"),false);
 h.run("hothMoved('Light',leia,0,1,'Landspeed');");assert.equal(h.run("seObjective('Light').flipped"),true);
});

test('a generic site forgets its assigned planet when lost even if its old table slot has not yet been cleared',()=>{
 const h=harness();h.run("globalThis.site=seNamedGeneric(card('Light:928'),'tibrin');state.locations=[site];state.light=[[]];state.dark=[[]];loseOwnedCard(site,'Light','table',0);");assert.equal(h.run('site.sePlanet'),undefined);assert.equal(h.run('site.name'),h.run("card('Light:928').name"));
});
