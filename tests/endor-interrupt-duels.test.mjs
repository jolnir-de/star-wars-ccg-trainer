import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './support/endor-harness.mjs';
function duel(ownDestiny=0,enemyDestiny=2){
 const h=harness();h.set('draws',{ownDestiny,enemyDestiny});h.run("endorSites(['Light:852']);state.light[0]=[card('Light:2328')];state.dark[0]=[card('Dark:2327')];globalThis.ours=state.light[0][0],theirs=state.dark[0][0];ours.occupants=[{role:'pilot',card:card('Light:848')}];theirs.occupants=[{role:'pilot',card:card('Dark:242')}];state.hand=[card('Light:1032')];state.deck=draws.ownDestiny===null?[]:[card('Light:904')];state.botDeck=draws.enemyDestiny===null?[]:[card('Dark:242')];if(state.deck.length)state.deck[0].destiny=draws.ownDestiny;if(state.botDeck.length)state.botDeck[0].destiny=draws.enemyDestiny;state.activeSide='Light';state.phase=2;globalThis.findDuel=()=>ccInterruptOptions('Light').find(o=>o.mode.endsWith(':vehicleDuel'));globalThis.resolveDuel=()=>{findDuel().jpResolve(null,()=>{});for(const w of(state.ruleResponses??[]).slice())if(w.ship)finishQueuedRuleResponse(w);};");return h;
}
test('A vehicle duel adds only the playing owners maneuver, so a zero draw plus maneuver can beat an opposing two',()=>{
 const h=duel();assert.ok(h.run('findDuel()'));h.run('resolveDuel();');assert.equal(h.run('state.light[0].includes(ours)'),true);assert.equal(h.run('state.dark[0].includes(theirs)'),false);
});
test('A single failed vehicle-duel draw loses that players vehicle and two failed draws lose neither',()=>{
 for(const [own,enemy,ownSurvives,enemySurvives]of [[null,0,false,true],[0,null,true,false],[null,null,true,true]]){
  const h=duel(own,enemy);h.run('resolveDuel();');assert.equal(h.run('state.light[0].includes(ours)'),ownSurvives,String(own)+' vs '+enemy);assert.equal(h.run('state.dark[0].includes(theirs)'),enemySurvives,String(own)+' vs '+enemy);
 }
});
test('The own vehicle must be operational for a maneuver duel, while an unpiloted opposing target is legal',()=>{
 const h=duel();h.run('theirs.occupants=[];');assert.ok(h.run('findDuel()'));h.run('ours.occupants=[];');assert.equal(h.run('!!findDuel()'),false);
});
