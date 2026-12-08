import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './support/special-edition-harness.mjs';
test('Krayt Dragon cannot deploy to an occupied habitat and rolls two ferocity cards in a real attack',()=>{
 const h=harness();h.run("state.locations=[card('Dark:2449')];state.dark=[[card('Dark:1452')]];state.light=[[card('Light:2052')]];globalThis.dragon=state.dark[0][0];globalThis.victim=state.light[0][0];");
 assert.equal(h.run("creatureHabitat(dragon,0)"),true);
 assert.equal(h.run("boardDeployCost(card('Dark:1452'),state.locations[0],'Dark')"),null);
 h.run("state.botDeck=pile('Dark',5);globalThis.before=state.botUsed.length;globalThis.e=seEntry(dragon);state.creatureAttack={entry:e,creature:dragon,fighterSide:'Light',fighters:[victim],prey:seEntry(victim),attacking:true,usedWeapons:[],hit:false,resume:()=>{globalThis.finished=true;}};hothResolveCreaturePower(false);");
 assert.equal(h.run('state.botUsed.length-before'),2);
 assert.equal(h.run('state.lost.includes(victim)'),true);
 assert.equal(h.run('finished'),true);
});
test('Scurrier has fixed ferocity and its spaceport bonus; it does not draw an extra ferocity card',()=>{
 const h=harness();h.run("state.locations=[seNamedGeneric(card('Dark:2316'),'tatooine')];state.dark=[[card('Dark:2116')]];state.light=[[card('Light:2189'),card('Light:2052')]];globalThis.scurrier=state.light[0][0];globalThis.ferocity=null;hothFerocity(scurrier,'Light',[],value=>ferocity=value);");
 assert.equal(h.run('ferocity'),4);
 assert.equal(h.run('seFerocityDraws(scurrier)'),0);
 assert.equal(h.run('PremiereWeapons.defense(scurrier,0)'),2);
});
test('One-Arm makes Wampas selective for the rest of the game; Wampa and One-Arm then ignore each other',()=>{
 const h=harness();h.run("state.locations=[card(catalog.find(c=>seSetupMatch(c,'Wampa Cave')).id)];state.dark=[[card('Dark:1837'),card('Dark:2737')]];state.light=[[]];openDeploymentReaction('Dark',[state.dark[0][0]]);");
 assert.equal(h.run('state.se.wampasSelective'),true);
 assert.equal(h.run('seCreaturesIgnore(state.dark[0][0],state.dark[0][1])'),true);
 h.run('state.dark[0].shift();');
 assert.equal(h.run('seSelective(state.dark[0][0])'),true);
});
test('Sarlacc eats an actual captive out of play and cannot make an ordinary landspeed move',()=>{
 const h=harness();h.run("state.locations=[card('Dark:2449'),card('Dark:2456')];state.light=[[],[]];state.dark=[[card('Dark:2172')],[]];globalThis.victim=card('Light:2052');victim.captured=true;victim.controller='Dark';state.dark[0].push(victim);globalThis.sarlacc=state.dark[0][0];hothEatCreaturePrey({creature:sarlacc,entry:seEntry(sarlacc)},victim);");
 assert.equal(h.run('state.outOfPlay.includes(victim)'),true);
 assert.equal(h.run('state.lost.includes(victim)'),false);
 assert.equal(h.run("travelOptions(sarlacc,'Dark',0,1).length"),0);
});
