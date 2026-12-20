import test from 'node:test';
import assert from 'node:assert/strict';
import {harness} from './support/endor-harness.mjs';
test('Insurrection and Imperial Arrest Order deploy a real docking bay from Reserve once in each own deploy phase',()=>{
 for(const [side,id,bay]of [['Light','Light:1317','Light:866'],['Dark','Dark:1258','Dark:865']]){
  const h=harness();h.set('f',{side,id,bay});h.run("endorSites(['Light:843']);state.tableEffects=[{card:card(f.id),target:f.side}];seOwn(f.side).deck.splice(0,Infinity,card(f.bay));state.activeSide=f.side;state.phase=2;globalThis.offer=endorProviders.flatMap(p=>p(f.side)).find(o=>o.card?.id===f.bay);");assert.ok(h.run('offer'),id);h.run('offer.resolve(f.side);');assert.equal(h.run('state.locations.some(c=>c?.id===f.bay)'),true,id);assert.equal(h.run('seOwn(f.side).deck.some(c=>c.id===f.bay)'),false,id);assert.equal(h.run("seUsed(state.tableEffects[0].card,'endorDockingBay','phase')"),true,id);
  h.run("seOwn(f.side).deck.push(card(f.side==='Light'?'Light:2447':'Dark:2446'));globalThis.hasBay=()=>endorProviders.flatMap(p=>p(f.side)).some(o=>/docking bay/i.test(o.card?.name??''));");assert.equal(h.run('hasBay()'),false,id+' already used');h.run("PremiereGame.setPhase(state,4);");assert.equal(h.run('hasBay()'),false,id+' wrong phase');h.run("PremiereGame.setPhase(state,2);state.activeSide=PremiereGame.otherSide(f.side);");assert.equal(h.run('hasBay()'),false,id+' opponent turn');h.run('state.activeSide=f.side;');assert.equal(h.run('hasBay()'),true,id+' next own deploy phase');h.run('state.tableEffects=[];');assert.equal(h.run('hasBay()'),false,id+' source removed');

 }
});
test('Diamond Early Warning Network allows one copy per system, including canceled text, and allows another planet',()=>{
 const h=harness();h.run("endorSites(['Dark:853','Dark:865','Dark:682']);state.locationEffects={0:[{card:card('Dark:803'),site:0,target:'Dark'}]};state.locationEffects[0][0].card.textCanceled=true;state.botHand=[card('Dark:803')];state.activeSide='Dark';state.phase=2;globalThis.offers=hothEffectOptions('Dark').filter(o=>o.card.id==='Dark:803');");assert.equal(h.run('offers.some(o=>o.site===0||o.site===1)'),false);assert.equal(h.run('offers.some(o=>o.site===2)'),true);
});
