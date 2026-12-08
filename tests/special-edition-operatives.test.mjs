import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './support/special-edition-harness.mjs';
test('An operative adds its printed drain and Forfeit bonuses only on its matching planet and needs actual support for Power',()=>{
 const h=harness();h.run("state.locations=[seNamedGeneric(card('Light:975'),'bothawui')];state.light=[[card('Light:315'),card('Light:2052')]];state.dark=[[]];globalThis.op=state.light[0][0];");
 assert.equal(h.run("cardPowerModifier(op,'Light',0,[])"),0);
 h.run("state.light[0].push(card('Light:313'))");
 assert.equal(h.run("cardPowerModifier(op,'Light',0,[])"),1);
 assert.equal(h.run("cardForfeitValueAt(op,'Light',0)"),h.run('op.forfeit')+1);
 const rows=JSON.parse(h.run("JSON.stringify(forceDrainEffects('Light',0).trace)"));
 assert.ok(rows.some(r=>r.source?.id==='Light:315'&&r.amount===1));
 h.run("state.locations[0]=seNamedGeneric(card('Light:975'),'tatooine')");
 assert.equal(h.run("cardPowerModifier(op,'Light',0,[])"),0);
 assert.equal(h.run("cardForfeitValueAt(op,'Light',0)"),h.run('op.forfeit'));
});
test('A matching operative deploys an actual generic Reserve site once per turn and reshuffles without losing any cards',()=>{
 const h=harness();h.run("state.locations=[card('Light:314'),seNamedGeneric(card('Light:975'),'bothawui')];state.locationOrder=[1,0];state.light=[[],[card('Light:315'),card('Light:2052')]];state.dark=[[],[]];state.deck=[card('Light:2317'),...pile()];globalThis.siteCard=state.deck[0];globalThis.before=state.deck.length;PremiereGame.setPhase(state,2);");
 assert.equal(h.run("seProviders.flatMap(p=>p('Light')).filter(a=>a.card===siteCard).some(a=>a.planet==='bothawui')"),true);
 assert.equal(h.run("seProviders.flatMap(p=>p('Light')).find(a=>a.card===siteCard&&a.planet==='bothawui').resolve('Light')"),true);
 assert.equal(h.run('state.deck.length'),h.run('before')-1);
 assert.equal(h.run("state.locations.includes(siteCard)&&sitePlanet(siteCard)==='bothawui'"),true);
 assert.equal(h.run("seUsed(state.light[1][0],'siteDeploy')"),true);
});

test('matching copies of the same operative do not stack the same Force-drain modifier',()=>{
 const h=harness();h.run("state.locations=[seNamedGeneric(card('Light:975'),'bothawui')];state.light=[[card('Light:315'),card('Light:315'),card('Light:2052')]];state.dark=[[]];");assert.equal(h.run("forceDrainEffects('Light',0).trace.filter(r=>r.source?.id==='Light:315').reduce((n,r)=>n+r.amount,0)"),1);
});
