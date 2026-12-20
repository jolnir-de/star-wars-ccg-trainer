import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './support/endor-harness.mjs';
function ready(h,first=6,second=6,charges=0){h.set('epicFixture',{first,second,charges});h.run("endorSites(['Light:854','Light:852','Dark:865']);state.activeSide='Light';state.phase=1;state.light[0]=[card('Light:1593')];state.locationEffects[0]=[{card:card('Light:646'),site:0,target:'Light',endorEpic:true}];state.locationWeapons={0:Array.from({length:epicFixture.charges},()=>card('Light:915'))};state.deck=[{...card('Light:259'),destiny:epicFixture.second},{...card('Light:259'),destiny:epicFixture.first}];");}

test('The Bunker epic requires control with a Rebel and succeeds strictly above twelve',()=>{
 for(const [a,b,charges,success]of [[6,6,0,false],[6,6,1,true],[5,4,1,false]]){
  const h=harness();ready(h,a,b,charges);const offer=h.run("endorProviders.flatMap(p=>p('Light')).find(o=>o.mode==='cc:se:endorEpicAttempt')");assert.ok(offer);
  h.run("endorProviders.flatMap(p=>p('Light')).find(o=>o.mode==='cc:se:endorEpicAttempt').resolve('Light');");
  if(success){assert.equal(h.run('state.pendingCardView?.mode'),'hothDagCloudSEEndorEvacuate');h.run("performAction(legalActions(state,'Light').find(a=>a.args[0]==='done'));");}
  assert.equal(h.run('!!state.locations[0].endorDestroyed'),success);
 }
});

test('Successful Bunker demolition relocates chosen real characters, destroys other cards, loses eight Force and leaves traversable unnamed exterior sites',()=>{
 const h=harness();ready(h,6,6,1);h.run("globalThis.rebel=state.light[0][0];globalThis.vehicle=card('Dark:2497');state.dark[2]=[vehicle];globalThis.before=PremiereGame.lifeForce(state,'Dark');endorProviders.flatMap(p=>p('Light')).find(o=>o.mode==='cc:se:endorEpicAttempt').resolve('Light');");
 h.run("performAction(legalActions(state,'Light').find(a=>a.args[0]===rebel.instanceId));if(state.pendingCardView)performAction(legalActions(state,'Light').find(a=>a.args[0]==='done'));");
 assert.equal(h.run('state.light[1].includes(rebel)'),true);assert.equal(h.run('state.botLost.includes(vehicle)'),true);
 assert.equal(h.run("before-PremiereGame.lifeForce(state,'Dark')"),8);
 for(const slot of [0,2]){assert.equal(h.run(`state.locations[${slot}].endorDestroyed`),true);assert.equal(h.run(`state.locations[${slot}].locationTags.includes('Exterior')`),true);assert.equal(h.run(`PremiereLocations.icons(state,${slot},'Light')`),0);}
 assert.equal(h.run("locationPositionsForCard('Light',card('Light:854')).length"),0);
 assert.equal(h.run('groundReach(rebel,0,1,1)'),true);
});

test('A Landing Platform absent when the Bunker is destroyed can still deploy, and new Endor sites are not blocked by the face-down Bunker',()=>{
 const h=harness();ready(h,6,6,1);h.run("state.locations.pop();state.light.pop();state.dark.pop();state.locationOrder=[0,1];endorProviders.flatMap(p=>p('Light')).find(o=>o.mode==='cc:se:endorEpicAttempt').resolve('Light');performAction(legalActions(state,'Light').find(a=>a.args[0]==='done'));");
 assert.equal(h.run("locationPositionsForCard('Light',card('Light:866')).length>0"),true);
 assert.equal(h.run("locationPositionsForCard('Light',card('Light:860')).length>0"),true);
});

test('A text-canceled Explosive Charge retains its identity for the Epic Event bonus',()=>{
 const h=harness();ready(h,6,6,1);h.run("state.locationWeapons[0][0].gameTextCancelled=true;endorProviders.flatMap(p=>p('Light')).find(o=>o.mode==='cc:se:endorEpicAttempt').resolve('Light');");
 assert.equal(h.run('state.pendingCardView?.mode'),'hothDagCloudSEEndorEvacuate');
});
